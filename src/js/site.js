/* Shared by every page: the menu, titles, things that come in when reached, the word beside the pointer, and the language offer. */
import { $, $$, still, lang, on, html } from './lib/dom.js';
import { ending } from './lib/end.js';
import { onScroll } from './lib/scroll.js';
import { titles } from './lib/titles.js';

const nav = $('#nav'), sheet = $('#sheet'), burger = $('.burger'), root = document.documentElement, main = $('main');
if (nav) {
  /* the menu takes the tone of the section under it, and leaves while someone reads on */
  const tones = $$('main > *').filter((s) => !s.matches('.open,script')); let was = scrollY, turn = scrollY;
  onScroll(() => {
    const y = scrollY, down = y > was; if (down !== (was > turn)) turn = was; was = y;
    nav.classList.toggle('is-stuck', y > 8); if (Math.abs(y - turn) > 24 || y < 60) nav.classList.toggle('is-away', down && y > 90 && !root.classList.contains('menu-open'));
    const under = tones.find((s) => { const r = s.getBoundingClientRect(); return r.top <= 36 && r.bottom > 36; }); nav.dataset.on = under?.dataset.tone || (under ? 'light' : nav.dataset.on || (y < 60 ? $('main > *')?.dataset.tone || 'light' : 'light'));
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

/* the calm sentences light up word by word: each word knows its place */
$$('.calm p').forEach((p) => { if (p.children.length) return; const w = p.textContent.trim().split(/[ \n\t]+/); p.innerHTML = w.map((x, i) => `<span class="lit" style="--k:${(i / w.length).toFixed(2)}">${html(x)}</span>`).join(' '); });
titles();
/* data-in: comes in once. data-live: its loops only run while it is on screen */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('[data-in]').forEach((e) => io.observe(e));
const live = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)), { threshold: .1 });
$$('[data-live]').forEach((e) => live.observe(e));

/* with a mouse, things that can be dragged or opened say so beside the pointer */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && $('[data-cue]')) {
  const c = document.createElement('i'); c.className = 'cue'; c.setAttribute('aria-hidden', 'true'); document.body.append(c); let x = 0, y = 0, X = 0, Y = 0, on1 = false, ticking = false;
  const step = () => { X += (x - X) * (still ? 1 : .2); Y += (y - Y) * (still ? 1 : .2); c.style.transform = `translate(${X}px,${Y}px) translate(-50%,-50%)`; ticking = on1 || Math.abs(x - X) > .5; if (ticking) requestAnimationFrame(step); };
  on(document, 'pointermove', (e) => {
    if (e.pointerType !== 'mouse') return; x = e.clientX + 46; y = e.clientY + 46; const z = e.target.closest?.('[data-cue]'), show = !!z && z.dataset.cue && !e.target.closest('a:not([data-cue]),button:not([data-cue]),input,.no-cue');
    if (show && c.textContent !== z.dataset.cue) c.textContent = z.dataset.cue; if (show && !on1) { X = x; Y = y; } on1 = show; c.classList.toggle('is-on', show); c.classList.toggle('is-held', e.buttons === 1); if (!ticking) { ticking = true; requestAnimationFrame(step); }
  }, { passive: true }); on(root, 'pointerleave', () => { on1 = false; c.classList.remove('is-on'); });
}

/* a panel, or the door to an example, grows into the page it opens */
$$('.pan,.demo a').forEach((a) => on(a, 'click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button || still) return; $('img', a).style.viewTransitionName = 'hero'; try { sessionStorage.setItem('webniw-grow', '1'); } catch { /* a private window: silk instead */ } }));
on(window, 'pageshow', () => $$('.pan img,.demo img').forEach((i) => { i.style.viewTransitionName = ''; }));

ending();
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
