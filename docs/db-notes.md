# Database notes — user accounts

These notes cover the first database migration for user accounts:
`supabase/migrations/20261024120000_create_user_accounts.sql`.

This change is **database only**. There is no sign-up screen, login screen, or
any other front-end code yet. The tables and rules below are the foundation the
app will sit on later.

## What the migration sets up

It creates three tables, one trigger, the grants that expose the tables to the
Data API, and the row-level security (RLS) rules that keep each user's data
private.

### 1. `profiles`

One row per user. It holds the small amount of profile data the app needs that
does not belong in Supabase's built-in `auth.users` table.

| Column          | Meaning |
| --------------- | ------- |
| `id`            | The user's ID. It is the same value as the user's ID in `auth.users`. If the user is deleted, this row is deleted too. |
| `display_name`  | The name shown on screen. Starts empty until the user sets one. |
| `avatar_id`     | Which avatar the user picked. Empty until they choose one. |
| `created_at`    | When the row was created. |

**A profile is made for you automatically.** A trigger runs whenever a new user
is added to `auth.users` and inserts a matching `profiles` row (with `id` set
and the rest left at their defaults). The app never has to create this row
itself. `display_name` and `avatar_id` are filled in later, by the user.

> **Trigger functions are not callable from the API.** `handle_new_user()` (the
> trigger above) and `rls_auto_enable()` (an event trigger in the live database
> that turns RLS on for any new `public` table) are `SECURITY DEFINER`. Postgres
> grants `EXECUTE` to everyone by default, which let `anon`/`authenticated` reach
> them at `/rest/v1/rpc/…`; `20261103120000_revoke_execute_on_trigger_functions.sql`
> revokes that. The triggers still fire. `rls_auto_enable()` and its event trigger
> `ensure_rls` (which auto-enables RLS on every new `public` table) were captured
> from the live database into `20261103130000_capture_rls_auto_enable.sql`, so a
> rebuild from the repo keeps the safety net; that file only records what is already
> live, so it need not be run against the existing project.

> **Note:** an earlier migration gave `profiles` a `primary_track` column. The
> second migration (below) drops it — which exam a user is preparing for now
> lives in the `user_exams` table, where a user can pick several exams.

### 2. `attempts`

One row for every question a user answers, across every quiz surface.

| Column        | Meaning |
| ------------- | ------- |
| `id`          | A unique number for the row, assigned by the database. The app does not set it. |
| `user_id`     | Who answered. Points at `auth.users`. If the user is deleted, their attempts are deleted too. |
| `question_id` | Which question was answered (a text id). |
| `topic_id`    | Which topic the question belongs to. Empty for now, because questions are not tagged with a topic yet. |
| `period_id`   | Which literary period the question was tagged with when it was answered (for example `elizabethan`). Empty for now, and for any question that is not tagged. It is kept on the attempt, so re-tagging a question later does not change old answers. |
| `is_correct`  | `true` if the answer was right, `false` if it was wrong. |
| `source`      | Where the question was answered. One of `daily`, `cbt`, `pyq`, `mock`, or `diagnostic`. No other value is allowed. |
| `answered_at` | When the question was answered. |

Three indexes make the common lookups fast: all of a user's attempts for one topic
(`user_id, topic_id`), all of a user's attempts for one period (`user_id, period_id`),
and all of a user's attempts in time order (`user_id, answered_at`).

### `quiz_runs` (added 2026-11-06)

One row each time a logged-in student **finishes a quiz** (a Daily quiz or an MCQ test). `attempts` has one
row per question, so it cannot say how many quizzes were taken; this table can. It feeds the dashboard tile
"Quizzes taken". It is **not retroactive**: quizzes finished before the table existed have no row.

| Column            | Meaning |
| ----------------- | ------- |
| `id`              | A unique number for the row, assigned by the database. |
| `user_id`         | Who finished the quiz. If the user is deleted, their rows are deleted too. |
| `source`          | `daily` (the Daily quiz) or `cbt` (the MCQ tests). |
| `bank_id`         | Which quiz: the Daily period (for example `anglo-saxon`) or the MCQ set (for example `old-english-set-1`, or `<age>-custom` for a student's own mix). |
| `level`           | `easy`, `medium` or `hard`; empty when a test mixes levels. |
| `total_questions` | How many questions the quiz had. |
| `answered`        | How many of them were answered (at least 1; a quiz with no answer leaves no row). |
| `correct`         | How many of those were right. |
| `completed_at`    | When it finished. |

`total_questions - answered` is how many were left unanswered. Rules: a student can read and add only their own
rows; nobody can change or delete a row from the browser; logged-out visitors get nothing.

### `latest_cbt_results` (added 2026-12-08)

One detailed completed CBT state per account, replaced by the next test. `user_id`
is the primary key and references `auth.users` with delete cascade. `set_id`,
`test_url`, `review_url` and `ended_at` identify the submitted test. `state` holds
selected options, exact question ids/order, difficulty/revisions, custom-test
references, marking settings and timing. No question or explanation text is stored.

Own-row SELECT/INSERT/UPDATE policies and explicit grants protect the data; anonymous
clients have no access. The invoker RPC `save_latest_cbt_result` uses `auth.uid()` and
replaces a row only if the submitted end time is at least as new, preventing late
requests from restoring an older test. Inputs are bounded and test addresses must
stay under `/exams/` or `/quizzes/mcq/`. No account id is accepted by the RPC.

The dashboard opens the original test with a `saved=<ended_at>` parameter. The CBT
engine reads this state in memory, fetches current questions through the ordinary
free/login/pass gate, validates revisions and renders its existing scoreboard and
review pages. Reopening never writes new attempts or quiz runs and never overwrites
a running local test. Old tokens are unavailable after another test replaces them.
Tests predating this feature retain only their earlier `quiz_runs` summary.
Migration: `20261208063427_latest_cbt_results.sql`, applied and read back; scratch
PostgreSQL tests cover RLS, validation, idempotency, replacement and account deletion.
Security advisors have no findings for this table/function; existing notices remain.

### `mcq_papers` (added 2026-11-07)

The MCQ sets that are **not public files**. A free set is a plain file on the site, and anyone who knows its
address can read it. A **login** set (and later a **paid** set) is kept here instead, and the database decides who may
read it. One row is one level of one set (for example `old-english-set-4` / `medium`).

| Column       | Meaning |
| ------------ | ------- |
| `set_id`     | The set, for example `old-english-set-4`. |
| `level`      | `easy`, `medium` or `hard`. |
| `access`     | `login` (any logged-in student can read it) or `paid` (not built yet, so nobody can read it). |
| `rev`        | The question file's `rev`. Raised when a question's meaning changes. |
| `status`     | `live` (students can read it) or `draft` (only an owner-side account can). Added 2026-11-12; new rows start as `draft`. |
| `body`       | The whole question file as JSON, exactly what the test page reads. It must name the same set, level and rev as the row. |
| `updated_at` | When the row was last loaded. |

Rules: a logged-in student can **read** `login` rows that are `live`, and nothing else; logged-out visitors get nothing;
**nobody can delete a row from a browser, ever** (there is no delete permission and no delete rule). Since 2026-11-12 an
account listed in `paper_admins` may add and change a `login` row from the upload page, and the database checks the paper
first (see below). The table has no link to `auth.users`, so deleting an account never touches it. Free sets are not in
this table.

### `paper_admins` (added 2026-11-12)

The short list of login accounts allowed to upload a question paper at `/admin/upload-paper/`. One row is one account.

| Column    | Meaning |
| --------- | ------- |
| `user_id` | Whose account it is. Points at `auth.users`. Deleted with the user. |
| `added_at`| When the row was added. |

Rules: a signed-in person may read **only their own** row, which is how the page answers "am I allowed?"; nobody can add,
change or delete a row from a browser. A row is added by SQL, by the site's maintainer, and only after the owner says
which account is theirs. An ordinary student has no row, so the page tells them they are not allowed.

### `paper_catalog` (added 2026-11-12)

What is publicly known **about** each paper — never its questions. A trigger keeps it in step with `mcq_papers`, and
`tools/sync_catalog.py` copies the live rows into the site's own data file, so the hub cards, the test pages and the
sitemap lines are built from it.

| Column           | Meaning |
| ---------------- | ------- |
| `set_id`         | The paper, for example `up-ap-p2-mock-test-3`. One row per paper, not per level. |
| `title`          | The name students see, for example "Mock Test 3". It comes from the uploaded file. |
| `exam_id`        | Which exam it belongs to (`exams`), or empty for the English Literature practice sets, which belong to no exam. |
| `kind`           | `mock-test` or `mcq-set`. |
| `number`         | Its number inside that series, for example 3. |
| `question_count` | How many questions in all, every level added together. |
| `status`         | `live` only when every level of the paper is live; otherwise `draft`. |
| `updated_at`     | When it last changed. |

Rules: everyone, even logged out, may read the `live` rows — those titles are already printed on the hub pages. An
owner-side account (see `paper_admins`) reads and writes all rows; nobody can delete a row from a browser.

### `notifications` and `notification_reads` (added 2026-11-13)

Messages for the student **dashboard bell**. An admin sends them from `/admin/notify/`.

`notifications` — one row per message.

| Column       | Meaning |
| ------------ | ------- |
| `id`         | The message. |
| `audience`   | `all` (everyone — a broadcast) or `user` (one student). |
| `user_id`    | Which student, when `audience = user`; empty for a broadcast. Points at `auth.users`, deleted with the user. |
| `title`      | The short heading the student sees. |
| `body`       | The message (may be empty). |
| `link`       | A page on this site to open (starts with one `/`), or empty. |
| `created_by` | Which admin sent it. |
| `created_at` | When. |

`notification_reads` — one row per `(student, notification)` the student has opened, so the bell count
clears and stays cleared on every device. A student reads and inserts only their own rows.

Rules: a student reads a broadcast or a message addressed to them; an **admin** (a `paper_admins` row) reads
all, sends one, and can delete one. Nobody updates a notification. No question or private student data is in
either table.

### Admin read of the student data (added 2026-11-13)

So the admin pages (`/admin/students/`, `/admin/reviews/`) can work, an **admin** may also read every row of
`profiles`, `attempts`, `quiz_runs` and `reviews`, and may hide/show or delete a `reviews` row. These are extra
policies keyed on `paper_admins`; a non-admin still sees only their own rows, exactly as before. No admin power
touches `auth.users`, so no email is exposed and no `SECURITY DEFINER` function was added.

### 3. `reading_progress`

One row per user per article. It records whether a user has finished an article
and when they last opened it.

| Column         | Meaning |
| -------------- | ------- |
| `user_id`      | Whose progress this is. Points at `auth.users`. Deleted with the user. |
| `article_slug` | Which article, by its slug (for example `old-english`). |
| `completed`    | `true` once the user marks the article finished. Starts `false`. |
| `last_read_at` | When the user last opened the article. |

The primary key is the pair `(user_id, article_slug)`, so each user has at most
one row per article.

## Second migration — exams, topics, and user selections

File: `supabase/migrations/20261025120000_exams_topics_and_profile_update.sql`.

The idea: a question is tagged with a **subject topic** (like `beowulf` or
`kenning`), never with an exam. Exams are mapped to topics separately, so adding
a new exam later means inserting a few rows, not re-tagging questions. It also
changes `profiles` (drops `primary_track`, adds `avatar_id` — see the note under
`profiles` above).

There are two kinds of table here.

### Reference data (everyone can read, nobody writes from the client)

- **`exams`** — the exams and tracks shown in the picker. `id` is a slug
  (`ugc-net`, `cuet-pg`, …), `name` is the display name, `status` is `active` or
  `coming_soon`, and `sort_order` sets the order. A later migration adds three
  more columns: `kind` (`exam`, `degree`, or `journey` — the family the signup
  screen groups by), `institution` (university name for a degree, null
  otherwise), and `level` (`ba` or `ma` for a degree, null otherwise). BA and MA
  are always separate rows with separate syllabi. Seeded with the seven
  competitive exams (`kind = exam`), the `literature-journey` track
  (`kind = journey`), and eight university degree tracks (`kind = degree`:
  CCSU, Delhi University, AMU, and IGNOU, each as a BA and an MA). `ugc-net` and
  `literature-journey` are `active`; everything else starts `coming_soon`.
- **`topics`** — subject topics used to tag questions, arranged as a **tree**
  (area > period > movement / writer > work). `id` is a slug, `name` is the
  display name, `parent_id` points at the parent topic (empty for a top-level
  area), `kind` says what the node is (`area`, `period`, `movement`, `writer`,
  `work`, or `concept`), and `sort_order` sets the order among siblings.
  Mastery is worked out at a parent level by rolling up its children, so the
  depth of the tree matters. Starts empty; the topic list is supplied later.
  Each British age (for example Old English) also has child period nodes for the
  site's own literary periods (for example Anglo-Saxon), added by
  `20261029170000_add_british_sub_periods.sql`.
  Writers named in the questions but missing from the tree (222 of them), three
  literary schools (Spasmodic School, Satanic School, Blue Stockings) and a new
  top-level area, World Literature, for non-English writers were added by
  `20261030120000_add_writers_schools_and_world_literature.sql`. After it the
  table holds 1702 rows. A later batch of 9 missing nodes (for example Vorticism and
  Gorboduc), `20261031120000_add_vorticism_gorboduc_and_other_missing_nodes.sql`, makes it 1711. Other names for existing topics (for example "Saki" for
  H. H. Munro) are kept in `supabase/data/taxonomy-aliases.csv`; they are not in
  the database.
  (A later migration, `20261027120000_topics_tree.sql`, replaced the earlier
  flat `age_slug` column with `parent_id` and `kind`.)
- **`exam_topics`** — which topics belong to which exam, grouped into units
  (`unit_label` like `Unit 3`, plus `unit_order`). Keyed by `(exam_id, topic_id)`.

These three have RLS on with a single read-only policy: **anyone** (signed in or
not) may `SELECT`; no client role is granted insert, update, or delete. They are
edited only from the Supabase dashboard or a trusted server.

### Per-user data (own rows only)

- **`user_exams`** — the exams a user picked (a user may pick several). Keyed by
  `(user_id, exam_id)`. `is_primary` marks their main exam; a partial unique
  index allows **at most one** `is_primary = true` row per user. `selected_at`
  records when they added it.
- **`notify_requests`** — a record that a user clicked "notify me" on a
  coming-soon exam. Keyed by `(user_id, exam_id)`, with `requested_at`.

These follow the same rule as `attempts`: a signed-in user can `SELECT`,
`INSERT`, and `UPDATE` only their own rows (`user_id = auth.uid()`), and `anon`
gets nothing. The one difference: **`user_exams` also allows `DELETE`** of your
own rows (a user may remove an exam). `notify_requests` has no delete.

## Who can see and change what

*(This section and the test checklist below cover the first migration's three
tables — `profiles`, `attempts`, `reading_progress`. The second migration's
tables follow the patterns described just above.)*

### Grants (what the Data API exposes)

The project setting **"Automatically expose new tables" is off**, so the
migration grants access by hand:

- The **`authenticated`** role (any signed-in user) can `SELECT`, `INSERT`, and
  `UPDATE` all three tables. It is **not** granted `DELETE`.
- The **`anon`** role (a visitor who is not signed in) is granted **nothing** on
  any of the three tables.

### Row-level security (whose rows)

Grants decide which *actions* are allowed; RLS decides which *rows*. RLS is
turned on for all three tables, and the rules are:

- A signed-in user can read, insert, and update **only their own rows**:
  - `profiles`: rows where `id` equals their own user id.
  - `attempts` and `reading_progress`: rows where `user_id` equals their own
    user id.
- **No one can delete** any row through the Data API: there is no delete rule,
  and `DELETE` is not granted. (Rows still disappear automatically when the user
  is deleted, because of the `on delete cascade` links to `auth.users`.)
- Every rule is written for the `authenticated` role only. A not-signed-in
  visitor (`anon`) matches no rule and has no grant, so they get nothing.

The net effect: user A can never see or change user B's profile, attempts, or
reading progress, and a logged-out visitor can see none of it at all.

## Manual test checklist — prove A cannot read B's rows

Do this once after applying the migration. You need two real accounts. The goal
is to confirm, from the client side (the same path the app will use), that one
user cannot see the other's rows.

**What you need**

- The **Project URL** and the **publishable** (anon) key from
  Supabase → Project Settings → API. Use the publishable key only — never the
  secret key.
- Two test users. Create them in Supabase → Authentication → Users (for example
  `a@test.com` and `b@test.com`), or sign them up through the API.

### Step 1 — confirm the profiles exist

In Supabase → Table Editor → `profiles`, check there is one row for each user,
with `id` matching the user ids in Authentication → Users. This proves the
auto-create trigger fired. (Viewing in the dashboard bypasses RLS — that is
expected; it is only a setup check.)

### Step 2 — sign in as A and write a row

Using the Project URL and publishable key, sign in as **A** and insert some data
as A. The quickest way is the browser console on any page where the Supabase JS
client is loaded, or a tiny script. For example:

```js
const { createClient } = supabase; // or import it
const sb = createClient(PROJECT_URL, PUBLISHABLE_KEY);

await sb.auth.signInWithPassword({ email: 'a@test.com', password: '...' });

// A writes one attempt and one reading_progress row.
await sb.from('attempts').insert({
  question_id: 'as-e-01', is_correct: true, source: 'daily'
});
await sb.from('reading_progress').insert({
  article_slug: 'old-english', completed: true
});
```

Both inserts should succeed. Note: do not send `user_id` — the policies require
it to equal your own id, so let it default from the session, or set it to A's id
explicitly.

### Step 3 — as A, read back and count

Still signed in as A:

```js
const { data: mine } = await sb.from('attempts').select('*');
console.log('A sees attempts:', mine);          // should list A's own rows
const { data: myProfile } = await sb.from('profiles').select('*');
console.log('A sees profiles:', myProfile);      // should be exactly ONE row: A's
```

A should see only A's own rows. The `profiles` read should return exactly one
row (A's), never B's.

### Step 4 — sign in as B and try to read A's rows

Sign out, then sign in as **B** in the same client:

```js
await sb.auth.signOut();
await sb.auth.signInWithPassword({ email: 'b@test.com', password: '...' });

const { data: attempts } = await sb.from('attempts').select('*');
console.log('B sees attempts:', attempts);       // should NOT include A's rows
const { data: profiles } = await sb.from('profiles').select('*');
console.log('B sees profiles:', profiles);       // should be exactly ONE row: B's
```

**Pass if:** B sees none of A's attempts and none of A's reading progress, and
the `profiles` query returns only B's own row. B has written nothing yet, so
`attempts` and `reading_progress` should come back empty for B.

### Step 5 — as B, try to read a specific A row by id

Targeting A's row directly must also return nothing:

```js
// Use an id you saw in Step 3 as one of A's attempts.
const { data } = await sb.from('attempts').select('*').eq('id', A_ATTEMPT_ID);
console.log('B targeting A row:', data);          // should be [] (empty)
```

**Pass if:** the result is empty. RLS filters the row out even though B asked for
it by id.

### Step 6 — confirm no delete and no anon access

```js
// Still as B: delete is not allowed for anyone.
const del = await sb.from('attempts').delete().eq('user_id', (await sb.auth.getUser()).data.user.id);
console.log('B delete own rows:', del.error); // should error / affect 0 rows

// Signed out: anon sees nothing.
await sb.auth.signOut();
const anon = await sb.from('profiles').select('*');
console.log('anon sees profiles:', anon.data, anon.error); // empty data / permission error
```

**Pass if:** the delete does not remove rows (no delete policy and no `DELETE`
grant), and the logged-out read returns no data.

---

If every step passes, isolation is working: each user reaches only their own
rows, deletes are blocked, and logged-out visitors get nothing.

## The paid layer — All Access pass (2026-11-18, migration `20261118130000_paid_pass.sql`)
In plain English (full rules: CLAUDE.md rule 22):
- **pass_plans** — what can be bought. Today one row, `all-access`: a price per period (set by the owner on
  `/admin/payments/`), how many days a period is (30), and the most periods at once (6). Nothing can be bought until a
  price is set and "On sale" is ticked. Anyone can read a plan that is on sale; only an admin can change one.
- **promo_codes** — discount codes: a percent (100 = free) or a rupee amount off, with an optional limit on uses, a last
  day, and "once per student". Only an admin can see or make them; the server checks a code when a student uses it.
- **pass_orders** — one row each time a student presses Pay: the price, the discount, the amount, and whether it was
  paid, failed or refunded, with Razorpay's order and payment numbers. A student sees only their own. Only the server
  writes them; an admin may only mark a paid order refunded.
- **passes** — what a payment buys: a pass from one date to another. A student sees only their own. A refund ends it.
- **paper_opens** — the first time a student opened each paid test, so the refund rule ("no paid test opened") is fair.
- **mcq_papers.access = 'paid'** — a paid paper; a student can read it only while their pass is running.
- `paper_catalog.access` copies login / paid, so a test page knows to ask for the pass instead of a login.
- **pass_plans.featured_promo / featured_label** (migration `20261118160000`): the ONE promo code shown to everyone on `/pass/`
  (an "Offer" strip with a Use code button) and what it gives in words (for example "₹50 off"). The owner picks it with
  **Show to everyone** on `/admin/payments/`. The code is still checked by the server when used. A plan that has a price is
  readable by everyone even before it is on sale (migration `20261118140000`), so the page can show the price.
- **passes.source = 'admin'** (migration `20261118150000`): a free pass given by an admin (no order, no payment). `note` says why
  and `created_by` is the admin. Only an admin can insert one, and only with source 'admin'; a student can never give themselves
  a pass. **Deleting** (migration `20261121120000`, owner 2026-11-21): policy `passes_admin_delete_given` lets an admin delete a
  pass only when `source = 'admin'`, `order_id is null` and it has ended (`ends_at <= now()`, or `ends_at <= starts_at` for one
  stopped before it began). A running pass cannot be deleted (stop it first); a student, a payment pass and a promo pass can never
  be deleted from a browser. Deleting an ended free pass changes nobody's access.
