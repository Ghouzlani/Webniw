import { $, $$, on, still, lang as HERE, face, press, flip, wait } from './lib/dom.js';
import { canvasToPdf, save } from './lib/pdf.js';
import { drawCertificate } from './lib/certificate.js';

/* ---------- one site, four professions, three languages ---------- */
const P = {
  doctor: { url: 'salmaidrissi.com', c: '#16307a', n: { en: 'Dr Salma Idrissi', fr: 'Dr Salma Idrissi', ar: 'د. سلمى الإدريسي' },
    en: ['Cardiologist in Casablanca', 'Fifteen years of looking after hearts, and of explaining things in plain words.', 'Book a consultation', 'Read my papers', [['15 years', 'in practice'], ['4 certificates', 'open to check'], ['3 languages', 'spoken here']]],
    fr: ['Cardiologue à Casablanca', 'Quinze ans à soigner les cœurs et à expliquer les choses avec des mots simples.', 'Prendre rendez-vous', 'Lire mes articles', [['15 ans', 'de pratique'], ['4 certificats', 'à consulter'], ['3 langues', 'parlées ici']]],
    ar: ['طبيبة قلب في الدار البيضاء', 'خمس عشرة سنة من العناية بالقلوب، ومن شرح الأمور بكلمات بسيطة.', 'احجز موعدًا', 'اقرأ أبحاثي', [['15 سنة', 'من الممارسة'], ['4 شهادات', 'يمكن التحقق منها'], ['3 لغات', 'نتحدثها هنا']]] },
  lawyer: { url: 'lahlou-avocat.ma', c: '#4a1d2c', n: { en: 'Mehdi Lahlou', fr: 'Mehdi Lahlou', ar: 'المهدي لحلو' },
    en: ['Business lawyer in Rabat', 'Contracts, companies and disputes, handled before they become expensive.', 'Ask a question', 'Areas of work', [['12 years', 'at the bar'], ['Fixed fees', 'for most work'], ['1 day', 'to get a reply']]],
    fr: ['Avocat d’affaires à Rabat', 'Contrats, sociétés et litiges, traités avant qu’ils ne coûtent cher.', 'Poser une question', 'Domaines d’activité', [['12 ans', 'au barreau'], ['Prix fixes', 'pour la plupart des dossiers'], ['1 jour', 'pour vous répondre']]],
    ar: ['محامي أعمال في الرباط', 'العقود والشركات والنزاعات، نعالجها قبل أن تصبح مكلفة.', 'اطرح سؤالًا', 'مجالات العمل', [['12 سنة', 'في المحاماة'], ['أتعاب محددة', 'لأغلب الملفات'], ['يوم واحد', 'للرد عليك']]] },
  architect: { url: 'inescarvalho.com', c: '#0a4a40', n: { en: 'Inès Carvalho', fr: 'Inès Carvalho', ar: 'إيناس كارفاليو' },
    en: ['Architect, houses and schools', 'Quiet buildings with good light, drawn by hand before anything else.', 'Start a project', 'See the houses', [['31 buildings', 'finished'], ['2 studios', 'Lisbon and Tangier'], ['Stone, lime', 'and local wood']]],
    fr: ['Architecte, maisons et écoles', 'Des bâtiments calmes, bien éclairés, dessinés à la main avant toute chose.', 'Démarrer un projet', 'Voir les maisons', [['31 bâtiments', 'livrés'], ['2 ateliers', 'Lisbonne et Tanger'], ['Pierre, chaux', 'et bois local']]],
    ar: ['مهندسة معمارية، بيوت ومدارس', 'مبانٍ هادئة بإضاءة جيدة، نرسمها باليد قبل أي شيء آخر.', 'ابدأ مشروعًا', 'شاهد البيوت', [['31 مبنى', 'اكتمل بناؤها'], ['مكتبان', 'لشبونة وطنجة'], ['حجر وجير', 'وخشب محلي']]] },
  researcher: { url: 'danielokafor.org', c: '#4b2a78', n: { en: 'Daniel Okafor', fr: 'Daniel Okafor', ar: 'دانيال أوكافور' },
    en: ['Researcher in soil and water', 'I study how dry land keeps its water, and share the data with anyone who needs it.', 'Read the papers', 'Get the data', [['11 papers', 'four as first author'], ['6 datasets', 'free to download'], ['2 courses', 'this semester']]],
    fr: ['Chercheur, sols et eau', 'J’étudie comment les terres sèches gardent leur eau, et je partage les données.', 'Lire les articles', 'Obtenir les données', [['11 articles', 'dont quatre en premier auteur'], ['6 jeux de données', 'en accès libre'], ['2 cours', 'ce semestre']]],
    ar: ['باحث في التربة والمياه', 'أدرس كيف تحتفظ الأراضي الجافة بمائها، وأشارك البيانات مع من يحتاجها.', 'اقرأ الأبحاث', 'احصل على البيانات', [['11 بحثًا', 'أربعة منها كمؤلف أول'], ['6 مجموعات بيانات', 'متاحة مجانًا'], ['مادتان', 'هذا الفصل']]] }
};
const NAV = { en: ['Work', 'Experience', 'Certificates', 'Contact'], fr: ['Travaux', 'Parcours', 'Certificats', 'Contact'], ar: ['الأعمال', 'المسار', 'الشهادات', 'اتصل بي'] };
const ps = $('#ps'); let job = 'doctor', lang = HERE, dip = null; press($('#lang'), $(`#lang [data-k="${HERE}"]`));
function paint(dir) {
  const p = P[job], [role, line, a, b, facts] = p[lang], html = `<div class="ps__p" lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" style="--c:${p.c}"><p class="ps__n"><b>${p.n[lang]}</b>${NAV[lang].map((x) => `<span>${x}</span>`).join('')}</p><div class="ps__m"><p class="ps__h">${p.n[lang]}</p><p class="ps__r">${role}</p><p>${line}</p><p class="ps__b"><span>${a}</span><span>${b}</span></p></div><ul>${facts.map(([x, y]) => `<li><b>${x}</b>${y}</li>`).join('')}</ul></div>`;
  $('#dip').classList.toggle('is-rtl', lang === 'ar'); $('#dip').classList.toggle('is-other', p !== Object.values(P)[0]); $('[data-u]').textContent = p.url + (lang === 'en' ? '' : `/${lang}`); const old = ps.firstElementChild; ps.insertAdjacentHTML('beforeend', html); const nu = ps.lastElementChild; if (!old) return; if (still) return old.remove();
  const f = lang === 'ar' ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)'; $$('.ps__p', ps).slice(0, -2).forEach((x) => x.remove()); nu.animate([{ clipPath: f }, { clipPath: 'inset(0)' }], { duration: 720, easing: 'cubic-bezier(.65,0,.15,1)' }).onfinish = () => old.remove(); dip?.(p);
}
on($('#job'), 'click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.k !== job) { job = b.dataset.k; press($('#job'), b); paint(); } });
on($('#lang'), 'click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.k !== lang) { lang = b.dataset.k; press($('#lang'), b); paint(); } }); paint();

/* ---------- the certificate in front of it ---------- */
const COURSE = { doctor: 'Advanced Echocardiography', lawyer: 'International Arbitration', architect: 'Restoration of Historic Buildings', researcher: 'Field Hydrology, Distinction' };
(async () => {
  const S = await import('./three/studio.js'), box = $('#dip'); if (!S.hasGL()) { dip = () => { $('.gl__still', box).hidden = job !== 'doctor'; }; return; } const { createDiploma } = await import('./three/diploma.js'), cv = $('canvas', box);
  const st = new S.Studio(cv, { fov: 26, tone: '#c4c8d2', light: 1.5, front: 1.1 }), txt = () => ({ name: P[job].n[HERE], course: COURSE[job], left: 'Institute of Practice', right: '14 June 2025' }), d = createDiploma({ width: 1, text: txt() }); st.turntable.add(d.root); st.key(-3, 4, 5, 1.4); const spin = S.turnable(cv, { start: -.38, drift: 0, tilt: .4 }); let extra = 0;
  dip = () => { extra = still ? 0 : Math.PI * 2; d.draw(txt()); }; st.onFit((w, h) => { st.camera.position.set(0, -.02, Math.max(2.35, 2.2 / Math.min(1, w / h))); st.camera.lookAt(0, -.02, 0); });
  st.onTick((dt, t) => { spin.update(dt); extra = S.damp(extra, 0, 3.4, dt); st.turntable.rotation.set(-.10 + spin.tilt, spin.angle + extra + (still ? 0 : Math.sin(t * .6) * .10), .05); st.turntable.position.y = still ? 0 : Math.sin(t * .9) * .015; if (!box.classList.contains('is-live')) { box.classList.add('is-live'); window.READY = 1; } });
})();

/* ---------- certificates ---------- */
const CT = [
  { course: 'Advanced Echocardiography', by: 'Institute of Practice', d: '14 June 2025', no: 'IP-25-1187', tone: '#16307a' }, { course: 'Medical French, Level C1', by: 'Lycée du Port', d: '2 March 2024', no: 'LP-24-0312', tone: '#a3082f' },
  { course: 'Teaching in Higher Education', by: 'Open Faculty of Rabat', d: '30 September 2023', no: 'OF-23-0940', tone: '#0a4a40' }, { course: 'First Aid Instructor', by: 'Atlas Response', d: '11 January 2023', no: 'AR-23-0021', tone: '#4b2a78' }
];
const g = $('#ct-g'), dlg = $('#dlg'), big = $('canvas', dlg); const text = (c) => ({ name: 'Salma Idrissi', course: c.course, left: c.by, right: c.d, tone: c.tone });
g.innerHTML = CT.map((c, i) => `<li><button type="button" data-i="${i}"><canvas width="1000" height="720" aria-hidden="true"></canvas><b>${c.course}</b><span>${c.by}, ${c.d.split(' ').pop()}</span></button></li>`).join('');
face('500 40px "Ysabeau"').then(() => $$('canvas', g).forEach((c, i) => drawCertificate(c, text(CT[i])))); let cur = 0;
on(g, 'click', (e) => { const b = e.target.closest('button'); if (!b) return; cur = +b.dataset.i; const c = CT[cur]; drawCertificate(big, text(c)); $('#dlg-h').textContent = c.course; $('[data-by]', dlg).textContent = c.by; $('[data-on]', dlg).textContent = c.d; $('[data-no]', dlg).textContent = c.no; dlg.style.setProperty('--tone', c.tone); dlg.showModal(); if (!still) { const a = $('canvas', b).getBoundingClientRect(), z = big.getBoundingClientRect(); big.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - z.left}px,${a.top - z.top}px) scale(${a.width / z.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' }); } });
on($('[data-x]', dlg), 'click', () => dlg.close()); on(dlg, 'click', (e) => e.target === dlg && dlg.close());
on($('[data-dl]', dlg), 'click', async (e) => { const b = e.currentTarget; b.disabled = true; save(await canvasToPdf(big, 842, 606), `sample-${CT[cur].no.toLowerCase()}.pdf`); b.disabled = false; b.textContent = 'Downloaded'; await wait(2000); b.textContent = 'Download the PDF'; });

/* ---------- papers ---------- */
const PA = [
  { t: 'How terraces hold water through a dry summer', j: 'Journal of Dryland Soils', y: 2026, v: '14(2)', p: '101–119', a: 'Two years of readings from forty terraces show that stone walls slow evaporation more than shade does.' },
  { t: 'Reading soil moisture from the colour of the ground', j: 'Field Methods Quarterly', y: 2025, v: '31(4)', p: '55–70', a: 'A phone camera and a printed card come within four percent of a laboratory sensor.' },
  { t: 'What farmers already know about rain', j: 'Water and Society', y: 2023, v: '8(1)', p: '12–33', a: 'Sixty interviews, compared with eleven years of weather records from the same valleys.' }
];
let style = 'apa'; const cite = (p) => (style === 'apa' ? `Okafor, D. (${p.y}). ${p.t}. ${p.j}, ${p.v}, ${p.p}.` : style === 'mla' ? `Okafor, Daniel. “${p.t}.” ${p.j}, vol. ${p.v.split('(')[0]}, no. ${p.v.match(/\((\d+)/)[1]}, ${p.y}, pp. ${p.p}.` : `@article{okafor${p.y},\n  author = {Okafor, Daniel},\n  title = {${p.t}},\n  journal = {${p.j}},\n  year = {${p.y}},\n  volume = {${p.v.split('(')[0]}},\n  number = {${p.v.match(/\((\d+)/)[1]}},\n  pages = {${p.p.replace('–', '--')}}\n}`);
const pl = $('#pa-l'); pl.innerHTML = PA.map((p, i) => `<li><details name="pa" ${i ? '' : 'open'}><summary dir="auto"><b>${p.t}</b><span>${p.j}, ${p.y}</span></summary><p>${p.a}</p><pre data-i="${i}" dir="auto"></pre><button class="btn btn--sm btn--ink" type="button" data-c="${i}">Copy the citation</button></details></li>`).join('');
const cites = () => $$('pre', pl).forEach((x) => { x.textContent = cite(PA[x.dataset.i]); x.classList.toggle('is-code', style === 'bib'); }); cites();
on($('#pa-k'), 'click', (e) => { const b = e.target.closest('button'); if (b) { style = b.dataset.k; press($('#pa-k'), b); cites(); } });
on(pl, 'click', async (e) => { const b = e.target.closest('[data-c]'); if (!b) return; try { await navigator.clipboard.writeText(cite(PA[b.dataset.c])); b.textContent = 'Copied'; } catch { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selected, now copy it'; } setTimeout(() => { b.textContent = 'Copy the citation'; }, 2200); });

/* ---------- three readers ---------- */
const ol = $('#au-l'), order = (k) => { const li = $$('li', ol); flip(li, () => li.sort((a, b) => a.dataset.o.split(',')[k] - b.dataset.o.split(',')[k]).forEach((x, i) => { ol.append(x); x.classList.toggle('is-top', i < 3); }), { duration: 760, stagger: 22 }); }; order(0);
on($('#au-k'), 'click', (e) => { const b = e.target.closest('button'); if (b) { press($('#au-k'), b); order(+b.dataset.k); } });
