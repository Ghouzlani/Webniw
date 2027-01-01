/* Home: the four examples, and the story of a sale */
import { $ } from './lib/dom.js';
import { turner } from './lib/turns.js';
import { story, part } from './lib/story.js';

turner($('#deck'), { every: 7000 });

/* ---------- a search result grows into a shop window, and the shop window into the orders of one day ---------- */
const sale = $('#sales'), stage = $('.story__p', sale), pic = $('#sale-pic'), slot = $('#slot'), sum = $('#sale-sum'), FOCUS = .61;
const spot = () => { let x = 0, y = 0, e = slot; while (e && e !== stage) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } const card = slot.closest('.sale__s'), m = getComputedStyle(card).translate.split(' ')[1]; y += m?.endsWith('%') ? card.offsetHeight * parseFloat(m) / 100 : parseFloat(m) || 0; return [x, y, slot.offsetWidth, slot.offsetHeight]; };
const mix = (a, b, t) => a + (b - a) * t;
story(sale, (x, k) => {
  const o = part(x, .1, .9), q = part(x, 1.1, 1.9), W = stage.clientWidth, H = stage.clientHeight, [sx, sy, sw, sh] = spot(), w = mix(sw, W, o), h = mix(sh, H, o), cx = mix(sx + sw / 2, W / 2, o), cy = mix(sy + sh / 2, H / 2, o), s = Math.max(w / W, h / H), cutX = w / s / 2, cutY = h / s / 2, f = Math.max(cutX, Math.min(W - cutX, mix(FOCUS, .5, o) * W));
  pic.style.transform = `translate(${cx - f * s}px,${cy - H / 2 * s}px) scale(${s})`; pic.style.clipPath = `inset(${H / 2 - cutY}px ${Math.max(0, W - f - cutX)}px ${H / 2 - cutY}px ${Math.max(0, f - cutX)}px)`;
  for (const [n, v] of [['--o', o], ['--q', q], ['--pv', 'visible'], ['--sv', o > .45 ? 'hidden' : 'visible'], ['--ov', q > .4 ? 'visible' : 'hidden']]) sale.style.setProperty(n, v);
});
