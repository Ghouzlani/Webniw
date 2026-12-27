/* The project form: what can be answered, and how the answers become a letter.
   The page (src/js/start.js) and the Worker that emails it (worker/index.js) both use this file. */
export const KIND = { academy: 'an online academy', model: 'a model portfolio', professional: 'a website for my work', store: 'an online store', unsure: 'a website, and I’m not sure which kind' };
export const WHEN = { soon: 'I would like to start as soon as possible.', later: 'I would like to start in a month or two.', looking: 'I am only looking for now.' };
/* the longest text each written answer can hold */
export const MAX = { name: 100, email: 200, phone: 40, note: 4000 };
/* the page it was written on */
export const SITES = { en: 'English', fr: 'French' };
export const blank = () => ({ kind: '', when: '', name: '', email: '', phone: '', note: '' });

/* keep only answers that exist, and written text of a sensible length */
export function clean(x) {
  const A = blank(); if (!x || typeof x !== 'object') return A;
  const line = (v, n) => (typeof v === 'string' ? v.replace(/[\s\p{Cc}]+/gu, ' ').trim().slice(0, n) : '');
  if (Object.hasOwn(KIND, x.kind)) A.kind = x.kind; if (Object.hasOwn(WHEN, x.when)) A.when = x.when; if (Object.hasOwn(SITES, x.site)) A.site = x.site;
  for (const k of ['name', 'email', 'phone']) A[k] = line(x[k], MAX[k]);
  if (typeof x.note === 'string') A.note = x.note.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n\t]/gu, '').trim().slice(0, MAX.note);
  return A;
}
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

export function letter(A, u = (s) => s) {
  return { text: `Hello, I need ${u(KIND[A.kind] || 'a website')}.`, more: [A.note.trim() && u(A.note.trim()), WHEN[A.when]].filter(Boolean), sig: [A.name, A.email, A.phone && `${A.phone} (you can call me)`].map((s) => s && s.trim()).filter(Boolean).map((s) => u(s)) };
}
export const plain = (A, write = letter) => { const l = write(A); return [l.text, ...l.more, l.sig.join('\n')].join('\n\n'); };
export const subject = (A) => `New project: ${{ academy: 'academy', model: 'model portfolio', professional: 'professional website', store: 'store' }[A.kind] || 'website'}, for ${A.name.trim()}`;
