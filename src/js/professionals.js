import { $ } from './lib/dom.js';
import { turner } from './lib/turns.js';
turner($('#deck'), { every: 5000 });
