import { $, $$, on, still, rtl, flow, face, press, seen } from './lib/dom.js';
import { drawCertificate } from './lib/certificate.js';

/* ---------- the still life ---------- */
const box = $('#hero-gl');
(async () => {
  const S = await import('./three/studio.js'); if (!S.hasGL()) return;
  const [{ createBooks }, { createFigure, SKIN }, { createBag }, { createDiploma }, T] = await Promise.all([import('./three/books.js'), import('./three/figure.js'), import('./three/bag.js'), import('./three/diploma.js'), import('three')]);
  const [fig, bag] = await Promise.all([createFigure('female', { skin: SKIN.bronze, suit: '#8f0a2b' }), createBag({ color: 'saffron' })]);
  const cv = $('canvas', box), st = new S.Studio(cv, { fov: 24, tone: '#b9bdc6', light: 1.55, front: 1, shadow: true }), set = new T.Group(); st.scene.add(set);
  st.key(-3, 5, 5, 1.7, 2.6); st.floor(16, .15);
  const bk = createBooks(), pile = new T.Group(); bk.root.scale.setScalar(.065); pile.position.set(-.34, 0, -.42); pile.add(bk.root); set.add(pile); const s0 = S.shade(2.5, 2.1, .5); s0.position.set(-.34, .001, -.42); set.add(s0);
  fig.root.position.set(.66, 0, .2); set.add(fig.root); const s1 = S.shade(1.3, 1, .5); s1.position.set(.66, .002, .2); set.add(s1);
  bag.root.scale.setScalar(2.5); bag.root.position.set(1.27, 0, .5); set.add(bag.root); const s2 = S.shade(1.3, .8, .55); s2.position.set(1.27, .002, .5); set.add(s2);
  const dip = createDiploma({ width: .84, text: { name: 'Dr Salma Idrissi', course: 'Advanced Echocardiography', left: 'Institute of Practice', right: '14 June 2025' } }); set.add(dip.root);
  const spot = new T.Vector3(1.38, 1.64, .1), TAN = Math.tan(12 * Math.PI / 180), LEFT = -1.24, RIGHT = 1.92;
  /* frame it: beside the words on wide screens, in the space they leave free, and below them on narrow ones */
  const words = () => { const r = document.createRange(), side = rtl ? 'left' : 'right', all = $$('.hero h1, .hero .lead, .hero .row').map((e) => { r.selectNodeContents(e); return r.getBoundingClientRect()[side]; }); return (rtl ? Math.min(...all) : Math.max(...all)) - box.getBoundingClientRect().left; };
  /* two arrangements: a wide shelf, and a taller pile for phones */
  const arrange = (wide) => { const [px, fx, bx, bz] = wide ? [-.34, .66, 1.27, .5] : [-.22, .60, 1.0, .72]; pile.position.x = s0.position.x = px; fig.root.position.x = s1.position.x = fx; bag.root.position.set(bx, 0, bz); s2.position.set(bx, .002, bz); wide ? spot.set(1.38, 1.64, .1) : spot.set(.86, 2.3, -.1); };
  st.onFit((w, h) => {
    const wide = matchMedia('(min-width:62.01rem)').matches, a = w / h; let d; arrange(wide);
    if (wide) { const side = Math.max(0, (w - 1600) / 2), edge = rtl ? side + 24 : w - side; d = Math.max(6.7, (RIGHT - LEFT) * w / (2 * TAN * a * (Math.abs(edge - words()) - 30))); st.camera.position.set(0, 1.3, d); st.camera.lookAt(0, 1.02, 0); set.position.x = TAN * d * a * (2 * edge / w - 1) - (rtl ? LEFT : RIGHT); }
    else { d = Math.max(2.8 / a, 2.95) / (2 * TAN); st.camera.position.set(0, 1.55, d); st.camera.lookAt(0, 1.3, 0); set.position.x = -.13; }
  });
  document.fonts.ready.then(() => st.size());
  let mx = 0, my = 0, cx = 0, cy = 0; if (!still) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const base = st.camera.position.clone(), hov = { academy: 0, model: 0, professional: 0, store: 0 }, want = { ...hov };
  st.onFit(() => base.copy(st.camera.position));
  const tags = $$('[data-at]', box), v = new T.Vector3(), at = { academy: () => v.set(pile.position.x - .6, 1.8, -.4), model: () => v.set(fig.root.position.x - (spot.y > 2 ? .1 : 0), .52, .4), professional: () => v.set(spot.x, spot.y - .36, spot.z), store: () => v.set(bag.root.position.x, .93, .5) };
  tags.forEach((t) => { const k = t.dataset.at; ['pointerenter', 'focus'].forEach((e) => on(t, e, () => { want[k] = 1; })); ['pointerleave', 'blur'].forEach((e) => on(t, e, () => { want[k] = 0; })); });
  let t0 = null, live = false, calm = still; const ease = (x) => 1 - Math.pow(1 - S.clamp(x, 0, 1), 4);
  st.onTick((dt, t) => {
    if (t0 === null) { t0 = t; calm ||= S.waited(box); } const p = calm ? 9 : t - t0; for (const k in hov) hov[k] = S.damp(hov[k], want[k], 6, dt);
    cx = S.damp(cx, mx, 3, dt); cy = S.damp(cy, my, 3, dt); st.camera.position.set(base.x + cx * .55, base.y - cy * .22, base.z); st.camera.lookAt(0, base.y - (base.y > 1.4 ? .25 : .28), 0);
    const a = ease(p / 1.9), b = ease((p - .35) / 1.5), c = ease((p - .6) / 1.4), d = ease((p - .8) / 1.3);
    bk.root.rotation.y = -.34 + (1 - a) * -2 + cx * .22 + hov.academy * .2; bk.update(dt, { spread: (1 - a) * 1.6 + hov.academy * .32, angle: bk.root.rotation.y, still, t }); s0.material.opacity = .5 * a;
    fig.root.rotation.y = -.35 + (1 - b) * -2.6 + hov.model * .7 + (still ? 0 : Math.sin(t * .35) * .07); fig.root.position.y = 0; fig.root.scale.setScalar(.001 + .999 * b);
    dip.root.position.set(spot.x, spot.y, spot.z); dip.root.position.y += (1 - c) * 2.6 + (still ? 0 : Math.sin(t * .8) * .018); dip.root.rotation.set(-.08, -.32 * (1 - hov.professional) + (1 - c) * 2, -.05 + (1 - c) * .5);
    bag.root.rotation.y = -.45 + hov.store * 1.5 + (1 - d) * 2.4; bag.root.scale.setScalar(2.5 * (.001 + .999 * d)); s1.material.opacity = .5 * b; s2.material.opacity = .55 * d;
    st.camera.updateMatrixWorld(); set.updateMatrixWorld();
    tags.forEach((el) => { at[el.dataset.at]().add(set.position).project(st.camera); const x = S.clamp((v.x * .5 + .5) * st.w - el.offsetWidth / 2, 10, st.w - el.offsetWidth - 10), y = (-v.y * .5 + .5) * st.h - el.offsetHeight / 2; el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
    if (!live) { live = true; requestAnimationFrame(() => { if (!calm) cv.style.transition = 'none'; box.classList.add('is-live'); window.READY = 1; }); }
  });
})();

/* ---------- your name on it ---------- */
const input = $('#name-i'), win = $('#name-w'), url = $('[data-url]', win), kinds = $('#name-k'); let kind = 'model', mine = false;
const cert = $('.ms__cert canvas', win);
const slug = (s) => (s === 'ياسمين العلوي' ? 'Yasmine Alaoui' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourname';
function write(n) {
  const name = n.trim() || 'Your Name'; drawCertificate(cert, { name, course: 'Advanced Echocardiography', left: 'Institute of Practice', right: '14 June 2025', sample: false }); url.textContent = slug(name) + (kind === 'academy' ? '.academy' : '.com');
  $$('[data-name]', win).forEach((e) => { if ('split' in e.dataset) { const w = name.split(/\s+/); e.replaceChildren(...(w.length > 1 ? [w[0], w.slice(1).join(' ')] : w).map((x) => Object.assign(document.createElement('span'), { textContent: x }))); const long = Math.max(...w.map((x) => x.length), w.slice(1).join(' ').length); e.style.fontSize = long > 7 ? `min(${(17 * 7.4 / long).toFixed(2)}cqw,33cqh)` : ''; } else e.textContent = name; });
}
function show(k, quiet) {
  const old = $(`[data-s="${kind}"]`, win), nu = $(`[data-s="${k}"]`, win); kind = k; win.dataset.k = k; press(kinds, $(`[data-k="${k}"]`, kinds)); write(input.value); if (old === nu) return;
  nu.hidden = false; nu.style.zIndex = 2; old.style.zIndex = 1; const end = () => { old.hidden = true; nu.style.zIndex = ''; };
  if (still || quiet) return end(); $$('article', win).forEach((a) => { if (a !== nu && a !== old) a.hidden = true; });
  nu.animate([{ clipPath: rtl ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)' }, { clipPath: 'inset(0)' }], { duration: 760, easing: 'cubic-bezier(.65,0,.15,1)' }).onfinish = end;
}
on(kinds, 'click', (e) => { const b = e.target.closest('button'); if (b) { mine = true; show(b.dataset.k); } });
on(input, 'input', () => { mine = true; write(input.value); }); on(input, 'focus', () => { if (!mine) { mine = true; input.select(); } }); on($('#name-f'), 'submit', (e) => { e.preventDefault(); input.blur(); });
write(input.value); face('500 40px "Ysabeau"').then(() => write(input.value));
if (!still) seen(win, () => { const seq = ['professional', 'academy', 'store', 'model']; let i = 0; const go = () => { if (mine || i >= seq.length) return; show(seq[i++]); setTimeout(go, 3400); }; setTimeout(go, 2600); }, { threshold: .5 });

/* ---------- the fan of services ---------- */
const fan = $('#fan'), items = $$('.fan__i', fan); const open = (i) => items.forEach((x) => x.classList.toggle('is-on', x === i));
items.forEach((i) => { on(i, 'pointerenter', (e) => e.pointerType === 'mouse' && open(i)); on(i, 'focus', () => open(i)); });
