\set ON_ERROR_STOP on
-- ISOLATED PostgreSQL only. No external credentials or live data.
-- Fresh disposable database; every relation is session-local.
BEGIN;
SET LOCAL statement_timeout = '120s';
CREATE TEMP TABLE fixture AS
WITH runs AS (
  SELECT r, (ARRAY[50,90,100,150])[1+(r%4)] AS n, r%5=0 AS custom,
         r%7=0 AS revision, r%3=0 AS repetitive, 1+(r%8) AS bank
  FROM generate_series(1,4000) r
), slots AS (
  SELECT r.*, i,
      CASE WHEN custom THEN 1+((i-1+r)%n) ELSE i END AS pos,
      CASE WHEN repetitive THEN i%5 ELSE (('x'||substr(md5(r||':'||i||':answer'),1,7))::bit(28)::int)%5 END AS answer,
      CASE WHEN i%17=0 THEN 4294967295::bigint WHEN repetitive THEN 1000*(i%30)
        ELSE (('x'||substr(md5(r||':'||i||':time'),1,7))::bit(28)::int)%180000 END AS ms,
      i%11=0 AS marked, i%13<>0 AS seen
  FROM runs r CROSS JOIN LATERAL generate_series(1,n) i
), aggregates AS (
 SELECT r,n,custom,revision,repetitive,bank,
  jsonb_build_object('pick',jsonb_object_agg(i::text,answer),'spent',jsonb_object_agg(i::text,CASE WHEN ms=4294967295 THEN NULL ELSE ms END),
    'marked',coalesce(jsonb_agg(i ORDER BY i) FILTER(WHERE marked),'[]'::jsonb),
    'seen',coalesce(jsonb_agg(i ORDER BY i) FILTER(WHERE seen),'[]'::jsonb),
    'questionIds',CASE WHEN custom THEN jsonb_agg('qv-'||(bank*1000+pos)::text ORDER BY i) END) AS detail,
  string_agg(answer::text,'' ORDER BY i) AS answers,
  decode(string_agg(lpad(to_hex(ms),8,'0'),'' ORDER BY i),'hex') AS timing,
  string_agg(marked::int::text,'' ORDER BY i)::varbit AS marked_mask,
  string_agg(seen::int::text,'' ORDER BY i)::varbit AS seen_mask,
  CASE WHEN custom THEN decode(string_agg(lpad(to_hex(bank*1000+pos),8,'0'),'' ORDER BY i),'hex') END AS refs,
  count(*) FILTER(WHERE answer>0)::smallint AS answered,
  count(*) FILTER(WHERE answer=1)::smallint AS correct
 FROM slots GROUP BY r,n,custom,revision,repetitive,bank
)
SELECT *, md5('attempt:'||r)::uuid AS id, md5('user:'||(r%101))::uuid AS owner_id,
  md5('submission:'||r)::uuid AS submission_id,
  timestamptz '2026-01-01 00:00:00+00'+r*interval '1 minute' AS completed_at
FROM aggregates;
CREATE TEMP TABLE lean (
 id uuid PRIMARY KEY, owner_id uuid NOT NULL, submission_id uuid NOT NULL, bank_version integer NOT NULL,
 question_count smallint NOT NULL, custom boolean NOT NULL, revision boolean NOT NULL,
 completed_at timestamptz NOT NULL, answered smallint NOT NULL, correct smallint NOT NULL,
 encoding_version smallint NOT NULL, detail jsonb NOT NULL, UNIQUE(owner_id,submission_id)
);
CREATE TEMP TABLE compact (
 id uuid PRIMARY KEY, owner_id uuid NOT NULL, submission_id uuid NOT NULL, bank_version integer NOT NULL,
 question_count smallint NOT NULL, custom boolean NOT NULL, revision boolean NOT NULL,
 completed_at timestamptz NOT NULL, answered smallint NOT NULL, correct smallint NOT NULL,
 encoding_version smallint NOT NULL, answers text NOT NULL, timing bytea NOT NULL,
 marked varbit NOT NULL, seen varbit NOT NULL, refs bytea, UNIQUE(owner_id,submission_id)
);
INSERT INTO lean SELECT id,owner_id,submission_id,bank,n,custom,revision,completed_at,answered,correct,1,detail FROM fixture ORDER BY r;
INSERT INTO compact SELECT id,owner_id,submission_id,bank,n,custom,revision,completed_at,answered,correct,1,answers,timing,marked_mask,seen_mask,refs FROM fixture ORDER BY r;
CREATE INDEX lean_owner_bank_completed ON lean(owner_id,bank_version,completed_at DESC);
CREATE INDEX lean_owner_completed ON lean(owner_id,completed_at DESC);
CREATE INDEX compact_owner_bank_completed ON compact(owner_id,bank_version,completed_at DESC);
CREATE INDEX compact_owner_completed ON compact(owner_id,completed_at DESC);
-- Same shared version references and sparse override/legacy metadata for both formats.
CREATE TEMP TABLE shared_versions (version_id integer PRIMARY KEY, bank_version integer NOT NULL, content jsonb NOT NULL);
INSERT INTO shared_versions SELECT b*1000+i,b,jsonb_build_object('id','qv-'||(b*1000+i),'stem','Synthetic '||md5(b||':'||i),'options',jsonb_build_array('A','B','C','D'),'key',1,'revision',b%2) FROM generate_series(1,8) b CROSS JOIN generate_series(1,150) i;
CREATE INDEX shared_bank ON shared_versions(bank_version);
CREATE TEMP TABLE notebook_override(owner_id uuid NOT NULL,question_version_id integer NOT NULL,action smallint NOT NULL,changed_at timestamptz NOT NULL,PRIMARY KEY(owner_id,question_version_id));
INSERT INTO notebook_override SELECT md5('user:'||(r%101))::uuid,1001+(r%150),r%2,timestamptz '2026-01-01 00:00:00+00'+r*interval '1 minute' FROM generate_series(1,1000) r ON CONFLICT DO NOTHING;
CREATE TEMP TABLE legacy_import (owner_id uuid NOT NULL,source_id bigint NOT NULL,flags smallint NOT NULL,attempt_id uuid,PRIMARY KEY(owner_id,source_id));
INSERT INTO legacy_import SELECT owner_id,r,3,id FROM fixture WHERE r%10=0;
-- Exact roundtrip comparison against the equivalent JSON payload for every slot.
DO $$
BEGIN
 IF (SELECT count(*) FROM compact) <> 4000 OR (SELECT count(*) FROM lean) <> 4000 THEN RAISE EXCEPTION 'unexpected row count'; END IF;
 IF EXISTS (
  SELECT 1 FROM compact c JOIN lean l USING(id)
  CROSS JOIN LATERAL generate_series(1,c.question_count::int) i
  CROSS JOIN LATERAL (SELECT (get_byte(c.timing,4*(i-1))::bigint<<24)+(get_byte(c.timing,4*(i-1)+1)::bigint<<16)+(get_byte(c.timing,4*(i-1)+2)::bigint<<8)+get_byte(c.timing,4*(i-1)+3) ms) t
  WHERE substring(c.answers,i,1)::int IS DISTINCT FROM (l.detail->'pick'->>i::text)::int
     OR nullif(t.ms,4294967295) IS DISTINCT FROM (l.detail->'spent'->>i::text)::bigint
     OR (get_bit(c.marked,i-1)=1) IS DISTINCT FROM ((l.detail->'marked') @> to_jsonb(ARRAY[i]))
     OR (get_bit(c.seen,i-1)=1) IS DISTINCT FROM ((l.detail->'seen') @> to_jsonb(ARRAY[i]))
     OR CASE WHEN c.custom THEN 'qv-'||((get_byte(c.refs,4*(i-1))::bigint<<24)+(get_byte(c.refs,4*(i-1)+1)::bigint<<16)+(get_byte(c.refs,4*(i-1)+2)::bigint<<8)+get_byte(c.refs,4*(i-1)+3)) IS DISTINCT FROM (l.detail->'questionIds'->>(i-1)) ELSE c.refs IS NOT NULL END
 ) THEN RAISE EXCEPTION 'roundtrip mismatch'; END IF;
END $$;
SELECT 'ROUNDTRIP_OK' AS check_result, count(*) AS attempts, sum(question_count) AS slots FROM compact;
SELECT relname, pg_relation_size(oid) AS heap_bytes,pg_indexes_size(oid) AS index_bytes,pg_total_relation_size(oid) AS total_bytes FROM pg_class WHERE oid IN ('lean'::regclass,'compact'::regclass,'shared_versions'::regclass,'notebook_override'::regclass,'legacy_import'::regclass) ORDER BY relname;
WITH s AS (SELECT pg_total_relation_size('lean') l,pg_total_relation_size('compact') c,pg_total_relation_size('shared_versions')+pg_total_relation_size('notebook_override')+pg_total_relation_size('legacy_import') shared)
SELECT l AS lean_bytes,c AS compact_bytes,shared AS shared_overhead_bytes,round(100*(1-c::numeric/l),2) AS attempt_saving_pct,round(100*(1-(c+shared)::numeric/(l+shared)),2) AS combined_saving_pct FROM s;
-- Additional design-level compatibility and rollback assertions; run after size measurement.
-- Legacy unknown fields are kept in a separate recovery record, never coerced to zero.
CREATE TEMP TABLE recovery_event (
 owner_id uuid NOT NULL, source_id bigint NOT NULL, question_version_id integer NOT NULL,
 was_correct boolean NOT NULL, selected_option integer, elapsed_ms bigint, attempt_id uuid,
 PRIMARY KEY(owner_id,source_id),
 CHECK(selected_option IS NULL OR selected_option BETWEEN 1 AND 4),
 CHECK(elapsed_ms IS NULL OR elapsed_ms >= 0)
);
INSERT INTO recovery_event VALUES (md5('legacy-user')::uuid,1,1001,false,NULL,NULL,NULL);
INSERT INTO recovery_event VALUES (md5('legacy-user')::uuid,1,1001,false,NULL,NULL,NULL) ON CONFLICT DO NOTHING;
DO $$
BEGIN
 IF (SELECT count(*) FROM recovery_event)<>1 OR NOT EXISTS (
  SELECT 1 FROM recovery_event WHERE NOT was_correct AND selected_option IS NULL AND elapsed_ms IS NULL AND attempt_id IS NULL
 ) THEN RAISE EXCEPTION 'legacy replay or unknown field mismatch'; END IF;
END $$;
-- Test version coexistence: correction has new identity, old answer and key remain resolvable.
INSERT INTO shared_versions VALUES (9001,9,'{"id":"qv-1001","stem":"Synthetic corrected","options":["D","C","B","A"],"key":4,"revision":2}');
DO $$
BEGIN
 IF (SELECT content->>'key' FROM shared_versions WHERE version_id=1001)<>'1'
 OR (SELECT content->>'key' FROM shared_versions WHERE version_id=9001)<>'4'
 OR (SELECT content->'options'->>0 FROM shared_versions WHERE version_id=1001)<>'A'
 OR (SELECT content->'options'->>0 FROM shared_versions WHERE version_id=9001)<>'D'
 THEN RAISE EXCEPTION 'historical option/key mismatch'; END IF;
END $$;
-- Simulate a failed new-system write inside a savepoint; legacy source remains intact.
SAVEPOINT failed_cutover;
INSERT INTO compact SELECT md5('rollback-test')::uuid,owner_id,md5('rollback-submission')::uuid,bank_version,question_count,custom,revision,completed_at,answered,correct,encoding_version,answers,timing,marked,seen,refs FROM compact LIMIT 1;
ROLLBACK TO SAVEPOINT failed_cutover;
DO $$
BEGIN
 IF (SELECT count(*) FROM compact)<>4000 OR (SELECT count(*) FROM lean)<>4000
 OR (SELECT count(*) FROM recovery_event)<>1
 THEN RAISE EXCEPTION 'rollback failed'; END IF;
END $$;
SELECT 'LEGACY_VERSION_ROLLBACK_OK' AS check_result;
ROLLBACK;
