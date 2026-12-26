import { $, $$, on, still, press, seen } from './lib/dom.js';

/* ---------- the still life ---------- */
const box = $('#hero-gl');
(async () => {
  const S = await import('./three/studio.js'); if (!S.hasGL()) { box.insertAdjacentHTML('afterbegin', '<img class="gl__still" src="/assets/img/hero.webp" alt="" width="1600" height="1100">'); return; }
  const [{ createMovement }, { createFigure, SKIN }, { createBag }, { createDiploma }, T] = await Promise.all([import('./three/movement.js'), import('./three/figure.js'), import('./three/bag.js'), import('./three/diploma.js'), import('three')]);
  const [fig, bag] = await Promise.all([createFigure('female', { skin: SKIN.bronze, suit: '#8f0a2b' }), createBag({ color: 'saffron' })]);
  const cv = $('canvas', box), st = new S.Studio(cv, { fov: 24, tone: '#b9bdc6', light: 1.55, front: 1, shadow: true }), set = new T.Group(); st.scene.add(set);
  st.key(-3, 5, 5, 1.7, 2.6); st.floor(16, .15);
  const mv = createMovement(); mv.root.scale.setScalar(.068); const disc = new T.Group(); disc.position.set(.05, 1.26, -.78); disc.add(mv.root); set.add(disc);
  fig.root.position.set(.02, 0, .1); set.add(fig.root); const s1 = S.shade(1.3, 1, .5); s1.position.set(.02, .002, .1); set.add(s1);
  bag.root.scale.setScalar(2.5); bag.root.position.set(1.04, 0, .55); set.add(bag.root); const s2 = S.shade(1.3, .8, .55); s2.position.set(1.04, .002, .55); set.add(s2);
  const dip = createDiploma({ width: .95 }); dip.root.position.set(-1.04, .60, .62); set.add(dip.root);
  const spot = new T.Vector3(1.22, 1.53, .35);
  /* frame it: right of the headline on wide screens, centred below it on narrow ones */
  st.onFit((w, h) => {
    const wide = matchMedia('(min-width:56.01rem)').matches, a = w / h; set.position.x = 0;
    if (wide) { const d = Math.max(7.0, 6.0 / Math.min(1, a / 1.62)); st.camera.position.set(0, 1.3, d); st.camera.lookAt(0, 1.12, 0); const half = Math.tan(12 * Math.PI / 180) * d * a; set.position.x = Math.max(.2, half - 2.04); spot.set(1.22, 1.53, .35); }
    else { const d = 4.3 / (2 * Math.tan(12 * Math.PI / 180)) / Math.min(a * 1.24, 1.32); st.camera.position.set(0, 1.25, d); st.camera.lookAt(0, 1.13, 0); spot.set(-.98, .60, .62); }
  });
  let mx = 0, my = 0, cx = 0, cy = 0; if (!still) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const base = st.camera.position.clone(), hov = { academy: 0, model: 0, professional: 0, store: 0 }, want = { ...hov };
  st.onFit(() => base.copy(st.camera.position));
  const tags = $$('[data-at]', box), v = new T.Vector3(), at = { academy: () => v.set(spot.x > 0 ? -.55 : .62, 2.2, -.7), model: () => v.set(-.42, 1.02, .15), professional: () => v.set(spot.x, spot.y - .34, spot.z), store: () => v.set(1.08, .84, .55) };
  tags.forEach((t) => { const k = t.dataset.at; ['pointerenter', 'focus'].forEach((e) => on(t, e, () => { want[k] = 1; })); ['pointerleave', 'blur'].forEach((e) => on(t, e, () => { want[k] = 0; })); });
  let t0 = null, live = false; const ease = (x) => 1 - Math.pow(1 - S.clamp(x, 0, 1), 4);
  st.onTick((dt, t) => {
    if (t0 === null) t0 = t; const p = still ? 9 : t - t0; for (const k in hov) hov[k] = S.damp(hov[k], want[k], 6, dt);
    cx = S.damp(cx, mx, 3, dt); cy = S.damp(cy, my, 3, dt); st.camera.position.set(base.x + cx * .55, base.y - cy * .22, base.z); st.camera.lookAt(0, base.y - .16, 0);
    const a = ease(p / 1.9), b = ease((p - .35) / 1.5), c = ease((p - .6) / 1.4), d = ease((p - .8) / 1.3);
    disc.position.x = .05 + (1 - a) * 3.4; mv.root.rotation.z = .3 - (1 - a) * 3.2; mv.rate(2.5 + hov.academy * 5); mv.update(dt, still); disc.rotation.y = cx * .18; disc.position.z = -.78 + hov.academy * .12;
    fig.root.rotation.y = -.35 + (1 - b) * -2.6 + hov.model * .7 + (still ? 0 : Math.sin(t * .35) * .07); fig.root.position.y = 0; fig.root.scale.setScalar(.001 + .999 * b);
    dip.root.position.set(spot.x, spot.y, spot.z); dip.root.position.y += (1 - c) * 2.6 + (still ? 0 : Math.sin(t * .8) * .018); dip.root.rotation.set(-.08, (spot.x > 0 ? -.38 : .42) * (1 - hov.professional) + (1 - c) * 2, (spot.x > 0 ? -.05 : .07) + (1 - c) * .5);
    bag.root.rotation.y = -.45 + hov.store * 1.5 + (1 - d) * 2.4; bag.root.scale.setScalar(2.5 * (.001 + .999 * d)); s1.material.opacity = .5 * b; s2.material.opacity = .55 * d;
    st.camera.updateMatrixWorld(); set.updateMatrixWorld();
    tags.forEach((el) => { at[el.dataset.at]().add(set.position).project(st.camera); const x = S.clamp((v.x * .5 + .5) * st.w - el.offsetWidth / 2, 10, st.w - el.offsetWidth - 10), y = (-v.y * .5 + .5) * st.h - el.offsetHeight / 2; el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
    if (!live) { live = true; requestAnimationFrame(() => { cv.style.transition = 'none'; box.classList.add('is-live'); window.READY = 1; }); }
  });
})();

/* ---------- your name on it ---------- */
const input = $('#name-i'), win = $('#name-w'), url = $('[data-url]', win), kinds = $('#name-k'); let kind = 'model', mine = false;
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourname';
function write(n) {
  const name = n.trim() || 'Your Name'; url.textContent = slug(name) + (kind === 'academy' ? '.academy' : '.com');
  $$('[data-name]', win).forEach((e) => { if ('split' in e.dataset) { const w = name.split(/\s+/); e.replaceChildren(...(w.length > 1 ? [w[0], w.slice(1).join(' ')] : w).map((x) => Object.assign(document.createElement('span'), { textContent: x }))); const long = Math.max(...w.map((x) => x.length), w.slice(1).join(' ').length); e.style.fontSize = long > 7 ? `min(${(17 * 7.4 / long).toFixed(2)}cqw,33cqh)` : ''; } else e.textContent = name; });
}
function show(k, quiet) {
  const old = $(`[data-s="${kind}"]`, win), nu = $(`[data-s="${k}"]`, win); kind = k; win.dataset.k = k; press(kinds, $(`[data-k="${k}"]`, kinds)); write(input.value); if (old === nu) return;
  nu.hidden = false; nu.style.zIndex = 2; old.style.zIndex = 1; const end = () => { old.hidden = true; nu.style.zIndex = ''; };
  if (still || quiet) return end(); $$('article', win).forEach((a) => { if (a !== nu && a !== old) a.hidden = true; });
  nu.animate([{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0)' }], { duration: 760, easing: 'cubic-bezier(.65,0,.15,1)' }).onfinish = end;
}
on(kinds, 'click', (e) => { const b = e.target.closest('button'); if (b) { mine = true; show(b.dataset.k); } });
on(input, 'input', () => { mine = true; write(input.value); }); on(input, 'focus', () => { if (!mine) { mine = true; input.select(); } }); on($('#name-f'), 'submit', (e) => { e.preventDefault(); input.blur(); });
write(input.value);
if (!still) seen(win, () => { const seq = ['professional', 'academy', 'store', 'model']; let i = 0; const go = () => { if (mine || i >= seq.length) return; show(seq[i++]); setTimeout(go, 3400); }; setTimeout(go, 2600); }, { threshold: .5 });

/* ---------- the fan of services ---------- */
const fan = $('#fan'), items = $$('.fan__i', fan); const open = (i) => items.forEach((x) => x.classList.toggle('is-on', x === i));
items.forEach((i) => { on(i, 'pointerenter', (e) => e.pointerType === 'mouse' && open(i)); on(i, 'focus', () => open(i)); });
