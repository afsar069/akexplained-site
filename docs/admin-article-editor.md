# Admin article editor

## Phase 1 • Local implementation and verification

Owner decision: keep editing inside Admin. Leave public articles and their controls unchanged. Use the existing article files and publishing service. No new subscription, storage service or database change.

Local branch `feature/admin-visual-editor`, implementation `9d66aa0f5564327d321ea092afa67c9a8c84bc0d`, based on `60515bbb`. No PR, hosted CI run, staging deployment, production write or live release for this branch. The GitHub push-run lookup for the starting commit returned no runs.

### Using the editor

1. In Admin, choose All articles and Edit. To start from scratch, open the article publishing form and choose New article. Importing a Markdown file remains available.
2. Edit the title and description directly. The title supplies the only main heading. Use the style menu for section headings. Select text for formatting, lists, quotations and links. Paste inserts plain text. Focus mode expands the writing area. Jump to section navigates long articles.
3. Use Images to edit an existing illustration or the Image toolbar button to insert one. See Phase 3 below. Table inserts a three-column grid. Tab advances and adds a row at the end. Enter leaves the table.
4. Choose Check & preview. Check the address, warnings, pictures and preview. Back to editing returns to the document. Update article or Publish this article uses the existing owner-only endpoint. The existing address is locked when opening from All articles. A visual change invalidates the previous checks. Leaving with unpublished edits prompts a browser warning when supported. See Phase 4 for local autosave.

### Implementation

- `admin/upload-article/index.njk`, `assets/article-editor.css` and `assets/upload-article.js` integrate the existing owner gate, read, validation, image conversion, preview and explicit publish. Server permissions remain unchanged.
- `tools/article-editor/editor.js` uses ProseMirror directly for the visual document, commands, history and keyboard controls. `format.js` uses the site's Markdown parser, stores original block text by node identity and validates changed blocks by parsing the output. Unchanged metadata stays in place. Existing illustrated figures retain their original markup as single objects. DOMPurify filters the visual figure and preview display. The source import is still a privileged operation for trusted article files. Unsupported markup can require source editing.
- From `tools/article-editor`, run `npm ci` then `npm run build` after source edits. Commit the generated `assets/article-editor.js` and `assets/article-editor-licenses.txt`. The normal Eleventy build needs no additional installation. Run `npx eleventy` in the repo root and then `npm test` in the editor directory with Playwright available and Chromium at `/usr/bin/chromium` or set CHROMIUM.

### Verified locally

- `check.mjs` opened 56 articles, preserved unchanged bodies and title/description lines, inserted text and parsed each edited article back to the expected document. Re-serialized 9,404 non-figure blocks including 59 tables. Preserved 198 figures. Also tested edited sample tables, lists, quotes, headings, formatting and literal special characters.
- `browser.cjs` used Chromium with simulated authentication and intercepted requests. Guest denial, opening an age article, formatting, undo/redo, preview, replacement payload, creating a notes article, rejecting unsafe links, image conversion and caption, lists, 375px layout, table navigation, missing-field blocking, importing source and jumping to a heading passed. No actual article was published. Other site scripts were stubbed for the isolated form test.
- Eleventy 3.1.6 wrote 1,670 files. A local scan of 158,938 root-relative links and assets in built HTML found no missing targets after allowing configured redirects and ignoring HTML comments. Only `/admin/upload-article/` references the editor bundle.

## Phase 2 • Signed-in local preview and updates

Implementation commit `9bac332b5022bd4d7376d7d2a18994bfa750f262` on `feature/admin-visual-editor`, based on `5d98a082`. Local integration verified. No hosted staging, production login, Supabase deployment, public article change, PR or hosted CI run for this branch.

### What changed

- All articles → Edit still opens the owner form. The form pins the Git blob version returned by the first read of each address. Imports also check the repository before offering replacement. Successful saves return the next version for further edits. The original signed-in account is checked again before sending changes.
- `supabase/functions/publish-article/index.ts` checks the caller and admin membership on every request. Replacement needs explicit confirmation and a matching version. Missing, changed or deleted sources cannot be silently overwritten or recreated. The final GitHub write also uses the checked blob SHA. A late conflict can leave already-uploaded pictures in the repository. It cannot replace the newer article. The free MCQ and Daily branches are unchanged.
- `assets/upload-article.js` and `admin/upload-article/index.njk` pause updates on conflict. Keep the tab open, download your text, open the latest version in another tab and copy across your changes. Pictures are referenced by path in the download. Reinsert unpublished pictures from the original files. No automatic merging or draft storage.
- `_data/notesIndex.js` and `admin/articles/versions.njk` build `/admin/articles/versions.json` from public notes paths and Git blob IDs. The live check requires the saved version in the deployed build and a successful article response. No edit controls on reader pages.

### Evidence and repeatability

1. Eleventy wrote 1,671 files. 158,938 root-relative asset and link references checked, no missing targets. All 56 generated version IDs matched Git. Phase 1 regressions passed with `npm test` in `tools/article-editor`. Deno type checking passed using the npm Supabase client.
2. For the isolated test, install Deno 2.9.9 and @supabase/supabase-js 2.118.0 with npm under a temporary prefix and point EDITOR_TEST_DEPS to it (default `/tmp/editor-tools`). With Playwright, Chromium, Git, Docker and a fresh Eleventy build, run `bash tools/article-editor/integration.sh` from the repository root. The script uses disposable loopback containers for Auth, PostgreSQL and PostgREST with a minimal copy of the admin membership policy. Credentials are generated for two synthetic accounts. No production credentials or hosted resources are used.
3. `integration.cjs` exercised the real sign-in form and site scripts in Chromium. The Deno handler ran with the npm client substituted for the JSR import, a local listener and a local Git adapter replacing GitHub. Guest denial and non-admin read and write rejection passed. The admin opened Structuralism and The Age of Chaucer from the list. Two consecutive saves, a stale second tab, download and reopen, age-folder update, reload and a competing commit between check and write passed. An initial automation timeout during scrolling was resolved by focusing the editor tab and letting preview scrolling settle.
4. The old build was rejected even though the page existed. A separate Eleventy rebuild rendered both edited articles and the new version check passed. Containers were removed. Live GitHub API behaviour, production permissions and Cloudflare delivery remain release checks.

### Release order

On owner-approved release, deploy the updated article function and matching Admin build together, function first. Older unversioned replacements are rejected. Refresh open Admin forms after preserving any unsaved edits. Verify read and update on an owner-approved article and check the resulting deployed version. Do not use a production article for synthetic test content.

## Phase 3 • Article image manager

Built on `feature/admin-visual-editor` from `8bd8a121`. Implementation `34d6d1f9dc12fc28b09d1bfc5e03c67a6d1ba3df`. Local testing only. No hosted CI, pull request, release, production upload or live article change. The editor remains inside Admin.

### Owner workflow

- Choose **Images** in the top bar to see pictures from the current article. Select a thumbnail or click a picture in the article. To add one, place the cursor in a paragraph and use the **Image** toolbar button.
- Edit the alt text and caption independently. The default is full column width without cropping. Left, right and small portrait layouts are for wrapping text. Place these before a paragraph. They become full width on phones.
- Expand **Credit, source and licence** to change attribution. When replacing credited work, review the original details and confirm the new attribution. Check accuracy yourself. The editor does not verify rights or infer authorship. Use **Keep original image** to cancel a file replacement while retaining edits to the fields.
- **Apply changes** updates the open document. **Remove from article** removes that occurrence after confirmation. Undo and redo work before publishing. Existing files are never deleted or overwritten. Use **Check & preview**, then **Update article** to publish.
- The manager covers body pictures in the site's standard illustration format. Hero metadata, diagrams and custom illustrations with complex markup stay outside this gallery. The original ten-new-image limit per publish applies.

### Implementation and checks

- `tools/article-editor/images.js` implements the gallery and image commands. `editor.js` connects the commands to ProseMirror. The dialogs and responsive styles live in `admin/upload-article/index.njk` and `assets/article-editor.css`. Rebuild `assets/article-editor.js` from the editor directory after source edits.
- `assets/upload-article.js` converts JPEG, PNG and WebP locally, rejects failed conversion or results over 200 KB and keeps the local preview during rebuild without resending saved files. Replacement uses a fresh WebP address and removes stale artwork identifiers. The existing Phase 2 publishing function is unchanged.
- `npm test` in `tools/article-editor` includes `images.test.cjs`. The gallery found 161 pictures across the article fixtures and excluded 37 diagrams. Chromium checks covered desktop and 375px, the double-linked Victorian Reading Room credit, layout, source link validation, invalid file recovery, replacement, removal, undo, redo and preview. Fixed blank lines that could break Markdown serialization after editing captions.
- The local Eleventy build wrote 1,671 files. All 158,938 root-relative references checked against files and redirects passed. The prior 56-article and 9,404-block regression checks passed.
- `bash tools/article-editor/integration.sh` now checks that replacement WebP bytes, the edited caption and original reference survive signed-in local save, reopening and a separate site build. A repeat test caught an intermittent edit-position assertion after dialog focus changed. The test now brings each tab forward, verifies the cursor at paragraph start before typing and checks the inserted text before saving. The final run passed, including concurrent update protection. No live credentials were used.

## Phase 4 • Drafts and version recovery

Local implementation `8ce03690bc779de3f586eeedc7cb555df2fc5a52` on `feature/admin-visual-editor` from `b8d381fa`. No production write, hosted CI, PR or deployment. The matched article function must ship with the Admin changes after release approval. Earlier unversioned article functions do not support website history.

### Saving and recovering work

- Write in the Admin editor. Automatic saves run after a one-second pause or about every eight seconds during continued typing. Watch for **Saved in this browser**. **Save draft** or Ctrl/Cmd+S creates a separate manual snapshot. Each tab has its own rolling autosave. An abrupt close before storage completes can lose recent changes.
- Use **Drafts & history** on the new article form for new work or open the existing article through All articles for that article's copies. Select Restore and confirm. The editor backs up current unpublished work before replacing it. A failed backup blocks restore. Check the preview and confirm replacement before publishing. Restoring alone does not write to the website.
- Local copies contain Markdown, title and description, address and referenced local images. IndexedDB records are filtered by account and article. They are not encrypted or synced across profiles or devices. Use a trusted browser. Clearing site data or deleting a copy removes it. Delete unneeded manual snapshots to reclaim space. A successful publish clears the active tab's rolling copy and leaves manual versions intact.
- Website history shows up to 20 commits from the current article path on main. These are file versions, not a record of successful deployments. Image references are restored with the text. A removed historical image may need to be supplied again. The update still checks the version opened in the current tab.

### Files and verification

- `admin/upload-article/index.njk`, `assets/article-editor.css`, `assets/article-drafts.js`, `assets/upload-article.js` provide the Admin-only controls, local records and restore flow. The new asset is separate from the editor bundle. `supabase/functions/publish-article/index.ts` reuses the admin check and validates revision membership in the requested article's history before reading it. No database migration or new hosted service.
- Local Eleventy build wrote 1,671 files. 158,939 root-relative references checked with no missing targets. The Edge Function passed Deno checking with the npm client substitution described in Phase 2. The full editor npm test suite passed including `drafts.test.cjs` (manual save, autosave, close and reopen a tab, picture recovery, pre-restore backup, deletion and account separation).
- The isolated signed-in test in `tools/article-editor/integration.cjs` passed with test accounts and a disposable Git repository. It rejected non-admin history access and an unknown revision, restored earlier article text without committing, and retained two-tab conflict handling. The test initially timed out waiting for selection after save. Waiting for the form to be interactive and focus to settle before Ctrl+Home resolved the timing issue. Live GitHub permissions and production history are unverified.

## Phase 5 • Study blocks

Local implementation `d201bdce3efd3f584343ca0a6762a329c7080705` on `feature/admin-visual-editor` from `5913219b`. No hosted CI, PR, deployment or live content changes. The Admin-only editing rule still applies. The matching Phase 4 publishing service remains necessary for the full release.

### Using Blocks

1. Open an article in Admin. Place the cursor in the article body outside a list, table or quotation. Choose **Blocks** in the toolbar.
2. Choose Important note, Exam point, Definition, Writer profile, Important quotation, Timeline, Image with text, Related articles or MCQ practice. Fill the labelled fields. For a timeline, add events in reading order. For a quotation, supply the author or source. Check the wording and attribution yourself.
3. Select related articles and MCQ destinations from the site's build-time lists. A newly published destination appears after rebuilding and refreshing the editor. Linking does not change quiz access. Image with text opens the existing picture manager. It inserts a side image and ordinary editable paragraphs that stack on phones.
4. Click an existing study block to edit or remove it. Use the image manager for picture changes and type directly in the accompanying paragraph. Review the full article before publishing. Blocks also work with undo, redo and draft recovery.

### Implementation and tests

- `tools/article-editor/blocks.js` and `admin/upload-article/index.njk` provide the chooser and forms. `editor.js`, `images.js` and `format.js` integrate ProseMirror commands, the image workflow and static HTML in the existing Markdown body. Text fields use text nodes. No reader-side editor scripts or new database tables. `assets/study-blocks.css` supplies shared styling for preview and reader pages with blocks through `_includes/base.njk`. Editor controls are in `assets/article-editor.css`. The generated bundle is `assets/article-editor.js`.
- `tools/article-editor/blocks.test.cjs` covers all nine options, repeat rows, duplicate link rejection, literal markup, editing, history, preview, draft restore, 375px display and removal. All 56 notes and 32 MCQ destinations (including the practice hub) resolved to built pages.
- The isolated signed-in `integration.sh` run saved an exam point, updated the article again and verified the text and stylesheet in a rebuilt copy. Version restore, permissions and conflict tests passed. Production remains untested. Local Eleventy wrote 1,671 files and the link scan checked 158,940 references with no unresolved targets.

## Phase 6 • Compatibility and recovery

Local implementation `234868f16c6cd4441de5f016ca7b5554396182a5` on `feature/admin-visual-editor`, based on `9fbc33fc`. The Actions lookup for the starting commit returned no runs. All six phases have local verification. No push, PR, hosted CI, deployment or production writes in this phase.

### Layout and article checks

- In landscape at 568 × 320, wrapped controls left 81 CSS pixels for writing. In `assets/article-editor.css`, focus mode now uses a horizontally scrollable toolbar on short screens. This left 136 pixels in the same test. Swipe along the toolbar to reach more commands.
- Run `npm run build` in `tools/article-editor`, then `npx --no-install eleventy --quiet` at the root. The site build wrote 1,671 files. A local scan of 158,940 root-relative page and asset references found no missing targets.
- Run `npm test` in `tools/article-editor`. The format checks covered 56 articles with 59 tables, 198 figures and 9,404 other blocks including the tables. Browser tests covered editing, image management, failed uploads, drafts, account separation and all nine block choices.
- The new `tools/article-editor/compatibility.test.cjs` uses Chromium and simulated update responses. It checks focus mode at 320 × 568, 768 × 1024 and 1440 × 900 and their rotated sizes. On the smallest and largest screens, adding Hindi text at the end of a long article with figures, tables, quotations and lists produced a 398,731-byte update with the surrounding source preserved. The editor blocked an update over 400 KB. These are viewport tests. Physical keyboards, mobile operating systems, Safari and Firefox remain unverified.

### Recovery and release

- Run `bash tools/article-editor/integration.sh` using the Phase 2 prerequisites. The signed-in test in `tools/article-editor/integration.cjs` now confirms that an unchecked replacement displays an error and leaves the file unchanged. After confirmation, the restored version matched the original Markdown apart from possible outer whitespace and reopened without the later changes. The disposable repository also verified concurrent edit protection, stale tabs, download and rebuild. The test brings the article list tab to the foreground before clicking Edit to avoid background scrolling timeouts.
- Editing stays in Admin. Public Edit shortcuts remain deferred. The next step requires owner approval for release. Follow the Phase 2 release order using the matching function with Phase 4 history support. Verify real GitHub access and the deployed page with an approved article.

## Production release

The owner approved deployment and read-only verification with all published articles unchanged. [PR #432](https://github.com/afsar069/akexplained-site/pull/432) from `feature/admin-visual-editor` at [d98c0455](https://github.com/afsar069/akexplained-site/commit/d98c0455d7c746c3afaa76fa549732aa1b137c59) merged as [c4806420](https://github.com/afsar069/akexplained-site/commit/c48064200c84429f8ca88ee9b95564e962395f0e). Merged the latest main first, retaining both roadmap entries. Eleventy wrote 1,680 files, 159,780 internal references resolved, and the editor suite and isolated signed-in integration passed again.

- Supabase `publish-article` v14 matched the prior main source. Deployed v15 first and confirmed ACTIVE with identical source to `supabase/functions/publish-article/index.ts`. Existing in-function authentication retained. Production origin preflight returned 204. Anonymous read, history and revision requests returned 401.
- Cloudflare production deployment `8a023174` succeeded for the merge. No GitHub Actions runs found for the merge. The preview host returned 403 from this environment. Verified the custom domain directly with curl. The Admin list, editor, version manifest and two public notes returned 200. Five editor JS/CSS resources matched the tested files byte for byte. The manifest matched all 56 local versions. No changes under `notes/`.
- Chromium used curl-fetched production HTML and same-origin scripts and styles because direct browser TLS verification failed in this environment. The guest saw access denied, editor hidden and no page errors. No live owner session, update or restore was tested. On the next owner-authorized correction, verify signed-in loading and the deployed revision. Preserve any unsaved edits before refreshing older Admin tabs. Keep editing inside Admin.

## Numbering and hyperlink fixes

[PR #433](https://github.com/afsar069/akexplained-site/pull/433) from `fix/admin-editor-numbering-links` at [f66d6732](https://github.com/afsar069/akexplained-site/commit/f66d6732024d3e6f088043e6da95c1254c2d98ae) merged as [c8e94579](https://github.com/afsar069/akexplained-site/commit/c8e945798c84f1a05c861dfc42b922a5aa8188cd) with owner approval. No GitHub Actions runs were listed for the merge.

- In `tools/article-editor/format.js`, escape a literal leading question number like `1)` so Markdown preserves the paragraph. Previously this could block preview and draft saves. Existing ordered lists keep their structure.
- In `tools/article-editor/editor.js`, edit or remove one entire link across adjacent text nodes with different emphasis. URL changes preserve the title, formatting and neighboring links. Rebuilt `assets/article-editor.js`.
- Added tests in `tools/article-editor/check.mjs` and `drafts.test.cjs`. Chromium's rendered text omitted the space following the floated first letter, so preview and restored paragraph checks compare DOM text directly. The HTML and saved content both retain the space.
- Local Eleventy built 1,680 files. All 159,780 internal references resolved. The full editor suite and isolated signed-in integration passed, including 56 article round trips, draft recovery, history, updates and stale-tab protection.
- Cloudflare production `4f518c66` succeeded. The live Admin page referenced `article-editor.js?v=6b503da0` and its bytes matched the tested build. Replayed the new tests in isolated Chromium with production HTML and editor assets fetched via curl, simulated owner and no production writes. Both passed. Guest access stayed blocked, all 56 version entries matched, and no published article or backend changed. No live signed-in save was performed. Preserve any unsaved text separately before refreshing an older tab.
