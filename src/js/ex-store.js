/* Alba, the example store: a collection, four pieces, a bag that counts and an order that goes nowhere */
import { $, $$, num, on, html } from './lib/dom.js';
import { views, picture, load, save } from './lib/views.js';
const P = {
  ring: { name: 'Halo ring', price: 48000, alt: 'A white gold ring with a round diamond', text: 'A round diamond inside a circle of smaller ones, on a band of white gold.', ask: 'Your size', sizes: ['50', '52', '54', '56', '58'], words: true },
  bracelet: { name: 'Rose bracelet', price: 23000, alt: 'A rose gold bracelet set with small stones', text: 'Open curves of rose gold, each one set by hand.', ask: 'Your wrist', sizes: ['16 cm', '17 cm', '18 cm'] },
  necklace: { name: 'Moon necklace', price: 8500, alt: 'A gold necklace with a crescent moon', text: 'A crescent of dark gold and small stones, on a long chain.', ask: 'The chain', sizes: ['45 cm', '50 cm', '60 cm'] },
  earrings: { name: 'Night earrings', price: 31000, alt: 'Two earrings with blue stones on a green leaf', text: 'Two deep blue drops, framed by cut crystal.', ask: '', sizes: [] },
}, KEYS = Object.keys(P), mad = (n) => `${num(n)} MAD`, GIFT = 'In a gift box, with a card';
let bag = load('alba', []), gift = false;
const count = () => { $('#n').textContent = bag.reduce((s, b) => s + b.n, 0); save('alba', bag); };
$('#list').innerHTML = KEYS.map((k) => `<li><a href="#piece/${k}"><span class="w ph" data-in>${picture(`alba-${k}`, P[k].alt)}</span><span class="col__t"><b>${P[k].name}</b><span>${mad(P[k].price)}</span></span></a></li>`).join('');

function piece(k) {
  if (!P[k]) k = 'ring'; const p = P[k], next = KEYS[(KEYS.indexOf(k) + 1) % KEYS.length], el = $('#one'); let size = p.sizes[1] || '';
  el.innerHTML = `<div class="one__p w ph">${picture(`alba-${k}`, p.alt)}</div><div class="one__t"><h1 class="r">${p.name}</h1><p class="one__c r" style="--d:1">${mad(p.price)}</p><p class="r" style="--d:2">${p.text}</p>
    ${p.sizes.length ? `<fieldset class="pick r" style="--d:3"><legend>${p.ask}</legend>${p.sizes.map((s) => `<label><input type="radio" name="size" value="${s}"${s === size ? ' checked' : ''}><span>${s}</span></label>`).join('')}</fieldset>` : ''}
    ${p.words ? '<p class="ink r" style="--d:4"><label for="ink">Engraved inside, if you like</label><input id="ink" maxlength="16" placeholder="Always" autocomplete="off"></p>' : ''}
    <p class="r" style="--d:5"><button class="buy" type="button" id="buy"><span>Add to the bag</span></button></p><a class="go go--n r" style="--d:6" href="#piece/${next}"><span>${P[next].name}</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>`;
  $$('input[name=size]', el).forEach((i) => on(i, 'change', () => { size = i.value; }));
  on($('#buy'), 'click', () => {
    const ink = ($('#ink')?.value || '').trim(), was = bag.find((b) => b.k === k && b.size === size && b.ink === ink); if (was) was.n++; else bag.push({ k, size, ink, n: 1 }); count();
    const b = $('#buy'); b.innerHTML = '<span>It is in your bag. See the bag</span>'; b.classList.add('is-in'); b.addEventListener('click', (e) => { e.stopImmediatePropagation(); location.hash = 'bag'; }, { capture: true, once: true }); $('.top__b').animate([{ transform: 'none' }, { transform: 'translateY(-.35rem)' }, { transform: 'none' }], 600);
  }, { once: true });
}
function cart() {
  const el = $('#cart'), sum = bag.reduce((s, b) => s + b.n * P[b.k].price, 0);
  if (!bag.length) { el.innerHTML = '<h1 class="r">Your bag is empty.</h1><a class="go r" style="--d:1" href="#collection"><span>The collection</span></a>'; return; }
  el.innerHTML = `<h1 class="r">Your bag</h1><ul class="cart">${bag.map((b, i) => `<li class="r" style="--d:${i + 1}"><span class="ph">${picture(`alba-${b.k}`)}</span><span><b>${P[b.k].name}</b>${b.size ? `<small>${b.size}</small>` : ''}${b.ink ? `<small class="cart__i">${html(b.ink)}</small>` : ''}</span><span class="cart__n"><button type="button" data-i="${i}" data-d="-1" aria-label="One less">−</button><b>${b.n}</b><button type="button" data-i="${i}" data-d="1" aria-label="One more">+</button></span><span class="cart__c">${mad(b.n * P[b.k].price)}</span></li>`).join('')}</ul>
    <div class="pay r" style="--d:3"><label class="tick"><input type="checkbox" id="gift"${gift ? ' checked' : ''}><span>${GIFT}</span></label><p class="sum"><span>Total</span><b>${mad(sum)}</b></p><button class="buy" type="button" id="order"><span>Order</span></button></div>`;
  $$('[data-i]', el).forEach((x) => on(x, 'click', () => { const b = bag[x.dataset.i]; b.n += +x.dataset.d; if (b.n < 1) bag.splice(x.dataset.i, 1); count(); cart(); el.classList.add('is-calm'); }));
  on($('#gift'), 'change', (e) => { gift = e.target.checked; });
  on($('#order'), 'click', () => { bag = []; count(); el.classList.remove('is-calm'); el.innerHTML = '<h1 class="r" tabindex="-1">Thank you.</h1><p class="thx r" style="--d:1">In your own store, the order would reach your phone now. This is an example: nothing was sold or paid.</p><p class="r" style="--d:2"><a class="buy" href="/start?for=store"><span>Get a store like this</span></a></p>'; scrollTo({ top: 0 }); $('h1', el).focus(); });
}
count(); views((id, what) => { if (id === 'piece') piece(what); if (id === 'bag') { $('#cart').classList.remove('is-calm'); cart(); } });
