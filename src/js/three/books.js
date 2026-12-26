/* The academy: four cloth-bound books under a graduation cap.
   Each book is one part of an academy and opens to a page of it. Units are centimetres, roughly.
   A closed book lies flat: spine along x and facing the viewer (+z), front cover up (+y). */
import {
  Group, Mesh, Shape, ExtrudeGeometry, BoxGeometry, PlaneGeometry, SphereGeometry, CylinderGeometry, TorusGeometry, TubeGeometry, LatheGeometry, BufferGeometry, BufferAttribute,
  CatmullRomCurve3, Vector2, Vector3, Quaternion, Matrix4, InstancedMesh, Object3D, MeshPhysicalMaterial, CanvasTexture, RepeatWrapping, SRGBColorSpace, DoubleSide, MathUtils
} from 'three';
import { drawCertificate } from '../lib/certificate.js';
import { rtl, face } from '../lib/dom.js';

const TAU = Math.PI * 2, { damp, lerp, clamp } = MathUtils, ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const DISPLAY = '"Ysabeau", "Alexandria", Optima, sans-serif', BODY = '"Mona Sans", "Alexandria", system-ui, sans-serif', INK = '#2b0814', SOFT = '#66444f';
function canvas(w, h, draw, color = false) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new CanvasTexture(c); t.anisotropy = 8; if (color) t.colorSpace = SRGBColorSpace; t.redraw = () => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; }; t.redraw(); return t; }

/* ---------- surfaces ---------- */
const weave = () => { const t = canvas(128, 128, (g, w) => { for (let y = 0; y < w; y += 4) for (let x = 0; x < w; x += 4) { const over = ((x + y) / 4) % 2, v = (over ? 150 : 92) + Math.random() * 46; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 4, 4); g.fillStyle = 'rgba(0,0,0,.28)'; if (over) g.fillRect(x, y + 3, 4, 1); else g.fillRect(x + 3, y, 1, 4); } }); t.wrapS = t.wrapT = RepeatWrapping; return t; };
const leaves = () => canvas(256, 256, (g, w, h) => { g.fillStyle = '#efe7d6'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { const v = Math.random(); g.fillStyle = v > .5 ? `rgba(120,96,66,${.10 + v * .22})` : `rgba(255,252,244,${.5 + v})`; g.fillRect(0, y, w, 1 + (v > .8)); } }, true);

/* ---------- what is printed inside ---------- */
const PW = 720, PH = 1010, mx = (x, w = 0) => (rtl ? PW - x - w : x); // Arabic pages are read from the right
const round = (g, x, y, w, h, r, fill, stroke) => { x = mx(x, w); g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.stroke(); } };
const text = (g, s, x, y, size, { f = DISPLAY, w = 560, c = INK, a = 'left' } = {}) => { const ar = /[\u0600-\u06ff]/.test(s); if (rtl && (ar || !/[a-z]{2}/.test(s))) { x = mx(x); a = { left: 'right', right: 'left' }[a] || a; } g.direction = ar ? 'rtl' : 'ltr'; g.font = `${w} ${size}px ${f}`; g.fillStyle = c; g.textAlign = a; g.fillText(s, x, y); };
const tick = (g, x, y, k, c = '#fff') => { g.strokeStyle = c; g.lineWidth = 7 * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 13 * k, y); g.lineTo(x - 3 * k, y + 10 * k); g.lineTo(x + 14 * k, y - 11 * k); g.stroke(); };
const paper = (g) => { g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, PW, PH); };
const contents = (title, rows, tone) => (g) => { paper(g); text(g, title, 74, 176, 104, { c: tone }); rows.forEach(([a, b, on], i) => { const y = 300 + i * 112; g.fillStyle = '#2b081422'; g.fillRect(74, y - 66, PW - 148, 2); text(g, a, 74, y, 38, { f: BODY, w: on ? 680 : 480, c: on ? tone : INK }); text(g, b, PW - 74, y, 34, { f: BODY, w: 560, c: on ? tone : SOFT, a: 'right' }); }); };
const PAGES = {
  lessons: ['#a3082f', contents('Lessons', [['The past simple', 'Done'], ['Irregular verbs', 'Done'], ['The present perfect', 'Now', 1], ['For and since', '12 min'], ['Telling a story', '15 min'], ['A job interview', '18 min']], '#a3082f'), (g) => {
    paper(g); round(g, 60, 70, PW - 120, 430, 36, '#a3082f'); text(g, 'She has learned', 104, 200, 68, { c: '#fff' }); text(g, 'so much.', 104, 276, 68, { c: '#ffc9d6' });
    g.strokeStyle = '#ffffff66'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(108, 400); g.lineTo(PW - 108, 400); g.stroke(); g.strokeStyle = '#e8a21c'; g.beginPath(); g.moveTo(108, 400); g.lineTo(390, 400); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(390, 400, 19, 0, TAU); g.fill();
    text(g, 'The present perfect', 60, 604, 62); g.fillStyle = '#2b08142e'; [1, .94, .98, .62].forEach((k, i) => { g.beginPath(); g.roundRect(mx(60, (PW - 120) * k), 654 + i * 44, (PW - 120) * k, 13, 7); g.fill(); }); round(g, 60, 862, 250, 78, 40, '#a3082f'); text(g, 'Continue', 185, 912, 34, { f: BODY, w: 640, c: '#fff', a: 'center' });
  }],
  practice: ['#b3740a', contents('Practice', [['Questions', '6 of 6'], ['Right first time', '5'], ['Cards today', '12', 1], ['Since', 'Good'], ['For', 'Good'], ['Yet', 'Again']], '#94600a'), (g) => {
    paper(g); text(g, 'Question 3 of 6', 60, 120, 34, { f: BODY, w: 580, c: SOFT }); text(g, 'She ____ here', 60, 226, 84); text(g, 'since 2020.', 60, 312, 84);
    ['works', 'has worked', 'is working'].forEach((s, i) => { const y = 390 + i * 146, ok = i === 1; round(g, 60, y, PW - 120, 118, 34, ok ? '#0a4a40' : '#ece6da'); text(g, s, 104, y + 74, 44, { f: BODY, w: 600, c: ok ? '#fff' : INK }); if (ok) tick(g, PW - 118, y + 59, 1.5); });
    text(g, 'It started in the past', 60, 892, 34, { f: BODY, w: 480, c: SOFT }); text(g, 'and it is still true.', 60, 938, 34, { f: BODY, w: 480, c: SOFT });
  }],
  exams: ['#16307a', contents('Exams', [['Level B1', 'Friday'], ['Questions', '20'], ['Time', '30 min'], ['Pass mark', '70%', 1], ['Attempts', '2'], ['Marked', 'At once']], '#16307a'), (g) => {
    paper(g); text(g, '18:42', 60, 156, 118, { f: BODY, w: 640, c: '#16307a' }); text(g, 'left', 408, 156, 38, { f: BODY, w: 520, c: SOFT }); const key = [1, 0, 2, 1, 3, 0, 1, 2, 3, 1];
    key.forEach((k, i) => { const y = 252 + i * 72; text(g, String(i + 1), 100, y + 13, 36, { f: BODY, w: 600, a: 'right' }); for (let j = 0; j < 4; j++) { const x = mx(190 + j * 112); g.beginPath(); g.arc(x, y, 25, 0, TAU); if (j === k && i < 8) { g.fillStyle = '#16307a'; g.fill(); } else { g.strokeStyle = '#16307a88'; g.lineWidth = 4; g.stroke(); } } if (i < 8) tick(g, mx(634), y, 1, i === 4 ? '#e8a21c' : '#0a4a40'); });
  }],
  certificates: ['#0a4a40', contents('Certificates', [['Name', 'Salma Idrissi'], ['Result', '86%'], ['Number', '2026-0418'], ['Issued', 'Today'], ['Status', 'Valid', 1], ['PDF', 'Ready']], '#0a4a40'), (g) => {
    paper(g); const c = document.createElement('canvas'); c.width = 1000; c.height = 1404; drawCertificate(c, { course: 'English, Level B1', left: 'Bennis Academy', tone: '#0a4a40', sample: false }); g.drawImage(c, 14, 14, PW - 28, PH - 28);
    const x = PW / 2, y = 742; g.fillStyle = '#a3082f'; [[-1, .1], [1, -.1]].forEach(([s]) => { g.beginPath(); g.moveTo(x + s * 8, y); g.lineTo(x + s * 62, y + 168); g.lineTo(x + s * 36, y + 150); g.lineTo(x + s * 14, y + 174); g.fill(); });
    g.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, r = i & 1 ? 76 : 69; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } const k = g.createLinearGradient(x - 70, y - 70, x + 70, y + 70); k.addColorStop(0, '#ffe4a6'); k.addColorStop(.5, '#d99a3a'); k.addColorStop(1, '#a8741d'); g.fillStyle = k; g.fill(); g.strokeStyle = '#8a5c14'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 54, 0, TAU); g.stroke(); tick(g, x, y, 1.9, '#7a4f10');
  }]
};

/* ---------- shapes ---------- */
/* draw a profile in (z, y), pull it along the spine */
const along = (shape, len, bevel = 0) => { const g = new ExtrudeGeometry(shape, { depth: len - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 20 }); g.rotateY(-Math.PI / 2); g.translate(len / 2 - bevel, 0, 0); return g; };
const board = (len, wide, thick, r = .45) => { const s = new Shape(), a = len / 2, b = wide / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const v = .11, g = new ExtrudeGeometry(s, { depth: thick - v * 2, bevelEnabled: true, bevelThickness: v, bevelSize: v, bevelOffset: -v, bevelSegments: 3, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, -thick / 2 + v, 0); return g; };
const uvBox = (g, k = .16) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) u.setXY(i, p.getX(i) * k, p.getZ(i) * k); else if (ax > az) u.setXY(i, p.getZ(i) * k, p.getY(i) * k); else u.setXY(i, p.getX(i) * k, p.getY(i) * k); } return g; };

function book(key, { L, D, T, cloth, foil = '#ffcf78', label, band = 0 }, tex) {
  const root = new Group(), B = .42, over = .55, hinge = D / 2 - .75, [leftArt, rightArt] = rtl ? PAGES[key].slice(1).reverse() : PAGES[key].slice(1), arts = [];
  const cover = new MeshPhysicalMaterial({ color: cloth, roughness: .74, bumpMap: tex.weave, bumpScale: 1.1, sheen: .55, sheenRoughness: .5, sheenColor: cloth }), gold = (map) => new MeshPhysicalMaterial({ color: foil, metalness: .62, roughness: .3, emissive: foil, emissiveIntensity: .16, alphaMap: map, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
  const add = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const wide = hinge + D / 2 - .28, lid = new Group(); lid.position.set(0, T - B / 2, hinge); root.add(lid);
  add(root, uvBox(board(L, wide, B)), cover, 0, B / 2, hinge - .28 - wide / 2); add(lid, uvBox(board(L, wide, B)), cover, 0, 0, -.28 - wide / 2);
  /* the rounded back, and the two cloth joints beside it */
  const out = .95, z0 = hinge - .34, sp = new Shape(); sp.moveTo(z0, .06); sp.lineTo(z0 + .5, .14); sp.bezierCurveTo(D / 2 - .1 + out * .95, .1, D / 2 - .1 + out * .95, T - .1, z0 + .5, T - .14); sp.lineTo(z0, T - .06); sp.lineTo(z0, T - .3); sp.lineTo(z0 + .42, T - .38); sp.bezierCurveTo(D / 2 - .42 + out * .92, T - .4, D / 2 - .42 + out * .92, .4, z0 + .42, .38); sp.lineTo(z0, .3); sp.closePath();
  add(root, uvBox(along(sp, L, .05)), cover);
  /* title, stamped in foil on the curve of the spine */
  const N = 26, tw = L - 1.2, strip = new PlaneGeometry(tw, 1, 1, N), sv = strip.attributes.position, su = strip.attributes.uv, bez = (t) => { const a = [z0 + .5, .14], b = [D / 2 - .1 + out * .95, .1], c = [D / 2 - .1 + out * .95, T - .1], d = [z0 + .5, T - .14], k = 1 - t, q = [0, 1].map((i) => k * k * k * a[i] + 3 * k * k * t * b[i] + 3 * k * t * t * c[i] + t * t * t * d[i]); return q; };
  for (let i = 0; i < sv.count; i++) { const t = lerp(.12, .88, su.getY(i)), [z, y] = bez(t); sv.setY(i, y); sv.setZ(i, z + .035); } strip.computeVertexNormals();
  const title = canvas(2048, Math.round(2048 * T * .86 / tw), (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; [70, 104, w - 74, w - 108].forEach((x, i) => g.fillRect(x, 0, i % 2 ? 6 : 16, h)); g.textAlign = 'center'; g.textBaseline = 'middle'; let z = h * (rtl ? .56 : .74); do { g.font = `600 ${z}px ${DISPLAY}`; z -= 4; } while (g.measureText(label).width > w * .74); g.fillText(label, w / 2, h * (rtl ? .45 : .53)); if (band) { const o = g.measureText(label).width / 2 + 90; [-1, 1].forEach((s) => { g.save(); g.translate(w / 2 + s * o, h / 2); g.rotate(Math.PI / 4); g.fillRect(-h * .09, -h * .09, h * .18, h * .18); g.restore(); }); } });
  arts.push(title); const tm = add(root, strip, gold(title)); tm.castShadow = false;
  /* the page block, hollow at the fore edge */
  const pt = T - B * 2, bz = D / 2 - .95, fz = -D / 2 + over, ps = new Shape(); ps.moveTo(bz, B); ps.lineTo(fz, B); ps.quadraticCurveTo(fz + .75, B + pt / 2, fz, B + pt); ps.lineTo(bz, B + pt); ps.quadraticCurveTo(bz + .8, B + pt / 2, bz, B);
  const pg = along(ps, L - over * 2), pp = pg.attributes.position, pu = pg.attributes.uv; for (let i = 0; i < pp.count; i++) pu.setXY(i, (pp.getX(i) + pp.getZ(i)) * .03, (pp.getY(i) - B) / pt);
  add(root, pg, new MeshPhysicalMaterial({ map: tex.leaves, roughness: .85 }));
  const hb = new MeshPhysicalMaterial({ color: foil, roughness: .6 }); [-1, 1].forEach((s) => { const c = new CylinderGeometry(.16, .16, pt, 10); const m = add(root, c, hb, s * (L / 2 - over), B + pt / 2, bz + .34); m.castShadow = false; });
  /* the two open pages. They bend into the gutter only as the cover lifts */
  const ph = L - over * 2, S = 22;
  const leaf = (art, left, pw) => { const t = canvas(PW, PH, art, true); arts.push(t); const g = new BufferGeometry(), pos = new Float32Array((S + 1) * 6), uv = new Float32Array((S + 1) * 4), idx = []; for (let i = 0; i <= S; i++) { const s = i / S; uv.set([left ? 1 - s : s, 1, left ? 1 - s : s, 0], i * 4); if (i < S) { const k = i * 2; left ? idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) : idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(left ? idx.flatMap((_, i) => (i % 3 ? [] : [idx[i], idx[i + 2], idx[i + 1]])) : idx);
    const bend = (k) => { for (let i = 0; i <= S; i++) { const s = i / S, h = k * (1.05 * Math.pow(s, .42) * Math.pow(1 - s, .8) * 1.5 - (left ? .5 : .12) * Math.exp(-s * 22)), z = -s * pw; pos.set([-ph / 2, left ? -h : h, z, ph / 2, left ? -h : h, z], i * 6); } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); }; bend(0);
    const m = new Mesh(g, new MeshPhysicalMaterial({ map: t, roughness: .8, side: DoubleSide, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .17 })); m.receiveShadow = true; m.bend = bend; return m; };
  let was = 0, pages = null; const open = (k) => {
    if (Math.abs(k - was) < .0005) return; was = k; lid.rotation.x = k * 2.98;
    if (!pages) { const right = leaf(rightArt, false, bz - fz), left = leaf(leftArt, true, bz - fz + .85); right.position.set(0, T - B + .02, bz); left.position.set(0, -B / 2 - .03, .66); root.add(right); lid.add(left); pages = [right, left]; }
    pages.forEach((p, i) => { p.visible = k > .01; p.bend(i ? k * .8 : k); });
  };
  return { root, open, arts, cover, size: { L, D, T, hinge } };
}

function cap(tex) {
  const root = new Group(), cloth = new MeshPhysicalMaterial({ color: '#12131c', roughness: .8, bumpMap: tex.weave, bumpScale: 1.1, sheen: .5, sheenRoughness: .5, sheenColor: '#5a6494', side: DoubleSide }), silk = new MeshPhysicalMaterial({ color: '#e8a21c', roughness: .42, sheen: 1, sheenRoughness: .35, sheenColor: '#ffdf94' });
  const add = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  /* the skull cap: a soft band with a point at the front */
  const U = 96, V = 14, pos = [], uv = [], idx = [], base = -6.1; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const a = i / U * TAU, t = j / V, r = lerp(7.1, 8.25, Math.pow(t, .7)) + Math.sin(t * Math.PI) * .22, low = base - 1.15 * Math.pow(Math.max(0, Math.cos(a)), 3); pos.push(Math.sin(a) * r * .95, lerp(-.1, low, t), Math.cos(a) * r); uv.push(i / U * 8, t * 1.2); if (i < U && j < V) { const k = j * (U + 1) + i; idx.push(k, k + U + 1, k + 1, k + 1, k + U + 1, k + U + 2); } }
  const sg = new BufferGeometry(); sg.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); sg.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); sg.setIndex(idx); sg.computeVertexNormals(); add(root, sg, cloth);
  /* the board, with corners that sag a little */
  const W = 21.5, bg = new BoxGeometry(W, .5, W, 28, 2, 28), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i) / (W / 2), z = bp.getZ(i) / (W / 2), y = bp.getY(i), edge = Math.max(Math.abs(x), Math.abs(z)) > .999 ? .72 : 1; bp.setY(i, y * edge - .42 * x * x * z * z); } bg.computeVertexNormals(); uvBox(bg, .16); add(root, bg, cloth, 0, .15, 0);
  const btn = new SphereGeometry(.85, 32, 16); btn.scale(1, .5, 1); add(root, btn, silk, 0, .5, 0);
  /* the cord runs to the front right edge, then hangs */
  const E = new Vector3(W / 2 + .12, .34, W * .30), cord = (pts, r = .17) => new TubeGeometry(new CatmullRomCurve3(pts), 60, r, 10); add(root, cord([new Vector3(.3, .72, .1), new Vector3(3.4, .62, .4), new Vector3(7.2, .58, 3.0), new Vector3(W / 2 - .7, .56, W * .285), E.clone()]), silk);
  add(root, new SphereGeometry(.2, 16, 12), silk, E.x, E.y - .04, E.z);
  const hang = new Group(); hang.position.copy(E); root.add(hang); add(hang, cord([new Vector3(-.02, 0, 0), new Vector3(.22, -.5, .02), new Vector3(.2, -2.6, 0), new Vector3(.2, -5.2, 0)]), silk);
  const tas = new Group(); tas.position.set(.2, -5.1, 0); hang.add(tas); add(tas, new SphereGeometry(.52, 24, 16), silk, 0, 0, 0); add(tas, new LatheGeometry([[.24, -.3], [.62, -.5], [.74, -.95], [.6, -1.35], [.56, -1.5]].map((p) => new Vector2(...p)), 28), silk);
  [-1.3, -1.42, -1.54].forEach((y) => { const t = new TorusGeometry(.6, .085, 8, 32); t.rotateX(Math.PI / 2); add(tas, t, silk, 0, y, 0); });
  const n = 120, st = new CylinderGeometry(.05, .058, 1, 5, 4); st.translate(0, -.5, 0); const im = new InstancedMesh(st, silk, n), o = new Object3D(); for (let i = 0; i < n; i++) { const r = .6 * Math.sqrt((i + .5) / n), a = i * 2.39996; o.position.set(Math.cos(a) * r, -1.5, Math.sin(a) * r); o.rotation.set(Math.sin(a) * r * .15, 0, -Math.cos(a) * r * -.15); o.scale.set(1, 4.5 + Math.sin(i * 7.7) * .16, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = true; tas.add(im);
  return { root, hang, tas, cloth };
}

/* ---------- the stack ---------- */
const SET = { // bottom to top
  certificates: { L: 25.5, D: 18.6, T: 4.4, cloth: '#e9e1d0', foil: '#b9812a', label: 'Certificates', band: 1, at: [.2, .3, -.05] },
  exams: { L: 24.2, D: 17.6, T: 3.9, cloth: '#1b3a94', label: 'Exams', band: 1, at: [-.7, 0, .075] },
  practice: { L: 23.2, D: 17.2, T: 3.5, cloth: '#e39b14', foil: '#5a1020', label: 'Practice', band: 1, at: [.6, -.2, -.09] },
  lessons: { L: 22.4, D: 16.6, T: 4.0, cloth: '#a3082f', label: 'Lessons', band: 1, at: [-.2, .2, .05] }
};
export const BOOKS = ['lessons', 'practice', 'exams', 'certificates'];
export function createBooks() {
  const root = new Group(), tex = { weave: weave(), leaves: leaves() }, books = {}; tex.weave.repeat.set(3, 3); let y = 0;
  Object.entries(SET).forEach(([k, s], i) => { const b = book(k, s, tex); b.rest = { p: new Vector3(s.at[0], y, s.at[1]), q: new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), s.at[2]), layer: i }; b.k = 0; b.root.position.copy(b.rest.p); b.root.quaternion.copy(b.rest.q); y += s.T + .04; books[k] = b; root.add(b.root); });
  const top = cap(tex); top.rest = new Vector3(.2, y + 6.15, .2); top.root.position.copy(top.rest); top.root.rotation.set(.085, -.5, -.05); root.add(top.root);
  Promise.all([face('560 40px "Ysabeau"'), face('600 40px "Mona Sans"')]).then(() => BOOKS.forEach((k) => books[k].arts.forEach((t) => t.redraw())));
  /* a book held up to be read: cover towards us, spine upright */
  const UP = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0, -1, 0), new Vector3(0, 0, 1), new Vector3(-1, 0, 0)));
  const m = new Matrix4(), hp = new Vector3(), hq = new Quaternion(), hs = new Vector3(), off = new Vector3(), v = new Vector3();
  let e = 0, sway = 0, sv = 0, turn = 0;
  /* spread: 0 together, 1 apart. pick: the open book. hold: an object in the scene that says where to read it */
  function update(dt, { spread = 0, pick = null, hold = null, angle = 0, still = false, t = 0 } = {}) {
    e = spread; const w = dt ? (angle - turn) / dt : 0; turn = angle;
    BOOKS.forEach((key) => {
      const b = books[key], r = b.rest; b.k = still ? +(pick === key) : damp(b.k, +(pick === key), 4.2, dt); if (b.k < .0004) b.k = 0; if (b.k > .9996) b.k = 1;
      v.copy(r.p); v.y += e * r.layer * 4.4; b.root.position.copy(v); b.root.quaternion.copy(r.q); if (e) b.root.quaternion.multiply(hq.setFromAxisAngle(off.set(0, 1, 0), e * (r.layer % 2 ? -.16 : .2)));
      if (b.k && hold) {
        root.updateWorldMatrix(true, false); hold.updateWorldMatrix(true, false); m.copy(root.matrixWorld).invert().multiply(hold.matrixWorld).decompose(hp, hq, hs); hq.multiply(UP);
        const go = ease(b.k / .8), o = ease((b.k - .42) / .55); off.set(0, -b.size.T * .5, -lerp(0, b.size.hinge, o)).applyQuaternion(hq); hp.add(off);
        const bow = Math.sin(go * Math.PI) * 6; b.root.position.lerp(hp, go); b.root.position.z += bow * (1 - go); b.root.quaternion.slerp(hq, go); b.open(o);
      } else b.open(0);
    });
    top.root.position.copy(top.rest); top.root.position.y += e * 4 * 4.7; top.root.rotation.y = -.5 + e * .35;
    if (!still) { sv += (-sway * 26 - sv * 1.9 - clamp(w, -4, 4) * 1.6) * dt; sway += sv * dt; top.hang.rotation.z = sway + Math.sin(t * .9) * .035; top.hang.rotation.x = Math.sin(t * .7 + 1) * .05; top.tas.rotation.z = sway * .6; }
  }
  return { root, books, cap: top, height: y + 7, update };
}
