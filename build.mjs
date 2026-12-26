/* Builds the site into public/. Run `npm run build` after changing anything in src/.
   The result is committed, so Cloudflare only has to serve the public folder. */
import { build, context } from 'esbuild';
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync, watch } from 'fs';
import { createHash } from 'crypto';
import { createServer } from 'http';
import { join, extname } from 'path';

const SITE = 'https://webniw.com', EMAIL = 'contact@webniw.com', OUT = 'public';
const read = (f) => readFileSync(f, 'utf8');
const NAV = [['academy', 'Academies'], ['models', 'Models'], ['professionals', 'Professionals'], ['stores', 'Stores'], ['landing-pages', 'Landing pages'], ['apps', 'Apps']];

async function run() {
  rmSync(`${OUT}/assets/js`, { recursive: true, force: true }); mkdirSync(`${OUT}/assets/js`, { recursive: true });
  const entries = readdirSync('src/js').filter((f) => f.endsWith('.js') && !f.startsWith('_')).map((f) => `src/js/${f}`);
  const r = await build({ entryPoints: entries, bundle: true, splitting: true, format: 'esm', minify: true, target: ['es2022', 'safari16'], outdir: `${OUT}/assets/js`, entryNames: '[name]-[hash]', chunkNames: 'c-[hash]', metafile: true, legalComments: 'none' });
  await build({ entryPoints: ['src/styles/site.css'], bundle: true, minify: true, target: ['safari16', 'chrome111', 'firefox113'], outfile: `${OUT}/assets/site.css`, external: ['/assets/*'], legalComments: 'none' });
  const js = {}, deps = {}; for (const [f, o] of Object.entries(r.metafile.outputs)) if (o.entryPoint) { const n = o.entryPoint.split('/').pop().replace('.js', ''); js[n] = '/' + f.replace(`${OUT}/`, ''); deps[n] = o.imports.filter((i) => i.kind === 'import-statement').map((i) => '/' + i.path.replace(`${OUT}/`, '')); }
  const css = `/assets/site.css?v=${createHash('sha1').update(read(`${OUT}/assets/site.css`)).digest('hex').slice(0, 8)}`;
  const part = (n) => read(`src/partials/${n}.html`);
  const urls = [];
  for (const f of readdirSync('src/pages').filter((x) => x.endsWith('.html'))) {
    const src = read(`src/pages/${f}`), m = src.match(/^<!--(\{[\s\S]*?\})-->\n/), d = JSON.parse(m[1]), slug = f.replace('.html', ''), path = slug === 'index' ? '/' : `/${slug}`;
    const links = (cls = '') => NAV.map(([s, t]) => `<li><a${cls} href="/${s}"${s === slug ? ' aria-current="page"' : ''}>${t}</a></li>`).join('');
    const scripts = ['site', ...(d.scripts || [])], pre = [...new Set(scripts.flatMap((s) => [js[s], ...(deps[s] || [])]))];
    let html = part('page').replace('{{main}}', () => src.slice(m[0].length)).replace('{{header}}', () => part(d.header || 'header')).replace('{{footer}}', () => (d.footer === false ? '' : part('footer')));
    html = html.replace(/\{\{>([\w-]+)(?:\s([^}]*))?\}\}/g, (_, n, a = '') => { let h = part(n); a.split('|').forEach((kv) => { const i = kv.indexOf('='); if (i > 0) h = h.replaceAll(`{{${kv.slice(0, i).trim()}}}`, kv.slice(i + 1).trim()); }); return h; });
    const v = { title: d.title, description: d.description, og: d.og || d.title, url: SITE + (path === '/' ? '/' : path), share: `${SITE}/assets/share/${d.share || slug}.jpg`, body: d.body || '', theme: d.theme || '#e3e6eb', nav: links(), css, email: EMAIL, site: SITE, year: '2026', robots: d.robots ? `<meta name="robots" content="${d.robots}">` : '', head: (d.preload || []).map((p) => `<link rel="preload" href="${p[0]}" as="${p[1]}"${p[1] === 'font' ? ' type="font/woff2" crossorigin' : ''}>`).join(''),
      scripts: pre.slice(scripts.length).map((s) => `<link rel="modulepreload" href="${s}">`).join('') + scripts.map((s) => `<script type="module" src="${js[s]}"></script>`).join(''), ld: d.ld ? `<script type="application/ld+json">${JSON.stringify(d.ld)}</script>` : '' };
    html = html.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in v)) throw new Error(`${f}: unknown {{${k}}}`); return v[k]; });
    writeFileSync(`${OUT}/${f}`, html); if (!d.robots) urls.push(v.url);
  }
  writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.sort().map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
  console.log('built', urls.length, 'pages', new Date().toLocaleTimeString());
}
await run();
if (process.argv.includes('--watch') || process.argv.includes('--serve')) { let t; watch('src', { recursive: true }, () => { clearTimeout(t); t = setTimeout(() => run().catch((e) => console.error(e.message)), 120); }); }
if (process.argv.includes('--serve')) {
  const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.xml': 'application/xml', '.txt': 'text/plain' };
  createServer((q, s) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(OUT, p === '/' ? 'index.html' : p), c = 200; if (!extname(f)) f += '.html'; if (!existsSync(f)) { f = join(OUT, '404.html'); c = 404; } s.writeHead(c, { 'content-type': T[extname(f)] || 'application/octet-stream' }); s.end(readFileSync(f)); }).listen(8120, () => console.log('http://localhost:8120'));
}
