/* A certificate on heavy paper with a foil seal and ribbon. The paper is a drawing, so any name can go on it. */
import { Group, Mesh, PlaneGeometry, MeshPhysicalMaterial, CanvasTexture, SRGBColorSpace, DoubleSide, Shape, Path, ExtrudeGeometry, TorusGeometry, CylinderGeometry, BufferAttribute } from 'three';

export function drawCertificate(c, { name = 'Salma Idrissi', title = 'Certificate', line = 'has completed', course = 'Mechanical Watchmaking, Level 1', left = 'Atelier Academy', right = '26 December 2026', tone = '#16307a', sample = true } = {}) {
  const W = c.width, H = c.height, g = c.getContext('2d'), u = W / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); g.scale(u, u); const h = H / u;
  // guilloche border
  g.strokeStyle = tone; g.lineWidth = .8; const wave = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 2), a = Math.atan2(y1 - y0, x1 - x0); for (let k = 0; k < 5; k++) { g.beginPath(); for (let i = 0; i <= n; i++) { const s = i / n * L, o = Math.sin(s / L * Math.PI * 2 * Math.round(L / 46) + k * 1.256) * 13; const x = x0 + Math.cos(a) * s - Math.sin(a) * o, y = y0 + Math.sin(a) * s + Math.cos(a) * o; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } };
  const m = 46; g.globalAlpha = .75; wave(m, m, 1000 - m, m); wave(1000 - m, m, 1000 - m, h - m); wave(1000 - m, h - m, m, h - m); wave(m, h - m, m, m); g.globalAlpha = 1; g.lineWidth = 1.4; g.strokeRect(m + 24, m + 24, 1000 - 2 * m - 48, h - 2 * m - 48);
  g.fillStyle = '#1c1420'; g.textAlign = 'center'; const T = (t, y, s, wt = 500, f = 'Ysabeau', col) => { g.fillStyle = col || '#1c1420'; let z = s; do { g.font = `${wt} ${z}px "${f}", Georgia, serif`; z -= 2; } while (g.measureText(t).width > 800 && z > 20); g.fillText(t, 500, y); };
  T(title, h * .27, 84, 480, 'Ysabeau', tone); T(name, h * .455, 92, 560); g.fillStyle = tone; g.globalAlpha = .5; g.fillRect(260, h * .492, 480, 1.4); g.globalAlpha = 1; T(line, h * .555, 30, 420); T(course, h * .635, 42, 560);
  g.font = '500 24px "Ysabeau", Georgia, serif'; g.fillStyle = '#1c1420'; g.fillText(left, 240, h * .845); g.fillText(right, 760, h * .845); g.globalAlpha = .4; g.fillRect(140, h * .80, 200, 1.4); g.fillRect(660, h * .80, 200, 1.4); g.globalAlpha = 1;
  if (sample) { g.font = '600 17px "Mona Sans", sans-serif'; g.fillStyle = tone; g.fillText('Sample', 500, h - m - 38); }
}

export function createDiploma({ width = 1.0, ratio = .72, bend = .10, tone = '#16307a', ribbon = '#a3082f', text = {} } = {}) {
  const root = new Group(), h = width * ratio, c = document.createElement('canvas'); c.width = 1600; c.height = Math.round(1600 * ratio); const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8;
  const draw = (t) => { drawCertificate(c, { tone, ...text, ...t }); tex.needsUpdate = true; }; draw(); document.fonts?.load('500 40px "Ysabeau"').then(() => draw());
  const curve = (x, y) => bend * Math.pow(x / (width / 2), 2) * .5 + bend * .35 * Math.pow(Math.max(0, (x / width + y / h) - .55), 2) * 3;
  const g = new PlaneGeometry(width, h, 48, 36), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, curve(p.getX(i), p.getY(i))); g.computeVertexNormals();
  const paper = new Mesh(g, new MeshPhysicalMaterial({ map: tex, roughness: .72, side: DoubleSide, sheen: .2 })); paper.castShadow = true; root.add(paper);
  /* foil seal */
  const seal = new Group(), r = width * .072, gold = new MeshPhysicalMaterial({ color: '#dca548', metalness: 1, roughness: .24 }), s = new Shape(), n = 36; for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, q = r * (i & 1 ? 1 : .925); i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  const star = new Mesh(new ExtrudeGeometry(s, { depth: r * .05, bevelEnabled: true, bevelThickness: r * .05, bevelSize: r * .05, bevelSegments: 2 }), gold); seal.add(star);
  [.78, .70, .44].forEach((k) => { const t = new Mesh(new TorusGeometry(r * k, r * .022, 10, 72), gold); t.position.z = r * .12; seal.add(t); });
  const leafs = 30; for (let i = 0; i < leafs; i++) { const a = i / leafs * Math.PI * 2, b = new Mesh(new CylinderGeometry(r * .014, r * .014, r * .2, 6), gold); b.position.set(Math.cos(a) * r * .57, Math.sin(a) * r * .57, r * .12); b.rotation.z = a - Math.PI / 2 + .5; seal.add(b); }
  const rib = new MeshPhysicalMaterial({ color: ribbon, roughness: .42, side: DoubleSide, sheen: 1, sheenColor: ribbon, sheenRoughness: .4 });
  [[-.26, .16], [.24, -.14]].forEach(([a, x]) => { const L = r * 3.0, q = new PlaneGeometry(r * .62, L, 2, 24), v = q.attributes.position; for (let i = 0; i < v.count; i++) { const k = .5 - v.getY(i) / L, e = Math.abs(v.getX(i)) / (r * .31); v.setZ(i, Math.sin(k * 5) * r * .07 + k * r * .12); if (k > .99) v.setY(i, v.getY(i) + (1 - e) * r * .26); } q.translate(0, -L / 2 - r * .2, 0); q.computeVertexNormals(); const m = new Mesh(q, rib); m.rotation.z = a; m.position.set(-x * r, 0, -r * .02); m.castShadow = true; seal.add(m); });
  seal.position.set(0, -h * .30, curve(0, 0) + .004); root.add(seal);
  return { root, seal, draw, canvas: c };
}
