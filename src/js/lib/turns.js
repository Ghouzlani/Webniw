/* A set of scenes that follow each other, each fading into the next. Moves on by itself while it is on screen, until someone chooses or pauses.
   panels: groups of boxes that change together. */
import { $, $$, on, still } from './dom.js';

/* a scene further away has no layout, so its pictures only load when it is about to come */
const near = (p) => p?.classList.add('is-near');
const ready = (p) => { const i = $('img', p); return !i || (i.complete && i.naturalWidth) ? null : Promise.race([i.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1100))]); };

export function turns({ root, tabs = [], panels, every = 7000, auto = true, pause, prev, next, change }) {
  const size = panels[0].length; let i = Math.max(0, panels[0].findIndex((p) => p.classList.contains('is-on'))), t = 0, seen = false, held = document.hidden, stopped = still || !auto, go = 0, run1 = null, shown = i;
  root.style.setProperty('--every', `${every}ms`);
  const mark = (n) => { tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === n)); const b = tabs[n], row = b?.parentElement; if (row && row.scrollWidth > row.clientWidth + 4) row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' }); };
  async function show(n) {
    n = (n + size) % size; mark(n); if (n === i) return; const from = shown, my = ++go; run1?.finish(); i = n; if (n === from) return;
    panels.forEach((g) => near(g[n])); const w = ready(panels[0][n]); if (w) { await w; if (my !== go) return; }
    shown = n;
    panels.forEach((g) => g.forEach((p, k) => { p.classList.toggle('is-on', k === n); p.classList.toggle('was-on', k === from); })); change?.(n, from);
    if (!still && seen) { const a = run1 = panels[0][n].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease' }); await a.finished.catch(() => {}); if (run1 === a) run1 = null; }
    if (my === go) { panels.forEach((g) => g.forEach((p) => p.classList.remove('was-on'))); ahead(); }
  }
  /* the next one gets ready while this one is being looked at */
  const ahead = () => panels.forEach((g) => near(g[(i + 1) % size]));
  const run = () => { clearTimeout(t); const on1 = seen && !held && !stopped; root.classList.toggle('is-running', on1); if (on1) t = setTimeout(() => { show(i + 1); root.classList.remove('is-running'); void root.offsetWidth; run(); }, every); };
  const stop = (v) => { stopped = v; if (pause) { pause.setAttribute('aria-pressed', v); pause.classList.toggle('is-paused', v); } run(); };
  tabs.forEach((b, k) => on(b, 'click', () => { show(k); stop(true); }));
  on(prev, 'click', () => { show(i - 1); stop(true); }); on(next, 'click', () => { show(i + 1); stop(true); });
  if (pause) { if (still) pause.hidden = true; on(pause, 'click', () => stop(!stopped)); }
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; run(); if (seen) (document.readyState === 'complete' ? setTimeout : (f) => addEventListener('load', f, { once: true }))(ahead, 900); }, { threshold: .35 }).observe(root);
  on(document, 'visibilitychange', () => { held = document.hidden; run(); });
  mark(i); panels.forEach((g) => near(g[i])); change?.(i, i); return { show, stop, now: () => i, hold: (v) => { held = v; run(); } };
}
/* the usual markup: [data-panel] boxes, with [data-turn] buttons or two arrows, inside one root */
export const turner = (root, o = {}) => root && turns({ root, tabs: $$('[data-turn]', root), panels: [$$('[data-panel]', root)], pause: $('[data-pause]', root), prev: $('[data-prev]', root), next: $('[data-next]', root), ...o });
