/* The only part of the site that runs on the server: it emails the project quiz to Webniw.
   Everything else is a file in public/. How to switch the email on is in README.md. */
import { clean, isEmail, letter, plain, SITES, subject } from '../src/js/lib/brief.js';

const FROM = { email: 'website@webniw.com', name: 'Webniw website' }, TO = 'contact@webniw.com';
const say = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const html = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/\n/g, '<br>');

/* the letter itself always arrives in English */
const where = (A) => (SITES[A.site] && A.site !== 'en' ? `Written on the ${SITES[A.site]} pages of webniw.com, so ${A.name.trim()} may prefer a reply in ${SITES[A.site]}.` : '');

function page(A) {
  const l = letter(A, (s) => `<b>${html(s)}</b>`), p = (s) => `<p style="margin:0 0 18px">${s}</p>`;
  return `<!doctype html><html lang="en"><body style="margin:0;padding:24px;background:#e9ebef;color:#2a0813;font:17px/1.6 -apple-system,Segoe UI,Roboto,Arial,sans-serif"><div style="max-width:600px;margin:auto;padding:32px;background:#fff;border-radius:12px">${p(l.text)}${l.more.map(p).join('')}<p style="margin:0;padding-top:16px;border-top:1px solid #ddd">${l.sig.join('<br>')}</p></div><p style="max-width:600px;margin:16px auto 0;font-size:14px;color:#6b5560">${html(where(A)) || 'Sent from webniw.com/start.'} Reply to this email to answer ${html(A.name)}.</p></body></html>`;
}

async function brief(request, env) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  const from = request.headers.get('Origin'); if (from !== new URL(request.url).origin) return say(403, { ok: false, why: 'origin' });
  if (env.LIMIT) { const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' }); if (!success) return say(429, { ok: false, why: 'busy' }); }
  const raw = await request.text(); if (raw.length > 20000) return say(413, { ok: false, why: 'size' });
  let A; try { A = clean(JSON.parse(raw)); } catch { return say(400, { ok: false, why: 'json' }); }
  if (!A.kind || !A.name || !isEmail(A.email)) return say(400, { ok: false, why: 'missing' });

  const mail = { from: FROM, to: env.BRIEF_TO || TO, subject: subject(A), text: [plain(A), where(A)].filter(Boolean).join('\n\n'), html: page(A) };
  try {
    try { await env.EMAIL.send({ ...mail, replyTo: { email: A.email, name: A.name } }); } catch (e) { if (e.code !== 'E_VALIDATION_ERROR') throw e; await env.EMAIL.send(mail); } // an address that cannot be a reply-to is still in the letter
    return say(200, { ok: true });
  } catch (e) { console.error('brief not sent:', e.code || e.name, e.message); return say(502, { ok: false, why: 'mail' }); }
}

export default { fetch: (request, env) => (new URL(request.url).pathname === '/api/brief' ? brief(request, env) : env.ASSETS.fetch(request)) };
