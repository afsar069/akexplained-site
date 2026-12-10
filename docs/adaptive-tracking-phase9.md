# Adaptive tracking — Phase 9: storage and performance optimization

Started 2026-12-10. Status PARTIAL. P8 non-production acceptance: CI 48463512776, job 148869594624, exact packaged migration 9466293fa26423bbfad7261729f115a978424432. No hosted schema changes, production data writes, runtime merge, additional paid resource, or activation.

## Goal and prior verified evidence

Owner-approved target: at least 80% reduction in additional test-history storage versus an equivalent conventional full-detail baseline, not a claim about total database storage. Preserve full historical scores, question versions, selected answers, timing (including unknown sentinel), order, skipped/marked/seen states, notebook and revision metadata, idempotency, access checks and rollback. No invented history, data truncation or paid service. P2 actual physical measurement (CI 48234188543): 4,000 synthetic attempts/390,000 slots; lean JSON 7,815,168 bytes, compact 3,661,824 bytes; 53.14% attempt-only and 49.32% combined with 606,208 shared metadata bytes. Target unmet in P2; current implementation must be measured again.

## Milestone 1 — actual live baseline and disposable P8 benchmark

Production Supabase read-only aggregate measurements on 2026-12-10; PostgreSQL 17.11. pg_database_size = 23,926,451 bytes. No personal rows, question text, identifiers or private content retrieved. Physical relation totals include heap, indexes, TOAST and ancillary relation forks (do not add the component columns to total again).

| Relation | Rows (where measured) | Heap bytes | Index bytes | TOAST total bytes | Total bytes |
|---|---:|---:|---:|---:|---:|
| attempts | 13,866 | 1,638,400 | 770,048 | 8,192 | 2,449,408 |
| quiz_runs | 267 | 32,768 | 57,344 | 8,192 | 122,880 |
| latest_cbt_results | 15 | 32,768 | 16,384 | 8,192 | 81,920 |
| mcq_papers | not measured | 40,960 | 40,960 | 5,308,416 | 5,414,912 |
| topics | not measured | 188,416 | 163,840 | 8,192 | 393,216 |

Legacy tracking relation total: 2,654,208 bytes. Current DB size is not provider billing-meter usage and does not include an assumption about free plan capacity, object storage, future traffic or new-engine savings. Legacy tracker retains one latest full result only; do not compare it directly against all historical full results as equal functionality. Counts and sizes were measured in separate nearby SELECTs, not a transactional snapshot.

New test `tools/adaptive-tracking/phase9-local-baseline.sql` commit 7d881ec89da6baadeec7a305e093bc4214a2e3c5, blob 469aefac08e822787afc443ae2961ccc0cbc14d0: inventories all actual adaptive_private tables, public.adaptive_attempts, selected legacy/reference relations and private sequences after the real P3–P8 acceptance fixtures. Physical sizes, row counts and TOAST recorded; no individual records printed. Creates temporary compact relation using actual attempt DDL/indexes and conventional equivalent JSONB comparator with matching common metadata and index count. Replicates actual completed test-fixture payloads over 4,000 synthetic attempts/101 synthetic owner identifiers, validates all common fields and every answer/timing/marked/seen slot exactly, reports mode/size mix and measured physical attempt saving. Same bank references and auxiliary metadata are not duplicated or discarded; inventory auxiliary bytes separately, no claim that this limited fixture establishes complete system saving. Replicated small fixture payloads, different insertion ordering and fresh temp tables versus persisted relations are limitations; matched representative load and write churn follow. Ends ROLLBACK. No changes to actual application schema or permissions.

Workflow `.github/workflows/adaptive-tracking-local.yml` commit a62f47cc9af1ddedae3a5fdfef1f92785353608c runs this step after the verified P8 local browser tests and before existing advisors, loopback guard retained; no dependency/provider version change. [CI 48471200946](https://github.com/afsar069/akexplained-site/actions/runs/48471200946) status in_progress at checkpoint. Require actual PHASE9_ACTUAL_SCHEMA_INVENTORY, PHASE9_ACTUAL_SCHEMA_TOTAL, PHASE9_BASELINE_EQUIVALENT_OK, PHASE9_MATCHED_RELATION_BYTES, PHASE9_MATCHED_ATTEMPT_SAVING, PHASE9_BASELINE_COMPLETE, P8 regressions and overall SUCCESS before accepting measured values. No new storage saving claim until results exist.

## Remaining milestones

2. Representative growth benchmark using actual runtime writes: balanced exam/revision/daily, 50/90/100/150 slots, random and repetitive timing, multiple users and immutable bank versions, custom/selection order, notebook/legacy recovery metadata, first answer/update churn; compare equivalent full history, report total and incremental physical growth, include shared/version/auxiliary/index/TOAST/sequence costs and WAL limitations.
3. Read/write/API performance: warm repeated timings (median and tail), query plans, actual Auth/REST response/request payload bytes and operation counts; distinguish local latency from hosted performance and API bytes from billed egress. Review P8 advisor auth_rls_init_plan on fixture membership and nine unindexed foreign keys; benchmark before changing indexes/policies.
4. Lossless optimization experiments (answer packing, timing representation, repeated manifests, targeted indexes), exact round-trip and compatibility gates, no dropped fields. Benchmark each candidate against the same input and equivalent baseline. Keep v1 until any new codec migration and backward compatibility verified; no unnecessary storage service.
5. Re-run representative growth/performance and full security/browser/migration regression on the chosen candidate. Report actual achieved saving vs 80% target, tradeoffs, current official free-plan limit and measured scenarios without promises. If target unmet, document and obtain owner decision before release. P1 recovery/backup and P10–P12 gates remain binding.

Next exact action: inspect CI for first baseline; fix failures and record raw measured relation/attempt sizes, then implement representative mixed workload, network/latency measurements and targeted lossless tuning. P9 remains unchecked.
