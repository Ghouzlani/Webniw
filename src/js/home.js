import { $, $$, on } from './lib/dom.js';
import { turner } from './lib/turns.js';

turner($('#deck'), { every: 5000 });

/* your name on the four examples */
const box = $('#names'), field = $('#nm-i'), first = 'Amina', say = $('#nm-say'), url = $('[data-u]', box);
const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 24);
const T = turner(box, { every: 6000 });
let later = 0;
on(field, 'input', () => {
  const v = field.value.trim().replace(/\s+/g, ' ') || first; T.stop(true);
  $$('[data-n]', box).forEach((e) => { e.textContent = v; }); $$('[data-initial]', box).forEach((e) => { e.textContent = v[0].toUpperCase(); }); url.textContent = `${plain(v) || 'yourname'}.com`;
  const big = $('.um__name', box); big.style.setProperty('--fit', Math.min(1, 13 / v.length));
  clearTimeout(later); later = setTimeout(() => { say.textContent = `The examples now say ${v}.`; }, 900);
});
