\set ON_ERROR_STOP on
-- Disposable local P8 stack only. Caller checks loopback DB_URL. Synthetic questions/users.
-- All actual writes rolled back; no production or destructive schema operation.
BEGIN;
SET LOCAL statement_timeout='240s';
CREATE TEMP TABLE p9_before AS
SELECT c.oid,ns.nspname AS schema_name,c.relname,pg_total_relation_size(c.oid) AS bytes
FROM pg_class c JOIN pg_namespace ns ON ns.oid=c.relnamespace
WHERE c.relkind IN ('r','S') AND (ns.nspname='adaptive_private' OR (ns.nspname='public' AND c.relname='adaptive_attempts'));
CREATE TEMP TABLE p9_owners(id uuid PRIMARY KEY);
INSERT INTO p9_owners SELECT md5('p9-growth-owner:'||g)::uuid FROM generate_series(1,40) g;
INSERT INTO auth.users(id) SELECT id FROM p9_owners;
GRANT SELECT ON p9_owners TO service_role;
CREATE TEMP TABLE p9_latency(op text,ms numeric);
GRANT INSERT ON p9_latency TO service_role;
SET LOCAL ROLE service_role;
DO $p9_growth$
DECLARE
 banks bigint[]:=ARRAY[]::bigint[]; daily_bank bigint; body jsonb; n integer; k integer; ix integer;
 u uuid; a public.adaptive_attempts; r public.adaptive_attempts; last_exam uuid;
 ans text; times bytea; marks varbit; seen varbit; t timestamptz; j jsonb;
BEGIN
 FOR k IN 1..4 LOOP
  n:=(ARRAY[50,90,100,150])[k];
  SELECT jsonb_build_object('setId','p9-growth-set-'||k,'level','medium','rev',1,'questions',
    jsonb_agg(jsonb_build_object('id','p9-growth-q-'||k||'-'||i,'question','Synthetic question '||i||' '||md5(k||':'||i),
    'options',jsonb_build_array('Option A','Option B','Option C','Option D'),'correct_option_id',0) ORDER BY i))
  INTO body FROM generate_series(1,n) i;
  banks:=array_append(banks,public.adaptive_publish_free_bank(body,'standard',7200,1000,250));
 END LOOP;
 SELECT jsonb_build_object('setId','iq-p9-growth','level','easy','rev',1,'questions',
  jsonb_agg(jsonb_build_object('id','p9-growth-daily-'||i,'question','Synthetic daily '||i,
    'options',jsonb_build_array('A','B','C','D'),'correct_option_id',0) ORDER BY i))
 INTO body FROM generate_series(1,50) i;
 daily_bank:=public.adaptive_publish_free_bank(body,'standard',600,1000,0);
 FOR u IN SELECT id FROM p9_owners ORDER BY id LOOP
  FOR k IN 1..4 LOOP
   t:=clock_timestamp();
   a:=public.adaptive_start(u,gen_random_uuid(),banks[k],'exam');
   INSERT INTO p9_latency VALUES('exam_start',1000*extract(epoch FROM clock_timestamp()-t));
   n:=a.question_count;
   SELECT string_agg(CASE WHEN i=1 THEN '2' WHEN i%11=0 THEN '0' WHEN i%3=0 THEN '3' ELSE '1' END,'' ORDER BY i),
    decode(string_agg(lpad(to_hex(CASE WHEN i%17=0 THEN 4294967295::bigint
      WHEN k%2=0 THEN (('x'||substr(md5(u::text||':'||i),1,7))::bit(28)::int)%180000
      ELSE (i%30)*1000 END),8,'0'),'' ORDER BY i),'hex'),
    string_agg(CASE WHEN i%7=0 THEN '1' ELSE '0' END,'' ORDER BY i)::varbit
   INTO ans,times,marks FROM generate_series(1,n) i;
   seen:=repeat('1',n)::varbit;
   t:=clock_timestamp();
   a:=public.adaptive_save(u,a.id,0,ans,times,marks,seen);
   INSERT INTO p9_latency VALUES('exam_save',1000*extract(epoch FROM clock_timestamp()-t));
   t:=clock_timestamp();
   a:=public.adaptive_submit(u,a.id,a.state_version,ans,times,marks,seen);
   INSERT INTO p9_latency VALUES('exam_submit',1000*extract(epoch FROM clock_timestamp()-t));
   IF a.completed_at IS NULL OR a.answers<>ans OR a.timing<>times THEN RAISE EXCEPTION 'exam state mismatch'; END IF;
   IF k=1 THEN last_exam:=a.id; END IF;
  END LOOP;
  PERFORM public.adaptive_notebook_set(u,'p9-growth-q-1-1','keep');
  t:=clock_timestamp();
  r:=public.adaptive_attempt_revision(u,gen_random_uuid(),last_exam,'both',ARRAY[banks[1]]);
  n:=r.question_count;
  IF n<1 THEN RAISE EXCEPTION 'revision not generated'; END IF;
  r:=public.adaptive_submit(u,r.id,0,repeat('1',n),decode(repeat('ffffffff',n),'hex'),repeat('0',n)::varbit,repeat('1',n)::varbit);
  INSERT INTO p9_latency VALUES('revision_start_submit',1000*extract(epoch FROM clock_timestamp()-t));
  t:=clock_timestamp();
  a:=public.adaptive_start_selected(u,gen_random_uuid(),'p9-growth-custom','medium','custom',ARRAY[banks[1],banks[2]],2,50,30,250,ARRAY[banks[1],banks[2]]);
  j:=public.adaptive_checked_action(u,a.id,ARRAY[banks[1],banks[2]],'submit',0,repeat('1',50),decode(repeat('ffffffff',50),'hex'),repeat('0',50)::varbit,repeat('1',50)::varbit);
  IF j->>'completed_at' IS NULL THEN RAISE EXCEPTION 'custom incomplete'; END IF;
  INSERT INTO p9_latency VALUES('custom_start_submit',1000*extract(epoch FROM clock_timestamp()-t));
  t:=clock_timestamp();
  a:=public.adaptive_instant_start(u,gen_random_uuid(),'iq-p9-growth','easy',10,ARRAY[daily_bank]);
  FOR ix IN 1..8 LOOP
    j:=public.adaptive_instant_answer(u,a.id,ix-1,ix,CASE WHEN ix%3=0 THEN 2 ELSE 1 END,ARRAY[daily_bank]);
  END LOOP;
  a:=public.adaptive_instant_finish(u,a.id,8,ARRAY[daily_bank]);
  IF a.answered<>8 OR a.completed_at IS NULL THEN RAISE EXCEPTION 'daily mismatch'; END IF;
  INSERT INTO p9_latency VALUES('daily_start_8_answers_finish',1000*extract(epoch FROM clock_timestamp()-t));
  t:=clock_timestamp();
  j:=public.adaptive_student_overview(u);
  IF (j->>'schema_version')::int<>1 THEN RAISE EXCEPTION 'analytics mismatch'; END IF;
  INSERT INTO p9_latency VALUES('student_overview',1000*extract(epoch FROM clock_timestamp()-t));
 END LOOP;
END $p9_growth$;
RESET ROLE;
DO $p9_counts$
BEGIN
 IF (SELECT count(*) FROM public.adaptive_attempts a JOIN p9_owners o ON o.id=a.user_id WHERE completed_at IS NOT NULL)<>280
 OR (SELECT count(*) FROM adaptive_private.notebook_overrides n JOIN p9_owners o ON o.id=n.user_id)<>40 THEN
   RAISE EXCEPTION 'growth fixture count mismatch';
 END IF;
END $p9_counts$;
SELECT 'PHASE9_REAL_WORKLOAD_OK' AS marker,a.mode,count(*) AS attempts,sum(a.question_count) AS slots,min(a.question_count),max(a.question_count)
FROM public.adaptive_attempts a JOIN p9_owners o ON o.id=a.user_id GROUP BY a.mode ORDER BY a.mode;
SELECT 'PHASE9_REAL_GROWTH_BYTES' AS marker,b.schema_name,b.relname,b.bytes AS before_bytes,pg_total_relation_size(b.oid) AS after_bytes,
 pg_total_relation_size(b.oid)-b.bytes AS growth_bytes FROM p9_before b ORDER BY b.schema_name,b.relname;
SELECT 'PHASE9_REAL_GROWTH_TOTAL' AS marker,sum(bytes) AS before_bytes,sum(pg_total_relation_size(oid)) AS after_bytes,
 sum(pg_total_relation_size(oid)-bytes) AS growth_bytes FROM p9_before;
SELECT 'PHASE9_SQL_LATENCY' AS marker,op,count(*) AS samples,round(avg(ms),3) AS mean_ms,
 round(percentile_cont(0.5) WITHIN GROUP(ORDER BY ms)::numeric,3) AS p50_ms,
 round(percentile_cont(0.95) WITHIN GROUP(ORDER BY ms)::numeric,3) AS p95_ms
FROM p9_latency GROUP BY op ORDER BY op;
-- Use the same insertion order and index definitions in both matched layouts.
CREATE TEMP TABLE p9_compact (LIKE public.adaptive_attempts INCLUDING ALL);
CREATE TEMP TABLE p9_lean (
 id uuid PRIMARY KEY,user_id uuid NOT NULL,request_id uuid NOT NULL,bank_version_id bigint NOT NULL,
 set_id text NOT NULL,mode text NOT NULL,state_version integer NOT NULL,encoding_version smallint NOT NULL,
 question_count integer NOT NULL,detail jsonb NOT NULL,started_at timestamptz NOT NULL,
 deadline timestamptz NOT NULL,completed_at timestamptz,answered integer,correct integer,score_milli bigint,
 UNIQUE(user_id,request_id));
CREATE INDEX p9_lean_user_set ON p9_lean(user_id,set_id,completed_at DESC);
CREATE INDEX p9_lean_user_completed ON p9_lean(user_id,completed_at DESC);
INSERT INTO p9_compact SELECT a.* FROM public.adaptive_attempts a JOIN p9_owners o ON o.id=a.user_id ORDER BY a.id;
INSERT INTO p9_lean
SELECT c.id,c.user_id,c.request_id,c.bank_version_id,c.set_id,c.mode,c.state_version,c.encoding_version,c.question_count,
 p.detail,c.started_at,c.deadline,c.completed_at,c.answered,c.correct,c.score_milli
FROM p9_compact c CROSS JOIN LATERAL (
 SELECT jsonb_build_object('pick',jsonb_object_agg(i::text,substring(c.answers,i,1)::integer),
 'spent',jsonb_object_agg(i::text,nullif((get_byte(c.timing,4*(i-1))::bigint<<24)+(get_byte(c.timing,4*(i-1)+1)::bigint<<16)+(get_byte(c.timing,4*(i-1)+2)::bigint<<8)+get_byte(c.timing,4*(i-1)+3),4294967295)),
 'marked',coalesce(jsonb_agg(i ORDER BY i) FILTER(WHERE get_bit(c.marked,i-1)=1),'[]'::jsonb),
 'seen',coalesce(jsonb_agg(i ORDER BY i) FILTER(WHERE get_bit(c.seen,i-1)=1),'[]'::jsonb)) detail
 FROM generate_series(1,c.question_count) i) p ORDER BY c.id;
DO $p9_match$
BEGIN
 IF (SELECT count(*) FROM p9_compact)<>280 OR (SELECT count(*) FROM p9_lean)<>280
 OR (SELECT count(*) FROM pg_index WHERE indrelid='p9_compact'::regclass)<>(SELECT count(*) FROM pg_index WHERE indrelid='p9_lean'::regclass)
 OR EXISTS(SELECT 1 FROM p9_compact c JOIN p9_lean l USING(id) WHERE (to_jsonb(c)-ARRAY['answers','timing','marked','seen']) IS DISTINCT FROM (to_jsonb(l)-'detail'))
 OR EXISTS(SELECT 1 FROM p9_compact c JOIN p9_lean l USING(id) CROSS JOIN LATERAL generate_series(1,c.question_count) i
 WHERE substring(c.answers,i,1)::int IS DISTINCT FROM (l.detail->'pick'->>i::text)::int
 OR nullif((get_byte(c.timing,4*(i-1))::bigint<<24)+(get_byte(c.timing,4*(i-1)+1)::bigint<<16)+(get_byte(c.timing,4*(i-1)+2)::bigint<<8)+get_byte(c.timing,4*(i-1)+3),4294967295) IS DISTINCT FROM (l.detail->'spent'->>i::text)::bigint
 OR (get_bit(c.marked,i-1)=1) IS DISTINCT FROM ((l.detail->'marked') @> to_jsonb(ARRAY[i]))
 OR (get_bit(c.seen,i-1)=1) IS DISTINCT FROM ((l.detail->'seen') @> to_jsonb(ARRAY[i]))) THEN RAISE EXCEPTION 'growth matched representation differs'; END IF;
END $p9_match$;
SELECT 'PHASE9_GROWTH_MATCHED_OK' AS marker,count(*) AS attempts,sum(question_count) AS slots FROM p9_compact;
WITH s AS (SELECT pg_total_relation_size('p9_compact') AS compact,pg_total_relation_size('p9_lean') AS lean,
 (SELECT sum(pg_total_relation_size(oid)-bytes) FROM p9_before WHERE schema_name='adaptive_private') AS auxiliary_growth)
SELECT 'PHASE9_GROWTH_COMPARISON' AS marker,lean,compact,auxiliary_growth,
 round(100*(1-compact::numeric/lean),2) AS attempt_saving_pct,
 round(100*(1-(compact+auxiliary_growth)::numeric/(lean+auxiliary_growth)),2) AS illustrative_shared_growth_saving_pct FROM s;
-- Common auxiliary growth scenario is not a whole-database comparison. No new
-- legacy import load, hosted latency, network or WAL bytes measured in this increment.
\ir phase9-local-churn.sql
ROLLBACK;
SELECT 'PHASE9_GROWTH_COMPLETE' AS marker;
