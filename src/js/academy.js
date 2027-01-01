/* Academies: the opening and the class register */
import { $, lang } from './lib/dom.js';
import { turner } from './lib/turns.js';

turner($('#deck'), { every: 7600 });

/* name, lessons done out of nine, mark. Nadia is the one who needs help */
const ROWS = [['Adam', 6, 15.5], ['Aya', 7, 17], ['Dounia', 6, 16], ['Hafsa', 7, 18], ['Nadia', 4, 9], ['Omar', 6, 15], ['Salma', 8, 19], ['Yanis', 5, 12]], mark = (n) => (lang === 'fr' ? `${n}`.replace('.', ',') : `${n}`);
$('#reg').innerHTML = ROWS.map(([n, l, m]) => `<li${n === 'Nadia' ? ' class="is-n"' : ''} style="--p:${l / 9}"><b>${n}</b><span>${l}</span><u></u><em>${mark(m)}</em></li>`).join('');
