-- UGC NET Paper 1 papers: no topic tags needed, and they follow the previous-year rules (owner, 2026-12-03)
-- --------------------------------------------------------------------------------
-- The owner uploads UGC NET Paper 1 (General Paper) previous-year papers WITHOUT topic tags: the master taxonomy has no
-- Paper 1 topics (rule 11), and the free Paper 1 paper (December 2004) is already published untagged.
-- BEFORE: every paper in mcq_papers had to carry a real topicId on every question.
-- NOW: for a set id that starts with ugc-net-paper-1- a question may have no topicId (and no periodId, which was always
-- optional). A topicId that IS given must still be a real node, so a wrong tag can never reach the build gate. Every other
-- paper still needs a real topicId on every question.
-- Also: set ids ugc-net-paper-1-<year>-... count as previous-year papers, so they get the same duplicate rules as the
-- UP PGT and UGC NET English papers (20261202120000 and 20261202140000): a repeat is the same text AND the same four options,
-- and a paper is refused only when more than half of it repeats one other paper.
-- This is the live function (20261202140000) with those two things changed. No table, policy or grant changes;
-- EXECUTE stays revoked.

create or replace function public.mcq_papers_check_body()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  qs    jsonb;
  q     jsonb;
  ids   text[];
  stems text[];
  bad   text;
  nbad  int;
  nsim  int;
  i     int;
begin
  -- A change to nothing but the status (draft <-> live) or the access (login <-> paid) does not
  -- re-read the questions: an old paper is not re-judged by rules written after it was loaded.
  if tg_op = 'UPDATE'
     and new.body = old.body and new.rev = old.rev
     and new.set_id = old.set_id and new.level = old.level then
    if new.access not in ('login', 'paid') then
      raise exception 'A paper is either login or paid. This one says access = %.', new.access;
    end if;
    new.updated_at := now();
    return new;
  end if;

  if tg_op = 'UPDATE' and new.rev < old.rev then
    raise exception 'This paper is already at rev %. A new upload must keep or raise the rev, never lower it.', old.rev;
  end if;

  if new.access not in ('login', 'paid') then
    raise exception 'A paper is either login or paid. This one says access = %.', new.access;
  end if;

  -- A new upload of a paid paper must stay paid, so a corrected file can never open a paid paper
  -- to every logged-in student by mistake. (Moving a paper from paid to login is a separate,
  -- deliberate change of the access alone, above.)
  if tg_op = 'UPDATE' and old.access = 'paid' and new.access <> 'paid' then
    raise exception 'This paper is a paid paper. A new upload of it must also be paid.';
  end if;

  qs := new.body -> 'questions';
  if jsonb_typeof(qs) <> 'array' or jsonb_array_length(qs) < 1 then
    raise exception 'The file has no list of questions.';
  end if;

  -- The file must say the same set, level and rev as the row it is saved under, so a file cannot
  -- land under the wrong name. (The old CHECK says this too; this says it in plain words first.)
  if coalesce(new.body ->> 'setId', '') <> new.set_id then
    raise exception 'The file is for set % but it is being saved as %.', coalesce(new.body ->> 'setId', '(none)'), new.set_id;
  end if;
  if coalesce(new.body ->> 'level', '') <> new.level then
    raise exception 'The file is the % level but it is being saved as %.', coalesce(new.body ->> 'level', '(none)'), new.level;
  end if;
  if coalesce(new.body ->> 'rev', '') <> new.rev::text then
    raise exception 'The file says rev % but it is being saved as rev %.', coalesce(new.body ->> 'rev', '(none)'), new.rev;
  end if;

  if coalesce(btrim(coalesce(new.body ->> 'title', new.body ->> 'setName')), '') = '' then
    raise exception 'The file has no title (setName).';
  end if;

  if (new.body ->> 'examId') is not null
     and not exists (select 1 from public.exams e where e.id = new.body ->> 'examId') then
    raise exception 'Unknown exam: %. Pick a category the site has a page for.', new.body ->> 'examId';
  end if;

  if (new.body ->> 'kind') is not null
     and (new.body ->> 'kind') not in ('mock-test', 'mcq-set') then
    raise exception 'Unknown kind: %. It must be mock-test or mcq-set.', new.body ->> 'kind';
  end if;

  -- Every question: an id, a question, exactly four different options that are not empty,
  -- the right option marked 0 to 3, and an explanation.
  for i in 0 .. jsonb_array_length(qs) - 1 loop
    q := qs -> i;
    if jsonb_typeof(q) <> 'object' then
      raise exception 'Question % is not a question.', i + 1;
    end if;
    if coalesce(btrim(q ->> 'id'), '') = '' then
      raise exception 'Question % has no id.', i + 1;
    end if;
    if coalesce(btrim(q ->> 'question'), '') = '' then
      raise exception 'Question % (%) has no question text.', i + 1, q ->> 'id';
    end if;
    if jsonb_typeof(q -> 'options') <> 'array' or jsonb_array_length(q -> 'options') <> 4 then
      raise exception 'Question % (%) must have exactly 4 options.', i + 1, q ->> 'id';
    end if;
    if exists (
      select 1 from jsonb_array_elements(q -> 'options') o
      where jsonb_typeof(o.value) <> 'string' or btrim(o.value #>> '{}') = ''
    ) then
      raise exception 'Question % (%) has an empty option.', i + 1, q ->> 'id';
    end if;
    if (select count(distinct btrim(o.value #>> '{}')) from jsonb_array_elements(q -> 'options') o) <> 4 then
      raise exception 'Question % (%) has the same option twice.', i + 1, q ->> 'id';
    end if;
    if jsonb_typeof(q -> 'correct_option_id') <> 'number'
       or coalesce(q ->> 'correct_option_id', '') !~ '^[0-3]$' then
      raise exception 'Question % (%) must mark the right option as 0, 1, 2 or 3.', i + 1, q ->> 'id';
    end if;
    if coalesce(btrim(q ->> 'explanation'), '') = '' then
      raise exception 'Question % (%) has no explanation.', i + 1, q ->> 'id';
    end if;
  end loop;

  -- Tags must be real nodes of the topic tree (rule 12).
  select count(*), string_agg(distinct coalesce(s.t, '(none)'), ', ')
    into nbad, bad
  from (select e.value ->> 'topicId' as t from jsonb_array_elements(qs) e) s
  where (new.set_id !~ '^ugc-net-paper-1-' and (s.t is null or btrim(s.t) = ''))
     or (s.t is not null and btrim(s.t) <> '' and not exists (select 1 from public.topics tp where tp.id = s.t));
  if nbad > 0 then
    raise exception '% question(s) have a topic tag that is missing or not in the topic list: %', nbad, bad;
  end if;

  select count(*), string_agg(distinct s.t, ', ')
    into nbad, bad
  from (
    select e.value ->> 'periodId' as t from jsonb_array_elements(qs) e
    where e.value ->> 'periodId' is not null and btrim(e.value ->> 'periodId') <> ''
  ) s
  where not exists (select 1 from public.topics tp where tp.id = s.t and tp.kind = 'period');
  if nbad > 0 then
    raise exception '% question(s) have a period tag that is not a period: %', nbad, bad;
  end if;

  select array_agg(e.value ->> 'id'), array_agg(btrim(e.value ->> 'question'))
    into ids, stems
  from jsonb_array_elements(qs) e;

  -- The same id twice in this file.
  select string_agg(t.x, ', ') into bad
  from (select u as x from unnest(ids) u group by u having count(*) > 1 limit 5) t;
  if bad is not null then
    raise exception 'Two questions in this file have the same id: %', bad;
  end if;

  -- The same question twice in this file.
  if new.set_id ~ '^(up-pgt-english-[0-9]{4}|ugc-net-english-[0-9]{4}-.+|ugc-net-paper-1-[0-9]{4}-.+)$' then
    -- A previous-year paper (owner, 2026-12-02): the SAME question means the same text AND the same four options
    -- (order ignored). One stem may carry many different questions ("Choose the correctly spelled word." in the UP PGT
    -- 2011 paper has six, each with its own options), so the text alone is not enough.
    select string_agg(t.stem, ' | ') into bad
    from (
      select s.stem
      from (
        select btrim(e.value ->> 'question') as stem,
               (select array_agg(btrim(x) order by btrim(x)) from jsonb_array_elements_text(e.value -> 'options') x) as opts
        from jsonb_array_elements(qs) e
      ) s
      group by s.stem, s.opts
      having count(*) > 1
      limit 3
    ) t;
    if bad is not null then
      raise exception 'The same question is in this file twice (same words and same options): %', bad;
    end if;
  else
    select string_agg(t.x, ' | ') into bad
    from (select u as x from unnest(stems) u group by u having count(*) > 1 limit 3) t;
    if bad is not null then
      raise exception 'The same question is in this file twice: %', bad;
    end if;
  end if;

  -- An id that already belongs to another paper (readers' records hang on ids: rule 12).
  select string_agg(t.x, ', ') into bad
  from (
    select distinct o.value ->> 'id' as x
    from public.mcq_papers p, jsonb_array_elements(p.body -> 'questions') o
    where (p.set_id, p.level) <> (new.set_id, new.level)
      and (o.value ->> 'id') = any (ids)
    limit 5
  ) t;
  if bad is not null then
    raise exception 'These question ids already belong to another paper: %', bad;
  end if;

  if new.set_id ~ '^(up-pgt-english-[0-9]{4}|ugc-net-english-[0-9]{4}-.+|ugc-net-paper-1-[0-9]{4}-.+)$' then
    -- A PREVIOUS-YEAR PAPER (owner, 2026-12-02). Real exam papers of different years repeat many questions (the
    -- UP PGT 2005 paper repeats 17 of the 2004 paper's questions), so the "10 at most" rule below would refuse a
    -- genuine paper. For these papers a question counts as repeated only when its text AND its four options are the
    -- same as a question of ONE other paper (option order does not matter), and the paper is refused only when MORE
    -- THAN HALF of its questions are exact repeats of that one paper: that is a copy, or a file saved under the
    -- wrong year. A question with the same text but other options is a different question and is not counted.
    select t.set_id, count(*)
      into bad, nsim
    from (
      select p.set_id, btrim(o.value ->> 'question') as stem
      from public.mcq_papers p, jsonb_array_elements(p.body -> 'questions') o
      where p.set_id <> new.set_id
        and exists (
          select 1 from jsonb_array_elements(qs) n
          where btrim(n.value ->> 'question') = btrim(o.value ->> 'question')
            and (select array_agg(btrim(x) order by btrim(x)) from jsonb_array_elements_text(n.value -> 'options') x)
              = (select array_agg(btrim(x) order by btrim(x)) from jsonb_array_elements_text(o.value -> 'options') x)
        )
      group by p.set_id, btrim(o.value ->> 'question')
    ) t
    group by t.set_id
    order by count(*) desc
    limit 1;
    if coalesce(nsim, 0) * 2 > jsonb_array_length(qs) then
      raise exception '% of the % questions in this file are exact repeats of paper % (same question, same options). That is more than half, so this looks like a copy of that paper, or a file saved under the wrong year.',
        nsim, jsonb_array_length(qs), bad;
    end if;
  else
    -- The same question already in another paper (owner, 2026-11-18). A few shared questions are normal
    -- (two exam papers do repeat a question now and then), so up to MAX_SIMILAR of them are allowed and the
    -- upload page lists them afterwards (paper_similar_questions). MORE than that means the file is a copy of
    -- another paper (or one saved under the wrong name), and that is still refused.
    select count(*), string_agg(t.x, ' | ')
      into nsim, bad
    from (
      select (min(p.set_id) || ' ' || min(o.value ->> 'id')) as x
      from public.mcq_papers p, jsonb_array_elements(p.body -> 'questions') o
      where p.set_id <> new.set_id
        and btrim(o.value ->> 'question') = any (stems)
      group by btrim(o.value ->> 'question')
    ) t;
    if nsim > 10 then
      raise exception '% questions in this file are already in another paper (up to 10 is allowed). This looks like a copy of another paper, for example: %',
        nsim, (select string_agg(x, ' | ') from (select x from regexp_split_to_table(bad, ' \| ') x limit 3) s);
    end if;
  end if;

  new.updated_at := now();
  return new;
end
$$;
revoke execute on function public.mcq_papers_check_body() from public, anon, authenticated;
