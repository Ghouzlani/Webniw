/* Imane Sefrioui, the example portfolio: six looks that fill the screen, the book, the card, and a calendar that takes requests */
import { $, $$, on, still } from './lib/dom.js';
import { views, date } from './lib/views.js';
const LOOKS = [['pale', '#b7bcc4', 'Portrait, 2026', '#111'], ['safran', '#0c4a3f', 'Verde, autumn'], ['gown', '#a5002b', 'Rouge, winter'], ['blue', '#0c3b98', 'Bleu, spring'], ['amber', '#e6a049', 'Ambre, summer', '#111'], ['dark', '#20140f', 'Portrait, Paris']];
const big = (n) => `<picture><source media="(max-width:60rem)" srcset="/assets/img/big-${n}-s.avif" type="image/avif"><source media="(max-width:60rem)" srcset="/assets/img/big-${n}-s.webp"><source srcset="/assets/img/big-${n}.avif" type="image/avif"><img src="/assets/img/big-${n}.webp" alt="" width="2000" height="1170"></picture>`;
const home = $('#home'), looks = $('#looks'); let i = 0, timer;
looks.insertAdjacentHTML('beforeend', LOOKS.slice(1).map(([n, c]) => `<div class="look" style="--c:${c}">${big(n)}</div>`).join(''));
function look(n) { i = (n + LOOKS.length) % LOOKS.length; [...looks.children].forEach((l, k) => { l.classList.toggle('was', l.classList.contains('is-on') && k !== i); l.classList.toggle('is-on', k === i); }); home.style.setProperty('--c', LOOKS[i][1]); document.body.style.setProperty('--t', LOOKS[i][3] || '#fff'); $('#look-n').textContent = LOOKS[i][2]; plan(); }
function plan() { clearTimeout(timer); if (!still) timer = setTimeout(() => { if (document.body.dataset.v === 'home' && !document.hidden) look(i + 1); else plan(); }, 4600); }
on($('#next'), 'click', () => look(i + 1)); on($('#prev'), 'click', () => look(i - 1)); let x0 = null; on(looks, 'pointerdown', (e) => { x0 = e.clientX; }); on(window, 'pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) look(i + (e.clientX < x0 ? 1 : -1)); x0 = null; }); look(0);
on($('#print'), 'click', () => print());

/* the calendar: real months, some days already taken */
const now = new Date(), taken = (d) => (d.getDate() * 7 + d.getMonth() * 3) % 5 === 0 || d.getDay() === 0; let month = new Date(now.getFullYear(), now.getMonth(), 1), pick = null;
const long = (d) => date(d, { weekday: 'long', day: 'numeric', month: 'long' });
function draw() {
  $('#month').textContent = date(month, { month: 'long', year: 'numeric' }); $('#cal-p').disabled = month <= now; const first = (month.getDay() + 6) % 7, size = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  $('#days').innerHTML = Array.from({ length: 7 }, (_, k) => `<i aria-hidden="true">${date(new Date(2024, 0, k + 1), { weekday: 'narrow' })}</i>`).join('') + Array.from({ length: size }, (_, k) => { const d = new Date(month.getFullYear(), month.getMonth(), k + 1), off = d <= now || taken(d); return `<button type="button"${k ? '' : ` style="grid-column:${first + 1}"`}${off ? ' disabled' : ''} aria-label="${long(d)}" aria-pressed="${!!pick && +d === +pick}" data-t="${+d}">${k + 1}</button>`; }).join('');
  $$('[data-t]').forEach((b) => on(b, 'click', () => { pick = new Date(+b.dataset.t); $$('[data-t]').forEach((o) => o.setAttribute('aria-pressed', o === b)); ready(); }));
}
const kind = () => $('input[name=kind]:checked').value, SAID = { Runway: 'Runway', Campaign: 'Campaign', Fitting: 'Fitting' };
function ready() { $('#ask').disabled = !pick; $('#ask-t').textContent = pick ? `${SAID[kind()]}, ${date(pick, { day: 'numeric', month: 'long' })}` : 'Choose a day'; }
on($('#cal-n'), 'click', () => { month = new Date(month.getFullYear(), month.getMonth() + 1, 1); draw(); }); on($('#cal-p'), 'click', () => { month = new Date(month.getFullYear(), month.getMonth() - 1, 1); draw(); }); $$('input[name=kind]').forEach((k) => on(k, 'change', ready));
on($('#form'), 'submit', (e) => { e.preventDefault(); if (!pick) return; $('#form').innerHTML = `<h1 class="r" tabindex="-1">Request sent.</h1><p class="big r" style="--d:1">${SAID[kind()]}<br>${long(pick)}</p><p class="r" style="--d:2">In your own portfolio, it would reach your phone now. This is an example: nothing was sent.</p><a class="next next--b r" style="--d:3" href="/start?for=model"><span>Get a portfolio like this</span></a>`; $('#form h1').focus(); });
draw(); views();
