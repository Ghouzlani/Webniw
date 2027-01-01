/* One place that listens to scrolling, and only draws once per frame. */
const list = new Set(); let waiting = false;
const draw = () => { waiting = false; for (const f of list) f(); };
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask, { passive: true });
export const onScroll = (f) => { list.add(f); f(); return () => list.delete(f); };

/* film.on: the sections share one screen and scrolling plays them (lib/film.js). unit: how many pixels one picture takes */
export const film = { on: false, unit: 1, now: null };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/* how far an element has travelled, from 0 to 1. In the film: through its own pictures, or from just arriving to just leaving when it has only one.
   Otherwise 0 when its top touches the top of the screen and 1 when its bottom touches the bottom; an element no taller than the screen goes from just below to just above */
export function progress(el, f) {
  let near = false, last = -1; const act = el.closest('#film > section');
  const at = () => {
    if (!near && !film.on) return; let p;
    if (film.on && act) { const x = scrollY / film.unit - act.start; p = act.hold ? clamp(x / act.hold) : clamp(.5 + x / 2); } else { const r = el.getBoundingClientRect(), H = innerHeight, room = r.height - H; p = clamp(room > 40 ? -r.top / room : (H - r.top) / (H + r.height)); }
    if (p !== last) { last = p; f(p); }
  };
  new IntersectionObserver((es) => { near = es[es.length - 1].isIntersecting; at(); }, { rootMargin: '20%' }).observe(el); onScroll(at); document.addEventListener('film', at);
}
