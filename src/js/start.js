/* The project form: four questions, one at a time, beside a photograph. The Worker emails the answers to Webniw; if that is not possible, the visitor's own email app does. */
import { $, $$, on, still } from './lib/dom.js';
import { KIND, blank, isEmail, plain } from './lib/brief.js';
import { LANGUAGE, letter, subject } from './lib/letter.js';
import { KEY } from './lib/carry.js';
import { turns } from './lib/turns.js';

const TO = 'contact@webniw.com', A = blank(), form = $('#st'), steps = $$('.st__s', form), place = $('.st__d', form), back = $('#st-back'), next = $('#st-next'), foot = $('.st__f', form), DONE = 4;
const views = $$('.st__v .scene'), wall = turns({ root: $('.st__v'), panels: [views], auto: false }), look = (k) => wall.show(Math.max(0, views.findIndex((v) => v.dataset.kind === k)));
let step = 0, busy = false, sent = false;
try { const k = JSON.parse(sessionStorage.getItem(KEY) || '{}'); for (const n in A) if (typeof k[n] === 'string') A[n] = k[n]; } catch { /* a private window: start fresh */ }
const want = new URLSearchParams(location.search).get('for'); if (Object.hasOwn(KIND, want)) { A.kind = want; step = 1; }
const keep = () => { try { if (sent) sessionStorage.removeItem(KEY); else sessionStorage.setItem(KEY, JSON.stringify(A)); } catch { /* nothing to keep it in */ } };

function show(n, push = true) {
  const way = n < step ? -1 : 1; step = n; steps.forEach((s, i) => { s.hidden = i !== n; }); place.hidden = n === DONE; $('#st-at').textContent = Math.min(4, n + 1); look(A.kind);
  form.dataset.kind = A.kind; foot.hidden = n === DONE; back.hidden = n === 0; next.hidden = (n === 0 && !A.kind) || (n === 2 && !A.when); next.querySelector('span').textContent = n === 3 ? 'Send' : 'Next';
  const s = steps[n]; if (!still) [...s.children].flatMap((c) => (c.matches('.st__k') ? [...c.children] : [c])).forEach((c, i) => c.animate([{ opacity: 0, transform: `translateY(${way * 1.6}rem)` }, { opacity: 1, transform: 'none' }], { duration: 900, delay: i * 60, easing: 'cubic-bezier(.19,1,.22,1)', fill: 'backwards' }));
  if (push) history.pushState({ step }, ''); scrollTo({ top: 0, behavior: 'instant' }); $('h1', s).focus({ preventScroll: true });
}
$$('input[name=kind]', form).forEach((r) => { r.checked = r.value === A.kind; on(r, 'change', () => { A.kind = r.value; keep(); next.hidden = false; form.dataset.kind = A.kind; look(A.kind); }); on(r.parentElement, 'pointerenter', (e) => e.pointerType === 'mouse' && look(r.value)); on(r.parentElement, 'pointerleave', (e) => e.pointerType === 'mouse' && look(A.kind)); on(r, 'click', (e) => { if (e.detail) setTimeout(() => step === 0 && show(1), still ? 0 : 420); }); });
$$('input[name=when]', form).forEach((r) => { r.checked = r.value === A.when; on(r, 'change', () => { A.when = r.value; keep(); next.hidden = false; }); on(r, 'click', (e) => { if (e.detail) setTimeout(() => step === 2 && show(3), still ? 0 : 420); }); });
$$('[data-k]', form).forEach((i) => { i.value = A[i.dataset.k]; on(i, 'input', () => { A[i.dataset.k] = i.value; if (i.hasAttribute('aria-invalid')) check(i); keep(); }); });

function check(i) {
  const v = i.value.trim(), m = i.dataset.k === 'name' ? (v ? '' : 'Please add your name.') : !v ? 'Please add your email, so we can reply.' : isEmail(v) ? '' : 'This email looks incomplete.', e = $(`#${i.id}-e`);
  e.textContent = m; e.hidden = !m; if (m) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', e.id); } else { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); } return !m;
}
const mail = () => `mailto:${TO}?subject=${encodeURIComponent(subject(A))}&body=${encodeURIComponent(plain(A, letter).replace(/\n/g, '\r\n'))}`;
async function send() {
  const bad = [$('#st-n'), $('#st-e')].filter((i) => !check(i)); if (bad.length) return bad[0].focus();
  if (busy) return; busy = true; const label = next.querySelector('span'); label.textContent = 'Sending'; next.setAttribute('aria-disabled', 'true'); back.hidden = true;
  let ok = false; try { const r = await fetch('/api/brief', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...A, site: LANGUAGE }), signal: AbortSignal.timeout(12000) }); ok = r.ok && (await r.json()).ok === true; } catch { /* offline, or too slow: their own email app is offered next */ }
  busy = false; sent = ok; next.removeAttribute('aria-disabled'); keep();
  $('#st-ok').hidden = !ok; $('#st-no').hidden = ok; $('#st-mail').href = mail(); $('#st-who').textContent = A.email.trim(); steps[DONE].classList.toggle('is-ok', ok); $('h1', steps[DONE]).textContent = ok ? 'Thank you. We will write to you soon.' : 'One last tap to send it.'; show(DONE);
}
on(form, 'submit', (e) => { e.preventDefault(); if (step === 3) send(); else if (step < 3 && A.kind) show(step + 1); });
on(back, 'click', () => show(step - 1)); on($('#st-edit'), 'click', () => show(3));
on($('#st-copy'), 'click', async (e) => { const b = e.currentTarget, was = b.textContent; try { await navigator.clipboard.writeText(`${plain(A, letter)}`); b.textContent = 'Copied'; } catch { b.textContent = 'Your browser blocked copying'; } setTimeout(() => { b.textContent = was; }, 2400); });
addEventListener('popstate', (e) => { const n = e.state?.step ?? 0; if (!busy) show(sent || n === DONE ? (sent ? DONE : 3) : n, false); });
history.replaceState({ step }, ''); show(step, false); form.classList.add('is-ready');
