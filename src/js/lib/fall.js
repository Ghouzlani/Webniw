/* Flour that keeps falling over the photograph, only while someone is looking at it */
import { $$, still } from './dom.js';
export function fall(root = document) {
  if (still) return;
  for (const s of $$('.scene--fall', root)) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), N = innerWidth < 700 ? 70 : 150; c.className = 'fall'; s.querySelector('.scene__bg').after(c); let on = false, seen = false, last = 0, W = 0, H = 0;
    const P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), z: .25 + Math.random() ** 2 * .9, s: Math.random() * 6.3 }));
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = s.clientWidth; H = s.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
    const step = (t) => { if (!on) return; requestAnimationFrame(step); const dt = Math.min(50, t - last) / 1000; last = t; if (W !== s.clientWidth || H !== s.clientHeight) size(); g.clearRect(0, 0, W, H); g.fillStyle = '#fffaf0';
      for (const p of P) { p.y += dt * (.05 + p.z * .11); if (p.y > .86) { p.y = -.03; p.x = Math.random(); } const wide = .13 + p.y * .2, x = (W < 700 ? .5 : .6) + (p.x - .5) * 2 * wide + Math.sin(t / 1700 + p.s) * .006; g.globalAlpha = (.2 + p.z * .55) * Math.min(1, (.86 - p.y) * 5, (p.y + .03) * 8); g.beginPath(); g.arc(x * W, p.y * H, .5 + p.z * 1.7, 0, 6.3); g.fill(); } };
    const check = () => { const now = seen && s.classList.contains('is-on'); if (now && !on) { on = true; requestAnimationFrame((t) => { last = t; step(t); }); } else on = now; };
    new MutationObserver(check).observe(s, { attributeFilter: ['class'] }); new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; check(); }).observe(s);
  }
}
