export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* the language of the page, and the way it is read: 1 to the right, -1 to the left */
/* a picture with words in it has its own copy in each language (build.mjs lists them) */
export const pic = (n) => `/assets/img/${n}${TRANSLATED.includes(n) ? `.${lang}` : ''}.webp`;
export const lang = document.documentElement.lang || 'en', rtl = document.documentElement.dir === 'rtl', flow = rtl ? -1 : 1;
/* wait for a font before drawing with it; Arabic letters come from Alexandria */
export const face = (f) => Promise.all([document.fonts.load(f), rtl && document.fonts.load(f.replace(/"[^"]+"/, '"Alexandria"'), 'ع')]);
export const num = (n) => (lang === 'en' ? n.toLocaleString('en-US') : n.toLocaleString('en-US').replaceAll(',', '\u00a0'));
export const day = (d) => d.toLocaleDateString({ fr: 'fr-FR', ar: 'ar-MA' }[lang] || 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const on = (el, ev, fn, o) => (el && el.addEventListener(ev, fn, o), el);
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
