// publish-paper1 ki jaanch — sirf pure functions (koi Deno/network nahi), taaki Node me bhi test ho sakein.
// UGC NET Paper 1 ka FREE paper = ek PUBLIC file assets/questions/ugc-net-paper-1-<year>-<mon>[-<label>].json (CLAUDE.md rule 18).
// Questions par topic tag ZAROORI nahi (taxonomy me Paper 1 ke topics nahi hain, rule 11); jo tag diya ho wo asli hona chahiye,
// warna site ka build ruk jata hai (tools/check-topics.js, rule 12).

export const MON3 = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
export const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];
export const PAPER1_SET =
  /^ugc-net-paper-1-(\d{4})-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:-([a-z0-9]+(?:-[a-z0-9]+)*))?$/;

// UGC NET Paper 1 MCQ sets, by unit (CLAUDE.md rule 18, owner 2026-12-03). A free set is the PUBLIC file
// assets/questions/ugc-net-paper-1-<unit>-set-<n>.json. The ten units of the General Paper (kept here so the
// public-file gate does not depend on a repo file); the page address is <unit>-set-<n> under /exams/net/paper-1-mcqs/.
export const PAPER1_MCQ_UNITS = [
  "teaching-aptitude", "research-aptitude", "comprehension", "communication", "mathematical-reasoning",
  "logical-reasoning", "data-interpretation", "ict", "people-development-environment", "higher-education-system",
];
export const PAPER1_MCQ_SET = new RegExp("^ugc-net-paper-1-(" + PAPER1_MCQ_UNITS.join("|") + ")-set-(\\d+)$");

export function paper1McqSlug(setId: string): string | null {
  const m = PAPER1_MCQ_SET.exec(setId);
  if (!m) return null;
  return m[1] + "-set-" + m[2];
}

export type Tags = { ids: Set<string>; periods: Set<string> };

// Page ka address: <year>-<monthname>[-<label>] (ugc-net-paper-1-2004-dec -> 2004-december).
export function paper1Slug(setId: string): string | null {
  const m = PAPER1_SET.exec(setId);
  if (!m) return null;
  const month = MON3.indexOf(m[2]);
  return m[1] + "-" + MONTH_NAMES[month].toLowerCase() + (m[3] ? "-" + m[3] : "");
}

// Taxonomy CSV se: har id, aur kaun si id `period` kind ki hai (publish-article jaisa).
export function readTags(csv: string): Tags {
  const ids = new Set<string>();
  const periods = new Set<string>();
  const lines = csv.split(/\r?\n/);
  lines.shift();
  for (const line of lines) {
    if (!line.trim()) continue;
    const f = line.split(",");
    const id = (f[0] || "").trim();
    if (!id) continue;
    ids.add(id);
    if ((f[2] || "").trim() === "period") periods.add(id);
  }
  return { ids, periods };
}

const TOP_KEYS = ["setId", "rev", "ageName", "setName", "level", "levelName", "title", "exam", "subject", "paper",
  "session", "variant", "unit", "unitNumber", "topics", "topicRead", "passages", "questions"];
const Q_KEYS = ["id", "questionNumber", "question", "options", "correct_option_id", "explanation", "note", "passageId",
  "qtype", "src", "topicId", "periodId", "topic"];

function str(v: unknown): string { return typeof v === "string" ? v : ""; }

/* Ek paper ki poori jaanch. Pehli galti par hi ruk jate hain; sandesh saaf English me (wahi page par dikhta hai). */
export function checkPaper1(body: Record<string, unknown>, setId: string, tags: Tags): string | null {
  const m = PAPER1_SET.exec(setId);
  if (!m) return "That is not a UGC NET Paper 1 paper name this page can use.";
  if (str(body.setId) !== setId) return "The file says it belongs to another paper.";
  const rev = Number(body.rev);
  if (!Number.isInteger(rev) || rev < 1) return "The file has no revision number.";
  for (const k of ["title", "setName", "session", "ageName", "paper"]) {
    if (!str(body[k]).trim()) return 'The file has no "' + k + '".';
  }
  const expectedSession = MONTH_NAMES[MON3.indexOf(m[2])] + " " + m[1];
  if (str(body.session) !== expectedSession) {
    return 'The session must read "' + expectedSession + '" for this paper, but the file says "' + str(body.session) + '".';
  }
  if (body.variant != null && (typeof body.variant !== "string" || body.variant.length > 40)) {
    return "The label is too long (40 letters at most).";
  }

  // Passages (optional)
  const passageIds = new Set<string>();
  if (body.passages != null) {
    if (!Array.isArray(body.passages) || body.passages.length > 20) return "The passages are not in a form this page can read.";
    for (const p of body.passages as unknown[]) {
      const o = (p || {}) as Record<string, unknown>;
      if (!str(o.id).trim() || !str(o.text).trim()) return "Every passage needs an id and its text.";
      if (passageIds.has(str(o.id))) return 'The passage id "' + str(o.id) + '" is used twice.';
      passageIds.add(str(o.id));
    }
  }

  const qs = body.questions;
  if (!Array.isArray(qs) || !qs.length) return "The file has no questions.";
  if (qs.length > 300) return "A paper can have 300 questions at most.";
  const seenId = new Set<string>();
  const seenText = new Set<string>();
  for (let i = 0; i < qs.length; i++) {
    const q = (qs[i] || {}) as Record<string, unknown>;
    const where = "Question " + (i + 1) + ": ";
    const id = str(q.id);
    if (!id) return where + "it has no id.";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) return where + 'the id "' + id + '" may only use lower-case letters, digits and hyphens.';
    if (!id.startsWith(setId + "-")) return where + 'its id "' + id + '" does not belong to this paper.';
    if (seenId.has(id)) return where + 'the id "' + id + '" is in this file twice.';
    seenId.add(id);
    const stem = str(q.question).trim();
    if (!stem) return where + "it has no question.";
    if (stem.length > 3000) return where + "the question is too long.";
    const opts = q.options;
    if (!Array.isArray(opts) || opts.length !== 4) return where + "a question must have exactly four options.";
    if (opts.some((o) => typeof o !== "string")) return where + "the options must be plain text.";
    const clean = (opts as string[]).map((o) => o.trim());
    if (clean.some((o) => !o)) return where + "one of its options is empty.";
    if (clean.some((o) => o.length > 600)) return where + "an option is too long.";
    if (new Set(clean).size !== 4) return where + "two of its options are the same.";
    const right = q.correct_option_id;
    if (!(right === 0 || right === 1 || right === 2 || right === 3)) return where + "the right option is not marked 0 to 3.";
    if (q.explanation != null && (typeof q.explanation !== "string" || q.explanation.length > 3000)) return where + "the explanation is not plain text, or is too long.";
    if (q.note != null && (typeof q.note !== "string" || q.note.length > 220)) return where + "the note must be plain text of 220 letters or less.";
    if (q.passageId != null && q.passageId !== "" && !passageIds.has(str(q.passageId))) return where + 'it points at a passage "' + str(q.passageId) + '" that is not in the file.';
    const topic = str(q.topicId).trim();
    if (topic && !tags.ids.has(topic)) return where + 'its topicId "' + topic + '" is not in the topic list.';
    const period = str(q.periodId).trim();
    if (period && !tags.periods.has(period)) return where + 'its periodId "' + period + '" is not a period.';
    // Wahi sawal do baar = wahi shabd AUR wahi chaaron option (options ka order nahi dekhte).
    const key = stem.toLowerCase().replace(/\s+/g, " ") + "\u001e" + clean.map((o) => o.toLowerCase().replace(/\s+/g, " ")).sort().join("\u001f");
    if (seenText.has(key)) return where + "the same question (same words and same options) is in this file twice.";
    seenText.add(key);
  }
  return null;
}

/* Ek free MCQ set ki poori jaanch (ugc-net-paper-1-<unit>-set-<n>). PYQ ke session/variant ki jaanch nahi; baaki
   sawalon ki jaanch wahi (4 option, sahi jawab, id is set ki, tag ho to asli, wahi sawal do baar nahi). */
export function checkPaper1Mcq(body: Record<string, unknown>, setId: string, tags: Tags): string | null {
  if (!PAPER1_MCQ_SET.test(setId)) return "That is not a UGC NET Paper 1 MCQ set name this page can use.";
  if (str(body.setId) !== setId) return "The file says it belongs to another set.";
  const rev = Number(body.rev);
  if (!Number.isInteger(rev) || rev < 1) return "The file has no revision number.";
  for (const k of ["title", "setName"]) {
    if (!str(body[k]).trim()) return 'The file has no "' + k + '".';
  }
  const qs = body.questions;
  if (!Array.isArray(qs) || !qs.length) return "The file has no questions.";
  if (qs.length > 300) return "A set can have 300 questions at most.";
  const seenId = new Set<string>();
  const seenText = new Set<string>();
  for (let i = 0; i < qs.length; i++) {
    const q = (qs[i] || {}) as Record<string, unknown>;
    const where = "Question " + (i + 1) + ": ";
    const id = str(q.id);
    if (!id) return where + "it has no id.";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) return where + 'the id "' + id + '" may only use lower-case letters, digits and hyphens.';
    if (!id.startsWith(setId + "-")) return where + 'its id "' + id + '" does not belong to this set.';
    if (seenId.has(id)) return where + 'the id "' + id + '" is in this file twice.';
    seenId.add(id);
    const stem = str(q.question).trim();
    if (!stem) return where + "it has no question.";
    if (stem.length > 3000) return where + "the question is too long.";
    const opts = q.options;
    if (!Array.isArray(opts) || opts.length !== 4) return where + "a question must have exactly four options.";
    if (opts.some((o) => typeof o !== "string")) return where + "the options must be plain text.";
    const clean = (opts as string[]).map((o) => o.trim());
    if (clean.some((o) => !o)) return where + "one of its options is empty.";
    if (clean.some((o) => o.length > 600)) return where + "an option is too long.";
    if (new Set(clean).size !== 4) return where + "two of its options are the same.";
    const right = q.correct_option_id;
    if (!(right === 0 || right === 1 || right === 2 || right === 3)) return where + "the right option is not marked 0 to 3.";
    if (q.explanation != null && (typeof q.explanation !== "string" || q.explanation.length > 3000)) return where + "the explanation is not plain text, or is too long.";
    if (q.note != null && (typeof q.note !== "string" || q.note.length > 220)) return where + "the note must be plain text of 220 letters or less.";
    if (q.passageId != null && q.passageId !== "") return where + "an MCQ set does not use a reading passage.";
    const topic = str(q.topicId).trim();
    if (topic && !tags.ids.has(topic)) return where + 'its topicId "' + topic + '" is not in the topic list.';
    const period = str(q.periodId).trim();
    if (period && !tags.periods.has(period)) return where + 'its periodId "' + period + '" is not a period.';
    const key = stem.toLowerCase().replace(/\s+/g, " ") + "\u001e" + clean.map((o) => o.toLowerCase().replace(/\s+/g, " ")).sort().join("\u001f");
    if (seenText.has(key)) return where + "the same question (same words and same options) is in this file twice.";
    seenText.add(key);
  }
  return null;
}

// Sirf jaani-pehchani keys ki saaf copy likhi jati hai (public file me koi anjaan cheez nahi jaati).
export function cleanPaper1(body: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of TOP_KEYS) if (body[k] !== undefined) out[k] = body[k];
  out.questions = (body.questions as Record<string, unknown>[]).map((q) => {
    const c: Record<string, unknown> = {};
    for (const k of Q_KEYS) if (q[k] !== undefined && q[k] !== "") c[k] = q[k];
    return c;
  });
  return out;
}
