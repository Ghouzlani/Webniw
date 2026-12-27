export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* the language of the page */
export const lang = document.documentElement.lang || 'en';
export const num = (n) => (lang === 'en' ? n.toLocaleString('en-US') : n.toLocaleString('en-US').replaceAll(',', '\u00a0'));
export const day = (d) => d.toLocaleDateString({ fr: 'fr-FR' }[lang] || 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const on = (el, ev, fn, o) => (el && el.addEventListener(ev, fn, o), el);
/* someone really takes hold of it: a mouse press or a finger moving sideways, not a finger scrolling the page */
export const grab = (el, fn) => { let x = 0, y = 0; on(el, 'pointerdown', (e) => e.pointerType === 'mouse' && fn()); on(el, 'touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true }); on(el, 'touchmove', (e) => { const t = e.touches[0]; if (Math.abs(t.clientX - x) > 8 && Math.abs(t.clientX - x) > Math.abs(t.clientY - y)) fn(); }, { passive: true }); };
export const seen = (el, fn, o = { threshold: .25 }) => { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, o); io.observe(el); };
export const press = (group, b) => $$('button', group).forEach((o) => o.setAttribute(o.hasAttribute('aria-selected') ? 'aria-selected' : 'aria-pressed', o === b));
export const fill = (r) => r.style.setProperty('--v', ((r.value - r.min) / (r.max - r.min)) * 100 + '%');
export const html = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
/* small FLIP helper: measure, change, glide */
export function flip(els, change, { duration = 650, easing = 'cubic-bezier(.2,.8,.2,1)', stagger = 0 } = {}) {
  const a = els.map((e) => e.getBoundingClientRect()); change(); if (still) return;
  els.forEach((e, i) => { const b = e.getBoundingClientRect(); if (!a[i].width || !b.width) return; e.animate([{ transformOrigin: '0 0', transform: `translate(${a[i].left - b.left}px,${a[i].top - b.top}px) scale(${a[i].width / b.width},${a[i].height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration, easing, delay: i * stagger, fill: 'backwards' }); });
}
