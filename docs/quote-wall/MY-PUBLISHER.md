# My Publisher review plan

## 1. Audit before implementation

Branch feature/my-publisher-community starts at [0ab2e26](https://github.com/afsar069/akexplained-site/commit/0ab2e26cb3dd18900d3236c29078bf6f1a37e731), matching GitHub main at inspection. GitHub reported no push workflow runs on that SHA. Reviewed the owner rules, accounts and roadmap, Quote Wall phase notes through phase 9, foundation SQL, participation, revisits and theme migrations, API and clients. The older draft limits and review notes are superseded by deployed code.

- The old publish-with-us/index.html is a contact page. Keep the submission contacts, student rights and guidelines. Eleventy syncChrome supplies the shared header, sign-in, app tabs and footer. assets/nav.js keeps the mobile Feed route and beta switch. sw.js skips admin, API and no-store. Never put a private draft or account response in offline storage.
- quote-wall/index.html and assets/quote-wall-{client,preview}.mjs implement account checks, editor, 12 themes, feed, search, social controls, reports, admin and activity. The Edge function verifies Auth, enforces throttling, writer terms and suspension, validates immutable private objects, checks both block directions and uses service-only RPCs. Quotes and short poems publish instantly with 300/350 words, five originals per rolling day. Comments and replies have a 100-word cap. Keep authenticated view and revisit logic, follow, repost moderation, notifications and deletion cleanup. Missing pieces include public consent, guest projection, category queries, saved works, long forms, library and GitHub review.
- The participation migration permits reader-only accounts. The account name helper can fall back to identity metadata or email prefix. Reusing authenticated response objects would expose account identifiers, photos, relationship flags and comment authors. Use a separate explicit public name and opt-in covering existing and future approved posts, bio and comments. Do not backfill permission for historical items. Public visitors can read after logout, so account blocks can only filter identified sessions. Never fall back to anonymous on auth errors. Keep guest responses free of account ids, object paths, latest private comments and network lists. Existing reports, withdrawal, suspension and removal must take effect on fresh reads.
- Final owner clarification overrides the sign-in requirement for story submission, story stars and story comments. Use review for guest comments. Keep essays and criticism account-only for writing and interaction. Public Git history is permanent even after a takedown. Explain this before submission and require consent. No draft, receipt, login identifier or review notes may enter GitHub.

## Capacity before rollout

Read-only aggregate check found 32,634,547 database bytes, 44,522 object bytes across buckets, 15 RLS-enabled Quote Wall tables, five approved posts and a private bucket capped at 16,384 bytes/object. [Supabase Free](https://supabase.com/pricing) lists 500 MB database, 1 GB file storage, 5 GB egress and 500,000 function invocations. These are plan ceilings, not a guarantee of remaining monthly traffic. Ten maximum-size objects per page imply up to 160 KiB of object payload before response overhead. Even 20,000 such pages would move about 3.28 GB one way. Do not assume guest reading costs nothing.

Use [Cloudflare D1 Free](https://developers.cloudflare.com/d1/platform/pricing/) on the existing Pages platform for private review, status, throttling and discussion, with a local SQLite stand-in until approval. Cap request size and submissions, index lists, bound pages and clear manuscript payload after publication or rejection. At a 384 KiB request ceiling 1,000 queued works could approach 375 MiB before indexes. Monitor queue size, D1 reads/writes, build count, function calls and Supabase egress before activation and during rollout. No paid upgrades, hosted staging or resources created. Keep read and publication switches off until quotas, bindings and abuse controls are verified.

## Planned phases

2. Introduce responsive My Publisher with shared chrome, writing illustration, sections and rules.
3. Reuse the Quote Wall components with opt-in publisher controls, independent snapping and category cursors.
4. Add a rate-limited Pages gateway and restricted guest Edge projection. Keep bearer verification mandatory on the original API. Test service-only SQL on disposable PostgreSQL.
5. Add type chooser, plain-text preview, language, subtitle, optional place, dedication and cover, private submission receipt and status.
6. Build real library cards and stable reading links. One approved GitHub JSON source per reviewed work feeds Eleventy. Quote and poem reading uses canonical private objects with a fresh visibility check.
7. Add admin preview, explicit publish to GitHub, rejection, comment moderation and removal. Use existing admin membership. Never enable writes on previews.
8. Verify isolated SQL, API lifecycle with simulated providers, browser layouts and account changes, academic smoke tests, build and links.
9. Show the owner the local previews. Production SQL, bindings, Edge deployment, GitHub publication and main merge await approval and staging verification.
