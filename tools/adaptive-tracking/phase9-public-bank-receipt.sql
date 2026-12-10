-- Phase 9 exploratory local-only candidate; no hosted migration.
-- Receipts are trusted server-side optimisation hints, never user authorization.
BEGIN;
CREATE FUNCTION public.adaptive_publish_free_bank_receipt(p_body jsonb,p_kind text,p_duration integer,p_correct integer,p_wrong integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $p9_receipt$
DECLARE bid bigint; fp text;
BEGIN
 bid:=public.adaptive_publish_free_bank(p_body,p_kind,p_duration,p_correct,p_wrong);
 SELECT f.fingerprint INTO STRICT fp FROM adaptive_private.free_bank_sources f WHERE f.bank_id=bid;
 RETURN jsonb_build_object('bank_id',bid,'fingerprint',fp);
END $p9_receipt$;
CREATE FUNCTION public.adaptive_confirm_free_bank_receipt(p_set text,p_level text,p_bank bigint,p_fingerprint text)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $p9_confirm$
 SELECT coalesce(
 p_bank>0 AND p_fingerprint ~ '^[0-9a-f]{64}$'
 AND EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources f
 JOIN adaptive_private.current_banks c ON c.bank_id=f.bank_id AND c.set_id=f.set_id AND c.level=f.level
 JOIN adaptive_private.source_registry s ON s.set_id=f.set_id
 WHERE f.bank_id=p_bank AND f.set_id=p_set AND f.level=p_level AND f.fingerprint=p_fingerprint
 AND s.access='free' AND s.live)
 AND NOT EXISTS(SELECT 1 FROM public.mcq_papers m WHERE m.set_id=p_set)
 AND adaptive_private.passages_complete(p_bank),false);
$p9_confirm$;
REVOKE ALL ON FUNCTION public.adaptive_publish_free_bank_receipt(jsonb,text,integer,integer,integer),public.adaptive_confirm_free_bank_receipt(text,text,bigint,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_publish_free_bank_receipt(jsonb,text,integer,integer,integer),public.adaptive_confirm_free_bank_receipt(text,text,bigint,text) TO service_role;
COMMIT;
