-- Included by phase9-local-growth.sql before ROLLBACK.
-- Physical-only experiment, actual attempt DDL/indexes copied to temp relations.
-- No runtime functions, access permissions, encoding or existing tables altered.
CREATE TEMP TABLE p9_churn_final AS
SELECT md5('p9-churn-id:'||a.id||':'||g)::uuid AS id,a.user_id,
 md5('p9-churn-req:'||a.request_id||':'||g)::uuid AS request_id,a.bank_version_id,
 a.set_id,a.mode,4::integer AS state_version,a.encoding_version,a.question_count,
 a.answers,a.timing,a.marked,a.seen,a.started_at,a.deadline,a.completed_at,a.answered,a.correct,a.score_milli
FROM p9_compact a CROSS JOIN generate_series(1,5) g WHERE a.mode IN ('exam','revision');
CREATE TEMP TABLE p9_churn_metrics(fillfactor integer,stage text,rows bigint,heap_bytes bigint,index_bytes bigint,total_bytes bigint,ms numeric);
DO $p9_churn$
DECLARE ff integer; tab text; stage integer; t timestamptz; affected bigint; rid regclass; mismatch bigint; elapsed numeric;
BEGIN
 IF (SELECT count(*) FROM p9_churn_final)<>1200 THEN RAISE EXCEPTION 'wrong churn fixture'; END IF;
 FOREACH ff IN ARRAY ARRAY[100,90,80] LOOP
  tab:='p9_churn_'||ff;
  EXECUTE format('CREATE TEMP TABLE %I (LIKE public.adaptive_attempts INCLUDING ALL) WITH (fillfactor=%s)',tab,ff);
  rid:=to_regclass('pg_temp.'||tab);
  IF (SELECT count(*) FROM pg_index WHERE indrelid=rid)<>(SELECT count(*) FROM pg_index WHERE indrelid='public.adaptive_attempts'::regclass)
   THEN RAISE EXCEPTION 'index count mismatch'; END IF;
  t:=clock_timestamp();
  EXECUTE format('INSERT INTO %I SELECT id,user_id,request_id,bank_version_id,set_id,mode,0,encoding_version,question_count,
   repeat(''0'',question_count),decode(repeat(''ffffffff'',question_count),''hex''),repeat(''0'',question_count)::varbit,repeat(''0'',question_count)::varbit,
   started_at,deadline,NULL,NULL,NULL,NULL FROM p9_churn_final ORDER BY id',tab);
  GET DIAGNOSTICS affected=ROW_COUNT;
  elapsed:=1000*extract(epoch FROM clock_timestamp()-t);
  INSERT INTO p9_churn_metrics VALUES(ff,'start',affected,pg_relation_size(rid),pg_indexes_size(rid),pg_total_relation_size(rid),elapsed);
  FOR stage IN 1..3 LOOP
   t:=clock_timestamp();
   EXECUTE format('UPDATE %I a SET state_version=$1,
    answers=left(f.answers,(f.question_count*$1)/4)||repeat(''0'',f.question_count-(f.question_count*$1)/4),
    timing=substring(f.timing FROM 1 FOR 4*((f.question_count*$1)/4))||decode(repeat(''ffffffff'',f.question_count-(f.question_count*$1)/4),''hex''),
    marked=substring(f.marked FROM 1 FOR (f.question_count*$1)/4)||repeat(''0'',f.question_count-(f.question_count*$1)/4)::varbit,
    seen=substring(f.seen FROM 1 FOR (f.question_count*$1)/4)||repeat(''0'',f.question_count-(f.question_count*$1)/4)::varbit
    FROM p9_churn_final f WHERE a.id=f.id',tab) USING stage;
   GET DIAGNOSTICS affected=ROW_COUNT;
   elapsed:=1000*extract(epoch FROM clock_timestamp()-t);
   INSERT INTO p9_churn_metrics VALUES(ff,'save_'||stage,affected,pg_relation_size(rid),pg_indexes_size(rid),pg_total_relation_size(rid),elapsed);
  END LOOP;
  t:=clock_timestamp();
  EXECUTE format('UPDATE %I a SET state_version=f.state_version,answers=f.answers,timing=f.timing,marked=f.marked,seen=f.seen,
   completed_at=f.completed_at,answered=f.answered,correct=f.correct,score_milli=f.score_milli FROM p9_churn_final f WHERE a.id=f.id',tab);
  GET DIAGNOSTICS affected=ROW_COUNT;
  elapsed:=1000*extract(epoch FROM clock_timestamp()-t);
  INSERT INTO p9_churn_metrics VALUES(ff,'finish',affected,pg_relation_size(rid),pg_indexes_size(rid),pg_total_relation_size(rid),elapsed);
  EXECUTE format('SELECT count(*) FROM %I a FULL JOIN p9_churn_final f USING(id) WHERE to_jsonb(a) IS DISTINCT FROM to_jsonb(f)',tab) INTO mismatch;
  IF mismatch<>0 THEN RAISE EXCEPTION 'fillfactor variant changed final data'; END IF;
 END LOOP;
 IF EXISTS(SELECT 1 FROM p9_churn_metrics WHERE rows<>1200) THEN RAISE EXCEPTION 'missing lifecycle writes'; END IF;
END $p9_churn$;
SELECT 'PHASE9_CHURN_VARIANT' AS marker,fillfactor,stage,rows,heap_bytes,index_bytes,total_bytes,round(ms,3) AS batch_ms
 FROM p9_churn_metrics ORDER BY fillfactor DESC,CASE stage WHEN 'start' THEN 0 WHEN 'save_1' THEN 1 WHEN 'save_2' THEN 2 WHEN 'save_3' THEN 3 ELSE 4 END;
WITH results AS (
 SELECT fillfactor,max(total_bytes) FILTER(WHERE stage='start') AS start_bytes,max(total_bytes) FILTER(WHERE stage='finish') AS finish_bytes,sum(ms) AS total_ms
 FROM p9_churn_metrics GROUP BY fillfactor), base AS (SELECT * FROM results WHERE fillfactor=100)
SELECT 'PHASE9_CHURN_COMPARISON' AS marker,r.fillfactor,r.start_bytes,r.finish_bytes,
 round(100*(1-r.finish_bytes::numeric/b.finish_bytes),2) AS finish_saving_pct,round(r.total_ms,3) AS batch_ms
 FROM results r CROSS JOIN base b ORDER BY r.fillfactor DESC;
SELECT 'PHASE9_CHURN_EQUIVALENT_OK' AS marker,1200 AS attempts_per_variant,3 AS variants;
-- Single-transaction batched updates; no vacuum/WAL or concurrent network latency.
-- This is an exploratory upper-churn fixture, not a production fillfactor recommendation.
