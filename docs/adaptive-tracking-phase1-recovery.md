# Phase 1 private recovery checkpoint

Status PARTIAL — 2026-12-10. Technical audit and recovery inventory complete; owner-confirmed student identity recorded; independent private backup and original device reset cause remain open. No recovery applied or hosted mutation.

## Current read-only verification

One strong candidate matched the earlier report; the owner explicitly confirmed on 2026-12-10 that the reported student and matching account display name refer to the same person. Candidate details are deliberately excluded from this public repository. Current hosted read-only counts: 2,620 answer rows; 30 CBT runs and one Daily run; one latest CBT result; 491 distinct historical/latest wrong question IDs. 460 uniquely match current live gated banks, 31 uniquely match the current main branch's five free UP PGT mock files and Chaucer easy Daily file; zero unmatched or ambiguous within checked inventory. Latest result revision matches current live gated paper; state contains ordered questionIds array, pick and spent objects, revision and count. This proves references and available latest state, not complete historical per-attempt selected options or timing, nor the cause of the original reset. Never reconstruct absent values or ungate content.

## Backup preparation and validation

Generic read-only recipe `tools/adaptive-tracking/phase1-private-export.sql`, commit 11a67699bf23b8fa94a4eb467dc11d436f0ac58c, blob 9dee92c6d4728ef9228999e923785936e63182cb. It selects a privately confirmed UUID only, builds one-statement snapshot of attempts, quiz_runs and latest_cbt_results, and returns exact JSON text, counts, UTF-8 bytes and SHA-256. No auth secrets, emails, profile metadata or question text. A read-only projection of the exact recipe for the candidate returned only aggregate verification, one row, 2,620 answers, 31 runs, one latest result, 652,549 UTF-8 bytes, digest and parsed-array count checks true. No raw snapshot, hash or identifiers emitted to repository; this does not constitute an independent backup.

Owner-controlled procedure (after confirming the account):
1. In Supabase Authentication > Users, locate the correct account by independently confirmed registered email; copy UUID privately. Do not send passwords or tokens or paste it in the public repo. If identity differs, rerun inventory for the correct account.
2. Open SQL Editor, copy the generic recipe from the feature branch, replace the placeholder locally, run the SELECT. Exactly one row must return. Export the result as CSV to a private owner-controlled location, preferably directly within encrypted storage. Do not share or publish it. No change to the live schema or data.
3. Verify exported CSV independently on the owner's Windows device (PowerShell, not GitHub CI). Use the following commands in the folder containing the private file; replace the filename only. Do not print snapshot_json or the hash. A successful check proves readable backup and matching bytes/record counts, not live restore or full database backup.
   
   ```powershell
   $rows = @(Import-Csv -LiteralPath '.\private-recovery.csv')
   if ($rows.Count -ne 1) { throw 'Expected exactly one export row' }
   $r = $rows[0]
   $bytes = [System.Text.Encoding]::UTF8.GetBytes($r.snapshot_json)
   $sha = [System.Security.Cryptography.SHA256]::Create()
   $hex = ([BitConverter]::ToString($sha.ComputeHash($bytes))).Replace('-', '').ToLowerInvariant()
   $p = ConvertFrom-Json -InputObject $r.snapshot_json
   if ($hex -ne $r.sha256_utf8 -or $bytes.Length -ne [long]$r.utf8_bytes -or
       @($p.attempts).Count -ne [long]$r.answer_rows -or
       @($p.quiz_runs).Count -ne [long]$r.quiz_run_rows -or
       @($p.latest_cbt_results).Count -ne [long]$r.latest_result_rows) {
       throw 'Snapshot integrity mismatch'
   }
   Write-Output 'Private snapshot integrity OK'
   ```
4. Preserve encrypted backup outside the public repo and report only success/counts; never attach private records to an issue. Keep student device/browser state untouched until assessed. Owner identity confirmation is recorded; independent backup confirmation must be recorded separately; no exact reset mechanism asserted. Full-project backup/cutover rehearsal remain release gates.

Prior connector does not offer verified direct export to an owner-controlled encrypted destination. Do not bypass by logging plaintext or saving a public/shared file. No account-specific restoration until independent backup is verified and the release gates are satisfied; no fabricated historical records. P1 remains unchecked; P10 work remains on feature branch and P11/P12 release gates binding.

## Owner identity confirmation — 2026-12-10

The owner explicitly confirmed that the previously reported student and the uniquely matching candidate display name refer to the same student. Identity milestone complete on owner confirmation plus earlier unique account match and recovery inventory. This is not an independent authentication challenge or authorization to modify live records. No name, email, UUID, raw records or private backup are committed here. Next: export the verified account snapshot to owner-controlled encrypted storage and independently verify counts, byte length and SHA-256; preserve the original device state if available, or explicitly document the historical reset cause as unresolved. P1 remains PARTIAL until these gates are addressed.
