# Adaptive Tracking Phase 12 release runbook

**December 13 release candidate.** Use [bbe4ed8](https://github.com/afsar069/akexplained-site/commit/bbe4ed8fa693776e05216de91664deab420bad4d), tree `f59bc51d065e8aa80bbee766c255d096a6449f94`, including reviewed main `b9642762039658f96156c5da4a552a3f36adc083`. Pre-write fallback is successful Pages deployment `50dd5ee5-0fdd-4dc0-b5c2-051d4569d71c` at that main. Older candidate and fallback identifiers below are historical. The [latest release evidence](adaptive-tracking-phase11.md#phase-12-android-article-update-and-release-build) includes the exact local output manifests. The pilot build was tested locally only.

For a local reproduction, extract the exact candidate into a fresh directory, install the build dependencies and run `CF_PAGES=1 CF_PAGES_BRANCH=main QUOTE_WALL_BETA=true AK_ADAPTIVE_RELEASE_UI=true npm run build`. Keep the Quote Wall setting for both builds. Use `AK_ADAPTIVE_RELEASE_UI=false` for the control build in a separate clean directory. Validate each build with `python3 tools/adaptive-tracking/phase10-link-check.py`. Set `EXPECTED_SHA256` to the corresponding reviewed digest and run this read-only verification from the build root.

```bash
python3 - "$EXPECTED_SHA256" <<'PY'
from hashlib import sha256
from pathlib import Path
import sys
root = Path('_site')
manifest = sha256()
paths = sorted(str(p.relative_to(root)) for p in root.rglob('*') if p.is_file())
if not paths or not sys.argv[1]:
    raise SystemExit("Missing build or approved digest")
for path in paths:
    digest = sha256((root / path).read_bytes()).hexdigest()
    manifest.update(f"{digest}  {path}\n".encode())
print(len(paths), manifest.hexdigest())
if manifest.hexdigest() != sys.argv[1]:
    raise SystemExit("Stop and review the changed output before deployment")
PY
```

**Resume only after explicit approval of the one-account pilot.** Recheck the pins, current schema, full source-to-evidence reconciliation, fresh same-snapshot parity and release gates. Investigate any differences and handle late rows under the existing bounded procedure. Never refreeze or replay migrations. Confirm a scoped deployment path for the exact Pages artifact without merging the PR. If it is unavailable, stop with the existing site and disabled controls intact. Follow the remaining Pages and activation steps below in order. Merge is a separate decision.

**Current boundary, December 13.** All ten approved migrations are installed and independently verified. Historical copying, reconciliation, catch-up and preservation checks passed. The baseline froze at 19:58 IST with 17,813 answer rows. All 128 same-snapshot leaderboard cases matched. Adaptive writes remain paused, activation time is null, Edge release flags are unset and the endpoint returns disabled 503. Preparation through the paused freeze is complete. Keep PR #398 draft. Pilot activation and merge each require explicit approval. [Completed checkpoint](adaptive-tracking-phase11.md#phase-12-historical-reconciliation-and-paused-baseline-freeze)

## Candidate inputs and preflight

The December 13 read-only preflight matched the deployment, code, catalogue and ledger pins. The live ranking rehearsal had zero mismatches across 127 eligible accounts. Use the fresh verification before evaluating approval, and take a new reconciliation snapshot at cutover. [December 13 preflight evidence](adaptive-tracking-phase11.md#phase-12-read-only-preflight--2026-12-13)

- Base of this continuation is `0f1a7132c97272cf2535c0adb242a4b73e371fb0`. The release evidence in the [Phase 11 report](adaptive-tracking-phase11.md) records the reviewed feature commit and build. Main at review was `4609f5fb0ca5a3a934c9b1af3ceab06976c45de9`. Cloudflare's canonical production deployment was `9bd79e9a-b901-468b-b7b4-0c03b68615af` at `7580c91813213d1dee385cdc16e601ddedf073fc`, one public question file behind main. Keep this deployment identifier for an authorized pre-write rollback. Re-resolve all pins if main moves.
- Historical pilot candidate `397c5a9e3ae1a7b84304268d367126bdb8607228` has a verified current-main rehearsal tree `4759bab1720d65befed99331e53fb88807131157` with the pinned documentation conflict resolution. Runtime and migration code first appeared in `d3acec98c9117caffc729d561c496a4fea03316e`. The production-shaped default build excluded staging and pilot entry points. Use the exact scoped [verification checkpoint](adaptive-tracking-phase11.md#production-transport-writer-handoff-and-recovery-candidate--2026-12-12) when reviewing activation.
- The exact merged source catalogue is 127 public banks and 7,441 question slots, compressed SHA-256 `dd998292d49ba515a3542715fb74a85d8bb18ea494a750061c0870a52c2a90df`. The live gated catalogue at 20:17 IST on December 12 contained 286 banks and 18,381 distinct IDs, with no checked format or ID collisions. Its ordered body-change fingerprint was `5000633b1d2df052a0b9590ba815e610`. Package public content alone. Read gated content through the authorized server flow. Recheck both fingerprints before cutover, and rerun the compatibility checks for any changed banks.
- Baseline production reads found 16,707 answer rows, 309 run rows and 20 latest result rows, with zero answer rows missing a question ID, correctness or timestamp required for the ranking freeze. The adaptive schema and table were absent. These are point-in-time checks. Capture a fresh, internally consistent baseline at cutover. Keep all IDs, per-account results, and leaderboard comparison data private. Log only counts and pass/fail.
- Match the production migration ledger and actual prerequisite tables, functions, and grants to the tested baseline. If another migration or a manual schema change is present, stop and reconcile it. Never replay the disposable `full-setup.sql` into production. The nine existing candidate files and the new handoff candidate must match these SHA-256 values in timestamp order.
- The 38 existing production migration identifiers differ from the repository filenames. Preserve the live ledger. Use an authenticated operator path that retains each approved filename's version and verifies the matching ledger and schema after each apply. If using the CLI, verify its dry run selects exactly the next approved file from a scoped migration working directory. Do not run `db push` from the full repository or repair historical versions to make a push pass.

```text
7a2b3faf587939b31b84384b943f080ebdecc8b87141228855a6f9da763d4048  20261209083417_adaptive_tracking_candidate.sql
2671d0e30bf150af2b4448fe9c9dab0fd5b4f1bcb61a2bfe9b340af6896f0961  20261209083418_adaptive_publishing_candidate.sql
5ecb6171b2a77d39ae25bb75b7baa5c47ecefcbbfc7a2d36379bd818d4a69b7b  20261209110527_adaptive_legacy_candidate.sql
872ad26df3b26124e62e29a4374a23b352d14f54052de2e0d31a3d2c10bc3544  20261209123735_adaptive_history_candidate.sql
3b929fd3ff7fe6343688520e4000d1ecf28284eb309405e0eeb956645fa6e777  20261209152418_adaptive_notebook_candidate.sql
9ee80326e78f67feef544e998bcbe06208cd2455753c4edfe4b9d49d030e26bf  20261209170827_adaptive_revision_candidate.sql
762c2c0d7afe5b64dbc7efb0b0e9846b8e903718adfd40cbb3d6c819f1fa3390  20261210031819_adaptive_analytics_candidate.sql
63e78356d12a7fe8e00f3901919013403c71f51ba3dbe44270c4e19299e38286  20261210050423_adaptive_receipt_candidate.sql
5b458ace047b2bd0a384d7e4ad4f80d0f6f4e2a3fd327cfb463e1bbff0d2e8d0  20261210082151_adaptive_ranking_candidate.sql
1d895a6d2f30e9eb3626b60569ce13e85d79cffcbca56e1bb757e97ec75f2de7  20261212150142_adaptive_handoff_candidate.sql
```

## Resume at the migration access gate

The historical [Windows access check](../tools/phase12-access/README.md) automates the initial connection, history fetch, file selection and dry run on the owner's existing backup PC. It uses the production Session pooler on port 5432 and an encrypted V drive. It can only preview the first file. Share only the result marker. A successful preview establishes that local path and does not give a Cloud task a database connection. Keep the fetched history private and recheck the live preflight before any actual apply.

**Migration sequence and baseline complete.** Production history has 48 entries through `20261212150142`. The original 38 versions and ten approved timestamps are preserved. The current comma-joined version SHA-256 is `cab1fb225f842049da64f1cb0a0662cc4aa502f3fc1994e353da4b3607afd5ff`. Do not rerun any Windows migration package. [Final operator evidence](adaptive-tracking-phase11.md#phase-12-historical-reconciliation-and-paused-baseline-freeze).

The existing connected postgres session was verified for data-maintenance permissions after the migration review. This allowed the authorized historical procedure without another Windows command or credential transfer. A full 50-account-page dry run covered 71 accounts. Two copy transactions retained 17,813 answers, 326 runs and 20 results. A new sweep from null added zero rows. Independent exact payload reconciliation returned zero missing and conflicts for every source. A guarded transaction froze the 17,813-row baseline at `2026-12-13 14:28:24.777469+00` and required zero same-snapshot old/new leaderboard differences before committing. Frozen evidence remains private in the database.

The control singleton remains `writes_enabled=false` with `activated_at=NULL`, and there are zero adaptive attempts. The final 128 comparisons and the actual public RPC passed. Legacy clients can continue writing. Later evidence can be caught up without changing the frozen baseline. Stop at this approved boundary. Any later activation still needs explicit approval and the current release checks.

**Historical source and deployment pins at freeze.** Main was `9b75ff493e256ecaa9dec9236f35e7a8b2ddaee3`, the Android article-reading redesign. Canonical Pages is successful deployment `0c9196a2-d3d9-47f6-a141-1011edeab963` at that commit, pilot build flag absent. The newer pre-write fallback is listed at the top. Since the preceding rehearsal, only the base layout, Android CSS and two documentation files changed. Adaptive code, migrations and catalogue remain unchanged. The isolated merged-source build and link audit passed. Files 9 and 10 use this main pin. Earlier deployment and rehearsal identifiers below remain historical evidence.

The approved gated fingerprint uses **both** ordering columns and an empty separator. The December 13 live result matched the pin above. Reuse this aggregate query for drift checks. Ordering by set ID alone leaves tied levels in an unspecified order.

```sql
SELECT count(*) AS banks, count(DISTINCT (set_id, level)) AS distinct_banks,
       md5(string_agg(md5(body::text), '' ORDER BY set_id, level)) AS gated_fingerprint
FROM public.mcq_papers
WHERE status = 'live';
```

1. Use a trusted operator environment with a secure PostgreSQL connection to the verified production project. Keep credentials and all fetched SQL outside the public checkout, build, logs and chat. Check the target and session permissions before running any migration. Recheck the source pins, live prerequisites, catalogue, existing site and both write gates as applicable.
2. For the CLI route, use a new empty private Supabase work directory. Use `supabase migration fetch` there against the verified production connection. Check the fetched versions against the live ledger. At the pre-migration checkpoint all 38 entries had statements and the SHA-256 of the UTF-8 comma-joined versions in ascending order was `1c8cebb1e98a3c39b62829642288e47aef7450ff72345864376274cefe55498c`. Keep historical SQL private. Do not replay it, invent placeholder history or repair the ledger.
3. Add only the next hash-verified candidate to that directory, initially `20261209083417_adaptive_tracking_candidate.sql`. Require `supabase db push --dry-run` to list exactly that file on the same target before applying. Stop on any discrepancy. Verify the original ledger, new version, schema, grants, RLS, advisors and legacy health after each file before staging the next. On failure inspect actual state before retrying, as several files contain multiple explicit transactions.
4. Continue with the bounded historical procedure below only after all ten files pass. The current stopping point after preparation is a verified freeze with writes still paused. Leave the Pages build, allowlist, Edge master and PR unchanged pending explicit approval.

## Additive migration and historical preservation

1. Obtain explicit release authorization for the final activation candidate, projected rank semantics and order of operations. Keep the production adaptive writer off during preparation. After approval, apply only the pinned additive SQL in order, one migration at a time. Verify ledger entries and expected functions, grants, RLS and app health before proceeding. On failure stop at the last verified boundary, keep the approved legacy application serving, and inspect the applied transaction and ledger. Leave added data in place.
2. From a private authenticated maintenance session, page `adaptive_private.legacy_batch(NULL, 50, true)` using the returned UUID cursor and pass `true` on subsequent batches. Validate the complete dry run. Use `false` explicitly for the approved writes and commit one batch per transaction. Stop on `conflict` or an unexpected missing count. Exact source keys deduplicate legacy answers and runs. `(user_id, ended_at)` deduplicates available latest results and keeps already copied versions. `legacy_reconcile` checks exact payload equality against each available source. Treat `preserved_only` as retained history and investigate unexpected cases. Never infer unknown selected options, answer keys, timings, question associations or historical results no longer held by the legacy tables.
3. Start a fresh sweep from a null UUID after the initial copy. Later records can belong to accounts before a prior cursor. Reconcile all available answer, run and latest result rows to zero missing and conflicts on the snapshot. Late rows remain in the original tables. Repeat the bounded sweep to capture late history evidence. The leaderboard reads late legacy answers directly and does not wait for this sweep. A label of `applied` is insufficient if the returned inventory still shows gaps. Preserve profile, account, subscription, entitlement, and sign-in records.
4. Existing clients and ordinary links stay on the legacy writer. For the controlled pilot, add `?account-practice=1` to an existing CBT or Daily Quiz URL after explicitly building with `AK_ADAPTIVE_RELEASE_UI=true`. The browser keeps a local unfinished legacy test on the legacy writer. An explicit certified attempt link opens only through the account API and can coexist with a legacy attempt in the same browser. The older bundle has no cross-device legacy attempt ID and provides no write acknowledgement. Keep a fresh pilot start distinct from any old attempt. Never claim a legacy run was imported or acknowledged by the certified writer. Late legacy tracking writes remain available and count on both clients' shared leaderboard. An overlapping certified answer supersedes the same owner and question's legacy claim even when a legacy client writes later. A revision earns no board credit.
5. With adaptive writes paused, freeze the reconciled baseline in an approved private transaction. Compare the old and new board on the same snapshot, including ties, ranks, bank types and matched question identity. Require zero differences before the first activation. Retain the baseline privately. Enable the pilot writer with `adaptive_private.set_release_writes(true)` only after owner approval and all scoped gates. Both public `leaderboard()` and the account API use the same total. `legacy_baseline` in the account compatibility response contains current legacy counts including late writes. The frozen evidence remains available separately for audit and fallback.

## Approved production sequence

**Step 2 verified on December 13 at 10:27 IST:** production `adaptive-tracking` version 1 is deployed with all release flags unset (default-off), gateway JWT verification false, and credential-free POST/OPTIONS HTTP 503 (`adaptive tracking disabled`, private/no-store). The saved credential works with the Management API; CLI local token-format validation required the equivalent documented multipart deployment API. Seven existing functions are unchanged. At that checkpoint no migration or activation had occurred. [Exact deployment and verification evidence](adaptive-tracking-phase11.md#phase-12-disabled-production-endpoint-verified--2026-12-13). The database preparation part of step 3 is complete through the paused freeze. The pilot Pages build and activation remain pending.

1. Recheck main, the live schema and ledger, catalogue fingerprints, prior Pages deployment, and candidate CI. Obtain approval for the exact pins, pilot accounts and scope. Review the existing provider security warnings. Use approved operator credentials in the existing secure session.
2. Package from the reconciled candidate tree outside the website repository. With the Edge master disabled and receipt/admin flags false or unset, deploy only `adaptive-tracking` from a private Supabase CLI work directory containing `supabase/functions/adaptive-tracking/index.ts` and its packaged modules. Use `supabase functions deploy adaptive-tracking --workdir <private-directory> --project-ref <verified-production-ref> --use-api --no-verify-jwt`. The function validates the user bearer via Supabase Auth and checks the active session and pilot allowlist before protected actions. Verify the deployed version, its gateway setting, and a credential-free POST returning HTTP 503. Keep the approved legacy deployment serving.
3. Apply the ten pinned migrations, reconcile the legacy backfill and catch-up, and commit the verified freeze with adaptive writes paused. Confirm legacy functionality and parity. Release the exact approved Pages build using the pilot build switch. Use ordinary links to recheck the legacy path and the controlled pilot links to verify the account UI remains safely unavailable while the master is off.
4. Set the approved pilot allowlist, enable the Edge master and verify rejection of unapproved sessions, private responses and the database write pause. Open the pilot write gate only after those checks. Verify a controlled account's save, identical retry, cross-device result and leaderboard. If a write might have been accepted, use the after-write procedure below and preserve read access while reconciling.

## Deployment and fail-safe recovery

| State | Required behavior |
| --- | --- |
| Ready for owner approval | Pin a reviewed production-capable commit, exact main-compatible tree, server artifact, public catalogue, SQL blobs, checked flags, and prior Pages deployment. Prove fail-closed startup and current access controls, cutoff and late legacy behavior, rollback and replay with synthetic data. Reuse accepted recovery and Android evidence for unchanged paths. |
| Additive schema only | Keep legacy serving. For a site failure before any certified start or save, use the pinned prior site build and keep all new tables idle. Preserve backfill and ledger. Stop if there is any unexpected adaptive state. |
| Approved activation | Generate the server-only `adaptive-tracking` artifact with `node tools/adaptive-tracking/phase12-package.mjs <new-private-output-directory>`. Pin its reported combined public-catalogue SHA. Use the existing production Supabase project and provider-supplied credentials for that deployment. Restrict the first release to `ADAPTIVE_RELEASE_USERS`, with `ADAPTIVE_RELEASE_ENABLED` and the build switch explicitly owner-authorized. Keep receipt and admin flags off for the initial proof. Confirm bound origin/project, active session, ownership, private/no-store responses and the gated paper rules. Verify completion, identical replay, cross-device reopen and the common board for one controlled account. |
| Trouble after certified progress | Invoke `adaptive_private.set_release_writes(false)` as operator. It waits for existing writes to finish and leaves the original activation time and leaderboard unchanged. Keep the compatible Pages build, API master flag and admitted accounts available so confirmed attempts, answers, results and the board stay readable. Keep old-writer access. Reconcile both streams, including submissions with a lost reply. Resume the same writer only after verification and retry with the same request. An older Pages deployment would obscure the certified links, so it is only a pre-write rollback option. Leave SQL, freeze and evidence in place. |
| Close release | Compare pre/post counts and exact history and score checks with the authorized owner cohort. Record exact deployment and migration versions, behavior checks, remaining warnings and owner acceptance. |

The pause controls certified attempt creation and progress/result mutations. Bank-proof reads may register immutable references, legacy writes remain available, and account deletion can still follow its existing cascade. The master flag is a deployment gate. The production session check requires the handoff migration and cannot start an attempt on the earlier schema. Use the database pause for operational rollback after a confirmed write. The receipt fallback stays separate. Validate live providers, current inputs, approved account scope and cutover sequence before production activation.

No new infrastructure or paid plan is authorized. The deferred physical copy, full service disaster recovery, repeated restore, Windows audit and unrelated tuning remain deferred under the accepted scope.
