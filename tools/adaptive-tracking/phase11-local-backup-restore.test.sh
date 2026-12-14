#!/usr/bin/env bash
# Disposable synthetic stack only. Never call this against production.
set -euo pipefail
case "${DB_URL:-}" in postgresql://*127.0.0.1:*|postgresql://*localhost:*) ;; *) echo "Refusing non-loopback DB"; exit 1;; esac
: "${GITHUB_RUN_ID:?}" "${GITHUB_RUN_ATTEMPT:?}" "${RUNNER_TEMP:?}"
container="supabase_db_adaptive-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"
[[ "$(docker inspect -f '{{.State.Running}}' "$container")" == true ]]
# Use the disposable container's own password without reading or logging it.
# Fail immediately rather than leaving a password prompt hanging in CI.
dbexec(){ docker exec -i "$container" sh -c 'export PGPASSWORD="${POSTGRES_PASSWORD:?missing local database password}"; exec "$@"' sh "$@"; }
dbexec pg_dump --version
umask 077
root="$(mktemp -d "$RUNNER_TEMP/phase11-backup.XXXXXX")"
target="phase11_restore_${GITHUB_RUN_ID}_${GITHUB_RUN_ATTEMPT}"
[[ "$target" =~ ^phase11_restore_[0-9]+_[0-9]+$ ]]
cleanup() {
 dbexec dropdb -w -U supabase_admin --if-exists "$target" >/dev/null 2>&1 || true
 docker exec "$container" rm -f -- "/tmp/$target.restore.list" >/dev/null 2>&1 || true
 rm -rf -- "$root"
}
trap cleanup EXIT
mkdir -p "$root/original/storage/synthetic" "$root/original/edge-functions/synthetic" "$root/recovered"
# A full custom archive of the synthetic local PostgreSQL database is used
# here, not an unsupported claim of a hosted provider-managed backup.
dbexec pg_dump -w -U supabase_admin -d postgres -Fc > "$root/original/local-restore.dump"
test -s "$root/original/local-restore.dump"
# Capture exact namespace owners in the sealed archive. Provider-managed
# namespaces may be absent from the schema-creation TOC.
dbexec psql -w -U supabase_admin -d postgres -X -At -v ON_ERROR_STOP=1 <<'SQL' > "$root/original/restore-namespaces.sql"
SELECT format('CREATE SCHEMA IF NOT EXISTS %I AUTHORIZATION %I; ALTER SCHEMA %I OWNER TO %I;',nspname,pg_get_userbyid(nspowner),nspname,pg_get_userbyid(nspowner))
FROM pg_namespace WHERE nspname IN ('public','adaptive_private','auth','storage','supabase_migrations','extensions') ORDER BY nspname;
SQL
test "$(wc -l < "$root/original/restore-namespaces.sql")" -eq 6
dbexec pg_dumpall -w -U supabase_admin --roles-only --no-role-passwords > "$root/original/roles.sql"
dbexec pg_dump -w -U supabase_admin -d postgres --schema-only --schema=public --schema=adaptive_private > "$root/original/schema.sql"
dbexec pg_dump -w -U supabase_admin -d postgres --data-only --schema=public --schema=adaptive_private > "$root/original/data.sql"
dbexec pg_dump -w -U supabase_admin -d postgres --schema-only --schema=supabase_migrations > "$root/original/history_schema.sql"
dbexec pg_dump -w -U supabase_admin -d postgres --data-only --schema=supabase_migrations > "$root/original/history_data.sql"
# The archive already covers auth/storage schema. This explicit synthetic note
# is NOT a production auth/storage diff.
printf '%s\n' '-- Synthetic rehearsal only: managed schema included in custom archive.' > "$root/original/auth-storage-changes.sql"
printf '%s' 'synthetic file only' > "$root/original/storage/synthetic/example.txt"
printf '%s\n' '{"expectedCount":1,"objects":[{"path":"storage/synthetic/example.txt","bytes":19}]}' > "$root/original/storage-index.json"
printf '%s\n' '// Synthetic source only' > "$root/original/edge-functions/synthetic/index.ts"
printf '%s\n' '{"edgeFunctions":["synthetic"],"auth":"recorded","storagePolicies":"recorded","extensions":"recorded","realtime":"recorded","paymentWebhooks":"recorded","deployment":"recorded","secretsRecovery":"recorded","restoreTarget":"recorded"}' > "$root/original/configuration-checklist.json"
node tools/adaptive-tracking/phase11-backup-manifest.mjs seal "$root/original"
node tools/adaptive-tracking/phase11-backup-manifest.mjs verify "$root/original"
# Encrypt using a fresh synthetic passphrase via stdin (not command-line
# arguments or logs), decrypt into separate directory, verify exact hashes.
openssl rand -hex 32 > "$root/key"
tar -C "$root/original" -cf "$root/plain.tar" .
gpg --batch --yes --pinentry-mode loopback --passphrase-file "$root/key" --cipher-algo AES256 --symmetric -o "$root/backup.tar.gpg" "$root/plain.tar"
gpg --batch --yes --pinentry-mode loopback --passphrase-file "$root/key" --decrypt -o "$root/recovered.tar" "$root/backup.tar.gpg"
tar -xf "$root/recovered.tar" -C "$root/recovered"
node tools/adaptive-tracking/phase11-backup-manifest.mjs verify "$root/recovered"
printf x >> "$root/recovered/storage/synthetic/example.txt"
if node tools/adaptive-tracking/phase11-backup-manifest.mjs verify "$root/recovered"; then echo "Tamper accepted"; exit 1; fi
tar -xf "$root/recovered.tar" -C "$root/recovered"
node tools/adaptive-tracking/phase11-backup-manifest.mjs verify "$root/recovered"
echo PHASE11_ENCRYPTED_BACKUP_INTEGRITY_OK
# Same local cluster, separate database, no production host and no API route.
# Supabase-managed extension/role compatibility must be independently tested
# with the actual owner backup later. Restore fails closed on any error.
dbexec createdb -w -U supabase_admin -T template0 "$target"
# Provider-managed GraphQL objects are provisioned by Supabase, not by
# restoring a raw archive into an empty generic database. Keep the complete
# archive encrypted; rehearse the application/managed data schemas separately.
# This is a scoped database restore check, not a full provider service restore.
# Restore prerequisite namespaces from the integrity-verified archive.
dbexec psql -w -U supabase_admin -d "$target" -X -v ON_ERROR_STOP=1 < "$root/recovered/restore-namespaces.sql"
dbexec psql -w -U supabase_admin -d "$target" -X -v ON_ERROR_STOP=1 -c 'CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions; CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;'
# Exclude only CREATE SCHEMA entries for already provisioned namespaces.
# Keep ACL, policies, functions, data and constraints in the scoped restore.
dbexec pg_restore --list < "$root/recovered/local-restore.dump" > "$root/archive.list"
awk '$4=="SCHEMA" && $5=="-" && $6 ~ /^(public|adaptive_private|auth|storage|supabase_migrations|extensions)$/ {print ";" $0; next} {print}' "$root/archive.list" > "$root/restore.list"
docker cp "$root/restore.list" "$container:/tmp/$target.restore.list"
dbexec pg_restore -w -U supabase_admin -d "$target" --exit-on-error --use-list="/tmp/$target.restore.list" --schema=public --schema=adaptive_private --schema=auth --schema=storage --schema=supabase_migrations < "$root/recovered/local-restore.dump"
# Compare exact row digests, security policy and function definitions, not
# just row totals; results contain hashes only, never user records.
cat > "$root/compare.sql" <<'SQL'
SELECT jsonb_build_object(
 'namespace_owners',(SELECT md5(coalesce(string_agg(nspname||':'||pg_get_userbyid(nspowner),',' ORDER BY nspname),'')) FROM pg_namespace WHERE nspname IN ('public','adaptive_private','auth','storage','supabase_migrations','extensions')),
 'attempts',(SELECT md5(coalesce(string_agg(to_jsonb(a)::text,E'\n' ORDER BY id),'')) FROM public.attempts a),
 'quiz_runs',(SELECT md5(coalesce(string_agg(to_jsonb(a)::text,E'\n' ORDER BY id),'')) FROM public.quiz_runs a),
 'adaptive_attempts',(SELECT md5(coalesce(string_agg(to_jsonb(a)::text,E'\n' ORDER BY id),'')) FROM public.adaptive_attempts a),
 'auth_users',(SELECT md5(coalesce(string_agg(to_jsonb(a)::text,E'\n' ORDER BY id),'')) FROM auth.users a),
 'paper_banks',(SELECT md5(coalesce(string_agg(to_jsonb(a)::text,E'\n' ORDER BY set_id,level),'')) FROM public.mcq_papers a),
 'policies',(SELECT md5(coalesce(string_agg(to_jsonb(p)::text,E'\n' ORDER BY schemaname,tablename,policyname),'')) FROM pg_policies p WHERE schemaname IN ('public','adaptive_private','auth','storage')),
 'functions',(SELECT md5(coalesce(string_agg(pg_get_functiondef(p.oid),E'\n' ORDER BY n.nspname,p.proname,pg_get_function_identity_arguments(p.oid)),'')) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname IN ('public','adaptive_private') AND p.prokind IN ('f','p')),
 'rls',(SELECT md5(coalesce(string_agg(n.nspname||'.'||c.relname||':'||c.relrowsecurity::text,E'\n' ORDER BY n.nspname,c.relname),'')) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname IN ('public','adaptive_private') AND c.relkind IN ('r','p')),
 'migration_history',(SELECT md5(coalesce(string_agg(to_jsonb(m)::text,E'\n' ORDER BY version),'')) FROM supabase_migrations.schema_migrations m));
SQL
dbexec psql -w -U supabase_admin -d postgres -X -At -v ON_ERROR_STOP=1 < "$root/compare.sql" > "$root/source.digest"
dbexec psql -w -U supabase_admin -d "$target" -X -At -v ON_ERROR_STOP=1 < "$root/compare.sql" > "$root/restored.digest"
cmp "$root/source.digest" "$root/restored.digest"
dbexec psql -w -U supabase_admin -d "$target" -X -v ON_ERROR_STOP=1 < tools/adaptive-tracking/local-supabase-security.test.sql
echo PHASE11_LOCAL_SCOPED_DATABASE_RESTORE_OK
