# Owner-only full backup procedure

Run the production export and restore rehearsal on the owner's trusted computer. Keep all dumps, logs, object names, manifests and configuration notes private. Use the existing database password. A password reset or production configuration change needs separate approval.

## 1. Verify Windows and choose the backup location

1. In **Windows PowerShell → Run as administrator**, run `manage-bde -status C:` and check the three fields for conversion, percentage encrypted and protection. Use a volume that you have verified is encrypted and protected. On 2026-12-11 the owner confirmed C: was fully decrypted, 0.0% encrypted, with protection off. Use an existing encrypted drive or a mounted standard encrypted file container for the working backup. Leave Windows drive encryption settings as they are. [BitLocker status documentation](https://learn.microsoft.com/windows-server/administration/windows-commands/manage-bde-status) · [VeraCrypt file-container tutorial](https://www.veracrypt.fr/en/Beginner%27s%20Tutorial.html)
2. Make a private folder on the mounted encrypted volume, outside repositories, Downloads, Desktop and cloud-sync folders. Allow room for the snapshot, encrypted archive, independent decrypted copy and disposable Docker data. Use separate physical media under the owner's control for the independent encrypted copy.
3. Close the administrator window. In ordinary **Windows PowerShell**, confirm WSL and restore the official CLI path for this session. Start Docker Desktop and use `desktop-linux`. The helper also checks the running engine and required CLI flags.

   ```powershell
   wsl --status
   docker context show
   $env:Path = (Join-Path $env:LOCALAPPDATA 'SupabaseCLI') + ';' + $env:Path
   supabase --version
   ```

4. Use the [reviewed Windows PowerShell 5.1 helper](https://raw.githubusercontent.com/afsar069/akexplained-site/bca20f428e11e0eed779e17e86b767d4541fd770/tools/adaptive-tracking/phase11-owner-db-backup.ps1). Open the downloaded script in Notepad for inspection. Compare its SHA-256 with the pinned source before removing the download marker from this file. If PowerShell still blocks the script under a managed execution policy, stop at preflight and report the policy name only. [Microsoft Unblock-File documentation](https://learn.microsoft.com/powershell/module/microsoft.powershell.utility/unblock-file?view=powershell-5.1)

   ```powershell
   $script = Join-Path $env:USERPROFILE 'Downloads\phase11-owner-db-backup-managed.ps1'
   & {
       $ErrorActionPreference = 'Stop'
       $expected = '6b6883627919d0536cbac706b6fd45e255b5e015d3d8c190c4da97cac94bbe9b'
       if ((Get-FileHash -LiteralPath $script -Algorithm SHA256).Hash -ne $expected) {
           throw 'The file differs from the reviewed source. Download the pinned raw file again.'
       }
       Unblock-File -LiteralPath $script
       & $script
   }
   ```

   The success marker is `AK_BACKUP_PREFLIGHT_OK`. This command makes no database connection. It can run while encrypted storage is being prepared.

## 2. Capture the production backup

1. Once the encrypted folder is ready, open the production project's **Connect** panel and select **Session pooler** (port 5432). Copy the URI with its password placeholder intact. The helper accepts the Dashboard's `[YOUR-DATABASE-PASSWORD]` and the backup guide's `[YOUR-PASSWORD]`. In ordinary PowerShell run `& $script -Export -SessionPoolerTemplate`. Enter the encrypted folder, confirm the prompt, and paste the URI into the first masked input. Enter the existing database password in the second masked input. The helper encodes special characters and assembles the connection in memory. Keep the terminal private and avoid screen sharing or debug logging. The helper passes the URL to a local CLI process and writes private logs only on the encrypted volume. [Supabase CLI backup and restore](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore)
2. Require `AK_DATABASE_EXPORT_OK` before continuing. The fresh output folder must contain the five SQL files for roles, schema, records, migration schema and migration records, plus the helper's private SHA-256 inventory and capture timestamps. The helper follows the provider's vector-table exclusions. Determine privately whether excluded tables contain application data and record a separate capture and recovery plan if they do. Each dump is a separate snapshot. Record the start/end window, and reconcile drift among database, Storage and deployment inventories before accepting the capture.
3. After verifying the five dumps against the private inventory, run `& $script -CaptureManagedSchemas -SessionPoolerTemplate` with the same encrypted parent folder and private credentials. This mode uses an isolated local shadow database to compare the managed `auth` and `storage` schemas with production via the explicit database URL. It writes `auth-storage-changes.sql` into the existing completed backup, with diagnostics in a separate encrypted working directory. Report the safe marker and timestamps only. If it reports an empty diff, verify that against the expected custom policies and triggers before recording coverage. Review the generated SQL for version-specific differences before any isolated restore. Keep extension, publication, trigger and policy inventories. Check the source PostgreSQL version from backup metadata and record it for recovery. [Supabase managed schema and migration history guidance](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore#special-considerations)
4. For standard, unversioned buckets, use the [owner-local Storage helper](https://raw.githubusercontent.com/afsar069/akexplained-site/4c047fb946210aec45315ce0de476998e58cfb86/tools/adaptive-tracking/phase11-owner-storage-backup.ps1) with SHA-256 `16206607dc19939e70a1f5883c9c07a8684bded8958cebab5f08894454f7b4aa`. After verifying the file hash and unblocking the file, pass the same encrypted parent with `-BackupRoot`. Confirm the encrypted destination and enter one existing production secret key or legacy `service_role` key only in the masked prompt. The helper lists buckets and objects, downloads bytes, verifies source sizes and available ETags, then re-lists the source before promoting `storage/` and `storage-index.json` into the existing backup. The index records original bucket/key, safe Windows filename, SHA-256, and capture timestamps, including empty buckets. Report only `AK_STORAGE_CAPTURE_OK`, aggregate counts and timestamps or the safe failure stage. Reconcile the captured Storage inventory with the earlier database metadata before final acceptance. If no authorized key already exists, use the owner Dashboard or existing S3 access. Any new production credential or settings change needs approval. [Supabase Storage download methods](https://supabase.com/docs/guides/storage/management/download-objects)
5. Use the [owner-local Edge Function helper](https://raw.githubusercontent.com/afsar069/akexplained-site/c45b78233e84960d2414f07fedd368b9d070c652/tools/adaptive-tracking/phase11-owner-edge-backup.ps1) with SHA-256 `b305460a81f4898a6250e9d50f63bfe588f508c2c9a19fad283d6b4f843e9b00`. Verify the hash and unblock the file, then use the same encrypted `-BackupRoot`.
   - Dashboard route. Use the existing signed-in Dashboard on the trusted Windows PC. Set the browser to ask where each download should be saved. Open each deployed function and choose **Download → Download as ZIP**. Save each as `<slug>.zip` in the encrypted `Edge-Downloads` folder under the backup parent. Run the helper with `-FromDashboardZips`. It verifies and preserves the original archives and extracts each into its own source directory without accessing the network. Compare the returned function count with the live Dashboard list. Then run with `-RecordDashboardSettings` to open each archived function's Dashboard page and save the observed version and JWT flag. In Overview, hover over the clock and deployment age beside the function URL to see **Deployments**, which is sourced from the deployed version. In Settings, read **Verify JWT with legacy secret**. Enter a pair such as `7 off`. Enter `q` to pause. A rerun skips completed settings. Reconcile any deploy that changed after its ZIP was downloaded and dependency settings before sealing. [Supabase Dashboard download procedure](https://supabase.com/docs/guides/functions/quickstart-dashboard#download-edge-functions)
   - CLI route. Keep the Edge helper beside `phase11-owner-db-backup-managed.ps1` in Downloads and enter an existing or approved Personal Access Token in the masked prompt. Prefer project-scoped Edge Functions Read when available. The CLI retains separate dependency trees for each deployment and saves version, JWT verification and entrypoint metadata. [Supabase scoped personal access tokens](https://supabase.com/docs/guides/platform/personal-access-tokens)
   - For either route, reconcile any import maps, `deno.json` or external dependencies omitted by the deployed bundle against their approved source. Record secret names and recovery locations without values. [Supabase function configuration](https://supabase.com/docs/guides/functions/function-configuration)
6. Record the actual private authentication, payment, deployment and recovery settings. Include Google OAuth and redirect settings, email/SMTP, payment webhooks, Storage bucket settings and policies, extensions, Realtime, deployment revisions, the source and target component versions, and how the owner recovers credentials and provider-managed keys. Record any settings or secrets that cannot be exported and the recovery dependency they create.

## 3. Seal, encrypt and verify the independent copy

In the backup folder, create `storage-index.json` with the captured count, one record per downloaded object, and its original mapping. Keep the captured bucket list, including empty buckets, as a separate private file. This example uses synthetic values.

```json
{"expectedCount":1,"objects":[{"bucket":"synthetic","key":"example.txt","path":"storage/synthetic/example.txt","bytes":19}]}
```

Create `configuration-checklist.json` after recording each item in the private inventory. A synthetic example follows.

```json
{"edgeFunctions":["synthetic"],"auth":"recorded","storagePolicies":"recorded","extensions":"recorded","realtime":"recorded","paymentWebhooks":"recorded","deployment":"recorded","secretsRecovery":"recorded","restoreTarget":"recorded"}
```

Run the repository helper locally with Node. The manifest records and verifies the file inventory and SHA-256 hashes. The source inventory comparison and configuration review establish capture coverage.

```powershell
node "PATH-TO-HELPER\phase11-backup-manifest.mjs" seal "PATH-TO-PRIVATE-BACKUP"
node "PATH-TO-HELPER\phase11-backup-manifest.mjs" verify "PATH-TO-PRIVATE-BACKUP"
```

Create an AES-256 encrypted archive with encrypted filenames, for example in 7-Zip using 7z format and **Encrypt file names**. Enter a unique passphrase through the archive tool and save it in the owner's password manager separately from the backup. Calculate the archive's SHA-256 locally. Copy the encrypted archive to separate owner-only media, read it back from that media and compare the ciphertext hash. Independently decrypt that copy into a different encrypted local directory and run the manifest helper in `verify` mode against the decrypted tree. Keep both verified copies and the original private capture until recovery acceptance. Keep ciphertext hashes and manifests private.

## 4. Restore from the verified copy

1. Use a fresh local Docker Supabase-compatible stack whose PostgreSQL major version, managed schema versions and extensions match the source requirements. Pre-pull required images and dependencies before connecting the recovery stack. Use an internal Docker network with no external egress. Use local test credentials, local sinks or disabled external services, and keep Edge Functions, scheduled jobs, outbound HTTP/webhooks, real SMTP and live payment access disabled before importing. Keep container data, volumes, swap and temporary files containing production data on verified encrypted storage. On Windows, check **Docker Desktop → Settings → Resources → Advanced** for the disk image location and verify the WSL swap location separately. The Docker data disk defaults to a folder on C:. If encrypted persistence cannot be verified, use a different trusted encrypted host for the restore. [Docker's WSL 2 storage guidance](https://docs.docker.com/desktop/features/wsl/) · [Supabase self-hosted restore](https://supabase.com/docs/guides/self-hosting/restore-from-platform)
2. Run the import through the disposable container's local database socket. Use `psql -X --single-transaction --set ON_ERROR_STOP=1` for compatible dump groups, and review ordering and prerequisites first. Apply roles and schema, data using the provider's restore-time trigger handling, migration history and reviewed Auth/Storage changes. Before re-enabling normal local triggers, confirm that restored schedules and webhooks cannot run against external services. Review any managed role/extension conflicts explicitly and record adjustments. Preserve the sealed originals. Production and hosted staging are outside the restore environment.
3. Compare database records and migration history locally against captured counts and stable content checks. Include student accounts, progress, rankings, subscriptions/entitlements, table ownership, grants, RLS policies, custom triggers and function definitions. Use synthetic identities for access tests and keep identifiers, raw rows and comparison hashes private.
4. Restore the object bytes through the isolated local Storage API or S3 endpoint so it writes the expected physical layout. First preserve and compare the captured Storage metadata, then reconcile it in a disposable restore instance with the rows written by the Storage service. Account for object ownership, metadata, bucket settings and policies and avoid duplicate object records. Verify the complete bucket/key mapping and byte hashes by reading the restored objects back through local Storage. Keep Edge Function sources offline and verify the recovered deployment inventory, dependencies and configuration. Test functions only with local substitutes for external services. [Supabase self-hosted Storage recovery](https://supabase.com/docs/guides/self-hosting/copy-from-platform-s3)
5. Record non-sensitive results, capture and restore timestamps with timezone, verified component counts, remaining limitations, production impact and cost. Share status markers or aggregate evidence only. Gate A requires actual production capture, independent ciphertext readback and manifest verification, and a successful isolated restore from that copy.
