# Phase 2 — Compact adaptive tracking design (2026-12-09)
Status: draft, synthetic payload benchmark verified; physical storage/index and lean baseline verification outstanding. No production change.

## Proposed logical model (not a migration)
- bank_version: immutable numeric ID, set ID, level, revision, canonical content hash, access policy, ordered item references, scoring rules and historical taxonomy. Store question/option versions once, not per attempt. Preserve original stable option IDs and displayed order; hashes are identity/verification, not replacements for preserved content. Do not publish gated snapshots. Reject ambiguous revisions/IDs.
- question_version: immutable numeric ID linked to stable question identity, original stem/options/correct key and tags (reuse immutable shared content where possible). Store changed versions only, never overwrite referenced versions. Numeric IDs must be collision-free; no truncation of textual IDs into hashes.
- attempt: UUID PK, owner UUID, source/set/level and mode, bank_version or custom manifest reference, encoding version, status, timestamps, elapsed time, score and marking-rule snapshot, client submission id, optimistic state version. Index (owner, set, completed_at DESC), (owner, completed_at DESC), unique (owner, submission id). Use a fixed immutable bank order for standard tests; selected subsets or shuffled tests require explicit ordered question-version references and option permutations when applicable. Custom manifests include question versions across banks, access and rule references. Never resolve historical picks against today's reordered bank.
- Payload v1 draft: ASCII 0..4 answer string in immutable displayed order (0 unanswered), uint32 big-endian elapsed milliseconds per slot (range checked; explicit unknown sentinel for imported data), marked and seen bit masks of matching length. Explicit order refs for nonstandard selections. For more than four options or multiple-answer questions use a separate versioned format, not lossy truncation. Distinguish unknown historical fields from unanswered. Validate counts/lengths/ranges and reject mismatches before writes. Timing does not determine authoritative score. Server validates question membership, entitlement, options, score and mode. Completed records immutable; active state separate or guarded transition. Never accept client correctness as authoritative.
- notebook override: sparse (owner, stable question ID) key, action keep/remove/default, changed_at, provenance/version. Derive automatic wrong counts and latest correctness from committed attempts + recoverable legacy events; no duplicate question text. Proposed precedence: explicit keep persists even after mastery; remove suppresses until a new verified wrong event (offer restore); default mastery determined by agreed criteria, not inferred from one right answer. Preserve attempts irrespective of notebook action. Benchmark query cost and optional summary cache; cache rebuildable, not authoritative. Track revision mode separately from exam ranking.
- Legacy import ledger: source stable key, owner, source version, recoverability flags, imported attempt/event reference, uniqueness to make import repeatable. Original historical rows preserved. Existing run totals are not sufficient to invent an ordered answer history; wrong IDs can be imported independently. Latest full state only recover when version and account match. Guest local state requires explicit account binding; never assume owner.
- RLS and permissions: authenticated own-row reads, no anonymous records; explicit grants, no client writes to verified score fields. Trusted submission service validates auth and access. Admin aggregate analytics with least privilege. Avoid broad SECURITY DEFINER; if necessary isolate, restrict grants and verify caller. No public paid data. Preserve existing ranking baseline; stage transition after comparing results, never allow new revision events to inflate exam score.
- Rollback: feature flag off by default; additive staging tables only, preserve legacy reads/writes until verified cutover. Record versioned dual-write/outbox strategy and reconcile without duplicate score events; never drop old data. On rollback stop new activation, retain new records and replay/reconcile safely; no destructive down migration. Verify restore from private backup before production approval.

## Measured payload benchmark
Run tools/adaptive-tracking/payload-benchmark.sql (read-only synthetic SELECT). Results on live Postgres 2026-12-09:
| N | Fixed compact bytes | Custom compact bytes | Verbose JSONB bytes | Fixed saving | Custom saving |
|---|---:|---:|---:|---:|---:|
|50|288|492|6594|95.63%|92.54%|
|90|498|862|11870|95.80%|92.74%|
|100|550|954|13182|95.83%|92.76%|
|150|812|1416|19774|95.89%|92.84%|

These are logical datum sizes, not physical relation sizes; JSONB TOAST compression, heap/index overhead, shared version snapshots, order permutations, notebook overrides and legacy tracking are excluded. A 200-byte common overhead scenario is illustrative only. The existing latest state averaged 1,298 bytes in the earlier live snapshot; not directly comparable to the verbose synthetic format. Do not claim 95% real-world or 80% incremental savings from these figures.

## Pending verification
- Run lean-payload-benchmark.sql; connector was unavailable twice, script committed but unexecuted.
- Build isolated Postgres fixtures with representative random and repetitive answer/timing patterns, standard/custom/shuffled modes, version changes, sparse keep/remove, repeat mistakes, legacy imports and all common metadata. Compare equivalent logical information in lean current-style JSONB and proposed binary/typed layout. Measure pg_total_relation_size including indexes/TOAST, shared versions and notebook; report both incremental and overall system growth and latency. Never compare missing fields against complete records. Include synthetic tests for exact decode, invalid ranges, revision/key changes, ordering and rollback. No live schema test.
- Confirm existing ranking transition, mastery rules and recovery semantics. P1 backup and exact reset cause remain outstanding. P2 stays unchecked until reproducible physical benchmark and compatibility tests are complete. P9 repeats benchmark on finished system.

## Follow-up — 2026-12-09
Lean baseline SELECT now executed successfully:
| N | Fixed lean JSONB | Fixed compact | Fixed saving | Custom lean JSONB | Custom compact | Custom saving |
|---|---:|---:|---:|---:|---:|---:|
|50|2680|288|89.25%|4084|492|87.95%|
|90|4768|498|89.56%|7292|862|88.18%|
|100|5280|550|89.58%|8084|954|88.20%|
|150|7976|812|89.82%|12180|1416|88.37%|

Codec prototype and tests: tools/adaptive-tracking/codec.cjs and codec.test.cjs; 80 assertions passed in JS execution before committing the same function bodies. Tests cover fixed and custom order, count/length, unknown timing, maximum timing, invalid answers/refs/padding, original option order, changed version IDs. These are prototype tests, not production integration or security tests. Option shuffling per attempt requires its own explicit immutable displayed-order manifest; caller must bind and validate manifest identity on server. Legacy unknown answers cannot be represented by answer 0; imports need separate recoverability flags/format. No multi-answer support in v1.

Physical benchmark remains unexecuted: no isolated PostgreSQL runtime available in this session; no temporary or permanent tables created in live database. Actual relation/index/TOAST, notebook, legacy and version-bank overhead still unknown. P2 remains partial. Do not treat payload savings as final storage savings.

## Physical measurement — 2026-12-09
CI run 48233433484, job 148062622171: successful on PostgreSQL 17, 80 codec assertions, exact reconstruction of 390,000 slots across 4,000 attempts. Measured relation totals including indexes and TOAST:
| Relation | Heap bytes | Index bytes | Total bytes |
|---|---:|---:|---:|
| Lean JSON | 4644864 | 892928 | 7815168 |
| Compact | 2736128 | 892928 | 3661824 |
| Shared versions | 245760 | 65536 | 344064 |
| Notebook overrides | 65536 | 73728 | 163840 |
| Legacy import | 32768 | 40960 | 98304 |

53.14% attempt relation saving; 49.32% saving including the same 606,208-byte shared overhead on both sides. These measurements supersede any unverified physical storage assumptions above. The 80% target is NOT met against lean JSON in this fixture. Average compact relation cost ~915 bytes per attempt, versus ~1,954 bytes lean, excluding shared overhead. Actual site totals will vary. Indexes alone take 892,928 bytes in each layout; retaining equivalent index/query capabilities is important.

Design decision: retain the lossless v1 format as a working foundation, not as a final storage optimum. In subsequent tuning, evaluate 3-bit answer packing, lossless variable-width timing deltas/unknown sentinel, compact order dictionaries, realistic repeated vs diverse manifests, and index consolidation only where equivalent queries remain performant. Compare equivalent fields with compressed JSON; never drop timing, old scores, recovery, or notebook capabilities to chase the target. The fixture is synthetic and does not include every final production field, full historical bank evolution, option shuffle permutations, real legacy tables or live traffic. P9 must measure the finished design. No production tables changed.

Additional compatibility assertions (legacy unknown fields and idempotent replay, historical version coexistence, savepoint rollback) committed in 2d016c1d6a29dd95d4682da89de3d7ad3d1339ef; CI result must be checked before closing P2. Actual cutover/rollback rehearsal remains P11.

## Phase 2 closeout — 2026-12-09
**DONE — design and synthetic benchmark/compatibility verification.** Final CI [run 48234188543](https://github.com/afsar069/akexplained-site/actions/runs/48234188543), job 148065099675, commit 2d016c1d6a29dd95d4682da89de3d7ad3d1339ef, completed successfully. Log confirms 80 codec assertions, ROUNDTRIP_OK for 4,000 attempts / 390,000 slots, and LEGACY_VERSION_ROLLBACK_OK. Duplicate legacy replay was ignored, unknown selected answers and timing remained null, old and corrected versions coexisted, and simulated failed write rolled back without affecting the legacy fixture. The transaction ended with ROLLBACK. The same physical sizes were reproduced: lean 7,815,168 bytes, compact 3,661,824 bytes, shared overhead 606,208 bytes; 53.14% attempt saving and 49.32% combined saving. The 80% target remains unmet; carry optimization and full-system measurements to P9. Phase 2 is complete as a design/benchmark milestone, not as production readiness or a waiver of the target. P3 can build on the tested lossless representation in isolation, retaining the ability to change encoding before release. Full migration/security/cutover checks remain P3/P4/P10/P11. P1 ownership/backup/reset cause gaps remain open. No production runtime, database or ranking changes.

## Phase 2 design acceptance — 2026-12-09

CI run [48234188543](https://github.com/afsar069/akexplained-site/actions/runs/48234188543), job 148065099675, commit 2d016c1d6a29dd95d4682da89de3d7ad3d1339ef: completed successfully. Log readback verified 80 codec assertions, ROUNDTRIP_OK (4,000 attempts, 390,000 slots), LEGACY_VERSION_ROLLBACK_OK, and transaction ROLLBACK. Duplicate legacy recovery event was ignored, unknown selected option and timing stayed NULL, original and corrected question versions retained different keys and option order, savepoint rollback left the original synthetic relations unchanged. Repeated physical measurement exactly matched run 48233433484: 7,815,168 versus 3,661,824 bytes for lean and compact attempts; 53.14% attempt-only saving, 49.32% with the same 606,208 bytes of shared metadata.

P2 design and benchmark acceptance is complete. **The 80% physical storage target remains unmet**; P9 must evaluate lossless tuning and full-system cost, and the owner must review the actual measured saving before release. This is not a production migration or production readiness decision. P3 may build the additive staging implementation based on the validated design. P1 account ownership, independent backup and exact historical reset trigger remain unresolved; P10 and P11 must verify security, integration and real rollback/recovery. No production schema, code, student record or ranking changed.
