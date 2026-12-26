/* A mechanical watch movement, built from scratch: a real going train, lever escapement and balance.
   Units are millimetres. Tooth counts mesh, so the wheels turn at their true relative speeds. */
import {
  Group, Mesh, Shape, Path, ExtrudeGeometry, CylinderGeometry, TorusGeometry, SphereGeometry, LatheGeometry, BufferGeometry, BufferAttribute, Vector2,
  MeshPhysicalMaterial, CanvasTexture, RepeatWrapping, Color, DoubleSide, InstancedMesh, Object3D
} from 'three';

const TAU = Math.PI * 2;
const pol = (r, a) => [r * Math.cos(a), r * Math.sin(a)];

function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t; }
/* Côtes de Genève: broad brushed waves */
const stripes = () => canvas(256, 256, (g, w, h) => {
  const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (x / w) * 1; const wave = Math.sin(k * Math.PI) * 170 * (k < .02 || k > .98 ? .4 : 1); const line = (Math.random() - .5) * 9; const v = 96 + wave * .62 + line, i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
});
/* perlage: overlapping polished circles on the main plate */
const perlage = () => canvas(256, 256, (g, w) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, w); const n = 4, s = w / n;
  for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { const x = (i + (j & 1 ? .5 : 0)) * s, y = j * s; for (let r = s * .72; r > 1; r -= 2.2) { g.beginPath(); g.arc(x, y, r, 0, TAU); const v = 128 + Math.sin(r * 1.1) * 40 + (r / s) * 40; g.fillStyle = `rgb(${v},${v},${v})`; g.fill(); } }
});
/* circular brushing, for the ratchet wheels */
const sunray = () => canvas(256, 256, (g, w) => {
  g.fillStyle = '#888'; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2);
  for (let i = 0; i < 1500; i++) { const a = Math.random() * TAU, v = 90 + Math.random() * 120; g.strokeStyle = `rgba(${v},${v},${v},.35)`; g.lineWidth = .8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w, Math.sin(a) * w); g.stroke(); }
});

function gearShape(n, r, depth, { root = .5, tip = .30, spokes = 5, rim = .16, hub = .2, club = false } = {}) {
  const s = new Shape(), step = TAU / n, ri = r - depth;
  for (let i = 0; i < n; i++) {
    const a = i * step;
    if (club) { // escape wheel: leaning club teeth
      const p = [[ri, a], [ri + depth * .15, a + step * .10], [r * .985, a + step * .50], [r, a + step * .56], [r * .992, a + step * .72], [r * .955, a + step * .70], [ri + depth * .20, a + step * .42], [ri, a + step * .52]];
      p.forEach((q, k) => { const [x, y] = pol(...q); (i + k) ? s.lineTo(x, y) : s.moveTo(x, y); });
    } else {
      const w = step * root / 2, t = step * tip / 2, c = a + step / 2;
      const p = [[ri, c - w - step * .02], [ri + depth * .55, c - w * .92], [r - depth * .10, c - t * 1.05], [r, c - t * .4], [r, c + t * .4], [r - depth * .10, c + t * 1.05], [ri + depth * .55, c + w * .92], [ri, c + w + step * .02]];
      p.forEach((q, k) => { const [x, y] = pol(...q); (i + k) ? s.lineTo(x, y) : s.moveTo(x, y); });
    }
  }
  s.closePath();
  if (spokes) {
    const ro = ri - r * rim, rh = r * hub, sp = r * .055;
    for (let i = 0; i < spokes; i++) {
      const a0 = i * TAU / spokes, a1 = a0 + TAU / spokes, h = new Path(), oi = Math.asin(sp / ro), hi = Math.asin(Math.min(.9, sp / rh)), N = 18, pts = [];
      for (let k = 0; k <= N; k++) pts.push(pol(ro, a0 + oi + (a1 - a0 - 2 * oi) * k / N));
      for (let k = N; k >= 0; k--) pts.push(pol(rh, a0 + hi + (a1 - a0 - 2 * hi) * k / N));
      // round the corners slightly
      pts.forEach(([x, y], k) => k ? h.lineTo(x, y) : h.moveTo(x, y)); h.closePath(); s.holes.push(h);
    }
  }
  return s;
}
const ext = (shape, depth, bevel = .06, seg = 2, curve = 24) => { const g = new ExtrudeGeometry(shape, { depth: Math.max(.01, depth - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: curve }); g.translate(0, 0, -(depth / 2 - bevel)); return g; };
const cyl = (r, h, seg = 48, r2 = r) => { const g = new CylinderGeometry(r, r2, h, seg); g.rotateX(Math.PI / 2); return g; };

/* a smooth outline through points, for the bridges */
function blob(pts, tension = .5) {
  const s = new Shape(), n = pts.length; s.moveTo(...pts[0]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n], t = tension / 1.5;
    s.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t, p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t, p2[0], p2[1]);
  }
  return s;
}
const hole = (x, y, r) => { const h = new Path(); h.absarc(x, y, r, 0, TAU, true); return h; };

export function createMovement() {
  const root = new Group(), parts = {}, tStripe = stripes(), tPerl = perlage(), tSun = sunray();
  tStripe.repeat.set(1 / 2.6, 1 / 2.6); tStripe.rotation = .42; tPerl.repeat.set(1 / 5.2, 1 / 5.2);
  const metal = (color, roughness, o = {}) => new MeshPhysicalMaterial({ color, metalness: 1, roughness, ...o });
  const M = {
    plate: metal('#b9bcc4', .38, { bumpMap: tPerl, bumpScale: .10 }),
    bridge: metal('#cdd0d7', .52, { bumpMap: tStripe, bumpScale: .22, roughnessMap: tStripe }),
    steel: metal('#c4c8d0', .18), sun: metal('#c2c6ce', .34, { roughnessMap: tSun }),
    gold: metal('#d99a3e', .24), rose: metal('#cf8558', .24), deep: metal('#c98f3d', .30), blue: metal('#16329c', .22),
    ruby: new MeshPhysicalMaterial({ color: '#d1063c', roughness: .06, metalness: 0, transmission: 0, clearcoat: 1, clearcoatRoughness: .03, emissive: '#7a0020', emissiveIntensity: .35 }),
    spring: metal('#5f7bd8', .22, { side: DoubleSide }), main: metal('#aab4cf', .25, { side: DoubleSide })
  };
  const part = (name, layer, x = 0, y = 0, z = 0) => { const g = new Group(); g.position.set(x, y, z); g.userData = { layer, z, name }; parts[name] = g; root.add(g); return g; };
  const add = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };

  /* where each axis sits, from true centre distances */
  const at = (o, d, deg) => { const [x, y] = pol(d, deg * Math.PI / 180); return [o[0] + x, o[1] + y]; };
  const C = [0, 0], B = at(C, 6.95, 124), T = at(C, 5.72, 22), F = at(T, 4.62, -72), E = at(F, 3.92, -152), Bal = at(E, 6.05, 204), P = at(E, 3.05, 204);

  /* main plate */
  const plate = part('plate', 0, 0, 0, .6); const ps = new Shape(); ps.absarc(0, 0, 15.2, 0, TAU); [B, T, F, E, Bal].forEach((p) => ps.holes.push(hole(...p, .35)));
  add(plate, ext(ps, 1.2, .12, 3, 128), M.plate); add(plate, new TorusGeometry(15.05, .16, 12, 160), M.gold, 0, 0, -.35);
  const recess = new Shape(); recess.absarc(0, 0, 14.6, 0, TAU); recess.holes.push(hole(0, 0, 14.1)); add(plate, ext(recess, .12, .03, 1, 128), M.gold, 0, 0, .62);

  const jewel = (g, x, y, z, r = .62) => {
    const prof = [[.16, 0], [r * .62, 0], [r * .72, .10], [r * .72, .22], [r * .45, .30], [.26, .16], [.16, .10]].map((p) => new Vector2(...p)); const l = new LatheGeometry(prof, 40); l.rotateX(Math.PI / 2); add(g, l, M.ruby, x, y, z);
    const ch = [[r * .70, 0], [r, 0], [r, .16], [r * .92, .25], [r * .74, .25], [r * .70, .16]].map((p) => new Vector2(...p)); const c = new LatheGeometry(ch, 48); c.rotateX(Math.PI / 2); add(g, c, M.gold, x, y, z);
  };
  const screw = (g, x, y, z, r = .62, a = Math.random() * 3) => {
    const s = new Shape(); s.absarc(0, 0, r, 0, TAU); const m = add(g, ext(s, .34, .07, 3, 40), M.blue, x, y, z + .12); m.rotation.z = a;
    const sl = add(g, ext((() => { const q = new Shape(); q.moveTo(-r * .92, -.075); q.lineTo(r * .92, -.075); q.lineTo(r * .92, .075); q.lineTo(-r * .92, .075); q.closePath(); return q; })(), .05, 0), new MeshPhysicalMaterial({ color: '#0a1230', roughness: .6 }), x, y, z + .30); sl.rotation.z = a;
  };

  /* mainspring barrel */
  const barrel = part('barrel', 1.05, ...B, 2.5);
  add(barrel, ext(gearShape(78, 6.12, .40, { spokes: 0 }), .45, .05), M.gold, 0, 0, -.7); const wall = new Shape(); wall.absarc(0, 0, 5.35, 0, TAU); wall.holes.push(hole(0, 0, 5.0)); add(barrel, ext(wall, 1.5, .05, 2, 96), M.gold, 0, 0, .1);
  { const N = 700, turns = 9, pos = [], idx = []; for (let i = 0; i <= N; i++) { const u = i / N, r = .95 + 4.0 * Math.pow(u, .86), a = u * turns * TAU; const [x, y] = pol(r, a); pos.push(x, y, -.55, x, y, .72); if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); add(barrel, g, M.main, 0, 0, 0); }
  add(barrel, cyl(.8, 2.4), M.steel); add(barrel, cyl(.34, 3.4), M.steel);

  /* going train: wheel above, pinion below */
  const wheel = (name, layer, p, z, n, r, pn, pr, dz, mat = M.gold, sp = 5) => {
    const g = part(name, layer, ...p, z); add(g, ext(gearShape(n, r + .16, .36, { spokes: sp, rim: .10, hub: .17 }), .34, .05), mat);
    add(g, ext(gearShape(pn, pr + .14, .34, { spokes: 0, tip: .34 }), 1.3, .05), M.steel, 0, 0, dz); add(g, cyl(.24, 4.6, 24), M.steel, 0, 0, dz * .3); add(g, cyl(.62, .5, 32), mat, 0, 0, .22); return g;
  };
  const center = wheel('center', 2.5, C, 3.35, 72, 5.05, 12, .92, -1.0);
  const third = wheel('third', 1.7, T, 2.45, 66, 4.05, 10, .68, .95, M.rose);
  const fourth = wheel('fourth', 3.0, F, 3.6, 60, 3.45, 9, .58, -1.05);
  const escape = part('escape', 2.1, ...E, 2.65); add(escape, ext(gearShape(15, 2.42, .78, { club: true, spokes: 4, rim: .06, hub: .17 }), .26, .04), M.steel); add(escape, ext(gearShape(8, .52, .2, { spokes: 0 }), 1.2, .04), M.steel, 0, 0, .95); add(escape, cyl(.18, 3.6, 20), M.steel);

  /* pallet fork with two ruby stones */
  const pallet = part('pallet', 2.6, ...P, 2.65); const dirE = Math.atan2(E[1] - P[1], E[0] - P[0]);
  const fk = new Group(); fk.rotation.z = dirE; pallet.add(fk);
  const fs = blob([[.55, 1.62], [.95, 1.9], [1.35, 1.62], [.85, .95], [.55, .35], [.55, -.35], [.85, -.95], [1.35, -1.62], [.95, -1.9], [.55, -1.62], [-.1, -.55], [-1.9, -.16], [-2.55, -.42], [-2.72, -.22], [-2.35, 0], [-2.72, .22], [-2.55, .42], [-1.9, .16], [-.1, .55]], .42);
  add(fk, ext(fs, .28, .05), M.steel); [1, -1].forEach((s) => { const q = new Shape(); q.moveTo(-.16, -.42); q.lineTo(.16, -.42); q.lineTo(.16, .46); q.lineTo(-.16, .34); q.closePath(); const m = add(fk, ext(q, .3, .03), M.ruby, 1.32, s * 1.62, .02); m.rotation.z = s > 0 ? -1.15 : -2.0; }); add(pallet, cyl(.2, 2.6, 20), M.steel);

  /* balance wheel and hairspring */
  const balance = part('balance', 4.2, ...Bal, 5.0); const rimS = new Shape(); rimS.absarc(0, 0, 4.35, 0, TAU); rimS.holes.push(hole(0, 0, 3.82)); add(balance, ext(rimS, .7, .10, 3, 96), M.gold);
  for (let i = 0; i < 3; i++) { const q = new Shape(); q.moveTo(-.10, -.26); q.lineTo(3.95, -.17); q.lineTo(3.95, .17); q.lineTo(-.10, .26); q.closePath(); const m = add(balance, ext(q, .26, .05), M.gold); m.rotation.z = i * TAU / 3; }
  { const g = cyl(.27, .42, 20); g.rotateX(Math.PI / 2); const im = new InstancedMesh(g, M.rose, 12), o = new Object3D(); for (let i = 0; i < 12; i++) { const a = (i + .5) * TAU / 12; o.position.set(Math.cos(a) * 4.52, Math.sin(a) * 4.52, 0); o.rotation.set(0, 0, a - Math.PI / 2); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } balance.add(im); }
  add(balance, cyl(.5, .8, 32), M.steel, 0, 0, .1); add(balance, cyl(.17, 3.6, 20), M.steel); add(balance, cyl(.7, .2, 40), M.steel, 0, 0, -.72); add(balance, cyl(.14, .5, 16), M.ruby, .48, 0, -.9);
  const hair = part('hair', 4.9, ...Bal, 5.75), HN = 520, HT = 11, hpos = new Float32Array((HN + 1) * 6), hidx = [], hg = new BufferGeometry();
  for (let i = 0; i < HN; i++) { const k = i * 2; hidx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  hg.setAttribute('position', new BufferAttribute(hpos, 3)); hg.setIndex(hidx);
  const coil = (th) => { for (let i = 0; i <= HN; i++) { const u = i / HN, w = 1 - u, a = u * HT * TAU + th * w * w * (3 - 2 * w), r = .5 + 2.55 * u + th * .045 * Math.sin(u * Math.PI), x = r * Math.cos(a), y = r * Math.sin(a), k = i * 6; hpos[k] = hpos[k + 3] = x; hpos[k + 1] = hpos[k + 4] = y; hpos[k + 2] = -.17; hpos[k + 5] = .17; } hg.attributes.position.needsUpdate = true; hg.computeVertexNormals(); };
  coil(0); const hm = add(hair, hg, M.spring); hm.frustumCulled = false;

  /* bridges */
  const bb = part('barrelBridge', 3.6, 0, 0, 4.75);
  { const s = blob([[-13.6, 2.2], [-12.6, 6.2], [-9.6, 10.2], [-5.0, 13.0], [.4, 13.6], [3.6, 12.6], [3.9, 9.6], [2.0, 7.4], [1.5, 4.6], [1.6, 1.5], [.2, -1.35], [-1.7, -.6], [-3.4, -.4], [-6.2, -1.2], [-10.6, -1.6], [-13.2, -.8]], .5); s.holes.push(hole(...B, .5)); add(bb, ext(s, .95, .16, 4), M.bridge); jewel(bb, 0, 0, .44, .85); screw(bb, -11.7, 1.0, .40, .72); screw(bb, 1.9, 11.4, .40, .72); screw(bb, -8.6, 9.0, .4, .62); }
  const ratchet = part('ratchet', 4.4, ...B, 5.6); add(ratchet, ext(gearShape(54, 3.5, .36, { spokes: 0, tip: .2 }), .42, .07, 3), M.sun); add(ratchet, new TorusGeometry(2.0, .05, 8, 90), M.steel, 0, 0, .2); screw(ratchet, 0, 0, .12, 1.05, .6);
  const crown = part('crown', 4.4, B[0] + 5.2, B[1] + 2.05, 5.6); add(crown, ext(gearShape(32, 2.15, .36, { spokes: 0, tip: .2 }), .42, .07, 3), M.sun); screw(crown, 0, 0, .12, .8, 1.9);
  const tb = part('trainBridge', 3.6, 0, 0, 4.75);
  { const s = blob([[6.0, 11.4], [9.6, 9.3], [12.6, 5.2], [13.7, .8], [13.3, -4.0], [11.6, -7.6], [9.4, -8.0], [8.9, -5.4], [7.9, -3.6], [5.9, -3.55], [4.5, -5.4], [2.7, -5.7], [2.2, -4.3], [3.4, -3.3], [4.4, -1.5], [4.5, .6], [4.2, 2.6], [5.4, 4.6], [5.0, 7.6]], .5); add(tb, ext(s, .95, .16, 4), M.bridge); jewel(tb, ...T, .44, .72); jewel(tb, ...F, .44, .66); jewel(tb, ...E, .44, .58); screw(tb, 8.0, 8.4, .40, .72); screw(tb, 11.4, -4.9, .40, .72); }
  const cock = part('cock', 5.8, 0, 0, 6.75);
  { const s = blob([[-13.4, -4.6], [-11.2, -9.2], [-8.0, -12.4], [-5.8, -12.0], [-4.6, -9.9], [-1.3, -8.4], [-1.15, -6.1], [-3.2, -5.4], [-5.2, -6.3], [-8.0, -6.1], [-10.6, -3.7], [-12.4, -3.2]], .5); add(cock, ext(s, .9, .16, 4), M.bridge); screw(cock, -10.4, -7.0, .38, .75); jewel(cock, ...Bal, .42, .95); add(cock, cyl(.6, 4.5, 24), M.plate, -11.4, -5.6, -2.6); add(cock, cyl(.6, 4.5, 24), M.plate, -8.2, -9.9, -2.6);
    const reg = blob([[-.42, .2], [-.3, 2.6], [0, 3.1], [.3, 2.6], [.42, .2]], .4); const m = add(cock, ext(reg, .16, .04), M.steel, ...Bal, .62); m.rotation.z = -.5; const rg = new Shape(); rg.absarc(0, 0, 1.28, 0, TAU); rg.holes.push(hole(0, 0, .98)); add(cock, ext(rg, .16, .04, 2, 48), M.steel, ...Bal, .62); }

  /* running it */
  const R = { esc: 0, t: 0, beat: 0, rate: 2.5, prev: 0 };
  const LIFT = TAU / 30; // half a tooth per beat
  function update(dt, still) {
    if (!still) R.t += dt * R.rate;
    const n = Math.floor(R.t), f = R.t - n, th = 2.35 * Math.sin(Math.PI * R.t);
    const s = Math.min(1, f / .2), k = s < 1 ? 1 - Math.pow(1 - s, 3) : 1; R.esc = (n - 1 + k) * LIFT;
    const side = n % 2 ? 1 : -1, flip = -side + 2 * side * Math.min(1, f / .12);
    balance.rotation.z = th; coil(th * .55); pallet.rotation.z = flip * .095; escape.rotation.z = -R.esc + .1;
    const f4 = R.esc * 8 / 60, f3 = f4 * 9 / 66, fc = f3 * 10 / 72, fb = fc * 12 / 78; fourth.rotation.z = f4; third.rotation.z = -f3 + .02; center.rotation.z = fc; barrel.rotation.z = -fb; ratchet.rotation.z = 0;
    return n !== R.prev ? (R.prev = n, true) : false;
  }
  function explode(e) { for (const g of Object.values(parts)) g.position.z = g.userData.z + e * g.userData.layer * 4.6; }
  const groups = { barrel: ['barrel', 'ratchet', 'crown'], train: ['center', 'third', 'fourth'], escapement: ['escape', 'pallet'], balance: ['balance', 'hair'] };
  return { root, parts, groups, rate: (v) => { R.rate = v; }, update, explode, M };
}
