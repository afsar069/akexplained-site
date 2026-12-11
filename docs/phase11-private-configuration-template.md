# AK Explained — private project configuration recovery inventory
Template only. Copy into the existing encrypted AK-Database-* capture on the owner PC. Never commit the filled copy. Do not paste passwords, tokens, API keys, signing keys, webhook secrets, database connection strings, private credential files, or student records into this document. Record secret names, authorized recovery locations and whether recovery is possible; do not rotate keys or change any settings. Use actual observations, mark unavailable settings and recovery dependencies explicitly. Every item begins PENDING; do not mark it recorded until the corresponding notes are completed. Do not seal while unresolved critical recovery dependencies remain.

## 1. Authentication and Google OAuth — PENDING
- Production Supabase project reference: almlqoxcyzwieuwrgwry (expected; verify).
- Authentication > URL Configuration: actual Site URL:
- Actual full allowed redirect URL list (no tokens/query credentials):
- Sign In / Providers: enabled providers, signup/confirmation and other relevant toggles:
- Google provider: actual client ID(s), callback URL, enabled state; secret recovery location only:
- Google Auth Platform: project/client name, client type, authorized origins, exact redirect URIs, audience/publishing status; credential recovery location only:
- Session, rate-limit, MFA, CAPTCHA and JWT policy settings as applicable:
- Email Templates: record any customized templates in a separate encrypted file; default/custom status:
- Custom SMTP: enabled/disabled; provider, host, port, sender; credential recovery location only:
- Observation date/time, missing settings and recovery dependencies:

## 2. Storage policies and settings — PENDING
- Cross-reference storage-index.json and auth-storage-changes.sql; do not duplicate object contents or change source snapshots.
- Actual bucket policies, public/private, MIME and size limits, other provider settings:
- Policy/schema evidence and any missing settings:
- Observation date/time and recovery dependencies:

## 3. Database extensions — PENDING
- Source PostgreSQL major/minor version from captured dump metadata:
- Extension names/versions, required schemas, custom grants, triggers and provider-managed differences from captured SQL or owner-observed configuration:
- Vector-table exclusions: actual application usage, additional capture needed if applicable:
- Scheduled jobs, database webhooks, outbound network integration: inventory and plan to disable in isolated restore:
- Observation date/time and recovery dependencies:

## 4. Realtime — PENDING
- Actual publications, included tables and replication settings; captured schema evidence:
- Any project-level configuration not included in SQL:
- Observation date/time and recovery dependencies:

## 5. Payment webhooks — PENDING
- Razorpay (repository reference; confirm actual live provider and mode):
- Actual webhook URL, enabled events, status, payment settings needed to restore:
- Secret names and authorized recovery locations only:
- Restore must disable real payments and outgoing webhook effects:
- Observation date/time and recovery dependencies:

## 6. Deployment and functions — PENDING
- Production repository afsar069/akexplained-site, expected branch main; confirm actual live deployment commit, build command, output directory, domain and environment-variable names.
- Cloudflare Pages production settings and external dependencies; recovery locations only for credentials.
- Edge Function source index and seven owner-observed deployment settings: verify against captured ZIP versions and any separate import maps, entrypoints, deno.json and dependency lock files.
- Android production wrapper, signing-key recovery location and deployment dependencies; no signing key value.
- Observation date/time and recovery dependencies:

## 7. Secret recovery — PENDING
- Supabase Edge Function secret names and authorized recovery location for each (not values):
- Database credentials, provider-managed keys/JWT signing and API credentials, recovery/replacement plan and impact (no actual secrets):
- Google OAuth, Razorpay, GitHub publishing, Cloudflare and any SMTP credential recovery references:
- Account access/recovery and any non-exportable dependencies:
- Observation date/time and recovery dependencies:

## 8. Isolated restore target — PENDING
- Compatible PostgreSQL/managed schema/extension versions and pinned local image references:
- Verified encrypted Docker data and WSL swap/temp paths, isolated network without external egress:
- Synthetic credentials and disabled real SMTP, external webhooks, scheduled jobs, functions and payments before import:
- Private independent encrypted copy destination and restore acceptance plan:
- Observation date/time and recovery dependencies:

## Final local review — PENDING
Only after all eight sections are actually observed and documented, create the manifest-compatible configuration-checklist.json using the exact seven archived function slugs and the eight recorded fields from the owner backup guide. Record unresolved dependencies separately; a checklist alone is not proof of recoverability.
