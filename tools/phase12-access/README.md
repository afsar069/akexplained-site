# AK Explained Phase 12 access check

This check uses the Windows PC from the backup. It needs the existing Supabase CLI in the SupabaseCLI folder under LocalAppData, Node 24 and the private encrypted V drive. Docker can stay closed. The helper has no apply mode.

1. Mount your existing encrypted V drive. Extract the ZIP and open **Check access.cmd**. Confirm the drive with **YES** only when it is mounted and private.
2. In the [production Connect panel](https://supabase.com/dashboard/project/almlqoxcyzwieuwrgwry?showConnect=true&method=session), choose **Session pooler** on port 5432. Copy the URI with the password placeholder still in it. Paste it into the first connection prompt and press Enter.
3. At the database password prompt, enter the existing Supabase database password used for the database backup. The V drive has a separate password. Each character shows as `*`. Backspace removes one star. Press Enter when done.
4. Share only the line beginning with `AK_PHASE12_`. The expected success line is `AK_PHASE12_DRY_RUN_OK | history=38 | pending=1 | first=20261209083417 | applied=0`. If you get `AK_PHASE12_STOP`, share that line only. Do not upload the working folder, screenshots, passwords or connection details.

The CLI uses a private, newly created folder on V for the fetched history. Those files may contain confidential SQL. Keep them on that encrypted volume. The helper checks the original 38 timestamps, database role privileges, the absence of adaptive tables, the candidate hash, the dry-run selection and the ledger afterward. The check does not grant remote access to the PC. A successful result establishes the local preparation path only. Keep the pilot disabled.
