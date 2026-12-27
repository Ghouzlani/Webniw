import { $, $$, on, still, num, grab } from './lib/dom.js';
import { turner } from './lib/turns.js';
import { progress } from './lib/scroll.js';
import { fall } from './lib/fall.js';
turner($('#deck'), { every: 7000 }); fall();

/* ---------- a small store that works: the room is the shop. It buys something by itself until someone touches it ---------- */
/* id, name, price, and where it is in the picture: middle and width in percent */
const GOODS = Object.fromEntries([['sofa', 'Leather sofa', 7900, 78, 63, 30],['chair', 'White armchair', 2900, 27.5, 57, 26],['table', 'Oak table', 1950, 50, 67, 28],['lamp', 'Table lamp', 640, 31.6, 39, 14],['plant', 'Fiddle-leaf fig', 480, 62, 31, 30],['cushion', 'Wool cushion', 320, 72, 49.5, 12]].map(([id, name, price, x, y, w]) => [id, { name, price, x, y, w }]));
const shop = $('#try'), room = $('#room'), dots = $('#dots'), basket = new Map(), bsk = $('#bsk'), list = $('#bsk-l'), order = $('#order'), own = $('#own'), says = $('#room-s'), again = $('#again'), sr = $('#shop-say'), mad = (n) => `${num(n)} MAD`;
const SAY = ['Go ahead, buy something.', 'Good taste. Now order it.', 'Sold! Your phone just rang.']; let sold = 3650, no = 1041, auto = !still, near = false, t = 0;
/* the small pictures in the basket are cut out of the room */
const thumb = (g) => { const z = 100 / g.w, h = g.w * 16 / 9; return `background-size:${z * 100}% auto;background-position:${Math.max(0, Math.min(100, (g.x - g.w / 2) / (100 - g.w) * 100))}% ${Math.max(0, Math.min(100, (g.y - h / 2) / (100 - h) * 100))}%`; };
const total = () => [...basket].reduce((a, [id, n]) => a + GOODS[id].price * n, 0), count = () => [...basket.values()].reduce((a, b) => a + b, 0), state = (n) => { shop.dataset.s = n; says.textContent = SAY[n]; bsk.inert = n !== 1; again.hidden = n !== 2; };
function fill() {
  list.innerHTML = [...basket].map(([id, n]) => `<li><button type="button" data-less="${id}"><i style="${thumb(GOODS[id])}"></i><span class="sr">Take one out: ${GOODS[id].name}</span>${n > 1 ? `<b>${n}</b>` : ''}</button></li>`).join('');
  $('#bsk-n').textContent = count(); order.textContent = `Order for ${mad(total())}`; $$('.dot', dots).forEach((d) => d.classList.toggle('is-in', basket.has($('button', d).dataset.add)));
}
function add(id, b) {
  basket.set(id, (basket.get(id) || 0) + 1); fill(); if (shop.dataset.s !== '1') state(1); sr.textContent = `In the basket: ${GOODS[id].name}`;
  const to = $(`[data-less="${id}"] i`, list); if (still || !to) return; const a = b.getBoundingClientRect(), z = to.getBoundingClientRect(), c = document.createElement('i'); c.className = 'fly'; c.style.cssText = `${thumb(GOODS[id])};left:${a.left + a.width / 2 - 60}px;top:${a.top + a.height / 2 - 60}px`; document.body.append(c);
  c.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .3 }, { transform: `translate(${z.left + z.width / 2 - a.left - a.width / 2}px,${z.top + z.height / 2 - a.top - a.height / 2}px) scale(.45)`, opacity: 1 }], { duration: 850, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.then(() => c.remove(), () => c.remove());
}
function buy() {
  const sum = total(), from = sold; if (!sum) return; sold += sum; $('#own-o').textContent = `Order ${no++}`; $('#own-p').textContent = $('[name=pay]:checked', bsk).value === 'card' ? 'Card' : 'Cash on delivery'; $('#own-m').textContent = mad(sum); basket.clear(); fill(); state(2); $('#bar').style.setProperty('--h', Math.min(1, .42 + (sold - 3650) / 14000));
  const out = $('#sold'); if (still) { out.textContent = mad(sold); return; } let t0 = 0; const tick = (x) => { t0 ||= x; const p = Math.min(1, Math.max(0, (x - t0 - 700) / 1100)); out.textContent = mad(Math.round((from + (sold - from) * (1 - (1 - p) ** 3)) / 10) * 10); if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}
const reset = () => { basket.clear(); fill(); state(0); if (sold > 60000) sold = 3650; };
const mine = () => { if (!auto) return; auto = false; clearTimeout(t); says.setAttribute('aria-live', 'polite'); $$('.is-hot', shop).forEach((x) => x.classList.remove('is-hot')); };
grab(room, mine); on(shop, 'keydown', mine); on(shop, 'click', mine); on(dots, 'click', (e) => { const b = e.target.closest('[data-add]'); if (!b) return; mine(); add(b.dataset.add, b); });
on(list, 'click', (e) => { const b = e.target.closest('[data-less]'); if (!b) return; const id = b.dataset.less, n = basket.get(id) - 1; if (n) basket.set(id, n); else basket.delete(id); fill(); if (!basket.size) { state(0); $(`[data-add="${id}"]`, dots).focus({ preventScroll: true }); } else ($(`[data-less="${id}"]`, list) || $('button', list)).focus({ preventScroll: true }); });
on(order, 'click', () => { buy(); again.focus({ preventScroll: true }); }); on(again, 'click', () => { reset(); $('button', dots).focus({ preventScroll: true }); });
/* on a phone the room is wider than the screen: start on the sofa side of the middle, swipe for the rest */
const place = (x, smooth) => { const p = room.firstElementChild; if (p.offsetWidth > room.clientWidth + 8) room.scrollTo({ left: p.offsetWidth * x / 100 - room.clientWidth / 2, behavior: smooth && !still ? 'smooth' : 'auto' }); }; place(38);
const SHOWS = [['chair', 'lamp'], ['sofa', 'cushion'], ['table', 'plant']]; let turn = 0;
function show() {
  clearTimeout(t); if (!auto || !near) return; reset(); const two = SHOWS[turn++ % 3], then = (ms, fn) => { t = setTimeout(() => auto && near && fn(), ms); };
  const one = (id, next) => { const b = $(`[data-add="${id}"]`, dots); place(GOODS[id].x, true); then(900, () => { b.parentElement.classList.add('is-hot'); then(1100, () => { add(id, b); then(900, () => { b.parentElement.classList.remove('is-hot'); next(); }); }); }); };
  then(700, () => one(two[0], () => one(two[1], () => then(700, () => { order.classList.add('is-hit'); then(320, () => { order.classList.remove('is-hit'); buy(); then(4800, show); }); }))));
}
fill(); new IntersectionObserver((es) => { const was = near; near = es[es.length - 1].isIntersecting; if (near && !was) show(); if (!near) clearTimeout(t); }, { threshold: .35 }).observe(shop);

/* ---------- the bag in 3D: the whole screen takes its colour ---------- */
const COLOURS = { ruby: ['Ruby', '#8e0a28'], saffron: ['Saffron', '#d4860f'], bottle: ['Emerald', '#0d4a3f'], ink: ['Ink', '#16181f'], bone: ['Ivory', '#d9d0c2'] }, KEYS = Object.keys(COLOURS), wide = $('#bag'), cols = $('#cols'); let bag = null, spin = null, far = .5, colour = 'ruby', own2 = still, ct = 0;
cols.innerHTML = Object.entries(COLOURS).map(([k, [n, c]]) => `<label title="${n}"><input type="radio" name="col" value="${k}" ${k === colour ? 'checked' : ''}><span style="--c:${c}"><span class="sr">${n}</span></span></label>`).join('');
const paint = (k) => { colour = k; wide.dataset.c = k; wide.dataset.tone = k === 'saffron' || k === 'bone' ? 'light' : 'dark'; dispatchEvent(new Event('scroll')); bag?.paint(k); $$('.bg3__w b', wide).forEach((b) => b.classList.toggle('is-on', b.dataset.c === k)); if (spin && !still) spin.goal += 1.2; };
on(cols, 'change', (e) => { own2 = true; clearInterval(ct); paint(e.target.value); }); grab($('#bag3'), () => { own2 = true; clearInterval(ct); });
/* each name is as large as the screen allows */
const fit = () => $$('.bg3__w b', wide).forEach((b) => b.style.setProperty('--em', (b.offsetWidth / parseFloat(getComputedStyle(b).fontSize) + .06).toFixed(3))); fit(); document.fonts?.ready.then(fit);
if (!still) progress(wide, (p) => { far = p; });
new IntersectionObserver((es) => { clearInterval(ct); if (es[es.length - 1].isIntersecting && !own2) ct = setInterval(() => { const k = KEYS[(KEYS.indexOf(colour) + 1) % 5]; $(`[value=${k}]`, cols).checked = true; paint(k); }, 4600); }, { threshold: .4 }).observe(wide);
const box = $('#bag3'); new IntersectionObserver(async (es, o) => {
  if (!es.some((e) => e.isIntersecting)) return; o.disconnect(); const S = await import('./three/studio.js'); if (!S.hasGL()) return; const { createBag } = await import('./three/bag.js'), cv = $('canvas', box); bag = await createBag({ color: colour });
  const st = new S.Studio(cv, { fov: 24, tone: '#e0b8c0', light: 1.5, front: .9, shadow: true, dpr: 2 }); st.key(-1.4, 2.2, 2.2, 1.9, .5); st.floor(6, .2); st.scene.add(bag.root, S.shade(.55, .34, .5, '#14000a')); spin = S.turnable(cv, { start: .52, drift: .2, tilt: .3 });
  st.onFit((w, h) => { const d = 1.02 / Math.min(1, w / h / 1.1); st.camera.position.set(0, .32, d); st.camera.lookAt(0, .165, 0); });
  st.onTick((dt) => { bag.root.rotation.y = spin.update(dt) + (far - .5) * 5; st.camera.position.y = .32 + spin.tilt * .9; st.camera.lookAt(0, .165, 0); if (!box.classList.contains('is-live')) box.classList.add('is-live'); });
}, { rootMargin: '500px' }).observe(box);
