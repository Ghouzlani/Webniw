import { Group, MeshPhysicalMaterial, CanvasTexture, RepeatWrapping } from 'three';
import { loadGLB } from './studio.js';

/* pebbled leather, drawn once: cells with soft creases between them */
function grain() {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), pts = [], K = 15; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) pts.push([(i + .15 + rnd() * .7) / K, (j + .15 + rnd() * .7) / K]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, ci = Math.floor(u * K), cj = Math.floor(v * K); let a = 9, b = 9;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const p = pts[((cj + dj + K) % K) * K + ((ci + di + K) % K)]; let dx = Math.abs(p[0] - u), dy = Math.abs(p[1] - v); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const d = Math.hypot(dx, dy) * K; if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    const k = Math.min(1, (b - a) / .34), h = 60 + 170 * Math.pow(k, .5) * (1 - a * .25), i = (y * n + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = h; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}

export const LEATHER = {
  ruby: ['Ruby', '#8e0a28', '#3a0410', '#e8c9a0'], saffron: ['Saffron', '#d4860f', '#5a3405', '#fff1d8'], ink: ['Ink', '#16181f', '#07080b', '#9aa0ad'],
  bottle: ['Bottle', '#0d4a3f', '#04201b', '#d9c79a'], bone: ['Bone', '#d9d0c2', '#8a7f70', '#a08b6d']
};
export async function createBag({ base = '/assets/3d/', color = 'saffron' } = {}) {
  const glb = await loadGLB(`${base}bag.glb`), root = new Group(), tex = grain(); tex.repeat.set(1.5, 1.5);
  const M = {
    leather: new MeshPhysicalMaterial({ roughness: .52, vertexColors: true, bumpMap: tex, bumpScale: 2.6, clearcoat: .22, clearcoatRoughness: .42, sheen: .25, sheenRoughness: .5 }),
    edge: new MeshPhysicalMaterial({ roughness: .5, vertexColors: true }), metal: new MeshPhysicalMaterial({ color: '#f0bd66', metalness: 1, roughness: .2, vertexColors: true }), thread: new MeshPhysicalMaterial({ roughness: .75, vertexColors: true })
  };
  glb.scene.traverse((o) => { if (o.isMesh) { const n = (o.name + ' ' + (o.parent?.name || '') + ' ' + o.material.name).match(/leather|edge|metal|thread/)[0]; o.material = M[n]; o.castShadow = true; } });
  root.add(glb.scene);
  const paint = (k) => { const [, a, b, c] = LEATHER[k]; M.leather.color.set(a); M.leather.sheenColor?.set(a); M.edge.color.set(b); M.thread.color.set(c); }; paint(color);
  return { root, M, paint };
}
