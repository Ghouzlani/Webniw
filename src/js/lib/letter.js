/* The project form and its letter, in the visitor's language. On the French and Arabic pages, letter.fr.js and letter.ar.js
   take the place of this file. The answers themselves are always stored in English, so Webniw's email reads the same. */
import { KIND, low } from './brief.js';
export { letter, subject } from './brief.js';
export const LANGUAGE = 'en';
/* a question or an answer, as the visitor reads it */
export const say = (x) => x;
export const guess = (what, kind) => `For ${low(what)}, most people start with <b>${low(KIND[kind][0])}</b>.`;
