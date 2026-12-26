/* The project brief: what can be answered, and how the answers become a letter.
   The page (src/js/start.js) and the Worker that emails it (worker/index.js) both use this file. */
export const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`), low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
/* name, colour, picture */
export const KIND = {
  academy: ['An academy', 'emerald', 'books'], model: ['A model portfolio', 'ruby', 'figure'], professional: ['A professional portfolio', 'sapphire', 'diploma'], store: ['A store', 'amber', 'bag'], landing: ['A landing page', 'coral', ''], app: ['An app', 'amethyst', ''], unsure: ['I’m not sure yet', 'ink', '']
};
/* question, answers, and the sentence each answer writes */
export const Q2 = {
  academy: ['What do you teach?', ['Languages', 'School subjects', 'University', 'A craft or trade', 'Professional training'], (v) => `I teach ${{ University: 'at university level', 'School subjects': 'school subjects', 'Professional training': 'professionals' }[v] || low(v)}.`],
  model: ['Where are you in your career?', ['Just starting', 'With an agency', 'Freelance', 'I run an agency'], (v) => ({ 'Just starting': 'I am just starting out as a model.', 'With an agency': 'I am with an agency.', Freelance: 'I work freelance.', 'I run an agency': 'I run a modelling agency.' }[v])],
  professional: ['What do you do?', ['Health', 'Law', 'Architecture or design', 'Research or teaching', 'Business or consulting', 'Something else'], (v) => (v === 'Something else' ? 'I will tell you about my work below.' : `I work in ${low(v)}.`)],
  store: ['What do you sell?', ['Fashion', 'Food', 'Files or courses', 'Things made to order', 'Something else'], (v) => (v === 'Something else' ? 'I will tell you what I sell below.' : `I sell ${low(v)}.`)],
  landing: ['What should people do on the page?', ['Buy', 'Book', 'Sign up', 'Call or message me', 'Get a ticket'], (v) => `People should be able to ${{ 'Call or message me': 'call or message me', 'Get a ticket': 'get a ticket' }[v] || low(v)}.`],
  app: ['What does it replace?', ['A spreadsheet', 'Paper', 'WhatsApp messages', 'An old program', 'Nothing yet'], (v) => (v === 'Nothing yet' ? 'It is a new idea.' : `It would replace ${v === 'WhatsApp messages' ? v : low(v)}.`)],
  unsure: ['What would make this worth it for you?', ['More clients', 'Teaching online', 'Selling online', 'Looking more professional', 'Less time on admin'], (v) => `What matters most to me is ${low(v)}.`]
};
export const Q3 = {
  academy: ['What should it have?', ['Video lessons', 'Quizzes', 'Flashcards', 'Exams', 'Certificates', 'Live classes', 'Payments', 'A study assistant', 'A parents’ view']], model: ['What should your page include?', ['My book', 'Comp card', 'Full sizes', '3D figure', 'Booking calendar', 'Private agency link', 'Reel']],
  professional: ['What should people find?', ['Certificates to open', 'Papers and talks', 'Past work', 'Online booking', 'Résumé to download', 'Articles']], store: ['What does the store need?', ['3D products', 'Card payments', 'Cash on delivery', 'Delivery by city', 'Discount codes', 'Stock tracking']],
  landing: ['What is it for?', ['A launch', 'An advert', 'An event', 'Testing an idea', 'A waiting list']], app: ['Who will use it?', ['Only me', 'My team', 'My clients', 'My suppliers', 'Anyone']], unsure: ['What do you have to show?', ['Photographs', 'Products', 'Lessons or courses', 'Certificates', 'Past projects', 'Not much yet']]
};
export const HAVE = ['A web address', 'A logo', 'Photographs', 'Texts', 'A website already', 'Nothing yet'], LANG = ['French', 'English', 'Arabic', 'Another one'], WHEN = ['As soon as possible', 'In a month or two', 'For a date', 'I’m only exploring'];
/* the longest text each written answer can hold */
export const MAX = { name: 100, email: 200, link: 300, note: 4000 };
const say3 = { landing: (n) => `It is for ${list(n.map(low))}.`, app: (n) => `It would be used by ${list(n.map((x) => ({ 'Only me': 'me' }[x] || low(x))))}.`, unsure: (n) => (n.includes('Not much yet') ? 'I don’t have much to show yet.' : `I can show ${list(n.map(low))}.`) };
const ART = { 'Comp card': 'a comp card', '3D figure': 'a 3D figure', 'Booking calendar': 'a booking calendar', 'Private agency link': 'a private agency link', Reel: 'my reel', 'Full sizes': 'my full sizes', 'Past work': 'my past work', 'Papers and talks': 'my papers and talks', 'Résumé to download': 'a résumé to download', '3D products': '3D products', 'Stock tracking': 'stock tracking' };

/* the page it was written on */
export const SITES = { en: 'English', fr: 'French', ar: 'Arabic' };
export const blank = () => ({ kind: '', teach: '', need: [], have: [], lang: [], when: '', date: '', name: '', email: '', link: '', note: '' });
/* keep only answers that exist, and written text of a sensible length */
export function clean(x) {
  const A = blank(); if (!x || typeof x !== 'object') return A;
  const some = (v, all) => (Array.isArray(v) ? all.filter((o) => v.includes(o)) : []), line = (v, n) => (typeof v === 'string' ? v.replace(/[\s\p{Cc}]+/gu, ' ').trim().slice(0, n) : '');
  if (Object.hasOwn(KIND, x.kind)) { A.kind = x.kind; if (Q2[x.kind][1].includes(x.teach)) A.teach = x.teach; A.need = some(x.need, Q3[x.kind][1]); }
  A.have = some(x.have, HAVE); A.lang = some(x.lang, LANG); if (WHEN.includes(x.when)) A.when = x.when;
  if (A.when === 'For a date' && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && !Number.isNaN(Date.parse(x.date))) A.date = x.date;
  if (Object.hasOwn(SITES, x.site)) A.site = x.site;
  A.name = line(x.name, MAX.name); A.email = line(x.email, MAX.email); A.link = line(x.link, MAX.link); if (typeof x.note === 'string') A.note = x.note.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n\t]/gu, '').trim().slice(0, MAX.note);
  return A;
}
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/* the letter in pieces. u() marks an answer, gap() stands in for one that is missing */
export function letter(A, u = (s) => s, gap = () => '') {
  const k = A.kind && A.kind !== 'unsure', L = [];
  L.push(A.kind === 'unsure' ? `Hello, I would like a website, and ${u('I’m not sure yet')} which kind.` : `Hello, I would like ${k ? u(low(KIND[A.kind][0])) : gap(9)}.`);
  if (A.kind) L.push(A.teach ? u(Q2[A.kind][2](A.teach)) : gap(12)); if (A.kind) L.push(A.need.length ? u(say3[A.kind] ? say3[A.kind](A.need) : `It should have ${list(A.need.map((x) => ART[x] || low(x)))}.`) : gap(14));
  L.push(A.have.length ? (A.have.includes('Nothing yet') ? u('I’m starting from nothing.') : `I already have ${u(list(A.have.map(low)))}.`) : gap(10)); L.push(A.lang.length ? `It should speak ${u(list(A.lang.map((x) => (x === 'Another one' ? 'another language' : x))))}.` : gap(8));
  L.push(A.when ? u({ 'As soon as possible': 'I would like it as soon as possible.', 'In a month or two': 'I would like it in a month or two.', 'For a date': A.date ? `I need it for ${new Date(A.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'I need it for a date.', 'I’m only exploring': 'There is no rush, I am only exploring.' }[A.when]) : gap(9));
  return { text: L.filter(Boolean).join(' '), more: [A.note.trim() && u(A.note.trim()), A.link.trim() && `Have a look at ${u(A.link.trim())}.`].filter(Boolean), sig: [A.name.trim() ? u(A.name.trim()) : gap(8), A.email.trim() ? u(A.email.trim()) : gap(10)].filter(Boolean) };
}
export const plain = (A, write = letter) => { const l = write(A); return [l.text, ...l.more, l.sig.join('\n')].join('\n\n'); };
export const subject = (A) => `New project: ${!A.kind || A.kind === 'unsure' ? 'a website' : low(KIND[A.kind][0])}, for ${A.name.trim()}`;
