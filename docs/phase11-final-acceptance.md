# Phase 11 final acceptance — owner checklist
Updated 2026-12-11. This is a release gate, not approval to merge, migrate, or activate production. Existing free infrastructure only. Do not include secrets, student data, passwords, token-bearing URLs or private backups in the repository, CI or chat.

## Already verified
- Local integrated migration, ranking, regression and encrypted scoped restore: CI [48690434313](https://github.com/afsar069/akexplained-site/actions/runs/48690434313).
- Current-main build and 127-bank / 7,441-question catalogue audit: CI [48690434319](https://github.com/afsar069/akexplained-site/actions/runs/48690434319).
- Hosted password-authenticated tracking, public catalogue sample, paid entitlement and ranking browser tests: evidence in adaptive-tracking-phase11.md.
- Staging v22 package manifest verified; HTTP 503 disabled diagnostic passed. Independent ranking flag must remain false, along with master enable, admin and receipt flags.

## Gate A — actual production backup and independent restore (owner's trusted Windows PC)
Follow [phase11-owner-backup-guide.md](phase11-owner-backup-guide.md). Use private encrypted local storage, CLI supported database export, separate Storage object bytes, function/configuration inventory, independent encrypted copy, and a fresh isolated local restore. Never put raw backups in GitHub Actions or send them here. No new paid project is required. Do not restore into either live production or the existing hosted smoke project. Keep original archive secure. The owner reports only: capture timestamp, export success, component counts, encryption/decrypt integrity success, isolated restore comparison and restored security checks, no secrets. If any step fails, release remains blocked.
Official: https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore

## Gate B — real staging Google authentication
Password-authenticated synthetic accounts already passed; Google identity count was zero on staging at this checkpoint. The existing smoke page intentionally uses only passwords and is not a Google callback handler.
1. Owner configures a separate Google OAuth web client in testing mode for dedicated test Google accounts only, with the exact staging callback https://zxzdcrteovjcixpluuyc.supabase.co/auth/v1/callback. Never reuse production OAuth credentials or modify production settings. Store client secret only in staging Auth provider configuration.
2. After an isolated Google callback client is built and reviewed, allowlist its exact preview redirect URL (not a wildcard). Keep the adaptive staging endpoint off during initial identity checks.
3. Verify actual OAuth round trip on the isolated client, signed-in identity and session, then allowlist only the two designated staging test identities before temporarily enabling adaptive smoke checks. Verify cross-account denial, logout/revocation, account switch and no production requests. Do not use real student accounts or test writes on a generic Pages preview that points at production. Disable staging flags again after checks. Owner reports pass/fail only; never send token-bearing URLs.
Official: https://supabase.com/docs/guides/auth/social-sign-in/auth-google and https://supabase.com/docs/guides/auth/redirect-urls

## Gate C — real Android TWA acceptance
The public assetlinks.json can verify package com.akexplained.app and signing certificate associations, but cannot verify behavior of the installed app. The app repository/build and physical Android device must be accessible for a complete check.
- On the existing installed production app, read-only checks: expected package/version, verified full-screen origin, launch, normal navigation, no blank screen; do not write adaptive data to production.
- For new adaptive engine acceptance, use an explicitly isolated test build/origin with staging-only credentials and correct domain association; mobile Chrome preview alone is not proof of TWA acceptance. Do not publish or replace production AAB merely to test. Test Google login/logout, owner isolation, acknowledged save, interrupted network/reconnect, duplicate submit, offline behavior, ranking display, and existing functionality. Use synthetic identities only. Record device/version and pass/fail; redact private data.
- If separate TWA build is unavailable, mark actual adaptive TWA check blocked, not passed.

## Gate D — final release review
Read-only workflow verifies exact deployed isolated preview, disabled endpoint, live public Android assetlinks and staging Google provider readiness. A successful workflow is not actual Google OAuth/device acceptance. Verify current main and exact catalogue snapshot again before release; if main changes, re-audit and re-run relevant CI. Review staging advisor findings without weakening existing access restrictions. Confirm both stage flags false and retain synthetic evidence; no production writes.
Require actual Gate A/B/C results, current CI success, reviewed migration/backfill/catch-up and rollback plan, and explicit owner approval for the specific release candidate. Phase 12 production release is separate. Never mark a blocked gate complete or merge main to manufacture a pass.
