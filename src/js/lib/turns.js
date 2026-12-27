/* A set of buttons and the panels they show. Moves on by itself while it is on screen, until someone chooses or pauses. */
import { $$, on, still } from './dom.js';

export function turns({ root, tabs, panels, every = 5000, auto = true, pause, change }) {
  let i = Math.max(0, tabs.findIndex((b) => b.getAttribute('aria-pressed') === 'true')), t = 0, seen = false, held = false, stopped = still || !auto;
  root.style.setProperty('--every', `${every}ms`);
  const show = (n) => {
    const from = i; i = (n + tabs.length) % tabs.length;
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); panels.forEach((group) => group.forEach((p, k) => { p.classList.toggle('is-on', k === i); p.classList.toggle('was-on', k === from && from !== i); }));
    const b = tabs[i], row = b.parentElement; if (row.scrollWidth > row.clientWidth + 4) row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
    change?.(i, from);
  };
  const run = () => { clearTimeout(t); const go = seen && !held && !stopped; root.classList.toggle('is-running', go); if (go) t = setTimeout(() => { show(i + 1); root.classList.remove('is-running'); void root.offsetWidth; run(); }, every); };
  const stop = (v) => { stopped = v; if (pause) { pause.setAttribute('aria-pressed', v); pause.classList.toggle('is-paused', v); } run(); };
  tabs.forEach((b, k) => on(b, 'click', () => { show(k); stop(true); }));
  if (pause) { if (still) pause.hidden = true; on(pause, 'click', () => stop(!stopped)); }
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; run(); }, { threshold: .35 }).observe(root);
  document.addEventListener('visibilitychange', () => { held = document.hidden; run(); });
  show(i); return { show, stop, now: () => i };
}
/* the usual markup: [data-turn] buttons and [data-panel] boxes inside one root */
export const turner = (root, o = {}) => root && turns({ root, tabs: $$('[data-turn]', root), panels: [$$('[data-panel]', root)], pause: root.querySelector('[data-pause]'), ...o });
