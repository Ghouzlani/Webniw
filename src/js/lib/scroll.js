/* One place that listens to scrolling, and only draws once per frame. */
const list = new Set(); let waiting = false;
const draw = () => { waiting = false; for (const f of list) f(); };
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask, { passive: true });
export const onScroll = (f) => { list.add(f); f(); return () => list.delete(f); };
/* how far an element has travelled through the screen: 0 when its top touches the top of the screen, 1 when its bottom touches the bottom.
   An element no taller than the screen goes from 0 (just below) to 1 (just above) instead */
export function progress(el, f) {
  let near = false, last = -1; const at = () => { if (!near) return; const r = el.getBoundingClientRect(), H = innerHeight, room = r.height - H, p = Math.max(0, Math.min(1, room > 40 ? -r.top / room : (H - r.top) / (H + r.height))); if (p !== last) { last = p; f(p); } };
  new IntersectionObserver((es) => { near = es[es.length - 1].isIntersecting; at(); }, { rootMargin: '20%' }).observe(el); onScroll(at);
}
