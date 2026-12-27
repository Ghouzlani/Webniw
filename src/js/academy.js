import { $, $$, on, still, lang, wait } from './lib/dom.js';
import { turner } from './lib/turns.js';
import { speak, hush, words, loudly, isLoud } from './lib/voice.js';

turner($('#deck'), { every: 7600 });

/* ---------- the register: a class, one pupil who is stuck, and how she gets out ---------- */
const ROWS = [['Adam', 6, 15.5], ['Aya', 7, 17], ['Bilal', 5, 13], ['Dounia', 6, 16], ['Elias', 5, 14.5], ['Hafsa', 7, 18], ['Nadia', 4, 0], ['Omar', 6, 15], ['Rim', 7, 16.5], ['Salma', 8, 19], ['Yanis', 5, 12]], reg = $('#school'), mark1 = (n) => (lang === 'fr' ? `${n}`.replace('.', ',') : `${n}`);
$('#reg').innerHTML = ROWS.map(([n, l, m], i) => `<li class="${n === 'Nadia' ? 'is-n' : ''}" style="--i:${i};--p:${l / 9}"><b>${n}</b><span>${n === 'Nadia' ? '<i>4</i><i>5</i>' : l}</span><u></u><em>${n === 'Nadia' ? '<i>…</i><i>16</i>' : mark1(m)}</em>${n === 'Nadia' ? '<div><p>I don’t get why it doesn’t fall down.</p><p>Each stone leans on the next one. Take one out, and what happens?</p><p>Oh! Now I see it.</p></div>' : ''}</li>`).join('');
turner(reg, { every: 6200, drape: false, change: (i) => { reg.dataset.s = i; } });

/* ---------- a lesson in one minute: watch, ask, answer, certificate ---------- */
const les = $('#lesson'), cap = $('#les-c'), acts = $('#les-a'), board = $('#les-b'), go = $('#les-go'); let run = 0, asked = new Set();
$('[data-today]').textContent = new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const step = (n) => { les.dataset.step = n; $$('.les__n li').forEach((l, k) => { l.classList.toggle('is-on', k === n); l.classList.toggle('is-done', k < n); }); };
async function say(id, text, n) { cap.innerHTML = '<p></p>'; cap.classList.toggle('is-long', text.length > 68); const ms = words($('p', cap), text), voice = speak(id); await Promise.all([wait(ms + (isLoud() ? 0 : 900)), voice]); return n === run; }
function offer(list) { acts.innerHTML = list.map(([t, , more = ''], i) => (more === 'start' ? `<a class="btn" href="/start?for=academy">${t}</a>` : `<button class="${more || 'opt'}" type="button" style="--i:${i}">${t}</button>`)).join(''); [...acts.children].forEach((b, i) => list[i][1] && on(b, 'click', () => list[i][1](b))); cap.focus({ preventScroll: true }); }
async function watch() {
  const n = ++run; loudly(true); asked = new Set(); step(0); acts.innerHTML = ''; board.dataset.s = 'a'; cap.setAttribute('aria-live', 'polite'); await wait(300);
  board.dataset.s = 1; if (!await say('less-1', 'Put a square on each side of the triangle.', n)) return; await wait(300);
  board.dataset.s = 2; if (!await say('less-2', 'Nine small tiles here, sixteen there.', n)) return; await wait(500);
  board.dataset.s = 3; if (!await say('less-3', 'Together they fill the big one. Twenty-five.', n)) return; await wait(700);
  if (n === run) ask();
}
function ask() { step(1); const q = [['why', 'Why squares?'], ['use', 'What is it for?']].filter(([k]) => !asked.has(k)); offer([...q.map(([k, t]) => [t, () => answer(k)]), ['Test me', test, 'btn']]); }
async function answer(k) { const n = ++run; asked.add(k); acts.innerHTML = ''; board.dataset.s = k === 'why' ? 2 : 'use'; const ok = k === 'why' ? await say('less-why', 'Because each side is multiplied by itself. Three times three makes nine tiles.', n) : await say('less-use', 'To find a distance you cannot measure. A ladder, a roof, a shortcut.', n); if (ok) ask(); }
async function test() { const n = ++run; step(2); acts.innerHTML = ''; board.dataset.s = 'q'; if (await say('less-turn', 'Your turn. The short sides are six and eight. How long is the third?', n)) choices(); }
function choices(no = []) { offer([12, 10, 14].map((v) => [`${v}`, () => mark(v, no), no.includes(v) ? 'opt is-no' : 'opt'])); no.forEach((v) => { acts.children[[12, 10, 14].indexOf(v)].disabled = true; }); }
async function mark(v, no) {
  const n = ++run; acts.innerHTML = '';
  if (v !== 10) { if (await say('less-no', 'Almost. Thirty-six and sixty-four make a hundred. Which number times itself is a hundred?', n)) choices([...no, v]); return; }
  board.dataset.s = 'r'; if (!await say('less-yes', 'Ten. Exactly right.', n)) return; await wait(500); step(3); board.dataset.s = 'c'; if (!await say('less-pass', 'You passed. Here is your certificate.', n)) return;
  offer([['Give your students this', null, 'start'], ['Take it again', watch]]);
}
go.hidden = false; on(go, 'click', watch);
new IntersectionObserver((es) => { if (!es[es.length - 1].isIntersecting) hush(); }).observe(les);

/* ---------- your notes, our lesson ---------- */
const cmp = $('#cmp'), r = $('#cmp-r'); let mine = still, seen = false, t0 = 0;
const set = (v) => cmp.style.setProperty('--x', `${v}%`); on(r, 'input', () => { mine = true; set(r.value); }); on(r, 'pointerdown', () => { mine = true; }); set(r.value);
const sway = (t) => { if (mine || !seen) { t0 = 0; return; } t0 ||= t; const v = 46 + Math.sin((t - t0) / 1500) * 26; r.value = v; set(v); requestAnimationFrame(sway); };
new IntersectionObserver((es) => { const was = seen; seen = es[es.length - 1].isIntersecting; if (seen && !was && !mine) requestAnimationFrame(sway); }, { threshold: .3 }).observe(cmp);
