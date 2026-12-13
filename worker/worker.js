// Punch Forever notes API. Cloudflare Worker + D1 (free tier).
// GET  /notes?limit=30&before=<id>  -> { notes: [{ id, name, body, created_at }], next: <id|null> }
// POST /notes  { name?, body, website? } -> 201 { note } | 4xx { error }

// Add a future custom domain here, e.g. "https://punchforevershop.com".
const ALLOWED_ORIGINS = [
  "https://froglegsmedia.github.io",
  "http://froglegsmedia.github.io",
  "https://punchkunforever.com",
  "https://www.punchkunforever.com",
  "https://punchforever.shop",
  "https://www.punchforever.shop",
  // http origins: visitors reach the site over http until the HTTPS certificate is issued.
  "http://punchkunforever.com",
  "http://www.punchkunforever.com",
  "http://punchforever.shop",
  "http://www.punchforever.shop",
];

const MAX_BODY = 200;
const MAX_NAME = 30;
const RATE_LIMIT = 5;          // notes per IP
const RATE_WINDOW_SEC = 600;   // per 10 minutes
const PAGE_DEFAULT = 30;
const PAGE_MAX = 60;

// Words are matched whole after lowercasing, de-leeting and collapsing repeated letters.
const BAD_WORDS = [
  "fuck", "fucker", "fucking", "fuk", "shit", "shite", "bitch", "bastard", "asshole", "arsehole", "dick", "dickhead",
  "cock", "pussy", "cunt", "twat", "whore", "slut", "piss", "wanker", "prick", "bollocks", "douche", "douchebag",
  "motherfucker", "retard", "retarded", "spastic", "tard", "faggot", "fag", "fags", "dyke", "tranny", "shemale",
  "nigger", "nigga", "niger", "negro", "coon", "spic", "wetback", "chink", "gook", "kike", "kyke", "paki", "raghead",
  "towelhead", "beaner", "gypsy", "cracker", "honky", "jap", "japs", "nazi", "hitler", "kkk", "rape", "raped", "rapist",
  "molest", "pedo", "pedophile", "porn", "porno", "nude", "nudes", "sex", "sexy", "dildo", "cum", "jizz", "blowjob",
  "boner", "kys", "killyourself", "suicide", "terrorist", "isis", "genocide", "jew", "jews", "muslims", "nigr", "n1gger"
];
// Stronger words are also caught when spaced or punctuated, like "f u c k".
const SQUASHED = ["fuck", "nigger", "nigga", "faggot", "cunt", "shit", "bitch", "retard", "kike", "chink", "whore", "pedo"];
const BAD_JA = ["死ね", "しね", "殺す", "ころす", "きもい", "キモい", "うざい", "くたばれ", "ガイジ", "ちんこ", "まんこ"];

const LEET = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", "$": "s", "!": "i", "|": "i", "+": "t" };

function json(data, status, origin, extra) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    ...(extra || {}),
  };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Vary"] = "Origin";
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function allowedOrigins(env) {
  const extra = (env.EXTRA_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  return ALLOWED_ORIGINS.concat(extra);
}

function clean(text, max, keepNewlines) {
  let t = String(text == null ? "" : text).normalize("NFKC");
  t = t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, "");
  t = keepNewlines ? t.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").replace(/\n{3,}/g, "\n\n") : t.replace(/\s+/g, " ");
  t = t.trim();
  return Array.from(t).slice(0, max).join("");
}

function containsLink(t) {
  const s = t.toLowerCase();
  if (/(https?:|ftp:|www\.|\/\/|:\/)/.test(s)) return true;
  if (/[a-z0-9._%+-]+\s*(@|\(at\)|\[at\])\s*[a-z0-9-]+/.test(s)) return true; // emails and @handles
  if (/(^|\s)@\w/.test(s)) return true;
  if (/[a-z0-9-]{2,}\s*(\.|\(dot\)|\[dot\]|\sdot\s)\s*(com|net|org|io|co|me|ly|gg|tv|xyz|shop|store|app|info|biz|ru|cn|tk|link|site|online|top|club|live|fun|click|page|dev|ai|us|uk|jp)\b/.test(s)) return true;
  if (/\b(bit\.ly|tinyurl|t\.co|youtu\.?be|tiktok|instagram|telegram|whatsapp|discord|onlyfans|snapchat|cashapp|venmo|paypal|bitcoin|crypto)\b/.test(s)) return true;
  if (/\+?\d[\d\s().-]{8,}\d/.test(s)) return true; // phone numbers
  return false;
}

function normalize(t) {
  let s = t.toLowerCase();
  s = s.replace(/[01345$@!|+78]/g, (c) => LEET[c] || c);
  return s;
}

function collapse(s) {
  return s.replace(/(.)\1{1,}/g, "$1");
}

function isBad(t) {
  const lower = t.toLowerCase();
  for (const w of BAD_JA) if (lower.includes(w)) return true;
  const norm = normalize(t);
  const words = norm.split(/[^a-z]+/).filter(Boolean);
  const set = new Set(BAD_WORDS);
  for (const w of words) {
    if (set.has(w) || set.has(collapse(w))) return true;
  }
  const squashed = collapse(norm.replace(/[^a-z]/g, ""));
  for (const w of SQUASHED) if (squashed.includes(collapse(w)) && words.length > 1 && /(^|[^a-z])[a-z]([^a-z]+[a-z]){2,}([^a-z]|$)/.test(norm)) return true;
  return false;
}

function spammy(t) {
  if (/(.)\1{9,}/.test(t)) return true;
  const letters = t.replace(/[^\p{L}\p{N}]/gu, "");
  if (letters.length === 0) return true;
  return false;
}

async function hashIp(ip, env) {
  const data = new TextEncoder().encode((env.IP_SALT || "punchforever") + "|" + ip);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest)).slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const ok = origin && allowedOrigins(env).includes(origin);
    const corsOrigin = ok ? origin : null;

    if (request.method === "OPTIONS") {
      if (!ok) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin",
        },
      });
    }

    if (url.pathname !== "/notes") {
      return json({ error: "Not found" }, 404, corsOrigin);
    }

    if (request.method === "GET") {
      let limit = parseInt(url.searchParams.get("limit") || String(PAGE_DEFAULT), 10);
      if (!Number.isFinite(limit) || limit < 1) limit = PAGE_DEFAULT;
      limit = Math.min(limit, PAGE_MAX);
      const before = parseInt(url.searchParams.get("before") || "0", 10);
      const stmt = before > 0
        ? env.DB.prepare("SELECT id, name, body, created_at FROM notes WHERE hidden = 0 AND id < ? ORDER BY id DESC LIMIT ?").bind(before, limit + 1)
        : env.DB.prepare("SELECT id, name, body, created_at FROM notes WHERE hidden = 0 ORDER BY id DESC LIMIT ?").bind(limit + 1);
      const { results } = await stmt.all();
      const more = results.length > limit;
      const notes = results.slice(0, limit);
      return json(
        { notes, next: more ? notes[notes.length - 1].id : null },
        200,
        corsOrigin,
        { "Cache-Control": "public, max-age=10" }
      );
    }

    if (request.method === "POST") {
      if (!ok) return json({ error: "Not allowed from here" }, 403, null);
      let payload;
      try {
        const text = await request.text();
        if (text.length > 4000) return json({ error: "That is too long." }, 413, corsOrigin);
        payload = JSON.parse(text);
      } catch (e) {
        return json({ error: "Something went wrong. Please try again." }, 400, corsOrigin);
      }
      if (!payload || typeof payload !== "object") return json({ error: "Something went wrong. Please try again." }, 400, corsOrigin);

      // Honeypot: bots fill hidden fields. Pretend it worked.
      if (payload.website) return json({ note: { id: 0, name: "", body: "", created_at: Math.floor(Date.now() / 1000) } }, 201, corsOrigin);

      const body = clean(payload.body, MAX_BODY, true);
      const name = clean(payload.name, MAX_NAME, false);
      if (!body) return json({ error: "Please write a note first." }, 400, corsOrigin);
      if (Array.from(String(payload.body || "").trim()).length > MAX_BODY) return json({ error: "Please keep it to 200 characters." }, 400, corsOrigin);

      const combined = body + " " + name;
      if (containsLink(combined)) return json({ error: "Please leave out links, emails and handles." }, 422, corsOrigin);
      if (isBad(combined) || spammy(body)) return json({ error: "Please keep it kind. Try different words." }, 422, corsOrigin);

      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const ipHash = await hashIp(ip, env);
      const now = Math.floor(Date.now() / 1000);
      const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM notes WHERE ip_hash = ? AND created_at > ?").bind(ipHash, now - RATE_WINDOW_SEC).first();
      if (recent && recent.n >= RATE_LIMIT) {
        return json({ error: "That is a lot of love. Please wait a few minutes and try again." }, 429, corsOrigin, { "Retry-After": "300" });
      }

      const res = await env.DB.prepare("INSERT INTO notes (name, body, created_at, hidden, ip_hash) VALUES (?, ?, ?, 0, ?)").bind(name, body, now, ipHash).run();
      const id = res.meta && res.meta.last_row_id;
      return json({ note: { id, name, body, created_at: now } }, 201, corsOrigin);
    }

    return json({ error: "Method not allowed" }, 405, corsOrigin);
  },
};
