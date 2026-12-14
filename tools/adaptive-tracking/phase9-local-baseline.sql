\set ON_ERROR_STOP on
-- Phase 9 first measurement: disposable local P3-P8 stack ONLY.
-- No production records, schema mutations or secrets. The caller enforces loopback DB_URL.
-- This is a fixture-derived growth baseline, not the final representative mixed workload.
BEGIN;
SET LOCAL statement_timeout='120s';
CREATE TEMP TABLE phase9_inventory (
 schema_name text, relation_name text, row_count bigint,
 heap_bytes bigint,index_bytes bigint,toast_bytes bigint,total_bytes bigint
);
DO $p9_inventory$
DECLARE r record; n bigint;
BEGIN
 IF to_regclass('public.adaptive_attempts') IS NULL OR to_regclass('adaptive_private.instant_requests') IS NULL
 OR to_regprocedure('public.adaptive_admin_overview(uuid,text)') IS NULL THEN
   RAISE EXCEPTION 'Phase 8 candidate must be installed in disposable stack';
 END IF;
 FOR r IN
 SELECT c.oid,c.relname,ns.nspname,c.reltoastrelid
 FROM pg_class c JOIN pg_namespace ns ON ns.oid=c.relnamespace
 WHERE c.relkind='r' AND (ns.nspname='adaptive_private' OR
 (ns.nspname='public' AND c.relname IN ('adaptive_attempts','attempts','quiz_runs','latest_cbt_results','paper_admins','topics','exams','paper_catalog','mcq_papers')))
 ORDER BY ns.nspname,c.relname
 LOOP
   EXECUTE format('SELECT count(*) FROM %I.%I',r.nspname,r.relname) INTO n;
   INSERT INTO phase9_inventory VALUES (r.nspname,r.relname,n,pg_relation_size(r.oid),
     pg_indexes_size(r.oid),CASE WHEN r.reltoastrelid=0 THEN 0 ELSE pg_total_relation_size(r.reltoastrelid) END,pg_total_relation_size(r.oid));
 END LOOP;
 IF NOT EXISTS(SELECT 1 FROM phase9_inventory WHERE relation_name='adaptive_attempts' AND row_count>0) THEN
   RAISE EXCEPTION 'missing real synthetic acceptance attempts';
 END IF;
END $p9_inventory$;
SELECT 'PHASE9_ACTUAL_SCHEMA_INVENTORY' AS marker, * FROM phase9_inventory ORDER BY schema_name,relation_name;
SELECT 'PHASE9_ACTUAL_SCHEMA_TOTAL' AS marker,
 sum(total_bytes) FILTER(WHERE schema_name='adaptive_private' OR relation_name='adaptive_attempts') AS new_engine_relation_bytes,
 sum(total_bytes) FILTER(WHERE schema_name='adaptive_private') AS shared_and_auxiliary_bytes,
 sum(total_bytes) FILTER(WHERE relation_name IN ('attempts','quiz_runs','latest_cbt_results')) AS legacy_tracking_bytes
 FROM phase9_inventory;
SELECT 'PHASE9_ACTUAL_SEQUENCE_BYTES' AS marker,sum(pg_total_relation_size(c.oid)) AS sequence_bytes
 FROM pg_class c JOIN pg_namespace ns ON ns.oid=c.relnamespace WHERE c.relkind='S' AND ns.nspname='adaptive_private';
-- Materialize an equivalent sample in temp relations. Preserve the actual v1 payload,
-- common metadata, data types and all current attempt indexes. Replicate completed
-- test-fixture payloads with distinct synthetic owners/requests/IDs. Not a live workload.
CREATE TEMP TABLE phase9_compact (LIKE public.adaptive_attempts INCLUDING ALL);
CREATE TEMP TABLE phase9_lean (
 id uuid PRIMARY KEY,user_id uuid NOT NULL,request_id uuid NOT NULL,bank_version_id bigint NOT NULL,
 set_id text NOT NULL,mode text NOT NULL,state_version integer NOT NULL,encoding_version smallint NOT NULL,
 question_count integer NOT NULL,detail jsonb NOT NULL,
 started_at timestamptz NOT NULL,deadline timestamptz NOT NULL,completed_at timestamptz,
 answered integer,correct integer,score_milli bigint,UNIQUE(user_id,request_id)
);
CREATE INDEX phase9_lean_user_set ON phase9_lean(user_id,set_id,completed_at DESC);
CREATE INDEX phase9_lean_user_completed ON phase9_lean(user_id,completed_at DESC);
WITH templates AS (
 SELECT a.*,row_number() OVER(ORDER BY a.id) AS rn,count(*) OVER() AS template_count
 FROM public.adaptive_attempts a WHERE a.completed_at IS NOT NULL
)
INSERT INTO phase9_compact(id,user_id,request_id,bank_version_id,set_id,mode,state_version,encoding_version,question_count,
 answers,timing,marked,seen,started_at,deadline,completed_at,answered,correct,score_milli)
SELECT md5('p9-attempt:'||g)::uuid,md5('p9-owner:'||(g%101))::uuid,md5('p9-request:'||g)::uuid,
 a.bank_version_id,a.set_id,a.mode,a.state_version,a.encoding_version,a.question_count,
 a.answers,a.timing,a.marked,a.seen,a.started_at,a.deadline,a.completed_at,a.answered,a.correct,a.score_milli
FROM generate_series(1,4000) g JOIN templates a ON a.rn=1+((g-1)%a.template_count) ORDER BY g;
INSERT INTO phase9_lean
SELECT c.id,c.user_id,c.request_id,c.bank_version_id,c.set_id,c.mode,c.state_version,c.encoding_version,c.question_count,
 p.detail,c.started_at,c.deadline,c.completed_at,c.answered,c.correct,c.score_milli
FROM phase9_compact c CROSS JOIN LATERAL (
 SELECT jsonb_build_object(
 'pick',jsonb_object_agg(i::text,substring(c.answers,i,1)::integer),
 'spent',jsonb_object_agg(i::text,nullif((get_byte(c.timing,4*(i-1))::bigint<<24)+(get_byte(c.timing,4*(i-1)+1)::bigint<<16)+(get_byte(c.timing,4*(i-1)+2)::bigint<<8)+get_byte(c.timing,4*(i-1)+3),4294967295)),
 'marked',coalesce(jsonb_agg(i ORDER BY i) FILTER(WHERE get_bit(c.marked,i-1)=1),'[]'::jsonb),
 'seen',coalesce(jsonb_agg(i ORDER BY i) FILTER(WHERE get_bit(c.seen,i-1)=1),'[]'::jsonb)
 ) detail FROM generate_series(1,c.question_count) i
) p ORDER BY c.id;
DO $p9_equivalence$
BEGIN
 IF (SELECT count(*) FROM phase9_compact)<>4000 OR (SELECT count(*) FROM phase9_lean)<>4000 THEN
   RAISE EXCEPTION 'unexpected comparison sample';
 END IF;
 IF (SELECT count(*) FROM pg_index WHERE indrelid='phase9_compact'::regclass) <>
    (SELECT count(*) FROM pg_index WHERE indrelid='phase9_lean'::regclass) THEN
   RAISE EXCEPTION 'index count mismatch: update baseline to match actual schema';
 END IF;
 IF EXISTS(SELECT 1 FROM phase9_compact c JOIN phase9_lean l USING(id)
 WHERE (to_jsonb(c)-ARRAY['answers','timing','marked','seen']) IS DISTINCT FROM (to_jsonb(l)-'detail')) THEN
   RAISE EXCEPTION 'common metadata mismatch';
 END IF;
 IF EXISTS(SELECT 1 FROM phase9_compact c JOIN phase9_lean l USING(id)
 CROSS JOIN LATERAL generate_series(1,c.question_count) i
 WHERE substring(c.answers,i,1)::integer IS DISTINCT FROM (l.detail->'pick'->>i::text)::integer
 OR nullif((get_byte(c.timing,4*(i-1))::bigint<<24)+(get_byte(c.timing,4*(i-1)+1)::bigint<<16)+(get_byte(c.timing,4*(i-1)+2)::bigint<<8)+get_byte(c.timing,4*(i-1)+3),4294967295) IS DISTINCT FROM (l.detail->'spent'->>i::text)::bigint
 OR (get_bit(c.marked,i-1)=1) IS DISTINCT FROM ((l.detail->'marked') @> to_jsonb(ARRAY[i]))
 OR (get_bit(c.seen,i-1)=1) IS DISTINCT FROM ((l.detail->'seen') @> to_jsonb(ARRAY[i]))) THEN
   RAISE EXCEPTION 'payload round-trip mismatch';
 END IF;
END $p9_equivalence$;
SELECT 'PHASE9_BASELINE_EQUIVALENT_OK' AS marker,count(*) AS attempts,sum(question_count) AS question_slots,
 count(DISTINCT bank_version_id) AS banks,count(DISTINCT user_id) AS synthetic_owners FROM phase9_compact;
SELECT mode,count(*) AS attempts,min(question_count) AS min_slots,max(question_count) AS max_slots FROM phase9_compact GROUP BY mode ORDER BY mode;
SELECT 'PHASE9_MATCHED_RELATION_BYTES' AS marker,relname,pg_relation_size(oid) AS heap_bytes,pg_indexes_size(oid) AS index_bytes,
 CASE WHEN reltoastrelid=0 THEN 0 ELSE pg_total_relation_size(reltoastrelid) END AS toast_bytes,pg_total_relation_size(oid) AS total_bytes
 FROM pg_class WHERE oid IN ('phase9_compact'::regclass,'phase9_lean'::regclass) ORDER BY relname;
SELECT 'PHASE9_MATCHED_ATTEMPT_SAVING' AS marker,pg_total_relation_size('phase9_lean') AS lean_bytes,
 pg_total_relation_size('phase9_compact') AS compact_bytes,
 round(100*(1-pg_total_relation_size('phase9_compact')::numeric/pg_total_relation_size('phase9_lean')),2) AS saving_pct;
-- Actual shared metadata is inventoried separately, not treated as zero or
-- extrapolated from 4,000 replicated attempt rows. Full matched mixed-mode growth
-- and network/API latency measurements are required in the next milestone.
ROLLBACK;
SELECT 'PHASE9_BASELINE_COMPLETE' AS marker;
