/* Builds the site into public/, in English, French and Arabic. Run `npm run build` after changing anything in src/.
   The result is committed, so Cloudflare only has to serve the public folder. */
import { build } from 'esbuild';
import rtlcss from 'rtlcss';
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync, watch } from 'fs';
import { createHash } from 'crypto';
import { createServer } from 'http';
import { join, extname, relative } from 'path';
import { LANGS, loadWords, translator, unused } from './words.mjs';

const SITE = 'https://webniw.com', EMAIL = 'contact@webniw.com', OUT = process.env.OUT || 'public', IMAGES = 'public', lenient = process.argv.includes('--draft');
const read = (f) => readFileSync(f, 'utf8');
const NAV = [['academy', 'Academies'], ['models', 'Models'], ['professionals', 'Professionals'], ['stores', 'Stores'], ['landing-pages', 'Landing pages'], ['apps', 'Apps']];
const FONTS = { en: ['ysabeau', 'mona'], fr: ['ysabeau', 'mona'], ar: ['alexandria-ar'] };
/* links to our own pages stay in the language of the page */
const own = (s, base) => (base ? s.replace(/(href=")\/(?!assets\/|favicon|apple-|fr\/|ar\/)/g, `$1${base}/`) : s);

/* Arabic letters reach higher and lower than Latin ones: lines set tighter than 1.32 are opened up. The wordmark stays as it is */
const roomy = (css) => css.replace(/([^{}]+)\{([^{}]*)\}/g, (rule, sel, body) => (/\.mark|foot__mark|fan__art/.test(sel) ? rule : `${sel}{${body.replace(/(^|;)((?:line-height|font):[^;]*)/g, (x, a, d) => a + d.replace(/(line-height:|\/)(\d*\.?\d+)(?=$|\s)/, (y, k, n) => (n < 1.32 ? `${k}1.32` : y)))}}`));

async function styles() {
  const [made, arabic] = await Promise.all(['site', 'arabic'].map((n) => build({ entryPoints: [`src/styles/${n}.css`], bundle: true, minify: true, write: false, target: ['safari16', 'chrome111', 'firefox113'], external: ['/assets/*'], legalComments: 'none' })));
  const ltr = made.outputFiles[0].text, put = (n, s) => { writeFileSync(`${OUT}/assets/${n}`, s); return `/assets/${n}?v=${createHash('sha1').update(s).digest('hex').slice(0, 8)}`; };
  return { ltr: put('site.css', ltr), rtl: put('site-rtl.css', roomy(rtlcss.process(ltr)) + arabic.outputFiles[0].text) };
}

/* one set of scripts for each language. Files without words come out identical, so the 3D library is shared */
async function scripts(lang, t) {
  const entries = readdirSync('src/js').filter((f) => f.endsWith('.js') && !f.startsWith('_')).map((f) => `src/js/${f}`), { base } = LANGS[lang];
  const plugin = { name: 'language', setup(b) {
    if (lang === 'en') return;
    b.onResolve({ filter: /^\.\.?\/.*\.js$/ }, (a) => { const f = join(a.resolveDir, a.path).replace(/\.js$/, `.${lang}.js`); return existsSync(f) ? { path: f } : undefined; });
    b.onLoad({ filter: /\/src\/js\/.*\.js$/ }, (a) => { const name = relative('src/js', a.path); return { contents: own(name.endsWith(`.${lang}.js`) ? read(a.path) : t.script(read(a.path), name), base), loader: 'js' }; });
  } };
  /* the pictures with words in them that exist in this language: name.fr.webp, name.ar.webp */
  const pics = readdirSync(`${IMAGES}/assets/img`).filter((f) => f.endsWith(`.${lang}.webp`)).map((f) => f.replace(`.${lang}.webp`, ''));
  const r = await build({ entryPoints: entries, bundle: true, splitting: true, format: 'esm', minify: true, target: ['es2022', 'safari16'], charset: 'utf8', define: { TRANSLATED: JSON.stringify(pics) }, outdir: `${OUT}/assets/js`, entryNames: '[name]-[hash]', chunkNames: 'c-[hash]', metafile: true, legalComments: 'none', plugins: [plugin] });
  const js = {}, deps = {}, web = (f) => '/' + relative(OUT, f);
  for (const [f, o] of Object.entries(r.metafile.outputs)) if (o.entryPoint) { const n = o.entryPoint.split('/').pop().replace('.js', ''); js[n] = web(f); deps[n] = o.imports.filter((i) => i.kind === 'import-statement').map((i) => web(i.path)); }
  return { js, deps };
}

async function run() {
  rmSync(`${OUT}/assets/js`, { recursive: true, force: true }); mkdirSync(`${OUT}/assets/js`, { recursive: true });
  const words = loadWords(), css = await styles(), part = (n) => read(`src/partials/${n}.html`), pages = readdirSync('src/pages').filter((x) => x.endsWith('.html')), urls = [], wrong = [];
  for (const [lang, L] of Object.entries(LANGS)) {
    const t = lang === 'en' ? null : translator(words, lang), { js, deps } = await scripts(lang, t), dir = OUT + L.base; mkdirSync(dir, { recursive: true });
    for (const f of pages) {
      const src = read(`src/pages/${f}`), m = src.match(/^<!--(\{[\s\S]*?\})-->\n/), d = JSON.parse(m[1]), slug = f.replace('.html', ''), path = slug === 'index' ? '/' : `/${slug}`;
      const links = NAV.map(([s, x]) => `<li><a href="/${s}"${s === slug ? ' aria-current="page"' : ''}>${x}</a></li>`).join('');
      const use = ['site', ...(d.scripts || [])], pre = [...new Set(use.flatMap((s) => [js[s], ...(deps[s] || [])]))];
      let html = part('page').replace('{{main}}', () => src.slice(m[0].length)).replace('{{header}}', () => part(d.header || 'header')).replace('{{footer}}', () => (d.footer === false ? '' : part('footer')));
      html = html.replace(/\{\{>([\w-]+)(?:\s([^}]*))?\}\}/g, (_, n, a = '') => { let h = part(n); a.split('|').forEach((kv) => { const i = kv.indexOf('='); if (i > 0) h = h.replaceAll(`{{${kv.slice(0, i).trim()}}}`, kv.slice(i + 1).trim()); }); return h; });
      const say = (s) => (t ? t.text(s, slug) : s), at = (k) => SITE + LANGS[k].base + path, ld = d.ld && { ...d.ld, ...(d.ld.description ? { description: say(d.ld.description) } : {}), ...(d.ld.url ? { url: at(lang) } : {}) };
      const v = { lang, dir: L.dir, locale: L.og, title: d.title, description: d.description, og: d.og || d.title, url: at(lang), share: `${SITE}/assets/share/${d.share || slug}.jpg`, body: d.body || '', theme: d.theme || '#e3e6eb', nav: links, css: css[L.dir], email: EMAIL, site: SITE, year: '2026', robots: d.robots ? `<meta name="robots" content="${d.robots}">` : '',
        head: FONTS[lang].map((x) => `<link rel="preload" href="/assets/fonts/${x}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n') + (d.preload || []).map((p) => `<link rel="preload" href="${p[0]}" as="${p[1]}"${p[1] === 'font' ? ' type="font/woff2" crossorigin' : ''}>`).join(''),
        scripts: pre.slice(use.length).map((s) => `<link rel="modulepreload" href="${s}">`).join('') + use.map((s) => `<script type="module" src="${js[s]}"></script>`).join(''), ld: ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : '' };
      html = html.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (k === 'langs' || k === 'others') return _; if (!(k in v)) throw new Error(`${f}: unknown {{${k}}}`); return v[k]; });
      if (t) { html = own(t.page(html, slug), L.base); html = html.replace(/\/assets\/(img|share)\/([\w-]+)\.(webp|jpg)/g, (s, k, n, x) => (existsSync(`${IMAGES}/assets/${k}/${n}.${lang}.${x}`) ? `/assets/${k}/${n}.${lang}.${x}` : s)); }
      html = html.replaceAll('{{langs}}', Object.entries(LANGS).map(([k, x]) => `<li><a href="${x.base}${path}" lang="${k}" hreflang="${k}" data-lang data-ask="${x.ask}" data-shut="${x.shut}"${k === lang ? ' aria-current="true"' : ''}>${x.name}</a></li>`).join(''))
        .replaceAll('{{others}}', d.robots ? '' : [...Object.keys(LANGS).map((k) => [k, k]), ['x-default', 'en']].map(([h, k]) => `<link rel="alternate" hreflang="${h}" href="${at(k)}">`).join('\n'));
      writeFileSync(`${dir}/${f}`, html); if (!d.robots) urls.push(v.url);
    }
    if (t) wrong.push(...[...new Set(t.miss)].map((x) => `no ${lang} for ${x}`));
  }
  wrong.push(...unused(words).map((x) => `never used: ${x}`));
  writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.sort().map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
  if (wrong.length) { console.error(`\n${wrong.length} sentences to fix in src/words:\n${wrong.join('\n')}`); if (!lenient) throw new Error('The words are not complete.'); }
  console.log('built', urls.length, 'pages', new Date().toLocaleTimeString());
}
await run();
if (process.argv.includes('--watch') || process.argv.includes('--serve')) { let w; watch('src', { recursive: true }, () => { clearTimeout(w); w = setTimeout(() => run().catch((e) => console.error(e.message)), 120); }); }
if (process.argv.includes('--serve')) {
  const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.xml': 'application/xml', '.txt': 'text/plain' }, port = +process.env.PORT || 8120;
  createServer((q, s) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); let f = join(OUT, p.endsWith('/') ? p + 'index.html' : p), c = 200; if (!extname(f)) f += '.html'; if (!existsSync(f)) { f = join(OUT, p.match(/^\/(fr|ar)\//)?.[1] || '', '404.html'); c = 404; } s.writeHead(c, { 'content-type': T[extname(f)] || 'application/octet-stream' }); s.end(readFileSync(f)); }).listen(port, () => console.log(`http://localhost:${port}`));
}
