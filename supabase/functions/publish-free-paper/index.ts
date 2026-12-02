// publish-free-paper — admin ke browser se ek FREE paper site ke repo me likhne wala hissa
// (owner, 2026-12-02: "mock tests paper 1 and two free and paid dono bnane hai").
//
// Free paper = ek PUBLIC file assets/questions/<setId>.json (CLAUDE.md rule 15). Wo repo me jaati hai, Cloudflare Pages
// `main` ko dekhta hai, isliye 2-3 minute me uska card aur test + review page apne aap khul jate hain (series ka data file
// scan karta hai: koi registry line nahi). Free hamesha ke liye public hai, isliye jaanch yahan SAKHT hai.
// (Paid paper is function ka kaam nahi: uske sawal database me jate hain, repo me kabhi nahi.)
//
// Kaun si series yahan se publish ho sakti hai, ye check.ts ke SERIES table me hai — browser jo bheje, uska farq nahi padta.
//
// Browser se POST aata hai, admin ka login token Authorization me:
//   { setId, text, replace }   text = poori file (JSON text)
// Asli jaanch YAHAN hoti hai (browser ka code bypass ho sakta hai):
//   1. token valid? (getUser)  2. us login ka row public.paper_admins me? (CALLER ke login se, service key se nahi)
//   3. setId kisi SERIES ka hai? file 400 KB tak? har sawal (4 option, sahi jawab, id isi test ki, tag asli — master taxonomy repo se)
//   4. wahi id kisi PAID/LOGIN paper ki to nahi (mcq_papers me, caller ke login se): unke sawal kabhi public file nahi ban sakte
//   5. file pehle se hai to replace ka tick aur rev aage
//
// Secret: ARTICLE_REPO_TOKEN (wahi GitHub fine-grained token jo publish-article aur publish-paper1 me hai).
// SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY Supabase khud deta hai. verify_jwt = false (token yahin jaanchta hai).

import { createClient } from "jsr:@supabase/supabase-js@2";
import { checkFreePaper, cleanFreePaper, pageFor, readTags, seriesFor } from "./check.ts";

const ALLOWED_ORIGINS = ["https://akexplained.com"];
const REPO = "afsar069/akexplained-site";
const BRANCH = "main";
const GITHUB_API = "https://api.github.com";
const USER_AGENT = "akexplained-free-paper-publisher";   // owner ka naam ya email kabhi nahi (privacy)
const MAX_BYTES = 400 * 1024;

function corsHeaders(origin: string | null): Record<string, string> {
  const h: Record<string, string> = {
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
  };
  if (origin && ALLOWED_ORIGINS.includes(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}

function json(body: unknown, status: number, origin: string | null): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function fromBase64(b64: string): string {
  const bin = atob(String(b64).replace(/\s+/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function gh(path: string, token: string, init?: RequestInit) {
  const res = await fetch(GITHUB_API + path, {
    ...init,
    headers: {
      "Authorization": "Bearer " + token,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": USER_AGENT,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  let data: Record<string, unknown> = {};
  try { data = await res.json(); } catch { /* khali jawab bhi theek hai */ }
  return { ok: res.ok, status: res.status, data };
}

async function repoText(path: string, token: string): Promise<string | null> {
  const got = await gh("/repos/" + REPO + "/contents/" + path + "?ref=" + BRANCH, token);
  if (!got.ok || typeof got.data.content !== "string") return null;
  return fromBase64(got.data.content as string);
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(origin) });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405, origin);

  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ error: "Please log in first." }, 401, origin);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const repoToken = (Deno.env.get("ARTICLE_REPO_TOKEN") || "").trim();
  if (!url || !serviceKey) return json({ error: "Not set up yet." }, 500, origin);
  if (!repoToken) {
    return json({
      error: "This page is not set up yet: the website key is missing. Add ARTICLE_REPO_TOKEN in Supabase, then try again.",
    }, 500, origin);
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

  // 1. Kaun hai?
  const { data: who, error: whoErr } = await admin.auth.getUser(token);
  if (whoErr || !who?.user) return json({ error: "Please log in again." }, 401, origin);

  // 2. Admin hai? CALLER ke apne login se (rule 16: ek allow list, paper_admins). Service key se nahi.
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || token;
  const asUser = createClient(url, anonKey, {
    auth: { persistSession: false },
    global: { headers: { Authorization: "Bearer " + token } },
  });
  const { data: row, error: rowErr } = await asUser.from("paper_admins").select("user_id").maybeSingle();
  if (rowErr) {
    return json({
      error: "Could not check your account. Please try again. (" + (rowErr.message || "no reason given") + ")",
    }, 500, origin);
  }
  if (!row) return json({ error: "You are not allowed to use this page." }, 403, origin);

  // 3. Body
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return json({ error: "Nothing was sent." }, 400, origin); }

  const setId = String(body.setId ?? "").trim().toLowerCase();
  const text = String(body.text ?? "");
  const replace = body.replace === true;
  const found = seriesFor(setId);
  if (!found) return json({ error: "That is not a paper name this page can publish." }, 400, origin);
  if (new TextEncoder().encode(text).length > MAX_BYTES) {
    return json({ error: "The file is too big. The limit is 400 KB." }, 400, origin);
  }
  let parsed: Record<string, unknown>;
  try { parsed = JSON.parse(text); } catch { return json({ error: "The file is not a question file this page can read." }, 400, origin); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return json({ error: "The file is not a question file this page can read." }, 400, origin);
  }

  const csv = await repoText("supabase/data/taxonomy-master-reference.csv", repoToken);
  if (csv === null) return json({ error: "The topic list could not be read. Please try again." }, 502, origin);
  const problem = checkFreePaper(parsed, setId, readTags(csv));
  if (problem) return json({ error: problem }, 400, origin);

  // 4. Paid/login paper ki id nahi? (caller ke login se; padh na paye to rukte hain — free hamesha ke liye public hai)
  const saved = await asUser.from("mcq_papers").select("set_id").eq("set_id", setId).limit(1);
  if (saved.error) {
    return json({ error: "Could not check the paper list. Nothing was saved. Please try again. (" + (saved.error.message || "no reason given") + ")" }, 502, origin);
  }
  if (saved.data && saved.data.length) {
    return json({
      error: "This test is already saved in the database as a paid paper. Its questions must never become a public file. Use another number, or remove the paid paper first.",
    }, 409, origin);
  }

  // 5. Pehle se file hai?
  const path = "assets/questions/" + setId + ".json";
  const has = await gh("/repos/" + REPO + "/contents/" + path + "?ref=" + BRANCH, repoToken);
  let sha: string | undefined;
  if (has.ok && typeof has.data.sha === "string") {
    if (!replace) {
      return json({
        error: "This test is already on the website as a free test. Tick the replace box to put these questions in its place.",
        exists: true,
      }, 409, origin);
    }
    sha = has.data.sha as string;
    let oldRev = 0;
    try { oldRev = Number(JSON.parse(fromBase64(has.data.content as string)).rev) || 0; } catch { /* purani file na padhi jaye to rev ka check nahi */ }
    if (oldRev && Number(parsed.rev) <= oldRev) {
      return json({ error: "The test on the website is at rev " + oldRev + ". The new file must be above that." }, 400, origin);
    }
  } else if (has.status !== 404) {
    return json({ error: "Could not check the website's files (" + has.status + "). Nothing was saved." }, 502, origin);
  }

  const clean = cleanFreePaper(parsed);
  const sent = await gh("/repos/" + REPO + "/contents/" + path, repoToken, {
    method: "PUT",
    body: JSON.stringify({
      message: (sha ? "Update free paper: " : "Publish free paper: ") + setId + " (from /admin/upload-free-paper/)",
      content: toBase64(JSON.stringify(clean, null, 2) + "\n"),
      branch: BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!sent.ok) {
    const msg = typeof sent.data.message === "string" ? sent.data.message : "";
    return json({ error: "The file could not be saved (" + sent.status + "). " + msg + " Nothing was saved." }, 502, origin);
  }

  return json({
    ok: true,
    setId,
    replaced: !!sha,
    questions: (clean.questions as unknown[]).length,
    url: pageFor(found.series, found.number),
  }, 200, origin);
});
