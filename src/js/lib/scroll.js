/* One place that listens to scrolling, and only draws once per frame. */
const list = new Set(); let waiting = false;
const draw = () => { waiting = false; for (const f of list) f(); };
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask, { passive: true });
export const onScroll = (f) => { list.add(f); f(); return () => list.delete(f); };

/* how far an element has crossed the screen: 0 when it is about to come in from below, 1 when it has just left at the top */
export function progress(el, f) {
  let near = false;
  const at = () => { if (!near) return; const r = el.getBoundingClientRect(), H = innerHeight; f(Math.max(0, Math.min(1, (H - r.top) / (H + r.height)))); };
  new IntersectionObserver((es) => { near = es[es.length - 1].isIntersecting; at(); }, { rootMargin: '20%' }).observe(el); onScroll(at);
}
