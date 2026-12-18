# Admin article editor

## Phase 1 • Local implementation and verification

Owner decision: keep editing inside Admin. Leave public articles and their controls unchanged. Use the existing article files and publishing service. No new subscription, storage service or database change.

Local branch `feature/admin-visual-editor`, implementation `9d66aa0f5564327d321ea092afa67c9a8c84bc0d`, based on `60515bbb`. No PR, hosted CI run, staging deployment, production write or live release for this branch. The GitHub push-run lookup for the starting commit returned no runs.

### Using the editor

1. In Admin, choose All articles and Edit. To start from scratch, open the article publishing form and choose New article. Importing a Markdown file remains available.
2. Edit the title and description directly. The title supplies the only main heading. Use the style menu for section headings. Select text for formatting, lists, quotations and links. Paste inserts plain text. Focus mode expands the writing area. Jump to section navigates long articles.
3. Put the cursor where a picture should go. Choose Image, supply a description and optionally a caption. Selecting an existing figure and inserting a new picture replaces that whole figure, including credits. Keep the old attribution when required. The editor uses the existing WebP conversion and ten-image publish limit. Table inserts a three-column grid. Tab advances and adds a row at the end. Enter leaves the table.
4. Choose Check & preview. Check the address, warnings, pictures and preview. Back to editing returns to the document. Update article or Publish this article uses the existing owner-only endpoint. The existing address is locked when opening from All articles. A visual change invalidates the previous checks. Leaving with unpublished edits prompts a browser warning when supported. No automatic draft is saved.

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

## Remaining roadmap

3. Extend image management with independent caption and credit editing and layout controls. Preserve artwork licences and full-width standalone images.
4. Add draft autosave, recovery and version restore with explicit confirmation.
5. Add AK Explained study blocks. A direct Edit shortcut on public article pages is deferred to a separate future decision. Keep that shortcut out of the current rollout.
6. Expand compatibility checks across devices, large articles, special layouts and the complete update and recovery path.
