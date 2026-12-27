/* La lettre en français. Même forme que letter() dans brief.js */
export const LANGUAGE = 'fr';
const KIND = { academy: 'd’une académie en ligne', model: 'd’un portfolio de mannequin', professional: 'd’un site pour mon activité', store: 'd’une boutique en ligne', unsure: 'd’un site, sans savoir encore lequel' };
const WHEN = { soon: 'Je voudrais commencer dès que possible.', later: 'Je voudrais commencer dans un mois ou deux.', looking: 'Pour l’instant, je me renseigne.' };
export const letter = (A) => ({ text: `Bonjour, j’ai besoin ${KIND[A.kind] || 'd’un site'}.`, more: [A.note.trim(), WHEN[A.when]].filter(Boolean), sig: [A.name, A.email, A.phone && `${A.phone} (vous pouvez m’appeler)`].map((s) => s && s.trim()).filter(Boolean) });
export const subject = (A) => `Nouveau projet\u00a0: ${{ academy: 'académie', model: 'portfolio de mannequin', professional: 'site professionnel', store: 'boutique' }[A.kind] || 'site'}, pour ${A.name.trim()}`;
