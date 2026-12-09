-- Phase 4 catalogue candidate; isolated only, no hosted application.
BEGIN;
-- Trusted server supplies the current public bank ID obtained from its deployment
-- catalogue. NULL never authorizes free content. Gated access is checked in DB.
CREATE FUNCTION adaptive_private.legacy_current_access(p_user uuid,p_bank bigint,p_public_current bigint[])
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT EXISTS (
 SELECT 1 FROM adaptive_private.current_banks c
 JOIN adaptive_private.source_registry s ON s.set_id=c.set_id
 WHERE c.bank_id=p_bank AND adaptive_private.allowed(p_user,c.bank_id)
 AND CASE WHEN s.access='free' THEN c.bank_id=ANY(coalesce(p_public_current,ARRAY[]::bigint[]))
 AND EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources f WHERE f.bank_id=c.bank_id AND f.set_id=c.set_id AND f.level=c.level)
 ELSE EXISTS(SELECT 1 FROM adaptive_private.gated_bank_sources g
 JOIN adaptive_private.bank_versions b ON b.id=g.bank_id
 JOIN public.mcq_papers m ON m.set_id=g.set_id AND m.level=g.level
 WHERE g.bank_id=c.bank_id AND g.set_id=c.set_id AND g.level=c.level
 AND m.status='live' AND m.access=s.access AND m.rev=g.source_rev
 AND g.fingerprint=encode(sha256(convert_to(jsonb_build_object('body',m.body,'duration',b.duration_seconds,'correct',b.correct_milli,'wrong',b.wrong_milli,'access',m.access)::text,'UTF8')),'hex'))
 END
 );
$$;
-- Resolve only a unique SOURCE revision (not the internal bank revision).
-- Same source rev with multiple immutable manifests is ambiguous: refuse it.
-- Only server-owned catalogue data may be returned; no client execute.
CREATE FUNCTION public.adaptive_legacy_manifest(p_user uuid,p_set text,p_level text,p_source_rev integer,p_public_current bigint[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE bid bigint; n bigint; cb bigint; result jsonb;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 OR p_source_rev IS NULL OR p_source_rev<1 THEN RETURN NULL; END IF;
 SELECT bank_id INTO cb FROM adaptive_private.current_banks WHERE set_id=p_set AND level=p_level;
 IF NOT coalesce(adaptive_private.legacy_current_access(p_user,cb,p_public_current),false) THEN RETURN NULL; END IF;
 SELECT count(*),min(x.bank_id) INTO n,bid FROM (
 SELECT f.bank_id FROM adaptive_private.free_bank_sources f WHERE f.set_id=p_set AND f.level=p_level AND f.source_rev=p_source_rev
 UNION ALL
 SELECT g.bank_id FROM adaptive_private.gated_bank_sources g WHERE g.set_id=p_set AND g.level=p_level AND g.source_rev=p_source_rev
 ) x;
 IF n<>1 OR NOT adaptive_private.allowed(p_user,bid) THEN RETURN NULL; END IF;
 -- A former free bank cannot become a gated historical source (or vice versa).
 IF EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=bid)
 IS DISTINCT FROM EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=cb) THEN RETURN NULL; END IF;
 SELECT jsonb_build_object('setId',b.set_id,'level',b.level,'sourceRev',p_source_rev,'bankVersionId',b.id,'immutable',true,'allowed',true,
 'questions',jsonb_agg(jsonb_build_object('id',q.stable_id,'questionVersionId',q.id,'options',q.body->'options') ORDER BY refs.ord))
 INTO result FROM adaptive_private.bank_versions b CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY refs(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=refs.qid AND q.source_set=b.set_id
 WHERE b.id=bid AND b.set_id=p_set AND b.level=p_level
 GROUP BY b.id HAVING count(*)=cardinality(b.question_refs);
 RETURN result;
END $$;
-- For notebook reconciliation, return only stable identity, never an inferred
-- original revision or historical option. Denied rows expose no source/id.
CREATE FUNCTION public.adaptive_legacy_matches(p_user uuid,p_public_current bigint[])
RETURNS TABLE(legacy_id bigint,match_status text,question_id text,source_set text)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT e.legacy_id,
 CASE WHEN e.match_status<>'stable_id_only' THEN e.match_status
 WHEN a.available THEN 'accessible_stable_id_only' ELSE 'unavailable' END,
 CASE WHEN e.match_status='stable_id_only' AND a.available THEN e.question_id END,
 CASE WHEN e.match_status='stable_id_only' AND a.available THEN e.matched_source_set END
 FROM adaptive_private.legacy_question_matches e
 CROSS JOIN LATERAL (SELECT EXISTS(
 SELECT 1 FROM adaptive_private.current_banks c JOIN adaptive_private.bank_versions b ON b.id=c.bank_id
 JOIN adaptive_private.question_versions q ON q.id=ANY(b.question_refs)
 WHERE c.set_id=e.matched_source_set AND q.source_set=c.set_id AND q.stable_id=e.question_id
 AND adaptive_private.legacy_current_access(p_user,c.bank_id,p_public_current)
 ) AS available) a
 WHERE e.user_id=p_user AND EXISTS(SELECT 1 FROM auth.users u WHERE u.id=p_user)
 ORDER BY e.legacy_id;
$$;
REVOKE ALL ON FUNCTION adaptive_private.legacy_current_access(uuid,bigint,bigint[]),public.adaptive_legacy_manifest(uuid,text,text,integer,bigint[]),public.adaptive_legacy_matches(uuid,bigint[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION adaptive_private.legacy_current_access(uuid,bigint,bigint[]),public.adaptive_legacy_manifest(uuid,text,text,integer,bigint[]),public.adaptive_legacy_matches(uuid,bigint[]) TO service_role;
COMMIT;
