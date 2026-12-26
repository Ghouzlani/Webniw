# Webniw

The website of Webniw: online academies, portfolios for models and professionals, stores, landing pages and apps. In English, French (`/fr`) and Arabic (`/ar`).

## Put it online with Cloudflare

The pages are already built in `public/`, and `worker/index.js` emails the project quiz. Connect this repository to a Worker and use:

- Build command: leave empty
- Deploy command: `npx wrangler deploy`

`wrangler.jsonc` points at both. Then add `webniw.com` as a custom domain.

## Change something

```
npm install
npm run serve     # http://localhost:8120, rebuilds when you save. The quiz cannot send here
npx wrangler dev  # the built site with sending, which writes emails to a file instead
npm run build     # writes the final files to public/
```

Commit `public/` together with your change.

| Where | What |
| --- | --- |
| `src/pages` | One file per page: the text and structure |
| `src/partials` | Header, footer and the closing question, shared by every page |
| `src/styles` | `base.css` holds the colours, type and buttons. The others belong to one page each |
| `src/words` | The French and Arabic wording |
| `src/js` | One script per page. `site.js` runs everywhere |
| `src/js/lib/brief.js` | The quiz: its questions, answers and the letter they write |
| `worker` | The endpoint that emails the letter |
| `src/js/three` | The 3D pieces: studio light, figure, books and cap, bag, certificate |
| `tools` | Python and Blender scripts that made the figure, the bag and the photographs |

The contact address is set at the top of `build.mjs`, `src/js/start.js` and `worker/index.js`.

## French and Arabic

The English in `src/` is the original. When the site is built, every sentence is looked up in `src/words/*.txt`, which hold three lines for each one: English, French, Arabic.

```
Let customers pick it up.
Laissez vos clients le prendre en main.
دع زبائنك يمسكونه بأيديهم.
```

- To change a translation, edit its line and run `npm run build`.
- After changing an English sentence, change its first line here too and translate it again. The build stops and names any sentence without a translation, or any translation nobody uses. `node build.mjs --draft` builds anyway.
- `=` on a line repeats the English. `⟦…⟧` keeps English words or measurements in order inside an Arabic sentence. Use `’` and `« »`, not straight quotes.
- The quiz and its letter are in `src/js/lib/letter.fr.js` and `letter.ar.js`. The email you receive is always in English and says which language the visitor was reading.
- A picture with words in it can have its own copy: `books.fr.webp` is used in place of `books.webp` on the French pages.
- Arabic pages use a mirrored copy of the styles, made by the build. What only Arabic needs is in `src/styles/arabic.css`.

## The project quiz

`/start` asks its questions one at a time and writes a letter. Sending posts it to `/api/brief`, and the Worker emails it. Replying to that email answers the visitor. If it cannot be sent, the page says so and offers to try again, to open the visitor's email app or to copy the letter.

To switch the email on, in the Cloudflare dashboard:

1. **Compute > Email Service > Email Sending**: onboard `webniw.com`.
2. **Compute > Email Service > Email Routing > Destination Addresses**: add the inbox that should receive the letters, and open the link Cloudflare sends to it. Sending to a verified address is free.
3. If that inbox is not `contact@webniw.com`, add it to the `webniw` Worker as a secret called `BRIEF_TO`.

Do not turn on Email Routing for `webniw.com`. The mailbox is on Namecheap Private Email, and Email Routing would take over its incoming mail.

Links can answer questions in advance, for example `/start?for=academy&teach=Languages&need=Exams`.

## Credits

- The body shape comes from the MakeHuman base mesh and targets, released under CC0.
- Fonts: Ysabeau, Mona Sans, Bodoni Moda and Alexandria, under the SIL Open Font License. See `public/assets/fonts/LICENSE.txt`.
- 3D in the browser uses three.js (MIT).
