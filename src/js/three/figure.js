/* The adjustable figure. Sizes go in as centimetres; a small matrix turns them into morph weights,
   so moving one tape leaves the others where they were. */
import { Group, MeshPhysicalMaterial, Mesh, Vector3, CatmullRomCurve3, BufferGeometry, BufferAttribute, MeshBasicMaterial, DoubleSide } from 'three';
import { loadGLB } from './studio.js';

function inverse(m) {
  const n = m.length, a = m.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => +(i === j))]);
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r; [a[i], a[p]] = [a[p], a[i]];
    const d = a[i][i]; for (let j = 0; j < 2 * n; j++) a[i][j] /= d;
    for (let r = 0; r < n; r++) if (r !== i) { const f = a[r][i]; if (f) for (let j = 0; j < 2 * n; j++) a[r][j] -= f * a[i][j]; }
  }
  return a.map((r) => r.slice(n));
}

export const SKIN = { ivory: '#e2c3b0', sand: '#cba083', honey: '#a97b5c', bronze: '#7c5341', umber: '#583a2e', ebony: '#3a2722' };
export const HAIR = { black: '#120c0c', brown: '#3a2016', chestnut: '#6a3118', copper: '#9c4519', blonde: '#c79b5f', silver: '#b9bcc4' };

export async function createFigure(sex = 'female', { base = '/assets/3d/', skin = SKIN.honey, hair = HAIR.black, suit = '#2b0814', tape = '#ffffff' } = {}) {
  const [glb, info] = await Promise.all([loadGLB(`${base}figure-${sex}.glb`), fetch(`${base}figure-${sex}.json`).then((r) => r.json())]);
  const root = new Group(), inv = inverse(info.jac), M = {
    skin: new MeshPhysicalMaterial({ color: skin, roughness: .48, vertexColors: true, sheen: .35, sheenRoughness: .55, sheenColor: '#ffe0d2', clearcoat: .10, clearcoatRoughness: .45 }),
    suit: new MeshPhysicalMaterial({ color: suit, roughness: .34, vertexColors: true, sheen: 1, sheenRoughness: .35, sheenColor: suit, side: DoubleSide }),
    hair: new MeshPhysicalMaterial({ color: hair, roughness: .34, vertexColors: true, sheen: .6, sheenRoughness: .3, sheenColor: hair, clearcoat: .25, clearcoatRoughness: .35 })
  };
  const meshes = []; glb.scene.updateMatrixWorld(true);
  glb.scene.traverse((o) => { if (o.isMesh) { const n = (o.name + ' ' + (o.parent?.name || '')).match(/skin|suit|hair/)?.[0] || o.material.name; o.material = M[n]; o.frustumCulled = false; o.castShadow = true; meshes.push(o); } });
  root.add(glb.scene);
  const w = info.keys.map(() => 0), sizes = Object.fromEntries(info.keys.map((k, i) => [k, info.start[i]]));
  const mix = (p, m) => { const o = [p[0], p[1], p[2]]; m.forEach((d, i) => { o[0] += d[0] * w[i]; o[1] += d[1] * w[i]; o[2] += d[2] * w[i]; }); return o; };

  /* measuring tapes: a flat ribbon that follows the body */
  const bands = {}, tapeMat = new MeshBasicMaterial({ color: tape, side: DoubleSide, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -500 }), SEG = 96;
  for (const k of ['bust', 'waist', 'hips']) {
    const g = new BufferGeometry(), pos = new Float32Array((SEG + 1) * 6), idx = []; for (let i = 0; i < SEG; i++) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    g.setAttribute('position', new BufferAttribute(pos, 3)); g.setIndex(idx); const m = new Mesh(g, tapeMat); m.frustumCulled = false; root.add(m); bands[k] = { g, pos, m, right: new Vector3(), left: new Vector3() };
  }
  function layTapes() {
    for (const k in bands) {
      const b = bands[k], t = info.tapes[k], pts = t.p.map((p, i) => new Vector3(...mix(p, t.m.map((m) => m[i])))); pts.pop();
      const c = pts.reduce((a, p) => a.add(p), new Vector3()).divideScalar(pts.length); // a tape lies in one plane: fit it, then keep it just off the cloth
      let xx = 1e-6, zz = 1e-6, xz = 0, xy = 0, zy = 0; pts.forEach((p) => { const x = p.x - c.x, y = p.y - c.y, z = p.z - c.z; xx += x * x; zz += z * z; xz += x * z; xy += x * y; zy += z * y; });
      const D = xx * zz - xz * xz, a = (xy * zz - zy * xz) / D, b2 = (zy * xx - xy * xz) / D;
      pts.forEach((p) => { p.y = c.y + a * (p.x - c.x) + b2 * (p.z - c.z); const d = p.clone().sub(c); d.y = 0; p.add(d.normalize().multiplyScalar(.010)); });
      const curve = new CatmullRomCurve3(pts, true, 'centripetal'); let R = -9, L = 9;
      for (let i = 0; i <= SEG; i++) { const p = curve.getPointAt((i % SEG) / SEG), j = i * 6; b.pos[j] = b.pos[j + 3] = p.x; b.pos[j + 1] = p.y - .0045; b.pos[j + 4] = p.y + .0045; b.pos[j + 2] = b.pos[j + 5] = p.z; if (p.x > R) { R = p.x; b.right.copy(p); } if (p.x < L) { L = p.x; b.left.copy(p); } }
      b.g.attributes.position.needsUpdate = true; b.centre = c;
    }
  }
  function apply() { meshes.forEach((m) => { for (let i = 0; i < w.length; i++) m.morphTargetInfluences[i] = w[i]; }); layTapes(); }
  function set(next) {
    Object.assign(sizes, next); const d = info.keys.map((k, i) => sizes[k] - info.start[i]); inv.forEach((r, i) => { w[i] = r.reduce((a, x, j) => a + x * d[j], 0); }); apply();
  }
  const point = (k) => { const p = info.points[k]; return new Vector3(...mix(p.p, p.m)); };
  apply();
  return { root, sex, sizes, start: Object.fromEntries(info.keys.map((k, i) => [k, info.start[i]])), set, bands, point, M, tapeMat, crown: () => sizes.height / 100 * (info.crown / (info.start[0] / 100)) };
}
