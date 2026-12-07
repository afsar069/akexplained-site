// delete-account — student apna account khud delete kare (My Account page).
//
// Kaise chalta hai:
//  1. Browser student ka login token (Authorization: Bearer ...) bhejta hai, body me {"confirm":"DELETE"}.
//  2. Yahan token Supabase se verify hota hai (getUser). Bina valid token ke kuch nahi hota.
//  3. Sirf USI token wale user ka auth.users row delete hota hai (kisi aur ka id kabhi input se nahi aata).
//  4. profiles, attempts, quiz_runs, reading_progress, user_exams, notify_requests aur reviews
//     sab `on delete cascade` se apne-aap hat jaate hain (migrations dekho).
//
// Secret key (service role) Supabase khud is function ko deta hai (SUPABASE_SERVICE_ROLE_KEY).
// Wo repo me kahin nahi hai aur browser tak kabhi nahi pahunchti.
//
// verify_jwt = false isliye hai ki token ki jaanch upar step 2 me function khud karta hai
// (gateway wali jaanch naye signing keys ke saath bharosemand nahi hoti).

import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const ALLOWED_ORIGINS = ["https://akexplained.com"];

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

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(origin) });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405, origin);

  // Body: confirm word must be exactly DELETE.
  let body: { confirm?: unknown } = {};
  try { body = await req.json(); } catch { /* handled below */ }
  if (body.confirm !== "DELETE") return json({ error: "Confirmation missing." }, 400, origin);

  const auth = req.headers.get("authorization") || "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!token) return json({ error: "Please log in first." }, 401, origin);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "Server is not set up." }, 500, origin);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) return json({ error: "Please log in again." }, 401, origin);

  // Quote Wall cleanup must remain active even if the public feature is disabled.
  // Deployment order: apply tested schema, enable cleanup env flag, deploy this function,
  // then enable Quote Wall. Never turn the cleanup flag off after users have joined.
  if (Deno.env.get("QUOTE_WALL_CLEANUP_ENABLED") === "true") {
    const guard = await admin.rpc("qw_begin_account_deletion", { p_user: data.user.id });
    if (guard.error) return json({ error: "Could not prepare account deletion. Please try again." }, 503, origin);
    // All reserved paths are queued durably by SQL. Remove currently listed objects
    // using the Storage API; delayed queue retries cover in-flight uploads and failures.
    try {
      const bucket = admin.storage.from("quote-wall");
      for (let page = 0; page < 100; page++) {
        const listed = await bucket.list(data.user.id, { limit: 100, offset: 0 });
        if (listed.error) break;
        const files = (listed.data || []).filter(f => /^[0-9a-f-]{36}\.json$/.test(f.name)).map(f => data.user.id + "/" + f.name);
        if (!files.length) break;
        const result = await bucket.remove(files);
        if (result.error) break;
      }
    } catch { /* Durable queue retains reserved paths for a retry. */ }
  }

  // Uploaded photo(s) Storage me hain, database cascade unhe nahi hataata — isliye pehle
  // student ke apne folder ki saari files hata do. Best-effort: isme fail ho to bhi
  // account delete rukna nahi chahiye.
  try {
    const list = await admin.storage.from("avatars").list(data.user.id, { limit: 100 });
    const files = (list.data || []).map((f: { name: string }) => `${data.user.id}/${f.name}`);
    if (files.length) await admin.storage.from("avatars").remove(files);
  } catch { /* ignore storage cleanup errors */ }

  // Hard delete (shouldSoftDelete = false): row hat jaati hai, cascade baaki sab saaf karta hai.
  const del = await admin.auth.admin.deleteUser(data.user.id, false);
  if (del.error) {
    // Log only the diagnostic error code/status, never a token or user data.
    console.error("delete-account Auth delete failed", del.error.code ?? "unknown", del.error.status ?? 0);
    return json({ error: "Could not delete the account. Please try again." }, 500, origin);
  }

  return json({ ok: true }, 200, origin);
});
