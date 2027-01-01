/* A section that tells one story in a few pictures. Scrolling moves it on; each sentence lights up with its picture.
   draw gets the exact place, from 0 to the last picture */
import { $, $$, on, still } from './dom.js';
import { film, progress } from './scroll.js';

export function story(el, draw) {
  if (!el) return; const n = +el.dataset.beats, lines = $$('.story__l li', el); let now = -1, last = 0;
  el.style.setProperty('--beats', n); const show = (x) => { last = x; const k = Math.round(x); if (k !== now) { now = k; el.dataset.s = k; lines.forEach((l, i) => { l.classList.toggle('is-on', i === k); l.classList.toggle('is-done', i < k); }); } el.style.setProperty('--b', x.toFixed(4)); draw?.(x, k); };
  /* on a phone the picture takes the room between the title and the sentence */
  const room = () => { const h = $('h2', el), l = $('.story__l', el); if (!h || !l) return; el.style.setProperty('--ht', `${h.offsetTop + h.offsetHeight}px`); el.style.setProperty('--hb', `${l.offsetTop}px`); if (now >= 0) draw?.(last, now); }; room(); on(document, 'film', room); on(window, 'resize', room);
  show(0); progress(el, (p) => { const short = !film.on && el.offsetHeight < innerHeight + 41; show(Math.max(0, Math.min(1, short ? (p - .3) / .4 : p)) * (n - 1)); });
}
/* from 0 to 1 between two places of the story, soft at both ends */
export const part = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return still ? +(t > .5) : t * t * (3 - 2 * t); };
