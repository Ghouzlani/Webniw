import { $, $$, on, still } from './lib/dom.js';
import { turner } from './lib/turns.js';
import { progress } from './lib/scroll.js';

/* ---------- the book: three leaves that turn ---------- */
const make = $('#make'), book = $('#book'), leaves = $$('.lf', book);
const pages = turner(make, { every: 5600, drape: false, change: (i) => { book.dataset.s = i; leaves.forEach((l, k) => l.classList.toggle('is-over', k < i)); } });
on(book, 'click', (e) => { const r = book.getBoundingClientRect(); pages.show(pages.now() + (e.clientX - r.left > r.width / 2 ? 1 : -1)); pages.stop(true); });

/* ---------- past work: four places, and a camera for the visitor ---------- */
const work = $('#work'), stage = $('#stage'), snaps = [];
turner(work, { every: 8000, change: () => snaps.splice(0).forEach((s) => s.remove()) });
function snap(x, y) {
  const box = stage.getBoundingClientRect(), img = $('.is-on .scene__bg img', stage), w = Math.min(190, box.width * .34), h = w * 1.12, s = document.createElement('div'); s.className = 'snap';
  x = Math.max(w / 2 + 8, Math.min(box.width - w / 2 - 8, x)); y = Math.max(h / 2 + 8, Math.min(box.height - h / 2 - 84, y));
  s.style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;--r:${(Math.random() * 16 - 8).toFixed(1)}deg;--dx:${((snaps.length % 2 ? 1 : -1) * w * .18).toFixed(0)}px`;
  s.innerHTML = `<div style="height:${w - 18}px"><img src="${img.currentSrc}" alt="" style="width:${box.width}px;height:${box.height}px;left:${-(x - w / 2 + 9)}px;top:${-(y - h / 2 + 9)}px;object-position:${getComputedStyle(img).objectPosition}"></div>`;
  stage.append(s); snaps.push(s); if (snaps.length > 5) snaps.shift().remove(); if (!still) { stage.classList.remove('is-flash'); void stage.offsetWidth; stage.classList.add('is-flash'); }
}
on(stage, 'click', (e) => { const b = stage.getBoundingClientRect(); snap(e.clientX - b.left, e.clientY - b.top); });
on($('#snap'), 'click', () => { const b = stage.getBoundingClientRect(), p = [[.62, .28], [.5, .4], [.72, .4], [.58, .55], [.8, .3]][snaps.length % 5]; snap(b.width * p[0], b.height * p[1]); });
if (!still && matchMedia('(hover:hover)').matches) on(work, 'pointermove', (e) => { stage.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); stage.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); });

/* ---------- the calendar: pick a day, then accept it on the model's phone. Shows itself until someone picks ---------- */
const cal = $('#book-me'), cells = $$('[data-d]', cal), ok = $('#cal-ok'), says = $('#cal-s'); let auto = !still, near = false, t = 0, day = null;
const SAY = ['Pick a free day.', 'The request lands on your phone.', 'One tap, and it is booked.'];
const state = (n) => { cal.dataset.s = n; if (says.textContent !== SAY[n]) says.textContent = SAY[n]; $('#cal-n').textContent = n === 1 ? 1 : 0; ok.tabIndex = n === 1 ? 0 : -1; };
const clear = () => { cells.forEach((c) => { c.classList.remove('is-on', 'is-ok'); }); day = null; state(0); };
function pick(b) { clear(); day = b; b.classList.add('is-on'); $('#cal-day').textContent = b.dataset.d; state(1); }
function accept() { if (!day) return; day.classList.add('is-ok'); state(2); }
const mine = () => { auto = false; clearTimeout(t); says.setAttribute('aria-live', 'polite'); };
cells.forEach((b) => on(b, 'click', () => { mine(); pick(b); })); on(ok, 'click', () => { mine(); accept(); });
function show(k = 0) { clearTimeout(t); if (!auto || !near) return; clear(); t = setTimeout(() => { pick(cells[[11, 5, 17][k % 3]]); t = setTimeout(() => { ok.classList.add('is-hit'); t = setTimeout(() => { ok.classList.remove('is-hit'); accept(); t = setTimeout(() => show(k + 1), 4200); }, 320); }, 2600); }, 1700); }
new IntersectionObserver((es) => { const was = near; near = es[es.length - 1].isIntersecting; cal.classList.toggle('live', near); if (near && !was) show(); if (!near) clearTimeout(t); }, { threshold: .35 }).observe(cal);

/* the character turns, and each detail points at the part of the body it describes */
(async () => {
  const box = $('#fig .mo__b'), cv = $('canvas', box), lines = $('.mo__l', box), tags = Object.fromEntries($$('.mo__t', box).map((t) => [t.dataset.t, t]));
  const [X, F, T] = await Promise.all([import('./three/studio.js'), import('./three/figure.js'), import('three')]); if (!X.hasGL()) return;
  const st = new X.Studio(cv, { fov: 20, tone: '#b04a5e', light: 1.6, front: 1, shadow: true }); st.key(-3, 5, 5, 1.8, 1.6); st.floor(9, .26); st.scene.add(X.shade(1.3, 1, .62, '#2a0008'));
  const holder = new T.Group(); st.scene.add(holder); const fig = await F.createFigure('female', { skin: F.SKIN.umber, hair: F.HAIR.black, suit: '#17131a' }); holder.add(fig.root); fig.tapeMat.opacity = 1;
  const spin = X.turnable(cv, { start: -.3, drift: 0 }), H = fig.crown(), v = new T.Vector3(), p = new T.Vector3(), scr = (q) => { v.copy(q); holder.localToWorld(v); v.project(st.camera); return [(v.x * .5 + .5) * st.w, (-v.y * .5 + .5) * st.h]; }, flat = (y) => { v.set(0, y, 0).project(st.camera); return [(v.x * .5 + .5) * st.w, (-v.y * .5 + .5) * st.h]; };
  st.onFit((w, h) => { const need = 2.06, d = need / (2 * Math.tan(10 * Math.PI / 180)); st.camera.position.set(0, 1.02, Math.max(d, .95 / (2 * Math.tan(10 * Math.PI / 180) * (w / h)))); st.camera.lookAt(0, .93, 0); });
  const RIGHT = ['eyes', 'bust', 'waist', 'hips'];
  const ORDER = ['hair', 'eyes', 'height', 'bust', 'waist', 'hips', 'shoes'], LEFT = new Set(['hair', 'height', 'shoes']); let t0 = null, calm = still, far = .5; if (!still) progress($('#fig'), (p) => { far = p; });
  /* the outermost point of a tape on one side */
  const edge = (k, side) => { const q = fig.bands[k].pos; let b = null; for (let j = 0; j < q.length; j += 36) { p.set(q[j], q[j + 1] + .0045, q[j + 2]); const s = scr(p); if (!b || (s[0] - b[0]) * side > 0) b = s; } return b; };
  st.onTick((dt, t) => {
    if (t0 === null) { t0 = t; calm ||= X.waited(box); } const age = t - t0, i = calm ? 1 : 1 - Math.pow(1 - X.clamp(age / 1.6, 0, 1), 4); holder.rotation.y = spin.update(dt) + (far - .5) * 5 + (still ? 0 : Math.sin(age * .5) * .75) + (1 - i) * -2.4; holder.updateMatrixWorld(); st.camera.updateMatrixWorld();
    const top = flat(H), foot = flat(0), mid = top[0], m = (foot[1] - top[1]) / H, off = Math.min(m * .5, st.w / 2 - 8), now = ORDER[Math.floor(age / 1.7) % ORDER.length], L = [];
    const at = { hair: scr(p.set(-.04, H - .03, .03)), eyes: scr(p.set(.03, H - .112, .1)), shoes: scr(p.set(-.1, .05, .1)), bust: edge('bust', 1), waist: edge('waist', 1), hips: edge('hips', 1) };
    /* the labels on the right keep clear of each other */
    const ys = {}; let last = -1e9; for (const k of RIGHT) { const h = tags[k].offsetHeight; ys[k] = last = Math.max(at[k][1] - (k === 'bust' ? h * .3 : 0), last + h + 6); }
    for (const k of ORDER) {
      const el = tags[k], left = LEFT.has(k), hot = k === now, y = k === 'height' ? top[1] + m * .62 : k === 'hair' ? Math.max(at.hair[1], el.offsetHeight / 2) : k === 'shoes' ? Math.min(at.shoes[1], st.h - el.offsetHeight / 2 - 2) : ys[k], w = el.offsetWidth, room = Math.min(off, st.w / 2 - w - 2), x = left ? mid - room - w : mid + room;
      el.style.transform = `translate(${x.toFixed(1)}px,${(y - el.offsetHeight / 2).toFixed(1)}px)`; el.classList.toggle('is-on', hot); const s = left ? mid - room : mid + room;
      if (k === 'height') { const hx = mid - m * .31; L.push(`<path class="${hot ? 'on' : ''}" d="M${s} ${y}H${hx}M${hx} ${top[1]}V${foot[1]}M${hx - 6} ${top[1]}h12M${hx - 6} ${foot[1]}h12"/>`); } else L.push(`<path class="${hot ? 'on' : ''}" d="M${s} ${y}L${at[k][0].toFixed(1)} ${at[k][1].toFixed(1)}"/><circle class="${hot ? 'on' : ''}" cx="${at[k][0].toFixed(1)}" cy="${at[k][1].toFixed(1)}" r="${hot ? 5 : 3}"/>`);
    }
    lines.innerHTML = L.join(''); if (!box.classList.contains('is-live')) box.classList.add('is-live');
  });
})();
