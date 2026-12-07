# Quote Wall — foundation and release contract (7 December 2026)

## Limits and decisions
Latest owner numbers interpreted as WORDS: quote 300, short poem 350, reply 300, repost thoughts 300, bio 300. Existing critique limit remains 1,800 characters (and max 300 words). Whitespace-separated words; 12 KiB UTF-8 ceiling prevents excessive single tokens. No image/video uploads. 300–350 words may not fit on a small mobile screen; preserve all text with a compact portrait card and Read full. Longer works go to /publish-with-us/. The previous eight-line suggestion is superseded by the new poem word limit.

## Architecture
- Existing login, profile photos, MCQ and paid layers unchanged. Separate opt-in literary identity; never expose email, quiz history or private account metadata.
- New private bucket quote-wall, application/json, 16 KiB/object, user UUID/post UUID.json. Immutable object per post avoids overwriting a shared user JSON file. SQL contains only original-post metadata/index; relationships, critique/reply text, bios, repost thoughts and reports in SQL. Object metadata also consumes SQL; measure savings.
- database-foundation.sql is a **review draft**, not applied. New tables enable RLS and revoke direct browser privileges. Future authenticated server endpoint required. Use Supabase CLI to generate migration after staging verification.
- Verify bearer token with Auth getUser, derive author ID from token. Check consent, suspension, ownership, approved status and blocks both directions for all reads/writes. Admin actions require paper_admins membership; never trust client role, count, status, author or path.
- Server validates category, text and theme, enforces transactional daily quota (five posts per rolling 24 hours (owner approved)). Reserve uploading metadata row with idempotency, upload JSON with upsert false, mark pending after upload. Clean failed/abandoned reservations. Admin approves/rejects; feed returns approved posts only, excludes blocked/suspended users, paginates by (approved_at,id), bounded parallel reads, no per-user bucket enumeration. Private content never cached by service worker.
- Unique star/follow/repost constraints; preserve original credit; prevent self-star and self-follow; moderate critiques/replies/repost thoughts; API caps reply nesting to one level; real visible counts; report and block. Account deletion must remove all Quote Wall objects (including orphans, paginated/retried) before deleting account; FK cascade alone cannot delete Storage objects.
- Launch requires working server API, terms, moderation, reports, blocking, rate limits, deletion, privacy and copyright workflow, notification/profile integration, security review and mobile tests. Do not expose private tables or service credentials to browsers.

## Included
SQL schema draft, shared word validator, executable Node tests, isolated noindex /quote-wall/ composer preview with themes, counter, Read full and My Publisher link. No network requests or publication in preview. No navigation changes.

## Release gate
Run node tools/quote-wall/test-rules.mjs, staging SQL/role/storage tests, Supabase security advisors, Eleventy build and internal link checks, browser mobile/accessibility tests. Connector environment cannot clone repo or run local Supabase CLI. No production migration, bucket creation, endpoint deployment or merge in this phase.

## Phase 5 release hardening
See PHASE-5.md and phase-5-hardening.sql. The feature is default-off. No production changes; SQL drafts and local/staging test fixtures require verification.

## Approved V5 redesign
Instant original posts/comments/replies, 100-word comment/reply maximum (12 KiB technical safety ceiling); quote 300, poem 350, five originals/day. Display 60 words per post, 35 per comment, single-line latest comment; real site chrome with Feed after Home, My Quote toolbar, right rail with actual stars/comments/reposts and share/download, eye counter at bottom. Views are aggregate repeat impressions after ~900ms at >=65% visibility, not unique readers; no viewer-history rows. Plain repost immediate, repost with thoughts retains previous moderation pending owner review. Admin can browse/remove posts/comments/reposts. All changes staged in draft; no production activation. Old phase documents describe historical behavior, superseded by this section.
