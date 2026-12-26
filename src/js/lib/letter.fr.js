/* The project form and its letter in French. The keys on the left are the answers in lib/brief.js. */
import { KIND, low } from './brief.js';
export const LANGUAGE = 'fr';
const SAY = {
  'An academy': 'Une académie', 'A model portfolio': 'Un portfolio de mannequin', 'A professional portfolio': 'Un portfolio professionnel', 'A store': 'Une boutique', 'A landing page': 'Une landing page', 'An app': 'Une application', 'I’m not sure yet': 'Je ne sais pas encore',
  'What do you teach?': 'Qu’enseignez-vous ?', Languages: 'Les langues', 'School subjects': 'Des matières scolaires', University: 'À l’université', 'A craft or trade': 'Un métier ou un artisanat', 'Professional training': 'La formation professionnelle',
  'Where are you in your career?': 'Où en êtes-vous dans votre carrière ?', 'Just starting': 'Je débute', 'With an agency': 'En agence', Freelance: 'En freelance', 'I run an agency': 'Je dirige une agence',
  'What do you do?': 'Que faites-vous ?', Health: 'Santé', Law: 'Droit', 'Architecture or design': 'Architecture ou design', 'Research or teaching': 'Recherche ou enseignement', 'Business or consulting': 'Affaires ou conseil', 'Something else': 'Autre chose',
  'What do you sell?': 'Que vendez-vous ?', Fashion: 'Mode', Food: 'Alimentation', 'Files or courses': 'Fichiers ou cours', 'Things made to order': 'Objets sur mesure',
  'What should people do on the page?': 'Que doit-on faire sur la page ?', Buy: 'Acheter', Book: 'Réserver', 'Sign up': 'S’inscrire', 'Call or message me': 'M’appeler ou m’écrire', 'Get a ticket': 'Prendre un billet',
  'What does it replace?': 'Que remplace-t-elle ?', 'A spreadsheet': 'Un tableur', Paper: 'Du papier', 'WhatsApp messages': 'Des messages WhatsApp', 'An old program': 'Un ancien logiciel', 'Nothing yet': 'Rien pour l’instant',
  'What would make this worth it for you?': 'Qu’est-ce qui en vaudrait la peine pour vous ?', 'More clients': 'Plus de clients', 'Teaching online': 'Enseigner en ligne', 'Selling online': 'Vendre en ligne', 'Looking more professional': 'Une image plus professionnelle', 'Less time on admin': 'Moins de temps sur l’administratif',
  'What should it have?': 'Que doit-elle proposer ?', 'Video lessons': 'Leçons vidéo', Quizzes: 'Quiz', Flashcards: 'Flashcards', Exams: 'Examens', Certificates: 'Certificats', 'Live classes': 'Cours en direct', Payments: 'Paiements', 'A study assistant': 'Assistant d’étude', 'A parents’ view': 'Espace parents',
  'What should your page include?': 'Que doit contenir votre page ?', 'My book': 'Mon book', 'Comp card': 'Composite', 'Full sizes': 'Mensurations complètes', '3D figure': 'Silhouette 3D', 'Booking calendar': 'Calendrier de réservation', 'Private agency link': 'Lien privé pour les agences', Reel: 'Bande démo',
  'What should people find?': 'Que doit-on y trouver ?', 'Certificates to open': 'Certificats à ouvrir', 'Papers and talks': 'Articles et conférences', 'Past work': 'Réalisations', 'Online booking': 'Prise de rendez-vous en ligne', 'Résumé to download': 'CV à télécharger', Articles: 'Articles de blog',
  'What does the store need?': 'De quoi la boutique a-t-elle besoin ?', '3D products': 'Produits en 3D', 'Card payments': 'Paiement par carte', 'Cash on delivery': 'Paiement à la livraison', 'Delivery by city': 'Livraison par ville', 'Discount codes': 'Codes promo', 'Stock tracking': 'Suivi du stock',
  'What is it for?': 'Pour quoi faire ?', 'A launch': 'Un lancement', 'An advert': 'Une publicité', 'An event': 'Un événement', 'Testing an idea': 'Tester une idée', 'A waiting list': 'Une liste d’attente',
  'Who will use it?': 'Qui va l’utiliser ?', 'Only me': 'Moi seulement', 'My team': 'Mon équipe', 'My clients': 'Mes clients', 'My suppliers': 'Mes fournisseurs', Anyone: 'Tout le monde',
  'What do you have to show?': 'Qu’avez-vous à montrer ?', Photographs: 'Des photos', Products: 'Des produits', 'Lessons or courses': 'Des leçons ou des cours', 'Past projects': 'Des projets réalisés', 'Not much yet': 'Pas grand-chose encore',
  'A web address': 'Une adresse web', 'A logo': 'Un logo', Texts: 'Des textes', 'A website already': 'Déjà un site', French: 'Français', English: 'Anglais', Arabic: 'Arabe', 'Another one': 'Une autre',
  'As soon as possible': 'Dès que possible', 'In a month or two': 'Dans un mois ou deux', 'For a date': 'Pour une date précise', 'I’m only exploring': 'Je me renseigne seulement'
};
const nb = (s) => s.replace(/ ([;?!])/g, '\u202f$1').replace(/ :/g, '\u00a0:');
export const say = (x) => nb(SAY[x] || x);
export const guess = (what, kind) => nb(`Pour ${{ 'More clients': 'avoir plus de clients', 'Looking more professional': 'une image plus professionnelle', 'Less time on admin': 'passer moins de temps sur l’administratif' }[what] || low(say(what))}, la plupart des gens commencent par <b>${low(say(KIND[kind][0]))}</b>.`);

const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} et ${a[a.length - 1]}`), small = (x) => (/^(3D|CV)/.test(say(x)) ? say(x) : low(say(x)));
const TWO = {
  Languages: 'J’enseigne les langues.', 'School subjects': 'J’enseigne des matières scolaires.', University: 'J’enseigne à l’université.', 'A craft or trade': 'J’enseigne un métier ou un artisanat.', 'Professional training': 'Je forme des professionnels.',
  'Just starting': 'Je débute comme mannequin.', 'With an agency': 'Je suis en agence.', Freelance: 'Je travaille en freelance.', 'I run an agency': 'Je dirige une agence de mannequins.',
  Health: 'Je travaille dans la santé.', Law: 'Je travaille dans le droit.', 'Architecture or design': 'Je travaille dans l’architecture ou le design.', 'Research or teaching': 'Je travaille dans la recherche ou l’enseignement.', 'Business or consulting': 'Je travaille dans les affaires ou le conseil.',
  Fashion: 'Je vends des articles de mode.', Food: 'Je vends des produits alimentaires.', 'Files or courses': 'Je vends des fichiers ou des cours.', 'Things made to order': 'Je vends des objets faits sur mesure.',
  Buy: 'On devrait pouvoir y acheter.', Book: 'On devrait pouvoir y réserver.', 'Sign up': 'On devrait pouvoir s’y inscrire.', 'Call or message me': 'On devrait pouvoir m’appeler ou m’écrire.', 'Get a ticket': 'On devrait pouvoir y prendre un billet.',
  'A spreadsheet': 'Elle remplacerait un tableur.', Paper: 'Elle remplacerait du papier.', 'WhatsApp messages': 'Elle remplacerait des messages WhatsApp.', 'An old program': 'Elle remplacerait un ancien logiciel.', 'Nothing yet': 'C’est une idée nouvelle.',
  'More clients': 'Ce qui compte le plus pour moi, c’est d’avoir plus de clients.', 'Teaching online': 'Ce qui compte le plus pour moi, c’est d’enseigner en ligne.', 'Selling online': 'Ce qui compte le plus pour moi, c’est de vendre en ligne.', 'Looking more professional': 'Ce qui compte le plus pour moi, c’est une image plus professionnelle.', 'Less time on admin': 'Ce qui compte le plus pour moi, c’est de passer moins de temps sur l’administratif.'
};
const two = (A) => (A.teach === 'Something else' ? (A.kind === 'store' ? 'Je vous dis ce que je vends plus bas.' : 'Je vous parle de mon travail plus bas.') : TWO[A.teach]);
const three = (A) => { const n = A.need; if (A.kind === 'landing') return `Ce serait pour ${list(n.map(small))}.`; if (A.kind === 'app') return `Elle serait utilisée par ${list(n.map((x) => (x === 'Only me' ? 'moi' : small(x))))}.`; if (A.kind === 'unsure') return n.includes('Not much yet') ? 'Je n’ai pas encore grand-chose à montrer.' : `Je peux montrer ${list(n.map((x) => (x === 'Certificates' ? 'des certificats' : small(x))))}.`; return `J’aimerais y trouver : ${list(n.map(small))}.`; };
const when = (A) => ({ 'As soon as possible': 'J’en aurais besoin dès que possible.', 'In a month or two': 'J’en aurais besoin dans un mois ou deux.', 'For a date': A.date ? `J’en aurais besoin pour le ${new Date(A.date + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'J’en aurais besoin pour une date précise.', 'I’m only exploring': 'Rien ne presse, je me renseigne seulement.' }[A.when]);
export function letter(A, u = (s) => s, gap = () => '') {
  const L = [], put = (ok, s, w) => L.push(ok ? s() : gap(w));
  L.push(A.kind === 'unsure' ? `Bonjour, je voudrais un site, mais ${u('je ne sais pas encore')} lequel.` : `Bonjour, je voudrais ${A.kind ? u(low(say(KIND[A.kind][0]))) : gap(9)}.`);
  if (A.kind) { put(A.teach, () => u(two(A)), 12); put(A.need.length, () => u(nb(three(A))), 14); }
  put(A.have.length, () => (A.have.includes('Nothing yet') ? u('Je pars de zéro.') : `J’ai déjà ${u(list(A.have.map((x) => (x === 'A website already' ? 'un site' : small(x)))))}.`), 10);
  put(A.lang.length, () => `${{ app: 'L’application', landing: 'La page' }[A.kind] || 'Le site'} devrait parler ${u(list(A.lang.map((x) => (x === 'Another one' ? 'une autre langue' : small(x)))))}.`, 8); put(A.when, () => u(when(A)), 9);
  return { text: L.filter(Boolean).join(' '), more: [A.note.trim() && u(A.note.trim()), A.link.trim() && `${nb('Voici un lien :')} ${u(A.link.trim())}`].filter(Boolean), sig: [A.name.trim() ? u(A.name.trim()) : gap(8), A.email.trim() ? u(A.email.trim()) : gap(10)].filter(Boolean) };
}
export const subject = (A) => nb(`Nouveau projet : ${!A.kind || A.kind === 'unsure' ? 'un site' : low(say(KIND[A.kind][0]))}, pour ${A.name.trim()}`);
