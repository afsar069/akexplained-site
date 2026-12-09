-- Phase 6 initial isolated candidate. Never apply to hosted production.
-- Derive mistakes from immutable completed attempts, not client claims.
BEGIN;
CREATE TABLE adaptive_private.notebook_overrides (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 stable_id text NOT NULL CHECK(length(stable_id) BETWEEN 1 AND 300),
 disposition text NOT NULL CHECK(disposition IN ('keep','removed')),
 PRIMARY KEY(user_id,stable_id)
);
ALTER TABLE adaptive_private.notebook_overrides ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.notebook_overrides FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,INSERT,UPDATE,DELETE ON adaptive_private.notebook_overrides TO service_role;

-- One logical question per stable identity, even if its historical version changes.
-- A wrong answer is a nonzero slot different from the original immutable key.
-- Only metadata is returned; no text, correct key, explanation or selected answer.
CREATE FUNCTION adaptive_private.notebook_mistakes(p_user uuid,p_source text)
RETURNS TABLE(stable_id text,source_set text,wrong_count bigint,last_wrong timestamptz)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT q.stable_id,q.source_set,count(*),max(a.completed_at)
 FROM public.adaptive_attempts a
 JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
 CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=r.qid
 WHERE a.user_id=p_user AND a.completed_at IS NOT NULL
 AND (p_source IS NULL OR q.source_set=p_source)
 AND substring(a.answers,r.ord::integer,1)<>'0'
 AND substring(a.answers,r.ord::integer,1)::integer<>q.correct_slot
 GROUP BY q.stable_id,q.source_set;
$$;
CREATE FUNCTION public.adaptive_notebook(p_user uuid,p_source text,p_state text,p_after text,p_limit integer)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE items jsonb;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR p_state IS NULL
 OR p_state NOT IN ('active','removed','all','keep')
 OR (p_source IS NOT NULL AND length(p_source) NOT BETWEEN 1 AND 200)
 OR (p_after IS NOT NULL AND length(p_after) NOT BETWEEN 1 AND 300)
 THEN RAISE EXCEPTION 'invalid notebook query' USING ERRCODE='22023'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.stable_id),'[]'::jsonb) INTO items
 FROM (
 SELECT m.stable_id,m.source_set,m.wrong_count,m.last_wrong,
 coalesce(o.disposition,'auto') AS disposition
 FROM adaptive_private.notebook_mistakes(p_user,p_source) m
 LEFT JOIN adaptive_private.notebook_overrides o ON o.user_id=p_user AND o.stable_id=m.stable_id
 WHERE (p_after IS NULL OR m.stable_id>p_after)
 AND (p_state='all' OR (p_state='active' AND o.disposition IS DISTINCT FROM 'removed')
 OR (p_state='removed' AND o.disposition='removed') OR (p_state='keep' AND o.disposition='keep'))
 ORDER BY m.stable_id LIMIT p_limit
 ) x;
 RETURN jsonb_build_object('items',items,'next_cursor',CASE WHEN jsonb_array_length(items)=p_limit THEN items->(p_limit-1)->>'stable_id' END);
END $$;
-- Explicit manual choices persist across future mistakes. Restore clears the
-- override, returning the item to automatic membership. Never delete history.
CREATE FUNCTION public.adaptive_notebook_set(p_user uuid,p_stable text,p_action text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_stable IS NULL OR length(p_stable) NOT BETWEEN 1 AND 300 OR p_action IS NULL
 OR p_action NOT IN ('keep','remove','restore')
 THEN RAISE EXCEPTION 'invalid notebook action' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM adaptive_private.notebook_mistakes(p_user,NULL) m WHERE m.stable_id=p_stable)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_action='restore' THEN
 DELETE FROM adaptive_private.notebook_overrides WHERE user_id=p_user AND stable_id=p_stable;
 ELSE
 INSERT INTO adaptive_private.notebook_overrides(user_id,stable_id,disposition)
 VALUES(p_user,p_stable,CASE WHEN p_action='remove' THEN 'removed' ELSE 'keep' END)
 ON CONFLICT(user_id,stable_id) DO UPDATE SET disposition=excluded.disposition;
 END IF;
 RETURN jsonb_build_object('stable_id',p_stable,'disposition',CASE p_action WHEN 'restore' THEN 'auto' WHEN 'remove' THEN 'removed' ELSE 'keep' END);
END $$;
REVOKE ALL ON FUNCTION adaptive_private.notebook_mistakes(uuid,text),public.adaptive_notebook(uuid,text,text,text,integer),public.adaptive_notebook_set(uuid,text,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION adaptive_private.notebook_mistakes(uuid,text),public.adaptive_notebook(uuid,text,text,text,integer),public.adaptive_notebook_set(uuid,text,text) TO service_role;
COMMIT;
