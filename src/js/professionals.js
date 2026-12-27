import { $, $$, on, still, html } from './lib/dom.js';
import { turner } from './lib/turns.js';
import { speak, words, loudly, isLoud, hush } from './lib/voice.js';
turner($('#deck'), { every: 5000 });

/* ---------- one day with the website. The visitor can drag through it; until then the hours pass by themselves ---------- */
const day = $('#does'), scenes = $$('.day__p', day), lines = $$('.cls__l li', day), clock = $('#day-c'), range = $('#day-r'), pauseB = $('#day-p'), ask = $('#day-q'), HOURS = [450, 660, 920, 1365, 1890], HOLD = 4400, GO = 1500, SEARCH = ask.textContent;
let at = 0, now = -1, near = false, going = !still, goal = null, since = 0, last = 0, typed = 0, from = 0, moving = false;
const soft = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function type() { clearInterval(typed); const t = SEARCH; if (still) return; let n = 0; ask.textContent = ''; typed = setInterval(() => { ask.textContent = t.slice(0, ++n); if (n >= t.length) clearInterval(typed); }, 55); }
function draw() {
  const i = Math.min(3, Math.floor(at)), f = at - i, m = Math.round(HOURS[i] + (HOURS[i + 1] - HOURS[i]) * f) % 1440, t = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; clock.innerHTML = [...t].map((c) => `<i>${c}</i>`).join('');
  scenes.forEach((s, k) => { const o = k === i ? 1 : k === (i + 1) % 4 ? soft((f - .2) / .6) : 0; s.style.opacity = o; s.style.zIndex = k === i ? 1 : 2; s.style.visibility = o ? 'visible' : 'hidden'; });
  const near = Math.round(at) % 4, on = Math.abs(at - Math.round(at)) < .22 ? near : -1; if (on !== now) { now = on; scenes.forEach((s, k) => s.classList.toggle('is-on', k === on)); if (on >= 0) { day.dataset.s = on; lines.forEach((l, k) => l.classList.toggle('is-on', k === on)); if (!on) type(); } }
  range.value = at > 3 ? 3 * (1 - (at - 3)) : at; day.style.setProperty('--at', range.value / 3); range.setAttribute('aria-valuetext', `${t}. ${lines[near].textContent}`);
}
function frame(t) {
  const dt = Math.min(60, t - last); last = t; if (!near) return; requestAnimationFrame(frame);
  if (goal !== null) { const d = goal - at; at = Math.abs(d) < .004 ? goal : at + d * Math.min(1, dt / 130); if (at === goal) { goal = null; since = t; } draw(); }
  else if (going && t - since > HOLD) { const p = (t - since - HOLD) / GO; if (!moving) { moving = true; from = Math.round(at) % 4; } at = p >= 1 ? (from + 1) % 4 : from + soft(p); if (p >= 1) { since = t; moving = false; } draw(); }
}
const halt = (v) => { going = !v; pauseB.setAttribute('aria-pressed', v); pauseB.classList.toggle('is-paused', v); since = last; moving = false; };
on(range, 'input', () => { goal = null; halt(true); at = +range.value; draw(); }); on(range, 'change', () => { goal = Math.round(at); if (still) { at = goal; goal = null; draw(); } });
on(range, 'keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); halt(true); const g = Math.max(0, Math.min(3, Math.round(goal ?? at) + d)); if (still) { at = g; draw(); } else goal = g; });
if (still) pauseB.hidden = true; on(pauseB, 'click', () => { if (going) goal = Math.round(at) % 4 === 0 && at > 3 ? null : Math.round(at); halt(going); });
new IntersectionObserver((es) => { const was = near; near = es[es.length - 1].isIntersecting; if (near && !was) { requestAnimationFrame((t) => { last = since = t; if (moving) { at = from; moving = false; } frame(t); }); if (now === 0) type(); } }, { threshold: .3 }).observe(day); draw();

/* ---------- reviews, word by word ---------- */
const rev = $('#reviews'), quotes = $$('blockquote', rev).map((q) => [q, q.textContent]);
turner(rev, { every: 5600, change: (i) => { if (!still) words(...quotes[i]); } });

/* ---------- an exercise from an English lesson ---------- */
const QS = [['She', 'here since 2020.', ['works', 'has worked', 'worked'], 1, 'eng-1'], ['If I', 'more time, I would read more.', ['have', 'has', 'had'], 2, 'eng-2'], ['I look forward to', 'you.', ['meeting', 'meet', 'met'], 0, 'eng-3']], NOTES = ['Perfect!', 'Yes, well done!', 'Bravo! See you Thursday.'], TRY = 'Almost. Listen, then try again.';
const les = $('#teach'), line = $('#lsn-s'), note = $('#lsn-n'), picks = $('#lsn-a'), bars = $$('#lsn-b i'); let q = 0, own = still, shown = false, t = 0;
function put(n) { q = n; const [a, b, c] = QS[n]; line.innerHTML = `${html(a)} <i class="gap">&nbsp;</i> ${html(b)}`; note.textContent = ''; note.className = 'lsn__n'; picks.innerHTML = c.map((x, k) => `<button type="button" data-k="${k}">${x}</button>`).join(''); bars.forEach((x, k) => x.classList.toggle('is-on', k < n)); les.dataset.s = 0; }
const say = async () => { const was = isLoud(); loudly(true); await speak(QS[q][4]); loudly(was); };
function answer(k) {
  const [, , c, good] = QS[q], b = picks.children[k], gap = $('.gap', line); if (les.dataset.s === '1') return;
  if (k !== good) { b.classList.add('is-no'); b.disabled = true; note.textContent = TRY; note.className = 'lsn__n is-try'; return; }
  gap.textContent = c[k]; gap.classList.add('is-in'); b.classList.add('is-yes'); note.textContent = NOTES[q]; note.className = 'lsn__n is-in'; bars[q].classList.add('is-on'); les.dataset.s = 1; clearTimeout(t); t = setTimeout(() => { put((q + 1) % 3); demo(); }, own ? 2600 : 3000);
}
const demo = () => { clearTimeout(t); if (own || !shown) return; t = setTimeout(() => { picks.children[QS[q][3]].classList.add('is-hit'); t = setTimeout(() => answer(QS[q][3]), 350); }, 2600); };
on(picks, 'click', (e) => { const b = e.target.closest('button'); if (!b) return; own = true; clearTimeout(t); hush(); answer(+b.dataset.k); });
on($('#hear'), 'click', () => { own = true; if (les.dataset.s === '0') clearTimeout(t); say(); });
put(0); new IntersectionObserver((es) => { const was = shown; shown = es[es.length - 1].isIntersecting; if (shown && !was && !own && les.dataset.s === '0') demo(); if (!shown && !own) clearTimeout(t); if (!shown) hush(); }, { threshold: .35 }).observe(les);
