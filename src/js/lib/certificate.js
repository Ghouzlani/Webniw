/* A certificate, drawn on a canvas. Any name can go on it, and it needs no 3D. */
export function drawCertificate(c, { name = 'Salma Idrissi', title = 'Certificate', line = 'has completed', course = 'English, Level B1', left = 'Bennis Academy', right = '26 December 2026', tone = '#16307a', sample = true } = {}) {
  const W = c.width, H = c.height, g = c.getContext('2d'), u = W / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); g.scale(u, u); const h = H / u;
  // guilloche border
  g.strokeStyle = tone; g.lineWidth = .8; const wave = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 2), a = Math.atan2(y1 - y0, x1 - x0); for (let k = 0; k < 5; k++) { g.beginPath(); for (let i = 0; i <= n; i++) { const s = i / n * L, o = Math.sin(s / L * Math.PI * 2 * Math.round(L / 46) + k * 1.256) * 13; const x = x0 + Math.cos(a) * s - Math.sin(a) * o, y = y0 + Math.sin(a) * s + Math.cos(a) * o; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } };
  const m = 46; g.globalAlpha = .75; wave(m, m, 1000 - m, m); wave(1000 - m, m, 1000 - m, h - m); wave(1000 - m, h - m, m, h - m); wave(m, h - m, m, m); g.globalAlpha = 1; g.lineWidth = 1.4; g.strokeRect(m + 24, m + 24, 1000 - 2 * m - 48, h - 2 * m - 48);
  g.fillStyle = '#1c1420'; g.textAlign = 'center'; const T = (t, y, s, wt = 500, f = 'Ysabeau', col) => { g.fillStyle = col || '#1c1420'; let z = s; do { g.font = `${wt} ${z}px "${f}", Georgia, serif`; z -= 2; } while (g.measureText(t).width > 800 && z > 20); g.fillText(t, 500, y); };
  T(title, h * .27, 84, 480, 'Ysabeau', tone); T(name, h * .455, 92, 560); g.fillStyle = tone; g.globalAlpha = .5; g.fillRect(260, h * .492, 480, 1.4); g.globalAlpha = 1; T(line, h * .555, 30, 420); T(course, h * .635, 42, 560);
  g.font = '500 24px "Ysabeau", Georgia, serif'; g.fillStyle = '#1c1420'; g.fillText(left, 240, h * .845); g.fillText(right, 760, h * .845); g.globalAlpha = .4; g.fillRect(140, h * .80, 200, 1.4); g.fillRect(660, h * .80, 200, 1.4); g.globalAlpha = 1;
  if (sample) { g.font = '600 17px "Mona Sans", sans-serif'; g.fillStyle = tone; g.fillText('Sample', 500, h - m - 38); }
}
