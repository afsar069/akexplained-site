// publish-free-paper ki jaanch — sirf pure functions (koi Deno/network nahi), taaki Node me bhi test ho sakein.
//
// Ek FREE paper = ek PUBLIC file assets/questions/<setId>.json (CLAUDE.md rule 15). Yahan wo series hain jo is
// engine se publish ho sakti hain; is table ke bahar koi id nahi likhi ja sakti, chahe browser kuch bhi bheje.
// Nayi series jodne ka tarika: yahan ek row, aur _data/freePaperSeries.js me wahi row (page ke liye).

export type Tags = { ids: Set<string>; periods: Set<string> };

export type Series = {
  id: string;            // the page's own key
  label: string;         // what the owner sees
  word: string;          // "Mock Test"
  prefix: string;        // set id = prefix + number
  min: number;           // the free numbers this series has pages for
  max: number;
  ageName: string;       // the file's ageName (the eyebrow on the test screen)
  level: string;         // the file's level / levelName
  levelName: string;
  needsTags: boolean;    // every question must carry a real topicId
  page: string;          // the test page, with {n}
};

export const SERIES: Series[] = [
  {
    id: "net-mock",
    label: "UGC NET English — Mock Test",
    word: "Mock Test",
    prefix: "ugc-net-english-mock-test-",
    min: 1,
    max: 2,
    ageName: "UGC NET English",
    level: "all",
    levelName: "Full paper",
    needsTags: true,
    page: "/exams/net/mock-tests/test-{n}/",
  },
  {
    id: "net-paper1-mock",
    label: "UGC NET Paper 1 — Mock Test",
    word: "Mock Test",
    prefix: "ugc-net-paper-1-mock-test-",
    min: 1,
    max: 2,
    ageName: "UGC NET Paper 1",
    level: "all",
    levelName: "Full paper",
    // Paper 1 ke sawalon par topic tag nahi lagta: master taxonomy me Paper 1 ke topics hain hi nahi (rule 11),
    // isliye free Paper 1 PYQs aur MCQ sets ki tarah yahan bhi tag optional hai. Jo tag diya jaye wo asli hona chahiye.
    needsTags: false,
    page: "/exams/net/paper-1-mock-tests/test-{n}/",
  },
];

export function seriesFor(setId: string): { series: Series; number: number } | null {
  for (const s of SERIES) {
    if (!setId.startsWith(s.prefix)) continue;
    const rest = setId.slice(s.prefix.length);
    if (!/^[1-9][0-9]*$/.test(rest)) continue;
    const n = Number(rest);
    if (n < s.min || n > s.max) continue;
    return { series: s, number: n };
  }
  return null;
}

export function pageFor(s: Series, n: number): string { return s.page.replace("{n}", String(n)); }

// Taxonomy CSV se: har id, aur kaun si id `period` kind ki hai (publish-paper1 jaisa).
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

const TOP_KEYS = ["setId", "rev", "ageName", "setNumber", "setName", "level", "levelName", "title",
  "exam", "subject", "paper", "topics", "topicRead", "passages", "questions"];
const Q_KEYS = ["id", "questionNumber", "question", "options", "correct_option_id", "explanation", "note",
  "passageId", "qtype", "src", "topicId", "periodId", "topic"];

function str(v: unknown): string { return typeof v === "string" ? v : ""; }

/* Ek free paper ki poori jaanch. Pehli galti par hi ruk jate hain; sandesh saaf English me (wahi page par dikhta hai). */
export function checkFreePaper(body: Record<string, unknown>, setId: string, tags: Tags): string | null {
  const found = seriesFor(setId);
  if (!found) return "That is not a paper name this page can publish.";
  const { series, number } = found;
  if (str(body.setId) !== setId) return "The file says it belongs to another paper.";
  const rev = Number(body.rev);
  if (!Number.isInteger(rev) || rev < 1) return "The file has no revision number.";
  if (Number(body.setNumber) !== number) return "The file does not carry this test's number.";
  if (str(body.ageName) !== series.ageName) return 'The file must say ageName "' + series.ageName + '".';
  if (str(body.setName) !== series.word + " " + number) return 'The file must say setName "' + series.word + " " + number + '".';
  if (str(body.level) !== series.level) return 'The file must say level "' + series.level + '".';
  if (str(body.levelName) !== series.levelName) return 'The file must say levelName "' + series.levelName + '".';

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
    if (!id.startsWith(setId + "-")) return where + 'its id "' + id + '" does not belong to this test.';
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
    if (series.needsTags && !topic) return where + "it has no topicId. Every question in this series needs one.";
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

// Sirf jaani-pehchani keys ki saaf copy likhi jati hai (public file me koi anjaan cheez nahi jaati).
export function cleanFreePaper(body: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of TOP_KEYS) if (body[k] !== undefined) out[k] = body[k];
  out.questions = (body.questions as Record<string, unknown>[]).map((q) => {
    const c: Record<string, unknown> = {};
    for (const k of Q_KEYS) if (q[k] !== undefined && q[k] !== "") c[k] = q[k];
    return c;
  });
  return out;
}
