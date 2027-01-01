import { $, $$, still } from './lib/dom.js';
import { turner, turns } from './lib/turns.js';
import { progress } from './lib/scroll.js';
turner($('#deck'), { every: 7000 });

/* ---------- one day with the website. Scrolling moves the sun ---------- */
const day = $('#does'), scenes = $$('.day__p', day), lines = $$('.day__t li', day), clock = $('#day-c'), ask = $('#day-q'), HOURS = [450, 660, 920, 1365, 1365], SEARCH = ask.textContent;
let now = -1, typed = 0;
const soft = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function type() { clearInterval(typed); if (still) return; let n = 0; ask.textContent = ''; typed = setInterval(() => { ask.textContent = SEARCH.slice(0, ++n); if (n >= SEARCH.length) clearInterval(typed); }, 55); }
function draw(x) {
  const i = Math.min(2, Math.floor(x)), f = soft((x - i - .3) / .5), at = i + f, m = Math.round(HOURS[i] + (HOURS[i + 1] - HOURS[i]) * f), t = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; clock.innerHTML = [...t].map((c) => `<i>${c}</i>`).join('');
  scenes.forEach((s, k) => { const o = k === i ? +(f < 1) : k === i + 1 ? f : 0; s.style.opacity = o; s.style.zIndex = k === i ? 1 : 2; s.style.visibility = o ? 'visible' : 'hidden'; if (Math.abs(k - at) < 1.3) s.classList.add('is-near'); });
  const near = Math.round(at), here = Math.abs(at - near) < .2 ? near : -1; if (here !== now) { now = here; scenes.forEach((s, k) => s.classList.toggle('is-now', k === here)); if (here >= 0) { day.dataset.s = here; lines.forEach((l, k) => l.classList.toggle('is-on', k === here)); if (!here) type(); } }
  day.style.setProperty('--t', x / 3);
}
draw(0); progress(day, (p) => draw(p * 3));

/* ---------- one large quote beside a photo ---------- */
const rev = $('#reviews');
turns({ root: rev, tabs: $$('[data-turn]', rev), panels: [$$('[data-photo]', rev), $$('[data-quote]', rev)], every: 7000, pause: $('[data-pause]', rev) });
