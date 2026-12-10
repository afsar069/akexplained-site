\set ON_ERROR_STOP on
-- Disposable local stack only. Benchmark actual SQL on synthetic fixtures;
-- not hosted latency, egress or a billing forecast. Roll back every change.
BEGIN;
SET LOCAL statement_timeout='120s';
CREATE TEMP TABLE p10_rank_owners AS
 SELECT g,md5('p10-benchmark-owner:'||g)::uuid AS id FROM generate_series(1,100) g;
INSERT INTO auth.users(id,created_at,last_sign_in_at)
 SELECT id,now()-interval '30 days',now() FROM p10_rank_owners;
CREATE TEMP TABLE p10_rank_templates AS
 SELECT a.*,row_number() OVER(ORDER BY a.id) AS rn
 FROM public.adaptive_attempts a WHERE a.completed_at IS NOT NULL AND a.mode IN ('exam','daily');
DO $$ BEGIN
 IF (SELECT count(*) FROM p10_rank_templates)<2 THEN RAISE EXCEPTION 'missing completed benchmark templates'; END IF;
END $$;
-- Reset only the disposable ranking fixture; transaction restores it at the end.
DELETE FROM adaptive_private.ranking_cutover;
DELETE FROM adaptive_private.legacy_answer_evidence;
DELETE FROM public.attempts;
INSERT INTO public.attempts(id,user_id,question_id,is_correct,source,answered_at)
 SELECT -400000-s.n,o.id,'p10-bench-legacy-'||((s.n/100)%110),s.n%7<>0,
 CASE WHEN s.n%3=0 THEN 'daily' ELSE 'cbt' END,now()-interval '20 days'+s.n*interval '1 second'
 FROM generate_series(1,14113) AS s(n) JOIN p10_rank_owners o ON o.g=1+(s.n-1)%100;
DO $$ DECLARE u uuid; f jsonb;
BEGIN
 FOR u IN SELECT id FROM p10_rank_owners ORDER BY g LOOP
  PERFORM adaptive_private.backfill_legacy(u);
 END LOOP;
 f:=adaptive_private.freeze_ranking_baseline();
 IF (f->>'legacy_rows')::int<>14113 THEN RAISE EXCEPTION 'legacy fixture count mismatch'; END IF;
END $$;
CREATE TEMP TABLE p10_rank_latency(stage text,variant text,ms double precision,bytes integer);
DO $$ DECLARE u uuid; t timestamptz; old jsonb; preview jsonb;
BEGIN
 FOR i IN 1..24 LOOP
  SELECT id INTO STRICT u FROM p10_rank_owners WHERE g=1+(i*7)%100;
  PERFORM set_config('request.jwt.claim.sub',u::text,true);
  t:=clock_timestamp();old:=public.leaderboard();
  INSERT INTO p10_rank_latency VALUES('baseline','legacy',1000*extract(epoch FROM clock_timestamp()-t),octet_length(old::text));
  t:=clock_timestamp();preview:=public.adaptive_ranking_preview(u);
  INSERT INTO p10_rank_latency VALUES('baseline','preview',1000*extract(epoch FROM clock_timestamp()-t),octet_length(preview::text));
  IF old->'you' IS DISTINCT FROM preview->'you' OR old->'board' IS DISTINCT FROM preview->'board'
   OR old->'total_ranked' IS DISTINCT FROM preview->'total_ranked' THEN RAISE EXCEPTION 'scaled baseline parity failed'; END IF;
 END LOOP;
END $$;
-- Clone existing genuinely server-completed payloads only to measure query
-- work under growth, not to claim 4,000 real network submissions.
CREATE TEMP TABLE p10_rank_growth AS
 SELECT s.n AS g,o.id AS owner,t.id AS template FROM generate_series(1,4000) AS s(n)
 JOIN p10_rank_owners o ON o.g=1+(s.n-1)%100
 JOIN p10_rank_templates t ON t.rn=1+((s.n-1)/100+(s.n-1)%100)% (SELECT count(*) FROM p10_rank_templates);
DO $$ DECLARE lo integer:=1; hi integer; u uuid; ts timestamptz; j jsonb; scale text;
BEGIN
 FOREACH hi IN ARRAY ARRAY[400,4000] LOOP
  INSERT INTO public.adaptive_attempts(id,user_id,request_id,bank_version_id,set_id,mode,state_version,encoding_version,question_count,
   answers,timing,marked,seen,started_at,deadline,completed_at,answered,correct,score_milli)
  SELECT md5('p10-bench-a:'||g.g)::uuid,g.owner,md5('p10-bench-r:'||g.g)::uuid,
   t.bank_version_id,t.set_id,t.mode,t.state_version,t.encoding_version,t.question_count,
   t.answers,t.timing,t.marked,t.seen,clock_timestamp(),clock_timestamp()+interval '1 day',
   clock_timestamp()+interval '1 second'+g.g*interval '1 microsecond',t.answered,t.correct,t.score_milli
  FROM p10_rank_growth g JOIN p10_rank_templates t ON t.id=g.template WHERE g.g BETWEEN lo AND hi;
  scale:=hi::text||'_attempts';
  FOR i IN 1..24 LOOP
   SELECT id INTO STRICT u FROM p10_rank_owners WHERE g=1+(i*7)%100;
   ts:=clock_timestamp();j:=public.adaptive_ranking_preview(u);
   INSERT INTO p10_rank_latency VALUES(scale,'preview',1000*extract(epoch FROM clock_timestamp()-ts),octet_length(j::text));
   IF (j->'you'->>'questions')::int<>(j->'legacy_baseline'->>'questions')::int+(j->>'certified_unique')::int-(j->>'overlap')::int
    OR (j->'you'->>'score')::int>(j->'you'->>'questions')::int OR jsonb_array_length(j->'board')<>10
   THEN RAISE EXCEPTION 'scaled ranking invariant failed'; END IF;
  END LOOP;
  RAISE NOTICE 'PHASE10_RANKING_SCALE %',jsonb_build_object('attempts',hi,'owners',100,'legacy_rows',14113,
   'question_slots',(SELECT sum(a.question_count) FROM public.adaptive_attempts a JOIN p10_rank_owners o ON o.id=a.user_id),
   'answered_slots',(SELECT sum(a.answered) FROM public.adaptive_attempts a JOIN p10_rank_owners o ON o.id=a.user_id));
  lo:=hi+1;
 END LOOP;
END $$;
SELECT 'PHASE10_RANKING_BENCHMARK' AS marker,stage,variant,count(*) AS samples,
 round(avg(ms)::numeric,3) AS mean_ms,
 round(percentile_cont(.5) WITHIN GROUP(ORDER BY ms)::numeric,3) AS p50_ms,
 round(percentile_cont(.95) WITHIN GROUP(ORDER BY ms)::numeric,3) AS p95_ms,
 round(avg(bytes)::numeric,1) AS mean_logical_response_bytes
 FROM p10_rank_latency GROUP BY stage,variant ORDER BY stage,variant;
SELECT 'PHASE10_RANKING_BENCHMARK_OK' AS marker;
ROLLBACK;
