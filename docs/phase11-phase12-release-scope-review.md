# Phase 11 / Phase 12 release scope review

Reviewed 2026-12-12. **Owner agreed to begin the scoped plan in direct reply to the approval question. Phase 11 OPEN; Phase 12 BLOCKED.** The decision covers the deferrals below. Migration, ranking freeze, production deployment and activation require separate release approval.

Continuation outcome: recovery, authentication and observed physical Android evidence retained. Staging shutdown confirmed independently. The production writer transition and application rollback remain mandatory and open. The [current Phase 12 runbook](adaptive-tracking-phase12-runbook.md) and [acceptance status](phase11-final-acceptance.md) supersede the earlier next actions in this scope review.

## Recorded scope decision

Approve replacing the remaining infrastructure-wide Gate A completion requirements with the already verified encrypted capture, independent off-site readback/decryption, equivalent restore inputs and actual isolated database recovery evidence, while retaining the application migration, preservation, rollback and device gates below. Defer another physical backup copy and a complete Auth/Storage/Edge/configuration disaster-recovery exercise. Do not repeat the successful database restore or expand into Windows auditing or unrelated optimisation without a concrete release-critical finding.

On 2026-12-12 the owner replied “theek hai suru karte hai” to the approval question. This is recorded as approval of the scoped Gate A evidence and residual risks, with the application rollback and final release gates retained. The original checklist and historical milestones remain in [final acceptance](phase11-final-acceptance.md) and the [Phase 11 report](adaptive-tracking-phase11.md).

## Objectives and retained acceptance

| Original objective | Required release evidence |
| --- | --- |
| Improved student tracking | Actual Android CBT/adaptive UI saves, reconnects and completes reliably; notebook/revision and analytics use preserved evidence and existing navigation. |
| Permanent progress preservation | Acknowledged server attempts, historical scores, unknown historical fields and ranking continuity survive migration, retry, fresh attempts, account/device changes and rollback. Do not promise recovery of answers never acknowledged by the server. |
| Practical lossless storage optimisation | Retain tested v1 encoding, shared immutable question versions and receipt fallback. Reuse P9 measurements; no compulsory percentage or new codec/schema work. |
| Reliable cross-device functionality | Actual Android interruption/reconnect plus independent-session resume and completed-result equality; no duplicate attempts, scoring or ranking credit. |
| Zero additional expenditure | Existing free Pages, isolated staging and local/free CI only; no new resource, upgrade, subscription, paid backup or paid security feature. |

## Autonomous verification completed in this review

- Source: feature `6f7a3fb35eadc060a4ca3980a4b47f007b3271ff`; current main `4609f5fb0ca5a3a934c9b1af3ceab06976c45de9`. Review branch `review/phase11-phase12-scope`. Nine adaptive migration candidates and runtime/test sources are unchanged from regression-tested `932d3c9f08e2095ea447a196a8b6e957194c6bba`; intervening six files are Markdown only.
- GitHub's latest listed feature push runs: [integrated regression 48795231269](https://github.com/afsar069/akexplained-site/actions/runs/48795231269), [benchmark 48795231061](https://github.com/afsar069/akexplained-site/actions/runs/48795231061) and [Windows helper guard 48795231071](https://github.com/afsar069/akexplained-site/actions/runs/48795231071) all completed SUCCESS. Re-read actual regression job `150018499230` logs: recovery/backfill, legacy rank parity, conflict rollback, no dual write, session security, offline save retry, lost submit acknowledgement, ranking transition, revoked session, entitlement/correction rollback, private cache isolation and encrypted scoped restore markers passed. Reused those results; no database restore or authentication cycle rerun.
- Temporary merge rehearsal against exact current main had only the three known documentation conflicts: `AGENTS.md`, `CLAUDE.md`, `docs/future-plans.md`. Inspected main/feature rules and retained feature reconciliations for this disposable check. The merged working tree passed public catalogue packing/integrity and all-bank mock publication: **86 CBT + 41 instant = 127 banks / 7,441 question slots**. Full Eleventy build passed; link audit **1,667 HTML pages / 154,542 references / 2,809 distinct paths / zero failures**. Aborted the local merge afterwards; no merge commit or production change.
- Standalone feature catalogue remains **121 banks / 7,141 slots**. Its package test and preview isolation / hosted adapter / modern-key mock checks passed. This narrower snapshot is not the final main-compatible catalogue; do not deploy its old catalogue as the release snapshot. The main additions must be included in the final candidate and staged trusted catalogue.
- Read-only production catalogue audit at **17:12 IST**: **286 live gated paper-level banks / 18,381 slots / 18,381 distinct question IDs**; zero checked metadata/format failures, invalid questions, within-bank duplicate IDs, cross-bank duplicate IDs, public/gated stable-ID collisions or set collisions. Comparison used the merged public catalogue. Full question bodies, IDs, keys and student records were not exported. `public.adaptive_attempts` remains absent. Snapshot fingerprint `5000633b1d2df052a0b9590ba815e610` is a catalogue-change indicator, not a security checksum or proof of every application behavior. Recheck only for drift at cutover.
- Read-only staging privilege audit at **17:12 IST**: zero public/private ordinary tables without RLS; zero adaptive public RPCs executable by anon/authenticated; zero adaptive tables directly mutable by those roles. Current staging security advisor: 27 INFO findings for service-only/private or synthetic fixture RLS tables with no client policy, plus two WARN findings (legacy `leaderboard()` SECURITY DEFINER execution and leaked-password protection disabled). These are documented warnings, not an empty advisor result. Review their exact intended access before release; do not weaken grants or purchase features to clear them. [Function advisor](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable) · [Password security](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).
- Cloudflare readback: production canonical deployment `9bd79e9a-b901-468b-b7b4-0c03b68615af`, SUCCESS, commit `7580c91813213d1dee385cdc16e601ddedf073fc`; latest feature preview `897f1dbe-c11b-487d-a494-c3a1479d592e`, SUCCESS at source feature head. Canonical production is one commit behind main, differing only by `assets/questions/american-renaissance-set-2-easy.json`. Resolve final deployment/catalogue identity during the approved release; do not redeploy early merely to reconcile this observation.
- The compatibility and integrated-local workflows still pinned older feature-side documentation blobs. Refreshing those exact reviewed blob pins preserves the existing fail-closed main-head and exact-conflict-set checks; it changes no acceptance requirement. New owner acceptance is not inferred from a guard passing. No new hosted CI run or physical device result is claimed by this review.

## Reuse of accepted evidence

| Evidence | Accepted scope and remaining limit |
| --- | --- |
| P1 encrypted account backup and accepted historical gap | Preserve existing acceptance. Original reset cause remains unknown; no renewed investigation. |
| Full capture and off-site archive | Owner-reported 52-file manifest, 12 Storage objects, 7 function archives, private configuration attestation, ciphertext SHA-256 equality and independent decrypt/readback. Not a functional service recovery. |
| Actual database restore | Original unmodified SQL, migration history and custom policies returned exit 0; 72 dumped tables matched counts, zero mismatches. Row-count parity is not per-row equality or application parity. |
| Post-force-unmount readback | Both sealed trees and manifest equality passed by control-flow inference; report/checksum inventory readable. Combined marker missing because local procedure file was absent. Do not relabel this as a clean unmount or independently observed full pass. Source equivalence allows reuse of the original restore; no routine restore repetition. |
| Google sign-in / TWA launch / API isolation | Reuse both identities, logout/revocation, device fullscreen, DAL and duplicate-scoring API smoke. No reinstall, signing rotation, new APK or OAuth reconfiguration solely to repeat these. |
| P9 storage and request measurements | 42.03% equivalent fresh attempt-only physical saving; 29.29% illustrative saving including common auxiliary growth; receipt request reductions measured locally. These are not whole production database or billing guarantees. |
| P10 and hosted P11 security/ranking/entitlements | Reuse exact unchanged source results. New integration or changed source still needs targeted regression; previous API smoke cannot certify actual UI behavior. |

The encrypted recovery disk R: has no established post-unmount integrity; do not rely on it as a rollback source or start Docker merely to check it. Retain sealed V:/off-site capture evidence. The repository report preserves the recovery sequence; recreating a missing private procedure file or auditing Windows pagefile/swap is not a routine release step. No claim that earlier Windows transient-data exposure has been disproved.

## Remaining Phase 11 work, restricted to release risks

| Milestone / gate | Disposition | Minimum remaining work |
| --- | --- | --- |
| 11.1 preflight | Reuse; refresh on drift | Exact candidate, main, canonical deployment, catalogue and capacity/health observations. No infrastructure expansion. |
| 11.2 / Gate A | Accepted in the approved scope | Reuse the capture, readback and isolated database recovery evidence. Retain application preservation and rollback verification. |
| 11.3 isolated staging | Reuse provisioned free project and deployed API | Complete only the narrow actual UI connection described below. No second staging environment or new hosting architecture. |
| 11.4 migration/ranking/rollback | Retain mandatory | Review additive migration order/checksums, bounded idempotent backfill/catch-up, historical uncertainty, all active ranked sources, baseline parity and safe writer transition. Reuse unchanged SQL/security tests; validate any new integration. |
| 11.5 / Gates B and C | B accepted; C PARTIAL | Actual Android UI interruption/reconnect/duplicate-submit and cross-device result continuity, then stage shutdown. Reuse Google/basic TWA/API evidence. |
| 11.6 / Gate D | Retain mandatory; OPEN | Exact candidate, targeted CI/security results, unresolved warnings and scope decision, migration/rollback readiness, owner working-system review and explicit approval. |

### Actual Android UI acceptance

Concrete blocker: `local-supabase-cbt-browser.test.mjs` injects `data-adaptive-staging` and `window.akAdaptiveStaging` into locally served real CBT pages. `phase5-staging-auth.mjs` explicitly accepts a same-origin endpoint only. The installed staging TWA opens `/staging-smoke/google/`, whose controls exercise API smoke rather than the actual CBT UI. Existing success therefore cannot close Gate C. A normal public CBT page can run legacy tracking and must not be used as a substitute.

Next implementation should reuse the existing preview, client and hosted adapter: expose a narrowly guarded preview-only real CBT test route with staging-only Auth/API routing, no production client/config fallback and synthetic identities. Verify origin/endpoint isolation and disabled behavior automatically before handing it to the owner. Do not relax the same-origin client boundary merely to make a test work. This review does not claim that route has been implemented or deployed, or authorize production activation.

Once prepared, one focused device session should record device/Android/browser or TWA version, exact staged code/catalogue and these outcomes:

1. Open the real staged CBT UI using an existing designated synthetic identity; obtain an acknowledged saved answer and record the server attempt identity privately.
2. Interrupt network during the next save. The UI must show unsaved/retry state without claiming success or replacing acknowledged state. Reconnect and retry: same attempt/request, no extra history record; confirm saved state in an independent session/device.
3. Interrupt the submission response and retry/double tap. Verify exactly one completed attempt, identical server score/review/timing, one ranking contribution and no duplicate legacy run. API tests already cover lost acknowledgement; device UI must exercise the integrated behavior or explicitly remain unverified.
4. Reopen the completed attempt in another session; original answers, immutable question version/order and score remain identical. Fresh attempt and wrong/unanswered revision preserve it and do not inflate exam rank. Reuse existing lower-level proof where unchanged.
5. Background/reopen after a confirmed save and verify timer/resume. Do not claim durability for an unsaved answer after app termination. Confirm normal navigation/access and no production requests. Stop if any production destination is observed.
6. Disable staging master again; require HTTP 503, retain previous secondary-flag attestations unless modified. Report aggregate pass/fail only, no credentials, tokens or personal records.

Assistant prepares and verifies the isolated route and server comparisons; the unavoidable manual component is physical phone operation. Do not ask the owner to reinstall the production app, clear data, repeat basic Google login checks or run SQL.

### Migration, historical scores and ranking

- Keep legacy tables/results, access and historical scores intact. Backfill only reliably attributable evidence; unknown selected options, timings and associations stay unknown. Reject conflicts rather than replacing completed attempts. Reuse verified P4/P10 backfill and conflict rollback evidence.
- Pin the nine already tested additive migration blobs in recorded order. Audit the final target's actual schema/ledger for drift before approved application. Do not apply the synthetic staging prerequisite schema to production. No destructive down migration, score reset or history deletion.
- Capture aggregate source/catch-up counts and exact legacy ranking baseline privately at cutover; compare before/after under the same source boundary. Time-separated counts alone are not parity. Include all active ranked engines, free/paid/daily/custom behavior, question corrections and entitlement rules.
- Reconcile the last bounded catch-up and coordinate writer routing so each attempt has one writer. Freeze only with complete reconciled evidence and explicit authorization; do not trust client-provided correctness or award legacy revision credit to certified exams. Preserve the frozen legacy baseline and separate certified metrics.
- Refresh the trusted staged catalogue from the merged candidate, preserving private gated content in Supabase. Recheck the catalogue fingerprint for changes at cutover; repeat only affected checks when it changes.

### Targeted security and regression

Retain ownership, account switch/revocation, paid/trial expiry, no hidden key leakage, privileged RPC denial, private no-store/service-worker isolation, server scoring, timer, idempotence and ranking checks. Reuse unchanged successful tests. New staging/UI and writer-routing code needs the relevant tests and exact final-tree build/link checks; runtime/SQL changes invalidate affected earlier evidence. Resolve the documentation pins without broadening approved conflict resolution. A queued run is not success.

Advisor WARN findings need explicit disposition in final release review. The legacy leaderboard warning is not permission to revoke an existing required API blindly; confirm intended authenticated access and data minimisation. Disabled leaked-password protection remains a recorded authentication risk; do not silently call it fixed or introduce a paid upgrade. Escalate demonstrated cross-account exposure, scoring bypass or data-loss risk as release blockers.

## Proposed deferrals and residual risk (approval required where gates change)

| Proposed deferral | Existing obligation affected | Residual risk / when to reopen |
| --- | --- | --- |
| Additional separate physical backup copy | Gate A / backup guide independent physical-media requirement | Verified off-site ciphertext/decryption exists, but no offline physical copy; simultaneous loss of local capture, cloud access or passphrase may defeat recovery. Reopen on capture/hash failure or loss of access to either existing backup. |
| Complete infrastructure disaster-recovery exercise | Gate A functional Auth/Storage/Edge/config recovery and broad full hosted rollback wording | Whole-project rebuild, OAuth/SMTP/secret recovery and service restoration remain unproven. Student-preserving additive migration and application rollback remain mandatory. Reopen if release changes those services or a demonstrated recovery dependency cannot be met. |
| Another database restore, including solely to change the restore source | Literal restore-from-independent-copy requirement | Source equivalence is based on owner-reported manifest/hash checks; actual restore proves counts, not every row. Reopen on changed SQL, failed hash/manifest, restore error or an identified migration-specific discrepancy. |
| Windows security audit / recovery-disk investigation | No new audit gate proposed; unresolved Windows limitations remain documented | Historical swap/temp/pagefile exposure and R: integrity unproven. Do not rely on R: or claim full host security; reopen only for evidence of exposure/corruption or a necessary recovery operation. |
| Unrelated codecs/indexes/infrastructure tuning and repeated benchmarks | No mandatory percentage remains; P9 accepted | Local measured gains need not match production growth/latency. Observe actual storage after release; reopen only for a measured free-plan capacity, latency or lossless-correctness risk. |

Do not defer actual Android behavior, migration/data/score/rank preservation, current catalogue/access compatibility, targeted security, non-destructive rollback or final owner acceptance. Deferring a whole-service disaster drill does not waive the application rollback rehearsal. No current record demonstrates a need for more infrastructure expenditure.

## Phase 12 — planned non-destructive release sequence

| Step | Required action and stop condition |
| --- | --- |
| 12.1 Authorize exact candidate | P1–P10 scoped acceptance, approved P11 scope disposition and retained gates PASS; owner explicitly approves exact commit, catalogue, migration/ranking policy and rollback plan. A scope approval alone is insufficient. |
| 12.2 Prepare with gates off | Recheck source/schema drift, recovery artifacts and zero-cost capacity. Apply only approved additive migrations; read back ledger, grants/RLS and advisors. Preserve old runtime and data; abort on mismatch before routing writes. |
| 12.3 Reconcile and cut over | Bounded backfill/catch-up and same-boundary historical/ranking parity; approved freeze and one-writer routing. Publish exact candidate only after authorized sequence is reviewed. No partial production activation before system acceptance. |
| 12.4 Verify live | Confirm canonical deployment/catalogue identity, approved controlled tracking acceptance, cross-device saved/completed results, no duplicates, score/rank/access continuity and targeted security/storage observations. Do not alter real student records to manufacture a test. No paid monitoring or percentage target. |
| 12.5 Roll back safely on failure | Before certified writes, keep old path. After certified writes, stop affected writes, preserve acknowledged attempts, baseline and immutable history; reconcile before switching writer or board. Never revert blindly to a legacy-only board/writer that omits certified credit. Receipt fallback may use the tested original publisher with the same attempt data and authorization. No dropping tables, restoring an old snapshot over new attempts or deleting evidence. |
| 12.6 Final acceptance | Record actual deployed commit, test outcomes, counts/metrics, unresolved accepted risks and owner acceptance. Keep old path available until verified cutover; mark live only after evidence, not on merge/build alone. |

## Exact next action

Verify the feature preview serves the scoped actual CBT entry and that the staging API is off. Follow with the focused physical Android check using an existing designated identity, and confirm stage shutdown. Then finish the writer-transition and application rollback execution plan and the remaining release acceptance checks.
