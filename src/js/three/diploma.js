/* A certificate on heavy paper with a foil seal and ribbon. The paper is a drawing, so any name can go on it. */
import { Group, Mesh, PlaneGeometry, MeshPhysicalMaterial, CanvasTexture, SRGBColorSpace, DoubleSide, Shape, Path, ExtrudeGeometry, TorusGeometry, CylinderGeometry, BufferAttribute } from 'three';
import { face } from '../lib/dom.js';
import { drawCertificate } from '../lib/certificate.js';

export function createDiploma({ width = 1.0, ratio = .72, bend = .10, tone = '#16307a', ribbon = '#a3082f', text = {} } = {}) {
  const root = new Group(), h = width * ratio, c = document.createElement('canvas'); c.width = 1600; c.height = Math.round(1600 * ratio); const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8;
  const draw = (t) => { drawCertificate(c, { tone, ...text, ...t }); tex.needsUpdate = true; }; draw(); face('500 40px "Ysabeau"').then(() => draw());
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
