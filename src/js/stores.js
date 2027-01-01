import { $, $$, on, still, grab } from './lib/dom.js';
import { turner } from './lib/turns.js';
import { progress } from './lib/scroll.js';
import { story } from './lib/story.js';
import { fall } from './lib/fall.js';
turner($('#deck'), { every: 7000 }); fall();

/* ---------- how a store sells: the room, the basket, the owner's phone ---------- */
story($('#try'));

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
