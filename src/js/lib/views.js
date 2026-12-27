/* the example websites: several views in one page. The address keeps the view after the # sign, so links, back and reload all work */
import { $, $$, still, lang, on } from './dom.js';
export const picture = (n, alt = '', w = 1200, h = 1500) => `<picture><source srcset="/assets/img/${n}.avif" type="image/avif"><img src="/assets/img/${n}.webp" alt="${alt}" width="${w}" height="${h}"></picture>`;
export const load = (k, d) => { try { return JSON.parse(sessionStorage.getItem(k)) ?? d; } catch { return d; } };
export const save = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* a private window: it forgets */ } };
export const date = (d, o) => d.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', o);
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
export function views(change) {
  const all = $$('.v'), at = () => { const [id, what] = location.hash.slice(1).split('/'); return all.some((v) => v.id === id) ? [id, what] : [all[0].id]; };
  function show(first) {
    const [id, what] = at(), v = $(`#${id}`), swap = () => {
      change?.(id, what); all.forEach((x) => x.classList.toggle('is-on', x === v)); document.body.dataset.v = id; $$('[data-to]').forEach((a) => (a.dataset.to === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
      $$('[data-in]', v).forEach((e) => io.observe(e)); scrollTo({ top: 0, behavior: 'instant' }); if (!first) { const h = $('h1,h2', v); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    };
    if (first || still || !document.startViewTransition) swap(); else { const t = document.startViewTransition(swap); [t.ready, t.finished].forEach((x) => x.catch(() => { /* cut short by a resize or a second click */ })); }
  }
  on(window, 'hashchange', () => show(false)); show(true);
  /* a link to the view that is already open goes back to its top */
  on(document, 'click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' }); });
}
