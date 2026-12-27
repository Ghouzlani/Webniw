import { fall } from './lib/fall.js';
import { $, $$, on, still, wait } from './lib/dom.js';
import { turner, silk } from './lib/turns.js';
import { speak, hush, isLoud, words } from './lib/voice.js';
import { carry } from './lib/carry.js';

turner($('#deck'), { every: 7000 });

/* ---------- the chat: three answers, and a website appears beside them ---------- */
const ic = (d) => `<svg class="ico" viewBox="0 0 24 24">${d}</svg>`, TICK = ic('<path d="M20 6 9 17l-5-5"/>'), PHONE = ic('<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.600l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>'), PIN = ic('<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'), PLAY = ic('<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>');
const pic = (n) => `<img src="/assets/img/${n}.webp" alt="" width="800" height="800">`;
/* the piece each wish adds to the website */
const PART = {
  book: `<b>March</b><ol><li>9</li><li>10</li><li>11</li><li class="is-on">12</li><li>13</li></ol><p class="ok">${TICK}Booked</p>`,
  look: `<div class="three">${pic('ed-emerald')}${pic('ed-profile')}${pic('ed-cape')}</div>`,
  call: `<p class="line">${PHONE}<span><b>Call now</b><small>Free until 18:00</small></span></p>`,
  learn: `<p class="line">${PLAY}<span><b>Lesson 1</b><small>6 minutes</small></span></p><i class="bar"></i>`,
  join: `<b>Join the class</b><p class="fake">Your name</p><p class="ok">${TICK}You’re in</p>`,
  read: `<b>“I would come back tomorrow.”</b><small>Sara, March</small>`,
  buy: `<p class="line">${pic('home-lamp')}<span><b>Reading lamp</b><small>640 MAD</small></span></p><p class="ok">${TICK}In your basket</p>`,
  visit: `<p class="line">${PIN}<span><b>12, rue des Orangers</b><small>Open until 20:00</small></span></p>`
};
const KIND = {
  model: { me: 'I’m a model', say: 'Lovely. Then your photos should fill the screen.', name: 'Imane Sefrioui', work: 'Model, Casablanca', can: { book: 'Book me', look: 'See my photos', call: 'Call my agent' } },
  academy: { me: 'I run a school', say: 'Great. Then the first lesson should be right there.', name: 'Atlas Academy', work: 'Philosophy, history, languages', can: { learn: 'Take a lesson', join: 'Sign up', call: 'Call the school' } },
  professional: { me: 'I offer a service', say: 'Good. Then people must trust you at first sight.', name: 'Lina Berrada', work: 'Family therapist', can: { book: 'Book a time', read: 'Read my reviews', call: 'Call me' } },
  store: { me: 'I sell things', say: 'Nice. Then your product is the star.', name: 'Maison Nour', work: 'Furniture and lighting', can: { buy: 'Buy', visit: 'Find my shop', call: 'Write to me' } }
};
const LOOK = { elegant: ['Elegant', 'Elegant. Good choice.'], bold: ['Bold', 'Bold. I like it.'], soft: ['Soft', 'Soft and calm. Done.'] };

const root = $('#talk'), log = $('#talk-log'), box = $('#talk-a'), mini = $('#mini'), KEYS = Object.keys(KIND);
let A = {}, round = 0, turn = 0, auto = !still, seen = false, timer = 0, busy = false;
const alive = (n) => n === round;
const scroll = () => { log.scrollTop = log.scrollHeight; };
function line(text, mine) { const p = document.createElement('p'); if (mine) { p.className = 'me'; p.textContent = text; } else { $$('.is-now', log).forEach((x) => x.classList.remove('is-now')); p.className = 'is-now'; } log.append(p); while (log.children.length > 7) log.firstElementChild.remove(); return p; }
/* webniw writes, then says it */
async function say(id, text, n) {
  const p = line('', false); p.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>'; scroll(); await wait(620); if (!alive(n)) return;
  const ms = words(p, text), voice = speak(id); scroll(); await Promise.all([wait(ms), voice]); if (alive(n)) await wait(isLoud() ? 120 : 380);
}
function offer(list, next) {
  box.innerHTML = list.map(([k, t]) => `<button type="button" data-v="${k}">${t}</button>`).join('');
  $$('button', box).forEach((b, i) => { b.style.setProperty('--i', i); on(b, 'click', (e) => { if (busy) return; const real = e.isTrusted; if (real) { auto = false; log.setAttribute('aria-live', 'polite'); } b.classList.add('is-hit'); clearTimeout(timer); const n = round; busy = true; setTimeout(() => { if (alive(n)) { busy = false; if (real) log.focus({ preventScroll: true }); next(b.dataset.v, b.textContent); } }, still ? 0 : 260); }); });
  idle(list);
}
/* nobody answers? then the page shows how it works by itself */
function idle(list) { clearTimeout(timer); if (!auto || !seen || !box.children.length) return; const k = list?.[0]?.[0]; timer = setTimeout(() => { const b = [...box.children]; (k in KIND ? $(`[data-v="${KEYS[turn % 4]}"]`, box) : b[(turn + (A.look ? 0 : 1)) % b.length])?.click(); }, 2600); }
/* the finished website beside the chat becomes another one, under silk */
let cloth = null;
async function become(k) {
  const to = $(`[data-for="${k}"]`, mini), from = $('.mini__pic.is-on', mini); cloth?.end(); mini.classList.add('is-new'); await Promise.race([$('img', to).decode().catch(() => {}), wait(900)]); if (A.kind !== k) return;
  if (to !== from) { from.classList.add('was-on'); from.classList.remove('is-on'); to.classList.add('is-on'); if (!still) { const c = cloth = silk(to.parentElement, to); await wait(700); c.done.then(() => from.classList.remove('was-on')); } else from.classList.remove('was-on'); }
  const K = KIND[k], [v, t] = Object.entries(K.can)[0]; mini.dataset.kind = k; mini.dataset.look = 'elegant'; $('#mini-n').textContent = K.name; $('#mini-w').textContent = K.work; $('#mini-b').textContent = t; $('#mini-c').innerHTML = PART[v]; mini.classList.remove('is-new');
}
const kinds = () => offer(KEYS.map((k) => [k, KIND[k].me]), kind);
async function kind(k) {
  const n = round; box.innerHTML = ''; A = { kind: k }; line(KIND[k].me, true); become(k);
  await say(k, KIND[k].say, n); if (!alive(n)) return; await say('feel', 'And how should it feel?', n); if (!alive(n)) return; offer(Object.entries(LOOK).map(([v, [t]]) => [v, t]), look);
}
async function look(v, t) {
  const n = round; box.innerHTML = ''; A.look = t; line(t, true); mini.dataset.look = v; await say(v, LOOK[v][1], n); if (!alive(n)) return; await say('do', 'What should people do on it?', n); if (!alive(n)) return; offer(Object.entries(KIND[A.kind].can), goal);
}
async function goal(v, t) {
  const n = round; box.innerHTML = ''; A.goal = t; line(t, true); mini.classList.add('is-new'); await wait(300); $('#mini-b').textContent = t; $('#mini-c').innerHTML = PART[v]; mini.classList.remove('is-new'); await wait(500); await say('done', 'There. A first idea, in less than a minute.', n); if (!alive(n)) return; await say('real', 'Shall we make the real one?', n); if (!alive(n)) return;
  box.innerHTML = `<a class="btn" href="/start?for=${A.kind}">Yes, let’s start</a><button type="button" data-v="again">Try another one</button>`;
  on($('a', box), 'click', () => carry(A.kind, `${KIND[A.kind].me}. ${A.look}. ${A.goal}.`)); on($('button', box), 'click', (e) => { if (e.isTrusted) { auto = false; log.focus({ preventScroll: true }); } restart(); });
  if (auto) timer = setTimeout(() => { turn += 1; restart(); }, 5200);
}
async function restart() {
  const n = ++round; clearTimeout(timer); hush(); busy = false; A = {}; box.innerHTML = ''; log.innerHTML = ''; await say('hi', 'Hi! What do you do?', n); if (alive(n)) kinds();
}
kinds();
new IntersectionObserver((es) => { const was = seen; seen = es[es.length - 1].isIntersecting; root.classList.toggle('live', seen); if (seen && !was && auto && !busy) idle([[$('button', box)?.dataset.v]]); if (!seen) { clearTimeout(timer); hush(); } }, { threshold: .35 }).observe(root);
on(document, 'sound', (e) => { if (root.contains(e.detail) && isLoud()) { const q = !A.kind ? 'hi' : !A.look ? 'feel' : !A.goal ? 'do' : 'real'; speak(q); } });

/* ---------- the website that speaks for itself, in six pictures ---------- */
const site = $('#site'), says = $$('.spk__l li', site), text = says.map((l) => l.textContent); let near = false, at = 0;
const tell = (i) => { at = i; const w = says[i]; words(w, text[i]); site.style.setProperty('--say', `${text[i].split(' ').length}`); site.classList.remove('is-talking'); void site.offsetWidth; site.classList.add('is-talking'); if (near) speak(`site-${i + 1}`); };
const T = turner(site, { every: 8200, change: (i, from) => { says.forEach((l, k) => l.classList.toggle('is-on', k === i)); if (from !== i) tell(i); } });
new IntersectionObserver((es) => { const was = near; near = es[es.length - 1].isIntersecting; site.classList.toggle('live', near); if (near && !was) tell(T.now()); if (!near && was) hush(); }, { threshold: .35 }).observe(site);
on(document, 'sound', (e) => { if (site.contains(e.detail) && isLoud()) tell(at); });

/* ---------- a panel grows into its page ---------- */
$$('.pan').forEach((a) => on(a, 'click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button || still) return; $('img', a).style.viewTransitionName = 'hero'; try { sessionStorage.setItem('webniw-grow', '1'); } catch { /* a private window: silk instead */ } }));
on(window, 'pageshow', () => $$('.pan img').forEach((i) => { i.style.viewTransitionName = ''; }));

/* ---------- the same shop twice ---------- */
const ba = $('.ba__v'), ran = $('input', ba); let mine = still, sw = 0; const put = (v) => ba.style.setProperty('--x', `${v}%`);
on(ran, 'input', () => { mine = true; put(ran.value); }); on(ran, 'pointerdown', () => { mine = true; });
/* until someone takes it, the line shows by itself what it does */
const swing = (t0) => (t) => { if (mine || !sw) return; const p = (t - t0) / 1000, v = 52 + Math.sin(p * .75) * 34 * Math.min(1, p / 2); ran.value = v; put(v); sw = requestAnimationFrame(swing(t0)); };
new IntersectionObserver((es) => { const s = es[es.length - 1].isIntersecting; cancelAnimationFrame(sw); sw = 0; if (s && !mine) sw = requestAnimationFrame(swing(performance.now())); }, { threshold: .4 }).observe(ba);
fall();
