/* Every page is a film. Its sections share one screen, and scrolling plays the passage from one to the next.
   One turn of the wheel, one swipe or one key moves on by one picture. On very short screens, with reduced motion or without JavaScript the sections simply follow each other.
   data-pass: how a section arrives. data-beats: how many pictures it has of its own. */
import { $, $$, on, still } from './dom.js';
import { film, onScroll } from './scroll.js';
import { rise, lettering } from './titles.js';

const root = document.documentElement, main = $('main'), box = $('#film'), acts = box ? $$(':scope > section', box) : [];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
let total = 0, svh, shade, ribbon, last = -1;

/* ---------- the passages. a leaves, b arrives, t goes from 0 to 1 ---------- */
const PROPS = ['clipPath', 'scale', 'translate'], clean = (e) => { PROPS.forEach((p) => { e.style[p] = ''; }); e.style.removeProperty('--z'); e.classList.remove('is-mid'); };
const PASS = {
  /* the next picture opens like a pair of doors, and settles */
  gate(a, b, t) { b.style.clipPath = `inset(${mix(34, 0, t)}% ${mix(50, 0, t)}%)`; b.style.setProperty('--z', mix(1.34, 1, t)); a.style.scale = mix(1, 1.09, t); return .72 * t; },
  /* the next picture rises like a curtain while this one leaves upwards, more slowly */
  lift(a, b, t) { b.style.clipPath = `inset(${(1 - t) * 100}% 0 0)`; b.style.setProperty('--z', mix(1.22, 1, t)); a.style.translate = `0 ${-16 * t}%`; return .5 * t; },
  /* silk crosses the screen and uncovers what comes next */
  silk(a, b, t, W) { const w = clamp(W * (W < 700 ? .62 : .4), 230, 820), x = mix(W + w / 2, -w / 2, t); b.style.clipPath = `inset(0 0 0 ${Math.max(0, x)}px)`; b.style.setProperty('--z', mix(1.16, 1, t)); a.style.translate = `${-7 * t}% 0`; ribbon.style.width = `${w}px`; ribbon.style.transform = `translateX(${mix(W, -w, t)}px) scaleX(${mix(1.12, .92, t)})`; return .3 * t; },
  /* tall panels close over the picture, one after the other, from above and from below */
  panels(a, b, t) { b.classList.add('is-mid'); const p = $$('.pan', b), n = p.length; p.forEach((x, k) => { const e = clamp(t * 1.9 - k * .9 / (n - 1)), s = e * e * (3 - 2 * e); x.style.clipPath = e >= 1 ? '' : `inset(${k % 2 ? `0 0 ${(1 - s) * 100}%` : `${(1 - s) * 100}% 0 0`})`; }); a.style.scale = mix(1, 1.07, t); return .6 * t; },
};
const tidy = (b) => { clean(b); $$('.pan', b).forEach((x) => { x.style.clipPath = ''; }); };

/* ---------- arriving and leaving ---------- */
function enter(a) { if (a.inside) return; a.inside = true; a.classList.add('is-in'); lettering.then(() => { if (!a.inside) return; $$('.rise', a).forEach(rise); $$('[data-in]', a).forEach((e) => e.classList.add('on')); }); ahead(acts[acts.indexOf(a) + 1]); }
function leave(a) { if (!a.inside) return; a.inside = false; a.classList.remove('is-in'); $$('.rise', a).forEach((e) => e.classList.remove('is-up')); $$('[data-in]', a).forEach((e) => e.classList.remove('on')); }
/* the pictures of the next section get ready while this one is being looked at */
const ahead = (a) => a && (document.readyState === 'complete' ? (f) => setTimeout(f, 300) : (f) => addEventListener('load', () => setTimeout(f, 300), { once: true }))(() => { a.dispatchEvent(new Event('ahead')); $$('img[loading=lazy]', a).forEach((i) => { if (!i.closest('.scene:not(.is-on)')) i.loading = 'eager'; }); });

/* ---------- drawing ---------- */
function draw() {
  if (!film.on) return; let pos = clamp(scrollY / film.unit, 0, total - 1); const whole = Math.round(pos); if (Math.abs(pos - whole) < .006) pos = whole; if (pos === last) return; last = pos;
  let i = acts.length - 1; while (i && pos < acts[i].start) i--; const a = acts[i], t = clamp(pos - a.start - a.hold), b = t ? acts[i + 1] : null;
  acts.forEach((x) => { const here = x === a || x === b; if (!here && x.classList.contains('is-here')) tidy(x); x.classList.toggle('is-here', here); x.style.zIndex = x === b ? 3 : ''; if (!here) leave(x); });
  tidy(a); if (a.over) a.scrollTop = a.over * clamp(pos - a.start - a.hold + 1);
  if (b) { const kind = b.dataset.pass || 'gate'; ribbon.hidden = kind !== 'silk'; if (kind !== 'panels') b.classList.remove('is-mid'); shade.style.opacity = PASS[kind](a, b, t, box.clientWidth); } else { ribbon.hidden = true; shade.style.opacity = 0; }
  const now = t > .55 ? b : a; if (now !== film.now) { film.now = now; } if (t < .45) enter(a); if (t > .55) enter(b);
}

/* ---------- measuring ---------- */
function setup() {
  if (acts.length < 2) return; const was = film.on ? scrollY / film.unit : null, go = !still && svh.offsetHeight >= 540;
  if (go !== film.on) {
    film.on = go; root.classList.toggle('film', go); last = -1;
    if (!go) { acts.forEach((a) => { tidy(a); a.classList.remove('is-here'); a.style.zIndex = ''; a.over = 0; }); $$('.rise,[data-in]', box).forEach((e) => e.classList.add(e.matches('.rise') ? 'is-up' : 'on')); }
  }
  if (go) {
    film.unit = $('.film__u', main).offsetHeight; total = 0;
    acts.forEach((a) => { const over = a.scrollHeight - a.clientHeight; a.over = a.dataset.beats || over < 12 ? 0 : over; a.classList.toggle('is-tall', a.over > 0); a.start = total; a.hold = (+a.dataset.beats || 1) - 1 + (a.over ? 1 : 0); total += a.hold + 1; });
    main.style.setProperty('--pics', total);
    if (was !== null && Math.abs(scrollY / film.unit - was) > .01) scrollTo({ top: was * film.unit, behavior: 'instant' }); last = -1; draw();
  }
  document.dispatchEvent(new Event('film'));
}

/* ---------- moving ---------- */
let playing = 0, goal = null, next = 0;
const ends = () => { const p = Array.from({ length: total }, (_, k) => k * film.unit), e = root.scrollHeight - innerHeight; if (e > p[total - 1] + 8) p.push(e); return p; };
const nearest = (y) => { const p = ends(); let b = 0; p.forEach((v, k) => { if (Math.abs(v - y) < Math.abs(p[b] - y)) b = k; }); return b; };
const ease = (x) => (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
export function glide(y, ms, soft = ease) {
  cancelAnimationFrame(playing); const from = scrollY, far = Math.abs(y - from); if (far < 1) { playing = 0; goal = null; return; } goal = y; ms ||= far < film.unit * .6 ? 620 : Math.min(2200, 900 + 250 * far / film.unit); let t0 = 0;
  const f = (t) => { t0 ||= t; const x = clamp((t - t0) / ms); scrollTo({ top: from + (y - from) * soft(x), behavior: 'instant' }); draw(); if (x < 1 && !(x > .72 && next)) { playing = requestAnimationFrame(f); return; } playing = 0; if (next) { const d = next; next = 0; move(d, nearest(y)); } else goal = null; };
  playing = requestAnimationFrame(f);
}
function move(d, from = nearest(goal ?? scrollY)) { const p = ends(), k = clamp(from + d, 0, p.length - 1); glide(p[k]); }
/* a section, by its address or because something in it was reached with the keyboard */
export function visit(a, ms) { glide(a.start * film.unit, ms); }

if (box) {
  const m = (c) => { const e = document.createElement('i'); e.className = c; e.setAttribute('aria-hidden', 'true'); return e; }; svh = m('film__h'); const u = m('film__u'); shade = m('film__d'); ribbon = m('silk'); ribbon.hidden = true; main.append(svh, u); box.append(shade, ribbon); acts.forEach((a) => a.classList.add('act'));
  setup(); onScroll(draw); let w = innerWidth, h = u.offsetHeight, v = svh.offsetHeight;
  const again = () => { if (innerWidth !== w || u.offsetHeight !== h || svh.offsetHeight !== v) { w = innerWidth; h = u.offsetHeight; v = svh.offsetHeight; setup(); } }; on(window, 'resize', again); document.fonts?.ready.then(setup); on(window, 'load', setup);

  /* the wheel: one turn is one picture. What a trackpad keeps sending after the fingers have left does not count */
  let lastT = 0, lastD = 0, way = 0, sum = 0, spent = false;
  on(window, 'wheel', (e) => {
    if (!film.on || e.ctrlKey || e.defaultPrevented || root.classList.contains('menu-open') || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); if (!e.deltaY) return;
    const now = performance.now(), d = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), dir = Math.sign(e.deltaY);
    if (now - lastT > 160 || dir !== way || d > lastD * 1.4 + 5 || (d >= 80 && d === lastD)) { spent = false; sum = 0; } lastT = now; lastD = d; way = dir; sum += d; if (spent || sum < 8) return; spent = true;
    if (playing) { if (Math.abs(scrollY - goal) < film.unit * .5) next = dir; } else move(dir);
  }, { passive: false });
  on(window, 'keydown', (e) => {
    if (!film.on || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || root.classList.contains('menu-open')) return; const el = e.target, space = e.key === ' '; if (el.matches('input,textarea,select,[contenteditable]') || (space && el.closest('a,button,summary'))) return;
    const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1, Home: -99, End: 99 }[e.key]; if (!d) return; e.preventDefault(); if (!playing || Math.abs(d) > 1) move(d); else if (!e.repeat) next = d;
  });
  /* a finger: the passage follows it, and finishes by itself when it is let go. Sideways belongs to what is under the finger, and pulling down at the very top to the browser */
  let hand = null; const late = (x) => 1 - (1 - x) ** 3;
  on(window, 'touchstart', (e) => { hand = film.on && e.touches.length === 1 && !root.classList.contains('menu-open') && !(visualViewport?.scale > 1.05) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, from: scrollY, way: '', v: 0, t: e.timeStamp, last: e.touches[0].clientY } : null; }, { passive: true });
  on(window, 'touchmove', (e) => {
    if (!hand || e.touches.length > 1) { hand = null; return; } const { clientX: x, clientY: y } = e.touches[0], dx = x - hand.x, dy = y - hand.y;
    if (!hand.way) { if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return; hand.way = Math.abs(dx) > Math.abs(dy) || (dy > 0 && hand.from <= 1) ? 'else' : 'up'; } if (hand.way !== 'up') return; if (e.cancelable) e.preventDefault();
    hand.v = hand.v * .5 + (y - hand.last) / Math.max(1, e.timeStamp - hand.t) * .5; hand.last = y; hand.t = e.timeStamp; if (playing) { hand.busy = true; return; } const room = film.unit * .98; scrollTo({ top: hand.from - clamp(dy * 1.25, -room, room), behavior: 'instant' }); draw();
  }, { passive: false });
  const drop = (e) => { const h = hand; hand = null; if (!h || h.way !== 'up') return; const d = h.y - h.last, far = Math.abs(d) > film.unit * .11 || Math.abs(h.v) > .32, dir = far ? Math.sign(d) : 0; if (h.busy) { if (dir && playing) next = dir; return; } const p = ends(); glide(p[clamp(nearest(h.from) + dir, 0, p.length - 1)], 760, late); };
  on(window, 'touchend', drop); on(window, 'touchcancel', drop);
  /* letting go of the scroll bar: the nearest picture */
  let rest = 0; const settle = () => { if (!film.on || playing || hand) return; const p = ends(), y = p[nearest(scrollY)]; if (Math.abs(y - scrollY) > 1) glide(y, 620); };
  if ('onscrollend' in window) on(document, 'scrollend', settle); else on(window, 'scroll', () => { clearTimeout(rest); rest = setTimeout(settle, 260); }, { passive: true });
  on(box, 'focusin', (e) => { const a = e.target.closest('#film > section'); if (film.on && a && a !== film.now && !playing) visit(a, 700); });
  const jump = (id, ms) => { let a = null; try { a = id && document.getElementById(decodeURIComponent(id))?.closest('#film > section'); } catch { /* not one of ours */ } if (film.on && a) visit(a, ms); return !!a; };
  on(document, 'click', (e) => { const l = e.target.closest?.('a[href*="#"]'); if (!l || !film.on || e.ctrlKey || e.metaKey || e.shiftKey || l.pathname !== location.pathname || !jump(l.hash.slice(1))) return; e.preventDefault(); history.replaceState(null, '', l.hash); });
  if (location.hash && film.on) { const a = document.getElementById(location.hash.slice(1))?.closest('#film > section'); if (a) scrollTo({ top: a.start * film.unit, behavior: 'instant' }); }
}
