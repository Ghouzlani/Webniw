import { $, $$, on, still, rtl, flow, face, press, fill, flip, wait } from './lib/dom.js';
import { canvasToPdf, save } from './lib/pdf.js';

/* what can be set, and the range for each figure (cm) */
const R = {
  female: { height: [160, 188], shoulders: [35, 43], bust: [76, 112], waist: [56, 92], hips: [84, 120], inseam: [74, 92] },
  male: { height: [172, 200], shoulders: [41, 50], bust: [88, 118], waist: [70, 100], hips: [88, 116], inseam: [80, 97] }
};
const START = { female: { height: 176, shoulders: 38.5, bust: 84, waist: 62, hips: 90, inseam: 83 }, male: { height: 187, shoulders: 45, bust: 97, waist: 77, hips: 95, inseam: 89.5 } };
const label = (k) => ({ height: 'Height', shoulders: 'Shoulders', bust: sex === 'male' ? 'Chest' : 'Bust', waist: 'Waist', hips: 'Hips', inseam: 'Leg' })[k];
let sex = 'female', unit = 'cm'; const S = { female: { ...START.female }, male: { ...START.male } }, look = { skin: 'honey', hair: 'black' };
const TONES = { ivory: 'ivory', sand: 'sand', honey: 'honey', bronze: 'bronze', umber: 'umber', ebony: 'ebony', black: 'black', brown: 'brown', chestnut: 'chestnut', copper: 'copper', blonde: 'blonde', silver: 'silver' };
const show = (k, v = S[sex][k]) => { if (unit === 'cm') return `${v % 1 ? v.toFixed(1) : v} cm`; const i = v / 2.54, iso = (x) => (rtl ? `\u2066${x}\u2069` : x); if (k === 'height') { const t = Math.round(i); return iso(`${Math.floor(t / 12)}′ ${t % 12}″`); } const h = Math.round(i * 2) / 2; return iso(`${Math.floor(h)}${h % 1 ? '½' : ''}″`); };
const dress = () => { const s = S[sex]; if (sex === 'male') { const e = Math.round(s.bust / 2 / 2) * 2; return `Jacket size: EU ${e}, UK and US ${e - 10}.`; } const e = Math.max(32, Math.round((s.bust / 2 - 6) / 2) * 2); return `Dress size: EU ${e}, FR ${e + 2}, UK ${e - 28}, US ${e - 32}.`; };

const wrap = $('#sliders'), box = $('#fig'); let fig = null, st = null, T = null, active = null, api = {};
function build() {
  wrap.innerHTML = Object.entries(R[sex]).map(([k, [a, b]]) => `<div><label for="s-${k}">${label(k)}</label><output id="o-${k}" for="s-${k}"></output><input class="rng" id="s-${k}" data-k="${k}" type="range" min="${a}" max="${b}" step="${k === 'height' ? 1 : .5}" value="${S[sex][k]}"></div>`).join('');
  $$('input', wrap).forEach((r) => { fill(r); on(r, 'input', () => { S[sex][r.dataset.k] = +r.value; active = r.dataset.k; fill(r); sync(); }); on(r, 'pointerdown', () => { active = r.dataset.k; }); on(r, 'focus', () => { active = r.dataset.k; }); on(r, 'blur', () => { active = null; }); });
}
let cardT = 0, named = false;
function sync() { for (const k in R[sex]) { $(`#o-${k}`).textContent = show(k); const t = $(`[data-t="${k}"]`, box); t.innerHTML = `<b>${show(k)}</b> ${label(k)}`; } $('#dress').textContent = dress(); fig?.set(S[sex]); clearTimeout(cardT); cardT = setTimeout(card, 90); }
on($('#sex'), 'click', async (e) => { const b = e.target.closest('button'); if (!b || b.dataset.v === sex) return; sex = b.dataset.v; press($('#sex'), b); if (!named) nm.value = sex === 'male' ? 'Ilyas Sefrioui' : 'Imane Sefrioui'; build(); sync(); await api.swap?.(); });
on($('#unit'), 'click', (e) => { const b = e.target.closest('button'); if (!b) return; unit = b.dataset.v; press($('#unit'), b); sync(); });
build(); sync();

/* ---------- the figure ---------- */
(async () => {
  const X = await import('./three/studio.js'); const F = await import('./three/figure.js');
  const swatch = (id, set, key) => { const el = $(id); el.innerHTML = Object.entries(set).map(([n, c]) => `<label title="${TONES[n]}"><input type="radio" name="${key}" value="${n}" ${n === look[key] ? 'checked' : ''}><span style="--c:${c}"><span class="sr">${TONES[n]}</span></span></label>`).join(''); on(el, 'change', (e) => { look[key] = e.target.value; if (fig) { const m = key === 'skin' ? [fig.M.skin] : [fig.M.hair]; m.forEach((q) => { q.color.set(set[look[key]]); if (key === 'hair') q.sheenColor.set(set[look[key]]); }); } setTimeout(card, 60); }); };
  swatch('#skin', F.SKIN, 'skin'); swatch('#hair', F.HAIR, 'hair');
  if (!X.hasGL()) { box.classList.add('is-off'); return; }
  T = await import('three'); const cv = $('canvas', box), lines = $('.mo__lines', box); st = new X.Studio(cv, { fov: 22, tone: '#b04a5e', light: 1.6, front: 1, shadow: true }); st.key(-3, 5, 5, 1.8, 1.6); st.floor(9, .26);
  const sh = X.shade(1.3, 1, .62, '#2a0008'); st.scene.add(sh); const holder = new T.Group(); st.scene.add(holder); const spin = X.turnable(cv, { start: -.42, drift: .10 }), cache = {};
  api.swap = async () => { const old = fig; fig = cache[sex] || (cache[sex] = await F.createFigure(sex, { skin: F.SKIN[look.skin], hair: F.HAIR[look.hair], suit: '#17131a' })); fig.M.skin.color.set(F.SKIN[look.skin]); fig.M.hair.color.set(F.HAIR[look.hair]); fig.M.hair.sheenColor.set(F.HAIR[look.hair]); if (old && old !== fig) holder.remove(old.root); holder.add(fig.root); fig.set(S[sex]); fig.tapeMat.opacity = 1; if (!still && old) spin.goal += Math.PI * 2; setTimeout(card, 80); };
  await api.swap(); let wide = true, base = 1;
  st.onFit((w, h) => { wide = innerWidth > 992; const need = wide ? 2.42 : 2.2, d = Math.max(need / (2 * Math.tan(11 * Math.PI / 180)), wide ? 0 : 1.5 / (2 * Math.tan(11 * Math.PI / 180) * (w / h))); base = d; st.camera.position.set(0, wide ? 1.08 : 1.0, d); st.camera.lookAt(0, wide ? 1.03 : .97, 0); st.camera.setViewOffset(w, h, wide ? -w * .20 * flow : w * .10, 0, w, h); });
  const v = new T.Vector3(), scr = (p) => { v.copy(p); holder.localToWorld(v); v.project(st.camera); return [(v.x * .5 + .5) * st.w, (-v.y * .5 + .5) * st.h]; }, w3 = (x, y, z) => { v.set(x, y, z).project(st.camera); return [(v.x * .5 + .5) * st.w, (-v.y * .5 + .5) * st.h]; };
  const tags = Object.fromEntries($$('.mo__tag', box).map((t) => [t.dataset.t, t])), p = new T.Vector3(); let t0 = null, calm = still;
  const put = (k, x, y, ax = 0) => { const t = tags[k]; t.style.transform = `translate(${(x - t.offsetWidth * ax).toFixed(1)}px,${(y - t.offsetHeight / 2).toFixed(1)}px)`; t.classList.toggle('is-on', active === k); };
  st.onTick((dt, t) => {
    if (t0 === null) { t0 = t; calm ||= X.waited(box); } const i = calm ? 1 : 1 - Math.pow(1 - X.clamp((t - t0 - .1) / 1.8, 0, 1), 4); holder.rotation.y = spin.update(dt) + (1 - i) * -3; holder.updateMatrixWorld(); st.camera.updateMatrixWorld();
    const k = S[sex].height / START[sex].height, crown = w3(0, fig.crown() + .022, 0), foot = w3(0, 0, 0), mid = foot[0], pxm = (foot[1] - crown[1]) / (fig.crown() + .022), L = [], off = wide ? 1 : .86, m = wide ? flow : 1, far = Math.max(...['shoulders', 'bust', 'waist', 'hips', 'inseam'].map((n) => tags[n].offsetWidth)) + 10, ax = m < 0 ? 1 : 0; /* m: which side of the figure the measurements hang on */
    const line = (a, b, c, d, on) => L.push(`<path d="M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}" class="${on ? 'on' : ''}"/>`);
    const hx = mid - m * pxm * .50 * off; line(hx, crown[1], hx, foot[1], active === 'height'); line(hx - 9, crown[1], hx + 9, crown[1], active === 'height'); line(hx - 9, foot[1], hx + 9, foot[1], active === 'height'); put('height', Math.max(hx, tags.height.offsetWidth / 2 + 8), crown[1] + (foot[1] - crown[1]) * .56, .5);
    const rx = m < 0 ? Math.max(mid - pxm * .46 * off, far) : Math.min(mid + pxm * .46 * off, st.w - far); ['bust', 'waist', 'hips'].forEach((b) => { const q = fig.bands[b].pos; let bx = -1e9 * m, by = 0; for (let j = 0; j < q.length; j += 36) { p.set(q[j], q[j + 1] + .0045, q[j + 2]); const s = scr(p); if ((s[0] - bx) * m > 0) { bx = s[0]; by = s[1]; } } line(bx + 3 * m, by, rx, by, active === b); put(b, rx, by, ax); });
    const a = scr(fig.point('acrL')), c = scr(fig.point('acrR')), r = (a[0] - c[0]) * m > 0 ? a : c; line(r[0] + 2 * m, r[1] - 3, rx, r[1] - 3, active === 'shoulders'); put('shoulders', rx, r[1] - 3, ax);
    const cr = scr(fig.point('crotch')), lx = mid + m * pxm * .40 * off; line(lx, cr[1], lx, foot[1], active === 'inseam'); line(lx - 8, cr[1], lx + 8, cr[1], active === 'inseam'); line(lx - 8, foot[1], lx + 8, foot[1], active === 'inseam'); put('inseam', rx, (cr[1] + foot[1]) / 2, ax);
    lines.innerHTML = L.join(''); lines.style.opacity = i; for (const n in tags) tags[n].style.opacity = i;
    if (!box.classList.contains('is-live')) { box.classList.add('is-live'); window.READY = 1; }
  });
  /* a clean studio shot of the figure, for the comp card */
  api.snap = () => { const c = st.camera, o = { p: c.position.clone(), a: c.aspect, v: c.view }, r = holder.rotation.y; holder.rotation.y = -.35; fig.tapeMat.opacity = 0; c.view = null; c.aspect = .5; c.position.set(0, 1.0, 5.75); c.lookAt(0, .96, 0); c.updateProjectionMatrix(); st.renderer.setPixelRatio(1); st.renderer.setSize(520, 1040, false); st.renderer.render(st.scene, c); const im = document.createElement('canvas'); im.width = 520; im.height = 1040; im.getContext('2d').drawImage(cv, 0, 0); fig.tapeMat.opacity = 1; holder.rotation.y = r; c.position.copy(o.p); c.view = o.v; st.size(); st.renderer.render(st.scene, c); return im; };
  setTimeout(card, 300);
})();

/* ---------- comp card ---------- */
const cc = $('#cc-c canvas'), nm = $('#cc-n'), pics = {}; const load = (n) => pics[n] || (pics[n] = new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = `/assets/img/${n}.webp`; }));
let near = false; new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { near = true; o.disconnect(); card(); } }, { rootMargin: '700px' }).observe(cc);
async function card() {
  if (!near) return; const g = cc.getContext('2d'), W = cc.width, H = cc.height, name = nm.value.trim() || 'Your name', main = sex === 'male' ? 'ed-bronze' : 'ed-profile', small = sex === 'male' ? ['ed-cape'] : ['ed-emerald', 'ed-gown']; const [a, ...b] = await Promise.all([main, ...small].map(load)); await face('500 60px "Bodoni Moda"');
  /* the Arabic card is laid out from the right */
  const at = (x, w = 0) => (rtl ? W - x - w : x), BODY = '"Mona Sans", "Alexandria", sans-serif'; g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = rtl ? 'right' : 'left';
  const cover = (im, x, y, w, h, fy = .4) => { if (!im) return; x = at(x, w); const k = Math.max(w / im.width, h / im.height), sw = w / k, shh = h / k; g.drawImage(im, (im.width - sw) / 2, (im.height - shh) * fy, sw, shh, x, y, w, h); };
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); cover(a, 0, 0, W / 2, H, .35); g.fillStyle = sex === 'male' ? '#fff' : '#2b0814'; g.textBaseline = 'alphabetic'; const parts = name.split(/\s+/), l1 = parts[0], l2 = parts.slice(1).join(' '); let z = rtl ? 132 : 168; do { g.font = `460 ${z}px "Bodoni Moda", "Alexandria", serif`; z -= 4; } while (Math.max(g.measureText(l1).width, g.measureText(l2).width) > W / 2 - 110 && z > 40); g.fillText(l1, at(54), 60 + z * (rtl ? .92 : .82)); g.fillText(l2, at(54), 60 + z * (rtl ? 2.16 : 1.72));
  const x = W / 2 + 60; if (api.snap) { const s = api.snap(); g.fillStyle = '#e9ebf0'; g.fillRect(at(x, 400), 60, 400, 760); g.drawImage(s, 0, 26, 520, 988, at(x, 400), 60, 400, 760); } b.forEach((im, i) => cover(im, x + 430, 60 + i * (380 + 0) + (i ? 10 : 0), 350, b.length > 1 ? 370 : 760, .28));
  g.fillStyle = '#2b0814'; g.font = `620 34px ${BODY}`; g.fillText(name, at(x), 896); const rows = [['Height', 'height'], ['Shoulders', 'shoulders'], [label('bust'), 'bust'], ['Waist', 'waist'], ['Hips', 'hips'], ['Leg', 'inseam']]; rows.forEach(([n, k], i) => { const cx = x + (i % 3) * 265, cy = 960 + Math.floor(i / 3) * 104; g.font = `500 24px ${BODY}`; g.fillStyle = '#66444f'; g.fillText(n, at(cx), cy); g.font = `620 38px ${BODY}`; g.fillStyle = '#2b0814'; g.fillText(show(k), at(cx), cy + 44); }); g.font = `500 24px ${BODY}`; g.fillStyle = '#66444f'; g.fillText(dress().replace(/\.$/, ''), at(x), 1190);
}
on(nm, 'input', () => { named = true; card(); }); on($('#cc-d'), 'click', async (e) => { const b = e.currentTarget; b.disabled = true; await card(); save(await canvasToPdf(cc, 595, 416.5), 'sample-comp-card.pdf'); b.disabled = false; b.textContent = 'Downloaded'; await wait(2200); b.textContent = 'Download the card'; });
const tilt = $('#cc-c'); if (!still && matchMedia('(hover:hover)').matches) { on(tilt, 'pointermove', (e) => { const r = tilt.getBoundingClientRect(); tilt.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 14 + 'deg'); tilt.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 10 + 'deg'); }); on(tilt, 'pointerleave', () => { tilt.style.setProperty('--ry', '-9deg'); tilt.style.setProperty('--rx', '3deg'); }); }

/* ---------- the book ---------- */
on($('#book-k'), 'click', (e) => { const b = e.target.closest('button'); if (!b) return; press($('#book-k'), b); const all = $$('#book-g figure'); const keep = all.filter((f) => b.dataset.k === 'all' || f.dataset.k === b.dataset.k); flip(keep.filter((f) => !f.hidden), () => all.forEach((f) => { f.hidden = !keep.includes(f); }), { duration: 700 }); });

/* ---------- experience ---------- */
const xi = $('#xp-i'); let xn = 'ed-emerald'; const pick = (b) => { if (b.dataset.i === xn) return; xn = b.dataset.i; $$('#xp-l button').forEach((o) => o.setAttribute('aria-pressed', o === b)); const c = xi.cloneNode(); c.removeAttribute('id'); c.src = `/assets/img/${xn}.webp`; xi.after(c); const done = () => { xi.src = c.src; c.remove(); }; if (still) return done(); c.decode().catch(() => {}).then(() => { c.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0)' }], { duration: 620, easing: 'cubic-bezier(.65,0,.15,1)' }).onfinish = done; }); };
$$('#xp-l button').forEach((b) => { on(b, 'click', () => pick(b)); on(b, 'pointerenter', (e) => e.pointerType === 'mouse' && pick(b)); on(b, 'focus', () => pick(b)); });

/* ---------- privacy ---------- */
const pv = (k) => $$('#pv-l>div').forEach((d) => { const open = +d.dataset.m <= k; d.classList.toggle('is-shut', !open); $('dd', d).textContent = open ? d.dataset.v : +d.dataset.m === 1 ? 'Private link only' : 'Only you can see this'; });
$$('#pv-l>div').forEach((d) => { d.dataset.v = $('dd', d).textContent; }); pv(0); on($('#pv-k'), 'click', (e) => { const b = e.target.closest('button'); if (b) { press($('#pv-k'), b); pv(+b.dataset.k); } });

/* ---------- booking: January 2027 starts on a Friday ---------- */
const cal = $('#cal'), booked = [6, 7, 8, 19, 20, 21, 27], opt = [13, 25, 26], days = new Set(), say = $('#bk-s'), ask = $('#bk-b');
cal.innerHTML = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<span>${d}</span>`).join('') + '<i></i>'.repeat(4) + Array.from({ length: 31 }, (_, i) => { const d = i + 1, s = booked.includes(d) ? 'b' : opt.includes(d) ? 'o' : ''; return `<button type="button" data-d="${d}" class="${s}" ${s === 'b' ? 'disabled' : ''} aria-pressed="false" aria-label="${d} January, ${s === 'b' ? 'booked' : s === 'o' ? 'on option' : 'free'}">${d}</button>`; }).join('');
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
on(cal, 'click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = +b.dataset.d; days.has(d) ? days.delete(d) : days.add(d); b.setAttribute('aria-pressed', days.has(d)); const a = [...days].sort((x, y) => x - y); say.textContent = a.length ? `${list(a)} January` : 'No days chosen yet.'; ask.disabled = !a.length; ask.textContent = 'Ask for these days'; });
on(ask, 'click', () => { const a = [...days].sort((x, y) => x - y); say.textContent = `Asked for ${list(a)} January. You would get a message and accept with one tap.`; a.forEach((d) => { const b = $(`[data-d="${d}"]`, cal); b.classList.add('o'); b.setAttribute('aria-pressed', false); }); days.clear(); ask.disabled = true; });
