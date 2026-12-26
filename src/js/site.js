/* Shared by every page: navigation, the wordmark, picture wipes and sliders. */
import { $, $$, still, flow, on, seen, fill } from './lib/dom.js';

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
$$('[data-lang]').forEach((a) => on(a, 'click', () => { a.href = a.pathname + location.search + location.hash; }));
