-- Isolated Phase 5 candidate. Trusted server only.
BEGIN;
CREATE FUNCTION adaptive_private.attempt_current_access(p_user uuid,p_id uuid,p_public_current bigint[])
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT coalesce((SELECT CASE WHEN b.kind='custom' THEN adaptive_private.selected_access(p_user,b.id,p_public_current)
 WHEN b.kind='standard' THEN adaptive_private.allowed(p_user,b.id)
 AND adaptive_private.legacy_current_access(p_user,c.bank_id,p_public_current)
 AND EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=b.id)
 = EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=c.bank_id)
 ELSE false END
 FROM public.adaptive_attempts a JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
 LEFT JOIN adaptive_private.current_banks c ON c.set_id=b.set_id AND c.level=b.level
 WHERE a.user_id=p_user AND a.id=p_id),false);
$$;
CREATE FUNCTION public.adaptive_checked_action(p_user uuid,p_id uuid,p_public_current bigint[],p_action text,
 p_expected integer DEFAULT NULL,p_answers text DEFAULT NULL,p_timing bytea DEFAULT NULL,p_marked varbit DEFAULT NULL,p_seen varbit DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF NOT adaptive_private.attempt_current_access(p_user,p_id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 CASE p_action
 WHEN 'save' THEN RETURN to_jsonb(public.adaptive_save(p_user,p_id,p_expected,p_answers,p_timing,p_marked,p_seen));
 WHEN 'submit' THEN RETURN to_jsonb(public.adaptive_submit(p_user,p_id,p_expected,p_answers,p_timing,p_marked,p_seen));
 WHEN 'finish' THEN RETURN to_jsonb(public.adaptive_finish(p_user,p_id,p_expected));
 WHEN 'review' THEN RETURN public.adaptive_review(p_user,p_id);
 ELSE RAISE EXCEPTION 'invalid action' USING ERRCODE='22023';
 END CASE;
END $$;

-- Resolve logical choices on the trusted server. An existing request reuses
-- its original source IDs, but checks the logical settings and current access.
CREATE FUNCTION public.adaptive_start_selection(p_user uuid,p_request uuid,p_group text,p_level text,p_layout text,
 p_choices jsonb,p_primary integer,p_count integer,p_minutes integer,p_negative integer,p_public_current bigint[])
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; old_choices jsonb; c jsonb; sid text; lv text; bid bigint; ids bigint[]:=ARRAY[]::bigint[];
BEGIN
 IF p_user IS NULL OR p_request IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF jsonb_typeof(p_choices) IS DISTINCT FROM 'array' OR jsonb_array_length(p_choices) NOT BETWEEN 1 AND 24
 THEN RAISE EXCEPTION 'invalid source choices' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_request::text,0));
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
 SELECT m.source_banks,(SELECT jsonb_agg(jsonb_build_object('setId',b.set_id,'level',b.level) ORDER BY r.ord)
 FROM unnest(m.source_banks) WITH ORDINALITY r(id,ord) JOIN adaptive_private.bank_versions b ON b.id=r.id)
 INTO ids,old_choices FROM adaptive_private.selected_manifests m WHERE m.bank_id=a.bank_version_id;
 IF old_choices IS DISTINCT FROM p_choices THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='PT409'; END IF;
 ELSE
 FOR c IN SELECT value FROM jsonb_array_elements(p_choices) LOOP
 IF jsonb_typeof(c) IS DISTINCT FROM 'object' OR NOT (c ? 'setId' AND c ? 'level') OR c-'setId'-'level'<>'{}'::jsonb
 OR jsonb_typeof(c->'setId') IS DISTINCT FROM 'string' OR jsonb_typeof(c->'level') IS DISTINCT FROM 'string'
 THEN RAISE EXCEPTION 'invalid source choices' USING ERRCODE='22023'; END IF;
 sid:=c->>'setId'; lv:=c->>'level';
 IF length(sid) NOT BETWEEN 1 AND 200 OR length(lv) NOT BETWEEN 1 AND 50 OR sid !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR lv !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
 THEN RAISE EXCEPTION 'invalid source choices' USING ERRCODE='22023'; END IF;
 SELECT bank_id INTO bid FROM adaptive_private.current_banks WHERE set_id=sid AND level=lv;
 -- If not a trusted public pointer, only a canonical gated source is eligible.
 IF NOT coalesce(bid=ANY(p_public_current),false) THEN
 IF NOT EXISTS(SELECT 1 FROM public.mcq_papers m WHERE m.set_id=sid AND m.level=lv AND m.status='live' AND m.access IN ('login','paid')
 AND (m.access='login' OR EXISTS(SELECT 1 FROM public.passes p WHERE p.user_id=p_user AND p.starts_at<=now() AND p.ends_at>now()) OR EXISTS(SELECT 1 FROM public.site_access s WHERE s.free_trial_until>now())))
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 bid:=public.adaptive_sync_gated_bank(sid,lv);
 END IF;
 IF NOT coalesce(adaptive_private.legacy_current_access(p_user,bid,p_public_current),false) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 ids:=array_append(ids,bid);
 END LOOP;
 END IF;
 RETURN public.adaptive_start_selected(p_user,p_request,p_group,p_level,p_layout,ids,p_primary,p_count,p_minutes,p_negative,p_public_current);
END $$;
REVOKE ALL ON FUNCTION adaptive_private.attempt_current_access(uuid,uuid,bigint[]),public.adaptive_checked_action(uuid,uuid,bigint[],text,integer,text,bytea,varbit,varbit),public.adaptive_start_selection(uuid,uuid,text,text,text,jsonb,integer,integer,integer,integer,bigint[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION adaptive_private.attempt_current_access(uuid,uuid,bigint[]),public.adaptive_checked_action(uuid,uuid,bigint[],text,integer,text,bytea,varbit,varbit),public.adaptive_start_selection(uuid,uuid,text,text,text,jsonb,integer,integer,integer,integer,bigint[]) TO service_role;
COMMIT;
