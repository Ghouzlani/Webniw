/* Titles rise line by line when they are reached. Afterwards the title is plain text again, so it wraps freely. */
import { $$, still, html } from './dom.js';
import { film } from './scroll.js';

const root = document.documentElement;
export function rise(el) {
  const kept = el.innerHTML, plain = !el.children.length, words = plain ? el.textContent.trim().split(/[ \n\t]+/) : []; if (el.classList.contains('is-up')) return; el.classList.add('is-up'); if (!plain || still || !el.offsetWidth) return;
  el.innerHTML = words.map((w) => `<span>${html(w)}</span>`).join(' '); const lines = []; let top = null;
  for (const s of el.children) { if (top === null || Math.abs(s.offsetTop - top) > 6) { top = s.offsetTop; lines.push([]); } lines[lines.length - 1].push(s.innerHTML); }
  el.innerHTML = lines.map((l, i) => `<span class="ln"><span style="--i:${i}">${l.join(' ')}</span></span>`).join(' ');
  setTimeout(() => { if (el.querySelector('.ln')) el.innerHTML = kept; }, 1300 + lines.length * 110);
}
/* wait for the lettering, and for the opening of the logo */
export const lettering = Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1200))]).then(() => (root.classList.contains('intro') ? new Promise((r) => setTimeout(r, 1500)) : 0));
export function titles() {
  const all = $$('.rise'); root.classList.add('ready'); if (still) return all.forEach((e) => e.classList.add('is-up'));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !(film.on && e.target.closest('#film'))) { io.unobserve(e.target); rise(e.target); } }), { threshold: .3, rootMargin: '0px 0px -8% 0px' });
  lettering.then(() => all.forEach((e) => io.observe(e)));
}
