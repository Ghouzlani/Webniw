/* Puts the site into French and Arabic while it is being built.
   The English in src/ is the original. src/words/*.txt holds the translations: English, French and Arabic on three lines,
   then an empty line. "=" repeats the English. A section starts with "## " and the files it is for; "## … !code" swaps
   exact pieces of code instead of sentences. The build stops when a page has a sentence without a translation. */
import { readFileSync, readdirSync } from 'fs';

export const LANGS = {
  en: { name: 'English', dir: 'ltr', base: '', og: 'en_GB', ask: 'Read in English', shut: 'Close' },
  fr: { name: 'Français', dir: 'ltr', base: '/fr', og: 'fr_FR', ask: 'Lire en français', shut: 'Fermer' },
  ar: { name: 'العربية', dir: 'rtl', base: '/ar', og: 'ar_MA', ask: 'اقرأ بالعربية', shut: 'إغلاق' }
};
const COL = { fr: 1, ar: 2 }, DIR = 'src/words';

/* French wants a thin space before ; ? ! and a hard one before a colon. ⟦…⟧ keeps left-to-right text whole inside Arabic */
const tidy = { fr: (s) => s.replace(/ ([;?!»])/g, '\u202f$1').replace(/« /g, '«\u202f').replace(/ :/g, '\u00a0:').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d) (MAD|cm|%)/g, '$1\u00a0$2'), ar: (s) => s.replace(/⟦/g, '\u2066').replace(/⟧/g, '\u2069').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0') };

export function loadWords() {
  const files = {}, code = {};
  for (const f of readdirSync(DIR).filter((x) => x.endsWith('.txt')).sort()) {
    let into = null, isCode = false;
    for (const block of readFileSync(`${DIR}/${f}`, 'utf8').split(/\n\s*\n/)) {
      let rows = block.split('\n').filter((x) => x.trim() && !x.startsWith('//')); if (!rows.length) continue;
      if (rows[0].startsWith('## ')) { isCode = rows[0].endsWith('!code'); into = rows[0].slice(3).replace(' !code', '').trim().split(/\s+/); rows = rows.slice(1); if (!rows.length) continue; }
      if (rows.length !== 3) throw new Error(`${f}: expected three lines, got ${rows.length}:\n${rows.join('\n')}`);
      const [en, ...rest] = rows.map((x) => x.trim()), all = [en, ...rest.map((x) => (x === '=' ? en : x))];
      for (const s of rest) if (!isCode && /['"`\\]|\$\{/.test(s)) throw new Error(`${f}: use ’ and « » in translations, not plain quotes:\n${s}`);
      const entry = { all, from: f, used: new Set() }; for (const k of into) ((isCode ? code : files)[k] ||= new Map()).set(en, entry);
    }
  }
  return { files, code };
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), OPEN = '\u0001', SHUT = '\u0002';
const ATTR = /\b(alt|aria-label|placeholder|title|content)="([^"]*)"/g;
/* things that read the same everywhere: addresses, the wordmark, codes */
const SAME = /^(web|n|i|w|webniw|Webniw\.?|WhatsApp|[\w.+-]+@[\w.-]+|(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?|[A-Z]{2}-[\d-]+|website|summary_large_image|width=device-width.*|image\/\S+|#[0-9a-f]{6}|noindex|[a-z]{2}_[A-Z]{2}|\{\{\w+\}\})$/;

export function translator(words, lang) {
  const col = COL[lang], miss = [], maps = (name) => [words.files[name], words.files.all].filter(Boolean);
  const find = (s, name) => { for (const m of maps(name)) { const e = m.get(s); if (e) { e.used.add(lang); return tidy[lang](e.all[col]); } } return null; };
  const letters = (s) => /\p{Script=Latin}/u.test(s.replace(/&\w+;/g, ''));
  /* exact pieces first, so a sentence inside them is left alone */
  const swap = (src, name, hold) => { for (const m of [words.code[name], words.code.all].filter(Boolean)) for (const [en, e] of [...m].sort((a, b) => b[0].length - a[0].length)) if (src.includes(en)) { e.used.add(lang); src = src.replaceAll(en, () => hold(tidy[lang](e.all[col]))); } return src; };
  const holder = () => { const kept = []; return { hold: (s) => `${OPEN}${kept.push(s) - 1}${SHUT}`, back: (s) => { while (s.includes(OPEN)) s = s.replace(/\u0001(\d+)\u0002/g, (_, i) => kept[i]); return s; } }; };
  const one = (s, name) => { const t = s.trim(); if (!t) return s; const f = find(t, name); if (f !== null) return s.replace(t, () => f); if (letters(t) && !SAME.test(t)) miss.push(`${name}: ${t}`); return s; };

  return {
    miss,
    text: one,
    /* a whole page: its text, and the attributes people hear or read */
    page(src, name) {
      const h = holder(); src = swap(src, name, h.hold); let skip = false;
      src = src.split(/(<[^>]*>)/).map((p) => { if (p.startsWith('<')) { if (/^<(script|style)\b/.test(p)) skip = true; else if (/^<\/(script|style)/.test(p)) skip = false; return p.replace(ATTR, (_, a, v) => `${a}="${one(v, name)}"`); } return skip ? p : one(p, name); }).join('');
      return h.back(src);
    },
    /* a script: whole pieces of text between quotes, tags and ${…}. Names of object keys stay as they are */
    script(src, name) {
      const h = holder(); src = swap(src, name, h.hold); const m = new Map(maps(name).reverse().flatMap((x) => [...x]));
      for (const en of [...m.keys()].sort((a, b) => b.length - a.length)) {
        if (!src.includes(en)) continue;
        src = src.replace(new RegExp(`(?<=['"\`>}]\\s*)${esc(en)}(?=\\s*['"\`<$])`, 'g'), (hit, at, all) => { const a = all.slice(0, at), b = all.slice(at + hit.length); if (/[{,]\s*['"]$/.test(a) && /^['"]\s*:/.test(b)) return hit; m.get(en).used.add(lang); return h.hold(tidy[lang](m.get(en).all[col])); });
      }
      return h.back(src);
    }
  };
}

/* sentences nobody asked for: usually the English was edited and its translation was not */
export const unused = (words) => [words.files, words.code].flatMap((g) => Object.entries(g).flatMap(([k, m]) => [...m].filter(([, e]) => !e.used.size).map(([en, e]) => `${e.from} (${k}): ${en}`)));
