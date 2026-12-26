import { $, $$, on, still, press, seen, fill, html, wait } from './lib/dom.js';
import { canvasToPdf, save } from './lib/pdf.js';

/* ---------- the lesson: a movement you can take apart ---------- */
const PARTS = {
  barrel: 'The mainspring is wound tight inside this drum. As it uncoils, it pushes everything else.',
  train: 'The gears pass that push along. Each wheel turns faster than the one before it.',
  escapement: 'The escapement holds the train, lets go for an instant and catches it again. That is the tick.',
  balance: 'The balance swings back and forth at a steady rate. It decides when the next tick happens.'
};
const box = $('#watch'), apart = $('#apart'), parts = $('#parts'), say = $('#part-say');
(async () => {
  const S = await import('./three/studio.js'); if (!S.hasGL()) { box.insertAdjacentHTML('beforeend', '<img class="gl__still" src="/assets/img/movement.webp" alt="" width="1200" height="1100">'); return; }
  const [{ createMovement }, T] = await Promise.all([import('./three/movement.js'), import('three')]), cv = $('canvas', box);
  const st = new S.Studio(cv, { fov: 26, tone: '#0b3d35', light: 1.35, front: 1.05 }), mv = createMovement(), g = new T.Group(); g.add(mv.root); st.turntable.add(g); st.key(-12, 22, 30, .9);
  const ghost = new T.MeshBasicMaterial({ color: '#7fb5a6', transparent: true, opacity: .13, depthWrite: false }), own = new Map(); Object.entries(mv.parts).forEach(([n, p]) => p.traverse((o) => { if (o.isMesh) own.set(o, [n, o.material]); }));
  const spin = S.turnable(cv, { start: -.25, drift: 0, tilt: .5 }); let e = 0, goal = 0, d = 80, wide = true, pick = null, zoom = 0; const aim = new T.Vector3(), eye = new T.Vector3(), bb = new T.Box3(), NEAR = { barrel: .78, train: .72, escapement: .46, balance: .62 };
  st.onFit((w, h) => { wide = matchMedia('(min-width:62.01rem)').matches; d = wide ? Math.max(74, 74 * (1.0 / Math.min(1, (w / h) / 1.45))) : 76 / Math.min(1, w / h); st.camera.setViewOffset(w, h, wide ? -w * .225 : 0, wide ? h * .005 : 0, w, h); });
  on(apart, 'input', () => { goal = apart.value / 100; });
  on(parts, 'click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return; const off = b.getAttribute('aria-pressed') === 'true', k = off ? null : b.dataset.p; $$('button', parts).forEach((o) => o.setAttribute('aria-pressed', !off && o === b));
    pick = k; own.forEach(([n, m], o) => { o.material = !k || mv.groups[k].includes(n) ? m : ghost; }); say.textContent = k ? PARTS[k] : 'Drag the watch to turn it, or choose a part to see what it does.';
    if (k && goal < .55) { goal = .62; apart.value = 62; fill(apart); }
  });
  let t0 = null; st.onTick((dt, t) => {
    if (t0 === null) t0 = t; const i = still ? 1 : 1 - Math.pow(1 - S.clamp((t - t0) / 2, 0, 1), 4); e = S.damp(e, goal, 4.5, dt); mv.update(dt, still); mv.explode(e); mv.root.position.z = -e * 13.4;
    spin.update(dt); const a = spin.angle + (still ? 0 : Math.sin(t * .3) * .06); st.turntable.rotation.set(-.62 - e * .56 + spin.tilt, 0, 0); g.rotation.set(0, a * (1 - e * .0), 0); mv.root.rotation.z = (1 - i) * -4 + e * .5;
    st.scene.environmentRotation.set(st.turntable.rotation.x * .55, 0, 0); zoom = S.damp(zoom, pick ? 1 : 0, 3, dt); st.turntable.updateMatrixWorld(true);
    if (pick) { bb.makeEmpty(); mv.groups[pick].forEach((n) => bb.expandByObject(mv.parts[n])); bb.getCenter(aim); } eye.lerp(pick ? aim : aim.set(0, 0, 0), Math.min(1, dt * 3.2));
    const z = S.lerp(d * (1 + e * .22), d * (pick ? NEAR[pick] : NEAR.k || 1), zoom) + (1 - i) * 60; if (pick) NEAR.k = NEAR[pick]; st.camera.position.set(eye.x * zoom, eye.y * zoom, z + eye.z * zoom); if (!box.classList.contains('is-live')) { box.classList.add('is-live'); window.READY = 1; }
  });
  if (!still) { let done = false; const demo = () => { if (done || goal) return; goal = .34; apart.value = 34; fill(apart); setTimeout(() => { if (!done) { goal = 0; apart.value = 0; fill(apart); } }, 2400); }; on(apart, 'pointerdown', () => { done = true; }); on(parts, 'click', () => { done = true; }); on(cv, 'pointerdown', () => { done = true; }); setTimeout(demo, 3200); }
})();

/* ---------- the academy, taken apart by scrolling ---------- */
const ex = $('.ex'), view = $('#ex-v'), layers = $$('.ly', view), steps = $$('#ex-l li');
if (!still) {
  ex.classList.add('is-3d'); const N = layers.length, C = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (v) => { v = C(v); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t; let cur = 0, goal = 0, live = false, act = -1;
  const place = () => {
    const W = view.clientWidth, H = view.clientHeight, lw = 760, lh = 480, wide = innerWidth > 992, s1 = Math.min(W * (wide ? .94 : .96) / lw, H * (wide ? .74 : .62) / lh), s0 = s1 * (wide ? .60 : .66), cx = W / 2, cy = H * (wide ? .5 : .42);
    const intro = sm(cur / .55), sink = sm((cur - .5) / .5), at = cur - 1; // at: which layer is facing us
    layers.forEach((l, i) => {
      const u = at - i, order = N - 1 - i, gap = mix(9, H * .098, intro), sx = cx, sy = cy + (i - (N - 1) / 2) * gap; // resting stack, first layer on top
      const rise = sm((u + .42) / .42), leave = i === N - 1 ? 0 : sm((u - .52) / .42);
      let x = sx, y = mix(sy, H * 1.02 + (i - Math.max(0, at)) * H * .07, sink), rx = 57, rz = -34, s = s0, o = 1;
      if (cur > .5) { y = mix(y, cy, rise); rx = mix(rx, 0, rise); rz = mix(rz, 0, rise); s = mix(s0, s1, rise); }
      if (leave) { y = mix(y, -H * .34, leave); rx = mix(rx, 57, leave); rz = mix(rz, -34, leave); s = mix(s, s0, leave); o = 1 - sm((u - .8) / .3); }
      l.style.transform = `translate(${(x - lw / 2).toFixed(1)}px,${(y - lh / 2).toFixed(1)}px) perspective(2400px) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${s.toFixed(4)})`; l.style.zIndex = rise > .02 && cur > .5 ? 20 + i : order; l.style.opacity = o; l.style.visibility = o < .01 || y - lh * s > H * 1.4 ? 'hidden' : '';
    });
    const now = cur < .62 ? -1 : C(Math.floor(at + .34), 0, N - 1); if (now !== act) { act = now; steps.forEach((s, i) => { s.classList.toggle('is-on', i === act); const b = $('button', s); if (i === act) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); ex.classList.toggle('is-open', act >= 0); }
  };
  const measure = () => { const r = ex.getBoundingClientRect(), run = r.height - innerHeight; goal = C(-r.top / run) * (N + .15); };
  const loop = () => { cur += (goal - cur) * .13; if (Math.abs(goal - cur) < .0005) cur = goal; place(); if (live) requestAnimationFrame(loop); };
  addEventListener('scroll', measure, { passive: true }); addEventListener('resize', () => { measure(); place(); }); measure(); cur = goal; place();
  new IntersectionObserver((es) => { const v = es[es.length - 1].isIntersecting; if (v && !live) { live = true; loop(); } else live = v; }).observe(ex);
  steps.forEach((s, i) => on($('button', s), 'click', () => { const run = ex.offsetHeight - innerHeight; scrollTo({ top: ex.offsetTop + run * (i + 1.02) / (N + .15), behavior: 'smooth' }); }));
} else ex.classList.add('is-flat');

/* ---------- the sample lesson ---------- */
const QS = [
  { q: 'What pushes the gears round?', a: ['The balance wheel', 'The mainspring', 'The winding crown'], ok: 1, why: ['The balance sets the rhythm, but it does not push. Think about what stores the energy.', 'Right. The mainspring uncoils inside its drum and drives everything else.', 'The crown only winds it. What does it wind?'] },
  { q: 'A watch ticks because the escapement does what?', a: ['Stops and frees the gears', 'Hits the case', 'Tightens the spring'], ok: 0, why: ['Right. It holds the train, lets it go, and catches it again.', 'You would hear it, but it would not last long. Look at the part that touches the last gear.', 'That is the crown’s job. The escapement works at the other end.'] }
];
const CARDS = [['Mainspring', 'Stores the energy. You wind it, and it uncoils for about two days.'], ['Escapement', 'Lets the energy out in equal steps, one tick at a time.'], ['Balance', 'Swings at a steady rate and keeps the beat.']];
const main = $('#play-m'), rail = $$('#play-r li'); let score = 0;
const go = (i) => rail.forEach((r, k) => { r.classList.toggle('is-on', k === i); r.classList.toggle('is-ok', k < i); if (k === i) r.setAttribute('aria-current', 'step'); else r.removeAttribute('aria-current'); });
const enter = () => { if (!still) main.animate([{ opacity: 0, transform: 'translateX(2.5rem)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
function ask(i, focus = true) {
  const Q = QS[i]; go(0); main.innerHTML = `<div class="pq"><p class="pq__n">Question ${i + 1} of ${QS.length}</p><h3 tabindex="-1">${Q.q}</h3><div class="pq__o">${Q.a.map((a) => `<button type="button">${a}</button>`).join('')}</div><p class="pq__s" role="status"></p><button class="btn btn--tone" type="button" hidden>${i + 1 < QS.length ? 'Next question' : 'Go to the cards'}</button></div>`;
  const s = $('.pq__s', main), next = $('.btn', main); let tries = 0;
  $$('.pq__o button', main).forEach((b, k) => on(b, 'click', () => { tries++; s.textContent = Q.why[k]; if (k === Q.ok) { if (tries === 1) score++; $$('.pq__o button', main).forEach((o) => { o.disabled = true; }); b.classList.add('ok'); next.hidden = false; next.focus({ preventScroll: true }); } else { b.classList.add('no'); b.disabled = true; } }));
  on(next, 'click', () => (i + 1 < QS.length ? ask(i + 1) : card(0))); enter(); if (focus) $('h3', main).focus({ preventScroll: true });
}
function card(i) {
  go(1); const [a, b] = CARDS[i]; main.innerHTML = `<div class="pc"><button class="pc__c" type="button" aria-label="${a}. Turn the card."><span class="pc__f"><b>${a}</b><small>Tap to turn</small></span><span class="pc__k" aria-hidden="true"><b>${b}</b></span></button><p class="sr" role="status"></p><div class="row" hidden><button class="btn btn--white" type="button" data-a>Show me again</button><button class="btn btn--tone" type="button" data-k>${i + 1 < CARDS.length ? 'I know it' : 'Get my certificate'}</button></div><p class="pq__n">Card ${i + 1} of ${CARDS.length}</p></div>`;
  const c = $('.pc__c', main); on(c, 'click', () => { const t = c.classList.toggle('is-t'); $('.sr', main).textContent = t ? b : a; $('.row', main).hidden = false; });
  on($('[data-a]', main), 'click', () => { c.classList.remove('is-t'); c.focus(); }); on($('[data-k]', main), 'click', () => (i + 1 < CARDS.length ? card(i + 1) : cert())); enter(); c.focus({ preventScroll: true });
}
async function cert() {
  go(2); const { drawCertificate } = await import('./three/diploma.js'); main.innerHTML = `<div class="pf"><div class="pf__c"><canvas width="1600" height="1152" role="img" aria-label="Your sample certificate"></canvas><i class="pf__seal" aria-hidden="true"></i></div><div class="pf__t"><h3 tabindex="-1">Lesson finished.</h3><label for="pf-n">Your name, for the certificate</label><input class="in" id="pf-n" maxlength="34" autocomplete="name" placeholder="First and last name"><button class="btn btn--tone" type="button" data-d>Download it as a PDF</button><button class="btn btn--white" type="button" data-r>Start again</button><p class="fine">A sample, for fun. Your academy would add its own design, signature and number.</p></div></div>`;
  const c = $('canvas', main), n = $('#pf-n'), draw = () => drawCertificate(c, { name: n.value.trim() || 'Your name', line: `finished the lesson with ${score} of ${QS.length} right first time`, course: 'How a watch keeps time', left: 'Your Academy', right: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), tone: '#0a4a40' });
  document.fonts.load('500 40px "Ysabeau"').then(draw); on(n, 'input', draw); on($('[data-r]', main), 'click', () => { score = 0; ask(0); });
  on($('[data-d]', main), 'click', async (e) => { const b = e.currentTarget; b.disabled = true; save(await canvasToPdf(c, 842, 606), 'sample-certificate.pdf'); b.disabled = false; b.textContent = 'Downloaded'; await wait(2200); b.textContent = 'Download it as a PDF'; });
  enter(); $('h3', main).focus({ preventScroll: true }); setTimeout(() => $('.pf__seal', main)?.classList.add('is-on'), still ? 0 : 500);
}
ask(0, false);

/* ---------- the teacher's desk ---------- */
const ST = [
  { n: 'Nadia El Amrani', p: 38, c: '#c9402a', w: 'Stuck on lesson 4', d: [70, 62, 40, 12], t: 'Nadia has watched minute 3 of lesson 4 five times.', act: 'Send her the slow version' },
  { n: 'Salma Idrissi', p: 86, c: '#a3082f', w: 'Ready for the exam', d: [82, 88, 90, 84], t: 'Salma is two lessons ahead of the group.', act: 'Open her exam early' },
  { n: 'Youssef Ouali', p: 71, c: '#16307a', w: 'On track', d: [60, 74, 71, 76], t: 'Youssef studies in the evening and rarely misses a day.' },
  { n: 'Lina Berrada', p: 93, c: '#0a4a40', w: 'On track', d: [90, 95, 92, 95], t: 'Lina answered every question right this week.' },
  { n: 'Adam Tazi', p: 64, c: '#4b2a78', w: 'Away since Thursday', d: [78, 70, 66, 0], t: 'Adam has not opened the app since Thursday.', act: 'Send a friendly reminder' }
];
const HW = [['Salma', 'Name the five parts', 'All five are right, and so is the order.'], ['Lina', 'Draw the gear train', 'The drawing shows the ratios correctly.'], ['Youssef', 'Why does it tick?', 'Good reasoning. The pallet fork is missing.']];
const dl = $('#dk-l'), ds = $('#dk-s'), dh = $('#dk-h'); let sel = 0, hw = 0; const sent = new Set(), ini = (n) => n.split(' ').map((x) => x[0]).slice(0, 2).join('');
function desk() {
  dl.innerHTML = ST.map((s, i) => `<li><button type="button" aria-pressed="${i === sel}" data-i="${i}"><i style="--h:${s.c}">${ini(s.n)}</i><span><b>${s.n}</b><small class="${s.act && !sent.has(i) && i !== 1 ? 'w' : ''}">${sent.has(i) ? 'Message sent' : s.w}</small></span><em>${s.p}%</em></button></li>`).join('');
  const s = ST[sel]; ds.innerHTML = `<h3>${s.n}</h3><p>${s.t}</p><div class="dk__b">${s.d.map((v, i) => `<span style="--v:${v}%"><i></i><small>Lesson ${i + 1}</small></span>`).join('')}</div>${s.act ? (sent.has(sel) ? '<p class="dk__ok">Done. You will hear when it has been opened.</p>' : `<button class="btn btn--tone" type="button">${s.act}</button>`) : '<p class="dk__ok">Nothing to do here.</p>'}`;
  on($('.btn', ds), 'click', () => { sent.add(sel); desk(); });
  const h = HW[hw]; dh.innerHTML = h ? `<h3>To mark <span>${HW.length - hw}</span></h3><p class="dk__w"><b>${h[0]}</b>${h[1]}</p><p class="dk__a"><b>Suggested comment</b>${h[2]}</p><div class="row"><button class="btn btn--ink btn--sm" type="button">Approve and send</button></div>` : '<h3>All marked.</h3><p>Everyone has their comments. Time for coffee.</p><div class="row"><button class="btn btn--white btn--sm" type="button">Start the morning again</button></div>';
  on($('.btn', dh), 'click', () => { if (hw < HW.length) hw++; else { hw = 0; sent.clear(); sel = 0; } desk(); if (!still) dh.animate([{ transform: 'translateY(1.2rem)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); $('.btn', dh)?.focus({ preventScroll: true }); });
}
on(dl, 'click', (e) => { const b = e.target.closest('button'); if (b) { sel = +b.dataset.i; desk(); $(`[data-i="${sel}"]`, dl).focus({ preventScroll: true }); } }); desk();

/* ---------- build your own ---------- */
const form = $('#bd-f'), phone = $('#bd-p'), link = $('#bd-go');
const TEACH = { 'Languages': ['Spanish, level A2', 'At the market', '#c9402a'], 'School subjects': ['Maths, year 9', 'Straight lines', '#16307a'], 'University': ['Corporate finance', 'Reading a balance sheet', '#4b2a78'], 'A craft or trade': ['Pastry basics', 'Folding butter into dough', '#a3082f'] };
const BLOCK = {
  'Video lessons': (t) => `<div class="b b--vid" style="--c:${t[2]}"><small>Continue</small><b>${t[1]}</b><i></i></div>`, 'Quizzes': () => '<div class="b b--row"><b>Quick quiz</b><span>5 questions</span></div>', 'Flashcards': () => '<div class="b b--row"><b>Cards due today</b><span>12</span></div>', 'Exams': () => '<div class="b b--row b--ink"><b>Mock exam</b><span>Friday, 30 min</span></div>',
  'Live classes': () => '<div class="b b--live"><b>Live at 18:00</b><span>Join</span></div>', 'Certificates': () => '<div class="b b--row b--gold"><b>Certificate</b><span>2 lessons to go</span></div>', 'Payments': () => '<div class="b b--row"><b>December</b><span>Paid</span></div>', 'A study assistant': () => '<div class="b b--bot"><b>Ask anything about this course</b></div>', 'A parents’ view': () => '<div class="b b--row"><b>Shared with parents</b><span>Weekly</span></div>'
};
let had = new Set(); function compose() {
  const d = new FormData(form), t = d.get('teach'), n = d.getAll('need'), T = TEACH[t]; phone.innerHTML = `<header><b>${T[0]}</b><i style="background:${T[2]}">S</i></header>` + (n.length ? Object.keys(BLOCK).filter((k) => n.includes(k)).map((k) => BLOCK[k](T).replace('class="b', `data-n="${html(k)}" class="b`)).join('') : '<p class="b b--none">Choose what your academy needs and it appears here.</p>');
  if (!still) $$('[data-n]', phone).forEach((b) => { if (!had.has(b.dataset.n)) b.animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.3,1.5,.5,1)' }); }); had = new Set(n);
  link.href = '/start?' + new URLSearchParams([['for', 'academy'], ['teach', t], ...n.map((x) => ['need', x])]);
}
on(form, 'change', compose); compose();
