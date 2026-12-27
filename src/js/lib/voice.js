/* Short sentences that arrive word by word. When the visitor turns the sound on, they are spoken as well.
   The recordings are in public/assets/voice, one for each sentence and language. */
import { $$, on, still, lang, html } from './dom.js';

let loud = false, done = null; const player = typeof Audio === 'undefined' ? null : new Audio(), buttons = $$('[data-sound]');
export const isLoud = () => loud;
export const loudly = (v) => { loud = v; buttons.forEach((x) => x.setAttribute('aria-pressed', loud)); };
export function hush() { player?.pause(); done?.(); done = null; }
/* says one sentence; the promise ends with it. Without sound it ends at once */
export function speak(id) {
  hush(); if (!loud || !player) return Promise.resolve();
  return new Promise((r) => { done = r; player.src = `/assets/voice/${lang}-${id}.mp3`; player.onended = player.onerror = () => r(); player.play().catch(r); });
}
on(document, 'visibilitychange', () => document.hidden && hush());
buttons.forEach((b) => on(b, 'click', () => { loudly(!loud); if (!loud) hush(); document.dispatchEvent(new CustomEvent('sound', { detail: b })); }));

/* the words of a sentence, one after the other, slower when they are spoken. Returns how long that takes */
export function words(el, text) { const w = text.split(' '), pace = loud ? 235 : 105; el.style.setProperty('--pace', `${pace}ms`); el.innerHTML = w.map((x, i) => `<span class="wd" style="--w:${i}">${html(x)}</span>`).join(' '); return still ? 0 : w.length * pace + 350; }
