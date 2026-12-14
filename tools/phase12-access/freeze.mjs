// Final approved preparation transaction. Never enables adaptive writes.
import {reconcileSql} from './maintenance.mjs';
import {paritySql} from './parity.mjs';

export const freezeSql=`BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='45s';
SELECT pg_advisory_xact_lock(hashtextextended('adaptive-legacy-maintenance-v1',0));
LOCK TABLE public.attempts,public.quiz_runs,public.latest_cbt_results IN SHARE MODE;
LOCK TABLE adaptive_private.legacy_answer_evidence,adaptive_private.legacy_run_evidence,
 adaptive_private.legacy_result_evidence IN SHARE ROW EXCLUSIVE MODE;
DO $phase12_freeze$
DECLARE snapshots bigint; mismatches bigint;
BEGIN
 IF current_user<>'postgres' OR NOT (
   SELECT count(*)=48 AND bool_and(cardinality(statements)>0)
    AND encode(sha256(convert_to(string_agg(version,',' order by version),'UTF8')),'hex')=
      'cab1fb225f842049da64f1cb0a0662cc4aa502f3fc1994e353da4b3607afd5ff'
   FROM supabase_migrations.schema_migrations
 ) THEN RAISE EXCEPTION 'operator or ledger changed'; END IF;
 IF NOT (
  SELECT encode(sha256(convert_to(string_agg(pg_get_functiondef(oid),'' order by proname collate "C"),'UTF8')),'hex')=
   '3a3261e2f1eb0cc9e73e9913979a4144098c44b540170db58f565d8f86dfa8bd'
  FROM pg_proc WHERE pronamespace='adaptive_private'::regnamespace
    OR (pronamespace='public'::regnamespace AND proname LIKE 'adaptive%')
 ) OR md5(pg_get_functiondef('public.leaderboard()'::regprocedure))<>'8c095baa82af73e12d3f3e7349286668'
 THEN RAISE EXCEPTION 'candidate changed'; END IF;
 IF NOT (SELECT count(*)=1 AND bool_and(singleton AND NOT writes_enabled AND activated_at IS NULL)
  FROM adaptive_private.release_control) OR EXISTS(SELECT FROM adaptive_private.ranking_cutover)
  OR EXISTS(SELECT FROM public.adaptive_attempts)
 THEN RAISE EXCEPTION 'unexpected release state'; END IF;
 IF NOT (SELECT count(*)=3 AND bool_and(missing=0 AND conflicts=0 AND retained>=source)
  FROM (${reconcileSql}) inventory)
 THEN RAISE EXCEPTION 'history is not reconciled'; END IF;
 PERFORM adaptive_private.freeze_ranking_baseline();
 IF NOT (SELECT count(*)=1 AND bool_and(legacy_rows=(SELECT count(*) FROM public.attempts))
  FROM adaptive_private.ranking_cutover)
 THEN RAISE EXCEPTION 'freeze inventory mismatch'; END IF;
 IF (SELECT count(*) FROM adaptive_private.legacy_answer_evidence WHERE ranking_baseline)<>
  (SELECT count(*) FROM public.attempts)
 THEN RAISE EXCEPTION 'baseline count mismatch'; END IF;
 SELECT p.snapshots,p.mismatches INTO snapshots,mismatches FROM (${paritySql(true)}) p;
 IF snapshots<1 OR mismatches<>0 THEN RAISE EXCEPTION 'same-snapshot leaderboard mismatch'; END IF;
 IF NOT (SELECT count(*)=1 AND bool_and(NOT writes_enabled AND activated_at IS NULL)
  FROM adaptive_private.release_control)
 THEN RAISE EXCEPTION 'write pause changed'; END IF;
END $phase12_freeze$;
COMMIT;`;
