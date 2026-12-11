# Owner-only full backup procedure (Windows; no paid service)
This is a preparation/runbook, not evidence of a completed production backup. Do not put any export, credentials, keys, object names or manifest in this public repository, public CI, or chat. Use an owner-controlled encrypted local disk/folder (e.g. an encrypted container) and an independent encrypted offsite copy. Do not export onto a shared/synced unencrypted desktop. Preserve the existing database password; do not reset it merely for this task without reviewing effects.

## 1. Database export (owner's trusted PC)
Prerequisites: official Supabase CLI, Docker Desktop running, and Node (for integrity checker). Open the Supabase project's Connect panel, select Session pooler (port 5432), copy the connection string privately, and substitute the known database password locally. Use TLS as supported by the connection. Never send the URL/password to an assistant, issue, or public CI.
Open PowerShell in an empty directory on the encrypted volume. Prompt locally (not a pasted command with credentials in shell history):
```powershell
$secure = Read-Host "Database connection URL (private)" -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $db = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    $uri = [Uri]$db
    if ($uri.Scheme -ne 'postgresql' -or $uri.Port -ne 5432 -or ($uri.Host -notlike '*.supabase.com' -and $uri.Host -notlike '*.supabase.co')) { throw 'Check the Session pooler or direct database URL' }
    & supabase db dump --db-url $db -f roles.sql --role-only
    if ($LASTEXITCODE -ne 0) { throw 'Roles export failed' }
    & supabase db dump --db-url $db -f schema.sql
    if ($LASTEXITCODE -ne 0) { throw 'Schema export failed' }
    & supabase db dump --db-url $db -f data.sql --use-copy --data-only -x storage.buckets_vectors -x storage.vector_indexes
    if ($LASTEXITCODE -ne 0) { throw 'Data export failed' }
    & supabase db dump --db-url $db -f history_schema.sql --schema supabase_migrations
    if ($LASTEXITCODE -ne 0) { throw 'Migration schema export failed' }
    & supabase db dump --db-url $db -f history_data.sql --use-copy --data-only --schema supabase_migrations
    if ($LASTEXITCODE -ne 0) { throw 'Migration history export failed' }
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
    Remove-Variable db,secure,uri,ptr -ErrorAction SilentlyContinue
}
```
These official CLI commands use the connection string in a local process argument, so run only on your trusted single-user machine, not on shared hosting or a recording session. Do not use debug logging. The separate exports are not one atomic full-project snapshot. Record capture times and counts, then repeat a final consistent reconciliation during the owner-approved quiet cutover window. No production write or freeze is authorized by this guide.

Official references: https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore and https://supabase.com/docs/guides/platform/backups.

## 2. Managed schema, Storage and functions
- Follow official guide's "Schema changes to auth and storage" section: obtain the custom auth/storage schema diff in a separate private local Supabase working directory and save as auth-storage-changes.sql. Review the diff; never apply it to production. Preserve custom triggers/policies, extensions and realtime publication settings. Document if a diff is empty; use a comment file with verified rationale.
- Download every Storage object through the owner Dashboard or documented Storage migration utility. Keep the original bucket/key mapping in the private storage-index.json. Use storage/<bucket>/<relative object path> where possible; unsafe Windows paths need a safe local file mapping with original bucket/key recorded separately. Record object count and size against the same captured inventory, not an old count. Database metadata is not the object bytes.
- Export each deployed Edge Function source (including dependency/import maps, deno.json, shared modules and settings), using Dashboard/official CLI in a private working directory. Preserve as edge-functions/<slug>/. Review payment webhook and authentication behavior; do not invoke production functions as tests. Record environment variable/secret names and owner-controlled recovery method; never export secret values to a public repository.
- Keep private configuration notes for Google OAuth, redirect URLs, email and payment webhooks, Storage buckets/policies, auth settings, extensions, realtime, deployment, and secrets recovery, including an isolated restore target. Provider-generated secrets/JWT keys and external services require separate recovery configuration. No need to disclose secrets in chat.

## 3. Seal, encrypt, independently verify
In the backup folder, create storage-index.json using actual captured inventory (example uses fake values):
```json
{"expectedCount":1,"objects":[{"path":"storage/synthetic/example.txt","bytes":19}]}
```
Create configuration-checklist.json only after actually recording each required item. Example (synthetic function name):
```json
{"edgeFunctions":["synthetic"],"auth":"recorded","storagePolicies":"recorded","extensions":"recorded","realtime":"recorded","paymentWebhooks":"recorded","deployment":"recorded","secretsRecovery":"recorded","restoreTarget":"recorded"}
```
Use the repository helper tools/adaptive-tracking/phase11-backup-manifest.mjs locally with Node:
```powershell
node "PATH-TO-HELPER\phase11-backup-manifest.mjs" seal "PATH-TO-PRIVATE-BACKUP"
node "PATH-TO-HELPER\phase11-backup-manifest.mjs" verify "PATH-TO-PRIVATE-BACKUP"
```
The helper checks required files, inventory and SHA-256; it cannot prove the source completeness or validity of manually acknowledged config, or encryption. Use a trusted archive tool supporting AES-256 encryption with encrypted file names, e.g. 7-Zip 7z format, or a trusted OpenPGP tool. Set a strong unique recovery passphrase in your password manager; never in the manifest or chat. Test decryption in a different encrypted local directory, re-run verify on the decrypted copy, and keep the encrypted archive on independent owner-only storage. Do not publish the backup archive or manifest. Preserve ciphertext checksum separately. Retain original private snapshot until restore acceptance.

## 4. Restore rehearsal (never against live project)
Use a fresh disposable Supabase-compatible isolated environment with compatible PostgreSQL, managed services, extensions, roles and configuration. Follow provider restore guidance with a verified **different target**; never point restore at the production connection. Restore roles/schema/data and migration history, reviewed auth/storage changes, separate Storage bytes and function sources. Isolate external network, do not copy production payment secrets or send real email; disable scheduled jobs/webhooks; use synthetic test sessions. Compare exact row counts/content digests and security grants/policies, object bytes and function inventory, then exercise backup restore and cutover rollback. A synthetic CI rehearsal validates technique only, not the owner backup. Report only successful checks/counts and timestamps; no raw data, secrets or identifying hashes to chat/repo. P11.2 remains open until actual backup, independent decrypt/readback, and isolated restore evidence accepted.

## Simplified owner-local helper (database export portion only)
The companion `phase11-owner-db-backup.ps1` defaults to a local prerequisite check with no database access. After the offline guard workflow passes, download the exact source, review it, and run from PowerShell on the trusted Windows PC. No execution-policy bypass is required or recommended. Run `./phase11-owner-db-backup.ps1` for preflight; only after encryption and a trusted local destination are ready, run `./phase11-owner-db-backup.ps1 -Export`. It prompts for the existing private production connection URL, checks exact project identity and session/direct port, uses the installed CLI's supported connection flag, and saves five SQL dumps, private logs and a SHA-256 inventory in a fresh private folder. The encrypted-volume confirmation is owner attestation, not independent encryption validation. No restore command, upload or production mutation is included. Report only AK_BACKUP_PREFLIGHT_OK or AK_DATABASE_EXPORT_OK; never send URLs, logs, SQL or inventory. DB export is not full backup acceptance: Storage bytes, managed schemas, Edge Functions, private configuration, encryption/decryption and isolated restore remain separate.
