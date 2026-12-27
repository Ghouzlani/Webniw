/* Lina Berrada, the example of a professional: four matters in plain words, a list to prepare, and a first meeting to book */
import { $, $$, on } from './lib/dom.js';
import { views, date } from './lib/views.js';
const M = {
  contract: { pic: 'pen', name: 'A contract to sign', say: 'Send it to me before you sign. We read it together, line by line.', steps: ['I read the contract before we meet.', 'I show you what helps you and what does not.', 'I write the changes to ask for.'], bring: ['The contract, even unfinished', 'The messages about it', 'Your questions, in any order'] },
  family: { pic: 'loft', name: 'A family matter', say: 'These things are never only about papers. We take the time it needs.', steps: ['You tell me what happened, at your pace.', 'I explain what can happen next.', 'We choose the calmest way there.'], bring: ['Your family book', 'Any letter you received', 'What matters most to you'] },
  work: { pic: 'meet', name: 'Trouble at work', say: 'Before you answer that letter, let us read it together.', steps: ['We put the events in order.', 'I look at what was promised in writing.', 'I speak to the company for you.'], bring: ['Your work contract', 'Your last pay slips', 'The letter, if there is one'] },
  house: { pic: 'villa', name: 'A home to buy', say: 'It is a beautiful day. Let us make sure it stays one.', steps: ['I check who really owns the place.', 'I read the promise of sale with you.', 'I come with you to sign.'], bring: ['The address', 'The promise of sale', 'The letter from your bank'] },
}, KEYS = Object.keys(M), arrow = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const big = (n) => `<picture><source media="(max-width:60rem)" srcset="/assets/img/big-${n}-s.avif" type="image/avif"><source media="(max-width:60rem)" srcset="/assets/img/big-${n}-s.webp"><source srcset="/assets/img/big-${n}.avif" type="image/avif"><img src="/assets/img/big-${n}.webp" alt="" width="2000" height="1170"></picture>`;
$('#help-v').innerHTML = KEYS.map((k, i) => `<div class="${i ? '' : 'is-on'}">${big(M[k].pic)}</div>`).join('');
$('#help-l').innerHTML = KEYS.map((k, i) => `<li class="r" style="--d:${i + 1}"><a href="#case/${k}"><span>${M[k].name}</span>${arrow}</a></li>`).join('');
$$('#help-l a').forEach((a, i) => ['pointerenter', 'focus'].forEach((ev) => on(a, ev, () => [...$('#help-v').children].forEach((d, k) => d.classList.toggle('is-on', k === i)))));
let about = 'contract', pick = null, done = {};
function matter(k) {
  if (!M[k]) k = 'contract'; about = k; const m = M[k], next = KEYS[(KEYS.indexOf(k) + 1) % KEYS.length];
  $('#one').innerHTML = `<div class="case__h">${big(m.pic)}<h1 class="r">${m.name}</h1></div><div class="case__b"><p class="case__s r" style="--d:1">${m.say}</p><div class="case__c"><div><h2>What we do together</h2><ol>${m.steps.map((s) => `<li>${s}</li>`).join('')}</ol></div><div><h2>Bring with you</h2><ul>${m.bring.map((s, i) => `<li><label><input type="checkbox" data-b="${i}"${done[k + i] ? ' checked' : ''}><span>${s}</span></label></li>`).join('')}</ul></div></div><div class="case__e"><a class="act" href="#time"><span>Book a time</span></a><a class="more" href="#case/${next}"><span>${M[next].name}</span>${arrow}</a></div></div>`;
  $$('[data-b]').forEach((c) => on(c, 'change', () => { done[k + c.dataset.b] = c.checked; }));
}
/* the next working days, some times already taken */
const days = []; for (let d = new Date(), n = 0; n < 5; ) { d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); if (d.getDay() % 6) { days.push(d); n++; } }
const TIMES = ['09:00', '10:00', '11:30', '14:00', '15:30', '17:00'], gone = (d, t) => (d.getDate() + t * 3) % 4 === 0;
function book() {
  const f = $('#form'), name = matchMedia('(max-width:60rem)').matches ? 'short' : 'long'; let d = 0, way = 'video'; pick = null;
  f.innerHTML = `<h1 class="r">When suits you?</h1><p class="time__a r" style="--d:1"><label for="about">It is about</label><select id="about">${KEYS.map((k) => `<option value="${k}"${k === about ? ' selected' : ''}>${M[k].name}</option>`).join('')}</select></p>
    <div class="time__d r" style="--d:2" role="group" aria-label="Choose a day">${days.map((x, i) => `<button type="button" data-d="${i}" aria-pressed="${i === d}"><small>${date(x, { weekday: name })}</small><b>${x.getDate()}</b><small>${date(x, { month: name })}</small></button>`).join('')}</div>
    <div class="time__t r" style="--d:3" role="group" aria-label="Choose a time" id="times"></div>
    <div class="time__e r" style="--d:4"><fieldset><legend class="sr">Where</legend><label><input type="radio" name="way" value="video" checked><span>By video</span></label><label><input type="radio" name="way" value="office"><span>At the office</span></label></fieldset><button class="act" type="submit" id="ok" disabled><span id="ok-t">Choose a time</span></button></div>`;
  const times = () => { $('#times').innerHTML = TIMES.map((t, i) => `<button type="button" data-t="${t}"${gone(days[d], i) ? ' disabled' : ''} aria-pressed="${pick === t}">${t}</button>`).join(''); $$('[data-t]').forEach((b) => on(b, 'click', () => { pick = b.dataset.t; $$('[data-t]').forEach((o) => o.setAttribute('aria-pressed', o === b)); label(); })); };
  const label = () => { $('#ok').disabled = !pick; $('#ok-t').textContent = pick ? `${date(days[d], { weekday: 'long', day: 'numeric', month: 'long' })}, ${pick}` : 'Choose a time'; };
  $$('[data-d]').forEach((b) => on(b, 'click', () => { d = +b.dataset.d; $$('[data-d]').forEach((o) => o.setAttribute('aria-pressed', o === b)); pick = null; times(); label(); })); on($('#about'), 'change', (e) => { about = e.target.value; }); $$('[name=way]').forEach((w) => on(w, 'change', () => { way = w.value; })); times();
  f.onsubmit = (e) => { e.preventDefault(); if (!pick) return; const when = `${date(days[d], { weekday: 'long', day: 'numeric', month: 'long' })}, ${pick}`, where = way === 'video' ? 'By video' : 'At the office'; f.innerHTML = `<h1 class="r" tabindex="-1">See you then.</h1><p class="time__s r" style="--d:1"><b>${when}</b><br>${where}<br>${M[about].name}</p><p class="r" style="--d:2">On your own website, the appointment would now be in your calendar. This is an example: nothing was booked.</p><p class="r" style="--d:3"><a class="act" href="/start?for=professional"><span>Get a website like this</span></a></p>`; $('h1', f).focus(); };
}
views((id, what) => { if (id === 'case') matter(what); if (id === 'time') book(); });
