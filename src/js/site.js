/* Shared by every page: the menu, the passage between sections, titles, things that come in when reached, and the language offer. */
import { $, $$, still, lang, on, html } from './lib/dom.js';
import { film, onScroll } from './lib/scroll.js';
import './lib/film.js';
import { titles } from './lib/titles.js';

const nav = $('#nav'), sheet = $('#sheet'), burger = $('.burger'), root = document.documentElement, main = $('main');
if (nav) {
  /* the menu takes the tone of the section under it, and leaves while someone reads on */
  const tones = $$('#film > section, main > section'); const small = matchMedia('(max-width:60rem)'); let was = scrollY, turn = scrollY;
  onScroll(() => {
    const y = scrollY, down = y > was; if (down !== (was > turn)) turn = was; was = y;
    nav.classList.toggle('is-over', film.on && film.now?.over > 0); nav.classList.toggle('is-stuck', film.on ? film.now !== tones[0] : y > 8); if (film.on || Math.abs(y - turn) > 24 || y < 60) nav.classList.toggle('is-away', !film.on && down && y > 90 && !root.classList.contains('menu-open'));
    const under = film.on ? film.now : tones.find((s) => { const r = s.getBoundingClientRect(); return r.top <= 36 && r.bottom > 36; }); nav.dataset.on = (small.matches && under?.dataset.toneS) || under?.dataset.tone || (under ? 'light' : nav.dataset.on || (y < 60 ? $('main > *')?.dataset.tone || 'light' : 'light'));
  });
  on(nav, 'focusin', () => nav.classList.remove('is-away'));
}
if (sheet) {
  const menu = (open) => {
    sheet.hidden = !open; root.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    [main, $('.foot')].forEach((e) => { if (e) e.inert = open; });
    if (open && !still) { sheet.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], { duration: 700, easing: 'cubic-bezier(.65,.02,.25,1)' }); $$('li,.sheet__end', sheet).forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(2rem)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 180 + i * 55, easing: 'cubic-bezier(.19,1,.22,1)', fill: 'backwards' })); }
  };
  on(burger, 'click', () => menu(sheet.hidden)); on(sheet, 'click', (e) => e.target.closest('a') && menu(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { menu(false); burger.focus(); } });
  matchMedia('(min-width:60.01rem)').addEventListener('change', (e) => e.matches && menu(false));
}

titles();
/* data-in: comes in once. data-live: its loops only run while it is on screen */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('[data-in]').forEach((e) => (film.on && e.closest('#film')) || io.observe(e));
const live = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)), { threshold: .1 });
$$('[data-live]').forEach((e) => live.observe(e));

/* a panel, or the door to an example, grows into the page it opens */
$$('.pan,.demo a').forEach((a) => on(a, 'click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button || still) return; $('img', a).style.viewTransitionName = 'hero'; try { sessionStorage.setItem('webniw-grow', '1'); } catch { /* a private window: silk instead */ } }));
on(window, 'pageshow', () => $$('.pan img,.demo img').forEach((i) => { i.style.viewTransitionName = ''; }));

$$('[data-year]').forEach((e) => { e.textContent = Math.max(2026, new Date().getFullYear()); });

const HUSH = 'webniw-language', hush = () => { try { sessionStorage.setItem(HUSH, '1'); } catch { /* a private window: it may ask again */ } };
$$('[data-lang]').forEach((a) => on(a, 'click', () => { hush(); a.href = a.pathname + location.search + location.hash; }));

/* on small screens the languages sit in the menu, so a visitor whose phone speaks the other one is offered the page in it, once per visit */
const mine = navigator.language.slice(0, 2), other = mine !== lang && $(`.foot [data-lang][lang="${mine}"]`), asked = () => { try { return sessionStorage.getItem(HUSH); } catch { return null; } };
if (other && !asked() && matchMedia('(max-width:60rem)').matches) setTimeout(() => {
  const o = document.createElement('div'); o.className = 'offer'; o.lang = mine;
  o.innerHTML = `<a class="btn" href="${other.pathname}">${other.dataset.ask}</a><button type="button" aria-label="${other.dataset.shut}"></button>`;
  on($('a', o), 'click', hush); on($('button', o), 'click', () => { hush(); o.hidden = true; });
  onScroll(() => o.classList.toggle('is-past', scrollY > innerHeight * .35));
  (nav || document.body.firstElementChild).after(o); if (!still) o.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
}, 3200);
