/* Academies: the opening, one lesson, the class, and notes that become a lesson */
import { $, lang } from './lib/dom.js';
import { turner } from './lib/turns.js';
import { story, part } from './lib/story.js';

turner($('#deck'), { every: 7600 });

/* ---------- one lesson: watch, practise, pass. The answer to the question comes a moment later ---------- */
const board = $('#board'); let at = -1, t = 0;
story($('#lesson'), (x, k) => { if (k === at) return; at = k; clearTimeout(t); board.dataset.s = ['0', 'q', 'c'][k]; if (k === 1) t = setTimeout(() => { board.dataset.s = 'r'; }, 2300); });

/* ---------- the register: a class, one pupil who is stuck, and how she gets out ---------- */
const ROWS = [['Adam', 6, 15.5], ['Aya', 7, 17], ['Bilal', 5, 13], ['Dounia', 6, 16], ['Elias', 5, 14.5], ['Hafsa', 7, 18], ['Nadia', 4, 0], ['Omar', 6, 15], ['Rim', 7, 16.5], ['Salma', 8, 19], ['Yanis', 5, 12]], group = $('#class'), mark = (n) => (lang === 'fr' ? `${n}`.replace('.', ',') : `${n}`);
$('#reg').innerHTML = ROWS.map(([n, l, m]) => (n === 'Nadia' ? `<li class="is-n" style="--p:${l / 9}"><b>${n}</b><span><i>4</i><i>5</i></span><u></u><em><i>…</i><i>16</i></em><div><p>I don’t get why it doesn’t fall down.</p><p>Each stone leans on the next one. Take one out, and what happens?</p><p>Oh! Now I see it.</p></div></li>` : `<li style="--p:${l / 9}"><b>${n}</b><span>${l}</span><u></u><em>${mark(m)}</em></li>`)).join('');
story($('#school'), (x, k) => { group.dataset.s = k && k + 1; });

/* ---------- your notes, our lesson ---------- */
const notes = $('#premium'); story(notes, (x) => notes.style.setProperty('--l', part(x, .1, .9)));
