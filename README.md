# Webniw

The website of Webniw: online academies, portfolios for models and professionals, stores, landing pages and apps.

## Put it online with Cloudflare

Everything Cloudflare needs is already built in `public/`. Connect this repository to a Worker and use:

- Build command: leave empty
- Deploy command: `npx wrangler deploy`

`wrangler.jsonc` points at `public/`. Then add `webniw.com` as a custom domain.

## Change something

```
npm install
npm run serve     # http://localhost:8120, rebuilds when you save
npm run build     # writes the final files to public/
```

Commit `public/` together with your change.

| Where | What |
| --- | --- |
| `src/pages` | One file per page: the text and structure |
| `src/partials` | Header, footer and the closing question, shared by every page |
| `src/styles` | `base.css` holds the colours, type and buttons. The others belong to one page each |
| `src/js` | One script per page. `site.js` runs everywhere |
| `src/js/three` | The 3D pieces: studio light, figure, watch movement, bag, certificate |
| `tools` | Python and Blender scripts that made the figure, the bag and the photographs |

The contact address is set once, at the top of `build.mjs` and of `src/js/start.js`.

## The project quiz

`/start` asks its questions one at a time and writes a letter. Sending opens the visitor's own email app with the letter filled in. Links can answer questions in advance, for example `/start?for=academy&teach=Languages&need=Exams`.

## Credits

- The body shape comes from the MakeHuman base mesh and targets, released under CC0.
- Fonts: Ysabeau, Mona Sans, Bodoni Moda and Alexandria, under the SIL Open Font License. See `public/assets/fonts/LICENSE.txt`.
- 3D in the browser uses three.js (MIT).
