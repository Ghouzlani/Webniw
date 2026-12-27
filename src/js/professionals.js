import { $, $$, on, still, html } from './lib/dom.js';
import { turner, turns } from './lib/turns.js';
import { progress } from './lib/scroll.js';
import { speak, words, loudly, isLoud, hush } from './lib/voice.js';
turner($('#deck'), { every: 7000 });

/* ---------- one day with the website. Scrolling moves the sun; the sun can also be dragged ---------- */
const day = $('#does'), scenes = $$('.day__p', day), lines = $$('.day__t li', day), clock = $('#day-c'), range = $('#day-r'), ask = $('#day-q'), HOURS = [450, 660, 920, 1365, 1365], SEARCH = ask.textContent;
let now = -1, typed = 0, sun = 0, aim = null, rest = 0;
const soft = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function type() { clearInterval(typed); if (still) return; let n = 0; ask.textContent = ''; typed = setInterval(() => { ask.textContent = SEARCH.slice(0, ++n); if (n >= SEARCH.length) clearInterval(typed); }, 55); }
function draw(x) {
  sun = x; const i = Math.min(2, Math.floor(x)), f = soft((x - i - .3) / .5), at = i + f, m = Math.round(HOURS[i] + (HOURS[i + 1] - HOURS[i]) * f), t = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; clock.innerHTML = [...t].map((c) => `<i>${c}</i>`).join('');
  scenes.forEach((s, k) => { const o = k === i ? +(f < 1) : k === i + 1 ? f : 0; s.style.opacity = o; s.style.zIndex = k === i ? 1 : 2; s.style.visibility = o ? 'visible' : 'hidden'; if (Math.abs(k - at) < 1.3) s.classList.add('is-near'); });
  const near = Math.round(at), here = Math.abs(at - near) < .2 ? near : -1; if (here !== now) { now = here; scenes.forEach((s, k) => s.classList.toggle('is-now', k === here)); if (here >= 0) { day.dataset.s = here; lines.forEach((l, k) => l.classList.toggle('is-on', k === here)); if (!here) type(); } }
  range.value = x; range.setAttribute('aria-valuetext', `${t}. ${lines[near].textContent}`); day.style.setProperty('--t', x / 3);
}
const go = (x, how) => { const r = day.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * x / 3, behavior: how }); };
on(range, 'input', () => go(+range.value, 'instant'));
on(range, 'keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); aim = Math.max(0, Math.min(3, (aim ?? Math.round(sun)) + d)); clearTimeout(rest); rest = setTimeout(() => { aim = null; }, 900); go(aim, still ? 'instant' : 'smooth'); } });
draw(0); progress(day, (p) => draw(p * 3));

/* ---------- one large quote beside a photo ---------- */
const rev = $('#reviews'), quotes = $$('blockquote', rev).map((q) => [q, q.textContent]);
turns({ root: rev, panels: [$$('[data-photo]', rev), $$('[data-quote]', rev)], every: 7000, pause: $('[data-pause]', rev), prev: $('[data-prev]', rev), next: $('[data-next]', rev), change: (i, from) => { if (!still && i !== from) words(...quotes[i]); } });

/* ---------- three professions ---------- */
const tri = $('#tri'); turner(tri, { auto: false, change: (i) => { tri.dataset.tone = i === 2 ? 'light' : 'dark'; if (i !== 2) hush(); dispatchEvent(new Event('scroll')); } });

/* a lawyer: a first question, an answer, an appointment */
const lawQ = $('#law-q'), lawA = $('#law-a'), FIRST = lawQ.textContent;
const CASES = [['Buying a home', 'Don’t sign yet. Bring me the papers and we read them together.'], ['A work contract', 'Keep every letter and every email. We start from there.'], ['Starting a company', 'First we choose the right form. Then I prepare the papers.']], TIMES = ['Tuesday, 16:00', 'Thursday, 10:30', 'Friday, 09:00'];
function law(text, list, tidy, focus = true) { if (still) lawQ.textContent = text; else words(lawQ, text); lawA.classList.toggle('is-row', !!tidy); lawA.innerHTML = list.map(([t], i) => `<button type="button" style="--i:${i}">${t}</button>`).join(''); [...lawA.children].forEach((b, i) => on(b, 'click', list[i][1])); if (focus) lawQ.focus({ preventScroll: true }); }
const first = (f) => law(FIRST, CASES.map(([t, a]) => [t, () => law(a, TIMES.map((w) => [w, () => law(`${w}. See you then.`, [['Ask something else', () => first()]])]), true)]), false, f); first(false);

/* an architect: the plan becomes the house */
const arc = $('#arc'), bld = arc.closest('.scene'); let mine = still, t1 = 0;
const cut = (v) => bld.style.setProperty('--x', `${v}%`); cut(arc.value); on(arc, 'input', () => { mine = true; cut(arc.value); }); on(arc, 'pointerdown', () => { mine = true; });
const sway = (t) => { if (mine || !bld.classList.contains('is-on')) { t1 = 0; if (!mine) setTimeout(() => requestAnimationFrame(sway), 400); return; } t1 ||= t; const v = 56 + Math.cos((t - t1) / 1900) * 30; arc.value = v; cut(v); requestAnimationFrame(sway); }; if (!mine) sway(0);

/* ---------- an exercise from an English lesson ---------- */
const QS = [['She', 'here since 2020.', ['works', 'has worked', 'worked'], 1, 'eng-1'], ['If I', 'more time, I would read more.', ['have', 'has', 'had'], 2, 'eng-2'], ['I look forward to', 'you.', ['meeting', 'meet', 'met'], 0, 'eng-3']], NOTES = ['Perfect!', 'Yes, well done!', 'Bravo! See you Thursday.'], TRY = 'Almost. Listen, then try again.';
const les = $('#teach'), line = $('#lsn-s'), note = $('#lsn-n'), picks = $('#lsn-a'); let q = 0, own = still, shown = false, t = 0;
function put(n) { q = n; const [a, b, c] = QS[n]; line.innerHTML = `${html(a)} <i class="gap">&nbsp;</i> ${html(b)}`; note.textContent = ''; note.className = 'lsn__n'; picks.innerHTML = c.map((x, k) => `<button type="button" data-k="${k}">${x}</button>`).join(''); les.dataset.s = 0; }
const say = async () => { const was = isLoud(); loudly(true); await speak(QS[q][4]); loudly(was); };
function answer(k) {
  const [, , c, good] = QS[q], b = picks.children[k], gap = $('.gap', line); if (les.dataset.s === '1') return;
  if (k !== good) { b.classList.add('is-no'); b.disabled = true; note.textContent = TRY; note.className = 'lsn__n is-try'; return; }
  gap.textContent = c[k]; gap.classList.add('is-in'); b.classList.add('is-yes'); note.textContent = NOTES[q]; note.className = 'lsn__n is-in'; les.dataset.s = 1; clearTimeout(t); t = setTimeout(() => { put((q + 1) % 3); demo(); }, own ? 2600 : 3000);
}
const demo = () => { clearTimeout(t); if (own || !shown) return; t = setTimeout(() => { picks.children[QS[q][3]].classList.add('is-hit'); t = setTimeout(() => answer(QS[q][3]), 350); }, 2600); };
on(picks, 'click', (e) => { const b = e.target.closest('button'); if (!b) return; own = true; clearTimeout(t); hush(); answer(+b.dataset.k); });
on($('#hear'), 'click', () => { own = true; if (les.dataset.s === '0') clearTimeout(t); say(); });
put(0); new IntersectionObserver((es) => { const was = shown; shown = es[es.length - 1].isIntersecting; if (shown && !was && !own && les.dataset.s === '0') demo(); if (!shown && !own) clearTimeout(t); if (!shown) hush(); }, { threshold: .35 }).observe(les);
