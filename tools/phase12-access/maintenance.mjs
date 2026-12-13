// Approved data maintenance only. No migration, flag change or activation.
export function batchSql(cursor,dryRun) {
  if(cursor!==null && !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(cursor)) throw new Error('CURSOR');
  if(typeof dryRun!=='boolean') throw new Error('EXPLICIT_MODE');
  const after=cursor===null?'NULL':"'"+cursor+"'::uuid";
  const status=dryRun?'preview':'applied';
  return `WITH safe AS MATERIALIZED (
    SELECT count(*)=1 and bool_and(singleton and not writes_enabled and activated_at is null)
      AS ok
    FROM adaptive_private.release_control
  ), batch AS MATERIALIZED (
    SELECT CASE WHEN safe.ok THEN adaptive_private.legacy_batch(${after},50,${dryRun})
      ELSE jsonb_build_object('blocked',true) END AS body FROM safe
  ) SELECT body, 1 / CASE WHEN
    (body->>'dry_run')::boolean IS NOT DISTINCT FROM ${dryRun}
    and jsonb_typeof(body->'accounts')='array'
    and jsonb_array_length(body->'accounts')<=50
    and not exists(select from jsonb_array_elements(body->'accounts') a
      where a->>'status' is distinct from '${status}'
       or (a->'inventory'->'answers'->>'conflicts')::bigint is distinct from 0::bigint
       or (a->'inventory'->'runs'->>'conflicts')::bigint is distinct from 0::bigint
       or (a->'inventory'->'results'->>'conflicts')::bigint is distinct from 0::bigint)
    THEN 1 ELSE 0 END AS checked FROM batch`;
}

export function inspectBatch(row,cursor,dryRun) {
  const b=row.body;
  if(row.checked!==1 || b.dry_run!==dryRun || !Array.isArray(b.accounts) || b.accounts.length>50)
    throw new Error('BATCH_SHAPE');
  const out={accounts:b.accounts.length,source:{answers:0,runs:0,results:0},missing:{answers:0,runs:0,results:0},
    added:{answers:0,runs:0,results:0},preserved:{answers:0,runs:0,results:0}};
  let previous=cursor;
  for(const account of b.accounts) {
    if(!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(account.user_id)
      || (previous!==null && account.user_id<=previous) || account.status!==(dryRun?'preview':'applied'))
      throw new Error('BATCH_ORDER_OR_STATUS');
    previous=account.user_id;
    for(const kind of ['answers','runs','results']) {
      const value=account.inventory[kind];
      for(const key of ['source','missing','conflicts','preserved_only']) {
        if(!Number.isSafeInteger(value[key]) || value[key]<0) throw new Error('INVENTORY');
      }
      if(value.conflicts!==0 || value.missing>value.source) throw new Error('CONFLICT_OR_INVENTORY');
      out.source[kind]+=value.source;
      out.missing[kind]+=value.missing;
      out.preserved[kind]+=value.preserved_only;
      if(!dryRun) {
        const added=account.added[kind+'_added'];
        if(!Number.isSafeInteger(added)||added<0) throw new Error('ADDED_COUNT');
        out.added[kind]+=added;
      }
    }
  }
  if(b.may_have_more!==(b.accounts.length===50) ||
    b.next_cursor!==(b.may_have_more?previous:null)) throw new Error('BATCH_CURSOR');
  return {cursor:b.next_cursor,more:b.may_have_more,summary:out};
}

export const reconcileSql=`
select 'answers' as kind,count(*) as source,
 count(*) filter(where e.legacy_id is null) as missing,
 count(*) filter(where e.legacy_id is not null and
  row(s.user_id,s.question_id,s.topic_id,s.period_id,s.is_correct,s.source,s.answered_at)
  is distinct from row(e.user_id,e.question_id,e.topic_id,e.period_id,e.is_correct,e.source,e.answered_at)) as conflicts,
 (select count(*) from adaptive_private.legacy_answer_evidence) as retained
from public.attempts s left join adaptive_private.legacy_answer_evidence e on e.legacy_id=s.id
union all
select 'runs',count(*),count(*) filter(where e.legacy_id is null),
 count(*) filter(where e.legacy_id is not null and
  row(s.user_id,s.source,s.bank_id,s.level,s.total_questions,s.answered,s.correct,s.completed_at)
  is distinct from row(e.user_id,e.source,e.bank_id,e.level,e.total_questions,e.answered,e.correct,e.completed_at)),
 (select count(*) from adaptive_private.legacy_run_evidence)
from public.quiz_runs s left join adaptive_private.legacy_run_evidence e on e.legacy_id=s.id
union all
select 'results',count(*),count(*) filter(where e.user_id is null),
 count(*) filter(where e.user_id is not null and
  row(s.set_id,s.test_url,s.review_url,s.state) is distinct from row(e.set_id,e.test_url,e.review_url,e.state)),
 (select count(*) from adaptive_private.legacy_result_evidence)
from public.latest_cbt_results s left join adaptive_private.legacy_result_evidence e
 on e.user_id=s.user_id and e.ended_at=s.ended_at`;
