import { $, $$, on, still, num, press, html } from './lib/dom.js';
import { turner } from './lib/turns.js';
turner($('#deck'), { every: 5000 });

/* ---------- a small store that works ---------- */
const GOODS = [['chair', 'Tilda chair', 890, 'seat'], ['pendant', 'Copper pendant', 1150, 'lamp'], ['cups', 'Stoneware cups', 280, 'deco'], ['lamp', 'Reading lamp', 640, 'lamp'], ['sofa', 'Forest sofa', 7900, 'seat'], ['plant', 'Little aloe', 150, 'deco'], ['stool', 'Ash stool', 450, 'seat'], ['vases', 'Clay vases', 320, 'deco']].map(([id, name, price, kind]) => ({ id, name, price, kind }));
const icon = { plus: '<path d="M5 12h14M12 5v14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>', box: '<path d="m7.500 4.270 9 5.150M21 8a2 2 0 0 0-1-1.730l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.730l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16ZM3.300 7l8.700 5 8.700-5M12 22V12"/>' }, svg = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${icon[n]}</svg>`;
const goods = $('#goods'), drawer = $('#drawer'), bagB = $('#bag-b'), bagN = $('#bag-n'), say = $('#shop-say'), basket = new Map(), mad = (n) => `${num(n)} MAD`;
let pay = 'card', sold = 3650, order = 1041;
const total = () => [...basket].reduce((a, [id, n]) => a + GOODS.find((g) => g.id === id).price * n, 0), count = () => [...basket.values()].reduce((a, b) => a + b, 0);

goods.innerHTML = GOODS.map((g) => `<li data-k="${g.kind}"><img src="/assets/img/home-${g.id}.webp" alt="" width="800" height="800" loading="lazy"><p><span>${g.name}</span><b>${mad(g.price)}</b></p><button type="button" data-add="${g.id}" aria-label="Add to basket: ${html(g.name)}">${svg('plus')}</button></li>`).join('');
on($('.shop__f'), 'click', (e) => { const b = e.target.closest('button'); if (!b) return; press($('.shop__f'), b); goods.classList.toggle('is-some', !!b.dataset.f); $$('li', goods).forEach((l) => { l.hidden = !!b.dataset.f && l.dataset.k !== b.dataset.f; if (!l.hidden && !still) l.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.2,.8,.2,1)' }); }); });

const badge = () => { bagN.textContent = count(); if (!still) bagN.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 380 }); };
on(goods, 'click', (e) => {
  const b = e.target.closest('[data-add]'); if (!b) return; const id = b.dataset.add, g = GOODS.find((x) => x.id === id); basket.set(id, (basket.get(id) || 0) + 1); badge(); say.textContent = `In the basket: ${g.name}`;
  b.innerHTML = svg('check'); b.classList.add('is-in'); setTimeout(() => { b.innerHTML = svg('plus'); b.classList.remove('is-in'); }, 1400);
  /* the picture flies into the basket */
  const im = b.parentElement.querySelector('img'), a = im.getBoundingClientRect(), z = bagB.getBoundingClientRect(); if (!still) { const c = im.cloneNode(); c.className = 'fly'; c.removeAttribute('loading'); Object.assign(c.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` }); document.body.append(c); c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${z.left + z.width / 2 - a.left - a.width / 2}px,${z.top + z.height / 2 - a.top - a.height / 2}px) scale(.08)`, opacity: .6 }], { duration: 650, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.then(() => c.remove()); }
});

const head = (t) => `<div class="shop__dh"><h3 id="dr-h" tabindex="-1">${t}</h3><button type="button" data-shut aria-label="Close">${svg('x')}</button></div>`;
function fill() {
  drawer.innerHTML = !basket.size ? `${head('Basket')}<p class="shop__e">Your basket is empty.</p><button class="btn btn--line" type="button" data-shut>Keep looking</button>`
    : `${head('Basket')}<ul class="shop__i">${[...basket].map(([id, n]) => { const g = GOODS.find((x) => x.id === id); return `<li><img src="/assets/img/home-${id}.webp" alt="" width="800" height="800"><span><b>${g.name}</b><small>${mad(g.price)}</small></span><span class="shop__q"><button type="button" data-less="${id}" aria-label="One less">${svg('minus')}</button><b>${n}</b><button type="button" data-more="${id}" aria-label="One more">${svg('plus')}</button></span></li>`; }).join('')}</ul><fieldset class="shop__p"><legend class="sr">Payment</legend>${[['card', 'Card'], ['cash', 'Cash on delivery']].map(([k, t]) => `<label><input type="radio" name="pay" value="${k}" ${k === pay ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><button class="btn" type="button" data-order>Order for ${mad(total())}</button>`;
}
const open = () => { fill(); drawer.hidden = false; goods.inert = true; if (!still) drawer.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); $('#dr-h').focus({ preventScroll: true }); };
const shut = () => { drawer.hidden = true; goods.inert = false; bagB.focus({ preventScroll: true }); };
on(bagB, 'click', () => (drawer.hidden ? open() : shut())); on(drawer, 'keydown', (e) => e.key === 'Escape' && shut());
on(drawer, 'change', (e) => { if (e.target.name === 'pay') pay = e.target.value; });
on(drawer, 'click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const { less, more } = b.dataset;
  if ('shut' in b.dataset) return shut();
  if (less || more) { const id = less || more, n = basket.get(id) + (more ? 1 : -1); if (n) basket.set(id, n); else basket.delete(id); badge(); fill(); ($(`[data-${less ? 'less' : 'more'}="${id}"]`, drawer) || $('#dr-h')).focus({ preventScroll: true }); return; }
  if ('order' in b.dataset) {
    const sum = total(), no = order++; basket.clear(); badge(); sold += sum;
    drawer.innerHTML = `${head('Thank you!')}<p class="shop__ok">${svg('check')}</p><p class="shop__e">Order ${no} is confirmed.</p><ol class="shop__s"><li>Ordered</li><li>Packed</li><li>On its way</li></ol><button class="btn btn--line" type="button" data-shut>Keep looking</button>`; $('#dr-h').focus({ preventScroll: true });
    /* the owner's side */
    $('#sold').textContent = mad(sold); $('#bar').style.setProperty('--h', Math.min(1, .62 + (sold - 3650) / 14000)); const li = document.createElement('li'); li.className = 'is-new'; li.innerHTML = `${svg('box')}<span><b>${no}</b><small>${pay === 'card' ? 'Card' : 'Cash on delivery'}</small></span><em>${mad(sum)}</em>`; const list = $('#orders'); list.prepend(li); while (list.children.length > 4) list.lastElementChild.remove();
    if (!still) { li.animate([{ opacity: 0, transform: 'translateY(-1em) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 500, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' }); $('.buy__p').animate([{ transform: 'none' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(-1.5deg)' }, { transform: 'none' }], { duration: 420, delay: 500 }); }
  }
});

/* ---------- the bag in 3D ---------- */
const COLOURS = { ruby: ['Ruby', '#8e0a28'], saffron: ['Saffron', '#d4860f'], bottle: ['Bottle green', '#0d4a3f'], ink: ['Ink', '#16181f'], bone: ['Bone', '#d9d0c2'] }; let bag = null, spin = null, colour = 'ruby';
$('#cols').innerHTML = Object.entries(COLOURS).map(([k, [n, c]]) => `<label title="${n}"><input type="radio" name="col" value="${k}" ${k === colour ? 'checked' : ''}><span style="--c:${c}"><span class="sr">${n}</span></span></label>`).join('');
on($('#cols'), 'change', (e) => { colour = e.target.value; bag?.paint(colour); if (spin && !still) spin.goal += 1.2; });
const box = $('#bag3'); new IntersectionObserver(async (es, o) => {
  if (!es.some((e) => e.isIntersecting)) return; o.disconnect(); const S = await import('./three/studio.js'); if (!S.hasGL()) return; const { createBag } = await import('./three/bag.js'), cv = $('canvas', box); bag = await createBag({ color: colour });
  const st = new S.Studio(cv, { fov: 24, tone: '#e0b8c0', light: 1.5, front: .9, shadow: true, dpr: 2 }); st.key(-1.4, 2.2, 2.2, 1.9, .5); st.floor(6, .16); st.scene.add(bag.root, S.shade(.55, .34, .5, '#4a0014')); spin = S.turnable(cv, { start: .52, drift: .2, tilt: .3 });
  st.onFit((w, h) => { const d = 1.0 / Math.min(1, w / h); st.camera.position.set(0, .32, d); st.camera.lookAt(0, .155, 0); });
  st.onTick((dt) => { bag.root.rotation.y = spin.update(dt); st.camera.position.y = .32 + spin.tilt * .9; st.camera.lookAt(0, .155, 0); if (!box.classList.contains('is-live')) box.classList.add('is-live'); });
}, { rootMargin: '500px' }).observe(box);
