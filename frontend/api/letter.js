/* POST /api/letter — "Letters to the Editor", delivered by email.
   A Vercel serverless function: checks the letter, turns bots away, and sends it to the
   editor's inbox through Resend (https://resend.com), with Reply-To set to the sender.

   Environment (Vercel → Project → Settings → Environment Variables):
     RESEND_API_KEY  required. A Resend API key ("re_…").
     CONTACT_TO      required. The inbox that receives letters. With Resend's shared
                     sender (below) this must be the address the Resend account uses.
     CONTACT_FROM    optional. Defaults to "The Daily Algorithm <onboarding@resend.dev>";
                     set it to an address on a domain verified in Resend to send to any inbox.

   Until RESEND_API_KEY and CONTACT_TO are set it answers 503, and the page falls back
   to opening the visitor's own mail app, so the form never dead-ends. */

const LIMITS = { name: 100, email: 200, subject: 150, body: 5000 };
const MIN_BODY = 10;
const MIN_FILL_MS = 2500; // humans take longer than this to write a letter
const WINDOW_MS = 10 * 60 * 1000;
const PER_WINDOW = 5; // letters per address per 10 minutes (per warm instance; best effort)
const seen = new Map();

const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;
const clean = (v, max) =>
  String(v ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
const oneLine = (v) => v.replace(/[\r\n]+/g, " ");
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function limited(ip) {
  const now = Date.now();
  const hits = (seen.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  seen.set(ip, hits);
  if (seen.size > 5000) seen.clear();
  return hits.length > PER_WINDOW;
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 64 * 1024) throw new Error("too large");
  }
  return JSON.parse(raw || "{}");
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { ok: false, error: "Use POST." });
  }

  let data;
  try {
    data = await readBody(req);
  } catch (e) {
    return send(res, 400, { ok: false, error: "That letter couldn't be read." });
  }

  // Bots: a hidden field people never see, and a letter written impossibly fast.
  // Both get a quiet "ok" so they learn nothing.
  const elapsed = Number(data.elapsed) || 0;
  if (clean(data.website, 200) || elapsed < MIN_FILL_MS) return send(res, 200, { ok: true });

  const name = oneLine(clean(data.name, LIMITS.name));
  const email = oneLine(clean(data.email, LIMITS.email));
  const subject = oneLine(clean(data.subject, LIMITS.subject)) || "Internship Inquiry";
  const body = clean(data.body, LIMITS.body);

  const problems = {};
  if (!name) problems.name = "Please add your name.";
  if (!EMAIL_RE.test(email)) problems.email = "Please add an email address we can reply to.";
  if (body.length < MIN_BODY) problems.body = "Please write a few words.";
  if (Object.keys(problems).length) return send(res, 422, { ok: false, error: "A few details are missing.", problems });

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "?").split(",")[0].trim();
  if (limited(ip)) return send(res, 429, { ok: false, error: "That's a lot of letters at once. Please try again in a few minutes." });

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (!key || !to) return send(res, 503, { ok: false, error: "The letterbox isn't connected yet.", fallback: true });
  const from = process.env.CONTACT_FROM || "The Daily Algorithm <onboarding@resend.dev>";

  const when = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  const text = `${body}\n\n— ${name} <${email}>\nSent from the portfolio's Letters to the Editor, ${when} IST.\nReply to this email to answer ${name}.`;
  const html = `<div style="font-family:Georgia,serif;max-width:600px;color:#121212">
  <p style="font:700 11px/1.4 monospace;letter-spacing:.2em;text-transform:uppercase;color:#1a5d8f;margin:0 0 8px">Letters to the Editor · ${esc(when)} IST</p>
  <h2 style="margin:0 0 16px;font-size:22px">${esc(subject)}</h2>
  <p style="white-space:pre-wrap;font-size:16px;line-height:1.55;margin:0 0 20px">${esc(body)}</p>
  <p style="border-top:1px solid #d2cec4;padding-top:12px;font-size:14px;margin:0">— ${esc(name)} &lt;<a href="mailto:${esc(email)}">${esc(email)}</a>&gt;<br><span style="color:#5a5a5a">Reply to this email to answer ${esc(name)}.</span></p>
</div>`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: to.split(",").map((s) => s.trim()).filter(Boolean),
        reply_to: email,
        subject: `Letter to the Editor: ${subject}`,
        text,
        html,
      }),
    });
    if (!r.ok) {
      const detail = await r.text().catch(() => "");
      console.error("resend failed", r.status, detail.slice(0, 300));
      return send(res, 502, { ok: false, error: "The letter couldn't be sent just now.", fallback: true });
    }
    return send(res, 200, { ok: true });
  } catch (e) {
    console.error("resend error", e && e.message);
    return send(res, 502, { ok: false, error: "The letter couldn't be sent just now.", fallback: true });
  }
};
