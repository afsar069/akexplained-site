# AK Explained Phase 12 access check

This check uses the Windows PC from the backup. It needs the existing Supabase CLI in the SupabaseCLI folder under LocalAppData, Node 24 and the private encrypted V drive. Docker can stay closed. The helper has no apply mode.

1. Mount your existing encrypted V drive. Extract the ZIP and open **Check access.cmd**. Confirm the drive with **YES** only when it is mounted and private.
2. In the [production Connect panel](https://supabase.com/dashboard/project/almlqoxcyzwieuwrgwry?showConnect=true&method=session), choose **Session pooler** on port 5432. Copy the URI with the password placeholder still in it. Paste it into the first connection prompt and press Enter.
3. At the database password prompt, enter the existing Supabase database password used for the database backup. The V drive has a separate password. Each character shows as `*`. Backspace removes one star. Press Enter when done.
4. Share only the line beginning with `AK_PHASE12_`. The expected success line is `AK_PHASE12_DRY_RUN_OK | history=38 | pending=1 | first=20261209083417 | applied=0`. If you get `AK_PHASE12_STOP`, share that line only. Do not upload the working folder, screenshots, passwords or connection details.

The CLI uses a private, newly created folder on V for the fetched history. Those files may contain confidential SQL. Keep them on that encrypted volume. The helper checks the original 38 timestamps, database role privileges, the absence of adaptive tables, the candidate hash, the dry-run selection and the ledger afterward. The check does not grant remote access to the PC. A successful result establishes the local preparation path only. Keep the pilot disabled.

## Separate production launcher for migration 1

The access launcher above stays read-only. The separate [production instructions](APPLY-1.txt) are for the approved first migration only, after a successful Windows access check. Use **Apply migration 1.cmd** once on the same PC. It runs [apply-first.mjs](apply-first.mjs). The production ZIP contains those two files, the instructions, the shared check module and only the pinned first SQL file.

Before the push, the launcher checks the Session pooler host, repeats the isolated fetch and one-file dry run, verifies main, the homepage and disabled Edge response, checks catalogue and legacy prerequisites, then rechecks history and the candidate file. It uses the official CLI in that fresh folder. It compares a digest over the original versions, names and statements, verifies the new ledger entry, checks schema protections and legacy counts, then probes the public endpoints again. Public requests carry no database credentials. Count checks can stop on concurrent changes and do not establish historical reconciliation or final parity.

Stop on any result, including success. The operator must inspect the live ledger, schema, grants, RLS, [provider advisors](https://supabase.com/dashboard/project/almlqoxcyzwieuwrgwry/advisors/security) and legacy health before staging file 2. A timeout or lost response can follow a commit. Never retry automatically or repair history. Keep all private folders on the encrypted volume.

Run `node tools/phase12-access/check.test.mjs` and `node tools/phase12-access/apply-first.test.mjs` for offline guard tests.

## Separate production launcher for migration 2

After independent file 1 review, use [the file 2 instructions](APPLY-2.txt) once. The second package contains these instructions, **Apply migration 2.cmd**, [apply-second.mjs](apply-second.mjs), [check.mjs](check.mjs), [guards.mjs](guards.mjs) and the approved publishing SQL only. The fixed Session pooler host and project match the successful Windows run. Passwords remain local. The access and first-file launchers are historical at this point and are excluded from this ZIP.

The helper expects 39 versions and verifies the first SQL statement array, the installed function definitions, permission boundaries and legacy checks. It fetches private history on V, stages only the pinned publishing migration, verifies its CLI preview and pushes once. It checks the digest of the original 39 entries, the new version and statement array, all adaptive function definitions, four new private tables and four new server-only functions, column-level privileges, legacy counts, website and disabled endpoint. It stops before file 3. The provider review is separate. Run `node tools/phase12-access/apply-second.test.mjs` alongside the two guard tests above.

## Separate production launcher for migration 3

Use [the file 3 instructions](APPLY-3.txt) once after the independent publishing migration review. Open **Apply migration 3.cmd** on the same Windows PC and enter the existing database password locally. The fixed Session pooler address is reused. The ZIP contains only the third SQL file with the launcher and its shared modules. The publishing module supplies read-only checks for file 2 and does not execute when imported.

The launcher requires the pinned 40-entry ledger, first and second statement arrays, installed definitions, privileges and empty adaptive tables. It verifies source columns and operator reads, then stages only the approved legacy migration in a fresh private folder. After the official CLI push, it checks 41 entries, preservation of all prior entry names and statements, the new 27-statement digest, all adaptive function definitions, three evidence tables, the invoker view, maintenance-only functions and server-only compatibility reads. It checks legacy counts and probes the website and disabled endpoint again. No backfill function is called. This file contains three explicit transactions, so interrupted execution requires state inspection before any retry. Stop for the provider review before file 4.

Run `node --test tools/phase12-access/*.test.mjs` for all guard suites. The third suite covers file selection, privileges, preservation and independent failure conditions.

## Separate production launcher for migration 4

After the independent legacy evidence migration review, use [the fourth instructions](APPLY-4.txt) once. Open **Apply migration 4.cmd** on the same Windows PC. It reuses the fixed Session pooler host and local masked password prompt. The package contains only the fourth SQL file, the launcher and its shared check modules. Earlier launcher modules supply verification exports and do not run when imported.

Before pushing, the helper verifies the pinned 41-entry ledger, the preceding three statement arrays, installed functions, privileges, empty adaptive tables, catalogue and legacy health. The fresh private folder contains fetched history and only one new migration. The dry run must select the fourth file alone. Readback requires 42 entries, unchanged prior versions/names/statements, the new 47-statement digest, all 32 adaptive function definitions, the new table's RLS and grants, its immutable trigger, and service-only execution of the 12 new functions. It rechecks legacy counts, website and disabled endpoint. No attempt or backfill is started. There are six explicit transactions, so inspect actual state after any interrupted push before retrying. Stop for independent provider review before file 5.

## Separate production launcher for migration 5

After the independent history migration review, use [the fifth instructions](APPLY-5.txt) once. Open **Apply migration 5.cmd** on the same Windows PC. The fixed Session pooler host and masked password prompt are reused. Earlier modules in the package supply verification exports and do not run when imported. The ZIP contains only the fifth SQL migration.

The helper requires the pinned 42-entry ledger, all preceding statement hashes and function definitions, permissions, empty adaptive tables, the reference table grants and RLS, catalogue, website and disabled Edge checks. Its isolated dry run must select the fifth file alone. Readback requires 43 entries, unchanged prior versions/names/statements, the new 42-statement digest, all 45 adaptive function definitions, the empty notebook table's RLS and service permissions, 13 new service-only functions and reference column reads. Legacy and reference counts are checked. There are five explicit transactions. Inspect actual state after any interrupted push before retrying, and stop for independent review before file 6. No notebook action, attempt or historical copy is invoked.

This package pins main at `7883906bc7d77357117cf8dd2419329874b400da` after the Android Notes Hub release. Earlier packages retain their historical main pins. The changed public runtime was checked in an isolated merged-source build and link audit before preparing file 5. The server package and catalogue remained identical. Production activation still needs its separate release checks and approval.

## Separate production launcher for migration 6

After the independent notebook review, use [the sixth instructions](APPLY-6.txt) once. Open **Apply migration 6.cmd** on the same Windows PC. The fixed Session pooler and masked password prompt are reused. Earlier modules supply verification exports and do not execute when imported. Only the sixth SQL migration is included.

The helper requires the pinned 43-entry ledger, all preceding migration checks, empty adaptive tables, exactly one options-length constraint and operator ownership. Its isolated CLI preview must select only the sixth file. The official push preserves the original timestamp. Readback requires 44 entries, unchanged prior versions/names/statements, the new 57-statement hash, all 58 adaptive function definitions, three empty private tables with RLS and service SELECT/INSERT only, two active guards, the validated replacement options constraint, and 13 new service-only functions. Earlier legacy, reference and endpoint checks remain active. No revision, Daily Quiz attempt or historical copy is started. Four explicit transactions require inspection after any interruption. Stop for independent advisor and state review before file 7.

File 6 pins main at `bd0106e697906e358831b4406edf5f39a6902869` after the Notes Hub Next button update. Its isolated merged-source build and link audit passed. Adaptive code, SQL and catalogue remain unchanged by that update. Earlier packages retain their historical pins.

## Separate production launcher for migration 7

After independent revision and Daily Quiz review, use [the seventh instructions](APPLY-7.txt) once. Open **Apply migration 7.cmd** on the same Windows PC. It reuses the fixed Session pooler and masked password prompt. Earlier modules provide verification exports and do not run when imported. Only the seventh SQL migration is included.

The helper requires the pinned 44-entry ledger, all preceding checks, reference and administrator-membership read grants, catalogue, website and disabled Edge response. The official CLI must preview only the seventh file from a fresh private folder. Readback requires 45 entries, unchanged prior versions/names/statements, the new 17-statement digest, all 61 adaptive function definitions and three new STABLE invoker functions executable by the service role only. The original empty adaptive tables, policies, triggers, legacy/reference counts and membership count are checked. It does not invoke analytics on real users or create any table or membership. Three explicit transactions require state inspection after any interruption. Stop for independent provider and state review before file 8.

## Separate production launcher for migration 8

After independent analytics review, use [the eighth instructions](APPLY-8.txt) once. Open **Apply migration 8.cmd** on the same Windows PC. It reuses the fixed Session pooler and masked password prompt. Earlier modules supply verification exports and do not run when imported. Only the eighth SQL migration is included.

The helper requires the pinned 45-entry ledger, all preceding schema and privilege checks, catalogue, website and disabled Edge response. Its fresh private CLI directory must preview only the eighth file. Readback requires 46 entries, unchanged prior versions/names/statements, the new six-statement hash, all 63 adaptive function definitions and two invoker receipt functions with service-only execution. Function volatility, previous table inventory, grants, guards and legacy/reference counts are checked. It does not invoke either receipt function, publish a bank or set a release flag. One explicit transaction still requires actual state inspection after any lost response. Stop for independent provider review before file 9.

## Separate production launcher for migration 9

After independent receipt review, use [the ninth instructions](APPLY-9.txt) once. Open **Apply migration 9.cmd** on the same Windows PC. The fixed Session pooler and masked password prompt are reused. Earlier modules supply verification exports and do not execute when imported. Only the ninth SQL migration is included.

The helper requires the pinned 46-entry ledger and all preceding migration, catalogue, website and disabled endpoint checks. It checks the operator's grant and view-read privileges before previewing only file 9 in a fresh private CLI directory. Readback requires 47 entries, unchanged prior versions/names/statements, the new 16-statement hash, all 65 function definitions, the empty RLS-protected cutover table and the false-by-default baseline column. It verifies the private display view's exact definition, owner and grants, the maintenance-only freeze function, the service-only preview, and the exact four permitted Auth user columns. Raw Auth metadata remains unreadable by the service role. No freeze, preview or backfill function is invoked, and the live leaderboard definition must remain unchanged. Stop for independent provider review before file 10, including state inspection after a lost response.

File 9 pins main at `9b75ff493e256ecaa9dec9236f35e7a8b2ddaee3` after the Android article-reading redesign. The changed layout and CSS were checked in an isolated merged-source build. Adaptive runtime, migrations and catalogue are unchanged. Earlier packages retain their historical main pins.

## Separate production launcher for migration 10

After independent ranking-preparation review, use [the tenth instructions](APPLY-10.txt) once. Open **Apply migration 10.cmd** on the same Windows PC. The fixed Session pooler and masked password prompt are reused. Earlier modules provide verification exports and do not execute when imported. The ZIP contains one approved migration, the shared modules, and a pinned read-only reference to the original leaderboard SELECT.

This migration replaces the live leaderboard implementation. The helper first requires the original definition, 47-entry ledger, all preceding checks and a same-snapshot comparison of the exact old SELECT against the approved paused-state continuity calculation. It checks every eligible identity plus the signed-out case and returns only aggregate mismatch counts. It stages only the tenth migration and requires the official CLI preview to select that file alone. No history repair is used.

Readback requires 48 entries, unchanged prior versions/names/statements, the new 27-statement digest, all 69 adaptive function definitions and the approved new public leaderboard definition. It verifies one disabled control row with no activation timestamp, the RLS and service-only read grant, denied browser/service control writes and function execution, the enabled pause trigger, private continuity views, authenticated-only public board and service-only session/projection functions. It repeats the old/new comparison using the actual installed projection on the same source snapshot. Previous grants, empty adaptive data, legacy/reference counts, website and disabled endpoint checks remain active.

No backfill, freeze or activation is invoked. Success stops for independent provider and state review before the historical procedure. A failed readback can follow a successful commit. Inspect actual history, functions, write pause and board behavior before any retry. The helper never automatically rolls back or retries. Keep the private fetched history on V.

## Historical maintenance and paused freeze

There is no eleventh migration. After all ten versioned files passed independent review, the existing connected postgres operator session was verified for the authorized data-maintenance operations. The approved historical procedure ran through that connection. No new Windows package or database credential transfer was needed.

[maintenance.mjs](maintenance.mjs) builds one guarded 50-account batch statement and validates its private cursor/response. Run a complete dry sweep first. Use explicit false for copying, with one call per transaction. The SQL guard rolls back the whole batch on conflicts, bad status or an unexpected paused-state change. Store account cursors privately and report only counts. Restart a catch-up sweep at a null cursor. [reconcileSql](maintenance.mjs) independently compares every available source payload with retained evidence. Retained rows without current source rows require investigation and remain preserved. A late copy can add evidence after freeze while the preparation write pause remains in force, without changing the frozen baseline flag.

[freeze.mjs](freeze.mjs) is the final approved preparation transaction. It checks operator, ledger and function pins, takes the existing maintenance lock, briefly locks source and evidence tables, requires exact reconciliation, freezes the baseline and checks the complete old/new leaderboard JSON in the same transaction. Any failure rolls the freeze back. The control must remain paused with no activation time. It contains no schema migration or release activation. The private evidence tables and cutover marker retain the baseline.

Local PostgreSQL tests verified batch rollback on a deliberate conflict, idempotent catch-up, freeze rollback on a deliberate parity failure, successful freeze with writes paused, and late evidence preservation without increasing frozen rows. The production evidence is in [the completed preparation report](../../docs/adaptive-tracking-phase11.md#phase-12-historical-reconciliation-and-paused-baseline-freeze).
