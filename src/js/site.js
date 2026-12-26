/* Shared by every page: navigation, the wordmark, picture wipes and sliders. */
import { $, $$, still, lang, flow, on, seen, fill } from './lib/dom.js';

const nav = $('#nav'), sheet = $('#sheet'), burger = $('.burger'), body = document.body;
if (nav && sheet) {
  let y = scrollY;
  const place = () => {
    const now = scrollY;
    nav.classList.toggle('is-stuck', now > 40); if (Math.abs(now - y) > 8) { nav.classList.toggle('is-away', now > y && now > 600); y = now; }
  };
  addEventListener('scroll', place, { passive: true }); place();
  const menu = (open) => { sheet.hidden = !open; body.classList.toggle('menu-open', open); document.documentElement.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); $('main').inert = open; const f = $('.foot'); if (f) f.inert = open; if (open && !still) $$('li,.sheet__end', sheet).forEach((e, i) => e.animate([{ opacity: 0, transform: `translateX(${2 * flow}rem)` }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 38, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); };
  on(burger, 'click', () => menu(sheet.hidden)); on(sheet, 'click', (e) => e.target.closest('a') && menu(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { menu(false); burger.focus(); } });
  matchMedia('(min-width:67.01rem)').addEventListener('change', (e) => e.matches && menu(false));
  on(nav, 'focusin', () => nav.classList.remove('is-away'));
}

/* the last three letters of webniw, turned round, spell win */
$$('[data-win]').forEach((b) => {
  const [n, i, w] = b.children, host = b.closest('a') || b.parentElement; let x;
  const flip = (go) => { x = [n.offsetWidth, i.offsetWidth, w.offsetWidth]; n.style.transform = go ? `translateX(${x[1] + x[2]}px)` : ''; i.style.transform = go ? `translateX(${x[2] - x[0]}px)` : ''; w.style.transform = go ? `translateX(${-(x[0] + x[1])}px)` : ''; };
  if (still) return;
  on(host, 'pointerenter', () => flip(true)); on(host, 'pointerleave', () => flip(false));
  if (host.classList.contains('foot__mark')) seen(host, () => { setTimeout(() => flip(true), 700); setTimeout(() => flip(false), 2600); }, { threshold: .7 });
});

$$('[data-wipe]').forEach((e) => seen(e.parentElement, () => e.classList.add('is-in'), { threshold: .12 }));
$$('.rng').forEach((r) => { fill(r); on(r, 'input', () => fill(r)); });
$$('[data-year]').forEach((e) => { e.textContent = Math.max(2026, new Date().getFullYear()); });
/* changing language keeps the question or the part of the page you were on */
const HUSH = 'webniw-language', hush = () => { try { sessionStorage.setItem(HUSH, '1'); } catch { /* a private window: it may ask again */ } };
$$('[data-lang]').forEach((a) => on(a, 'click', () => { hush(); a.href = a.pathname + location.search + location.hash; }));

/* on small screens the languages sit in the menu, so a visitor whose phone speaks one of them is offered the page in it, once per visit */
const mine = navigator.language.slice(0, 2), other = mine !== lang && $(`.foot [data-lang][lang="${mine}"]`), asked = () => { try { return sessionStorage.getItem(HUSH); } catch { return null; } };
if (other && !asked() && matchMedia('(max-width:80rem)').matches) setTimeout(() => {
  const o = document.createElement('div'); o.className = 'offer'; o.lang = mine; o.dir = mine === 'ar' ? 'rtl' : 'ltr';
  o.innerHTML = `<a class="btn btn--ink" href="${other.pathname}">${other.dataset.ask}</a><button type="button" aria-label="${other.dataset.shut}"></button>`;
  on($('a', o), 'click', hush); on($('button', o), 'click', () => { hush(); o.hidden = true; });
  (nav || body.firstElementChild).after(o); if (!still) o.animate([{ opacity: 0, transform: 'translateY(1.5rem)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
}, 1400);
