/* Shared by every page: the menu, things that come in when reached, and the language offer. */
import { $, $$, still, lang, on } from './lib/dom.js';
import { ending } from './lib/end.js';

const nav = $('#nav'), sheet = $('#sheet'), burger = $('.burger'), root = document.documentElement;
if (nav) { const place = () => nav.classList.toggle('is-stuck', scrollY > 8); addEventListener('scroll', place, { passive: true }); place(); }
if (sheet) {
  const menu = (open) => {
    sheet.hidden = !open; root.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    [$('main'), $('.foot')].forEach((e) => { if (e) e.inert = open; });
    if (open && !still) $$('li,.sheet__end', sheet).forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(1rem)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  };
  on(burger, 'click', () => menu(sheet.hidden)); on(sheet, 'click', (e) => e.target.closest('a') && menu(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { menu(false); burger.focus(); } });
  matchMedia('(min-width:60.01rem)').addEventListener('change', (e) => e.matches && menu(false));
}

/* data-in: comes in once. data-live: its loops only run while it is on screen */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('[data-in]').forEach((e) => io.observe(e));
const live = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)), { threshold: .1 });
$$('[data-live]').forEach((e) => live.observe(e));

ending();
$$('[data-year]').forEach((e) => { e.textContent = Math.max(2026, new Date().getFullYear()); });

/* changing language keeps the question or the part of the page you were on */
const HUSH = 'webniw-language', hush = () => { try { sessionStorage.setItem(HUSH, '1'); } catch { /* a private window: it may ask again */ } };
$$('[data-lang]').forEach((a) => on(a, 'click', () => { hush(); a.href = a.pathname + location.search + location.hash; }));

/* on small screens the languages sit in the menu, so a visitor whose phone speaks the other one is offered the page in it, once per visit */
const mine = navigator.language.slice(0, 2), other = mine !== lang && $(`.foot [data-lang][lang="${mine}"]`), asked = () => { try { return sessionStorage.getItem(HUSH); } catch { return null; } };
if (other && !asked() && matchMedia('(max-width:60rem)').matches) setTimeout(() => {
  const o = document.createElement('div'); o.className = 'offer'; o.lang = mine;
  o.innerHTML = `<a class="btn" href="${other.pathname}">${other.dataset.ask}</a><button type="button" aria-label="${other.dataset.shut}"></button>`;
  on($('a', o), 'click', hush); on($('button', o), 'click', () => { hush(); o.hidden = true; });
  const past = () => o.classList.toggle('is-past', scrollY > innerHeight * .35); addEventListener('scroll', past, { passive: true }); past();
  (nav || document.body.firstElementChild).after(o); if (!still) o.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
}, 2500);
