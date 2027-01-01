# Webniw

The website of Webniw: online academies, portfolios for models, websites for professionals and online stores. In English and French (`/fr`).

## Put it online with Cloudflare

The pages are already built in `public/`, and `worker/index.js` emails the project form. Connect this repository to a Worker and use:

- Build command: leave empty
- Deploy command: `npx wrangler deploy`

`wrangler.jsonc` points at both. Then add `webniw.com` as a custom domain.

## Change something

```
npm install
npm run serve     # http://localhost:8120, rebuilds when you save. The form cannot send here
npx wrangler dev  # the built site with sending, which writes emails to a file instead
npm run build     # writes the final files to public/
```

Commit `public/` together with your change.

| Where | What |
| --- | --- |
| `src/pages` | One file per page: the text and structure |
| `src/pages/example-*.html` | Four finished websites to walk through: Imane Sefrioui, Atlas Academy, Lina Berrada and Alba. Each has its own `src/styles/ex-*.css`, `src/js/ex-*.js` and fonts, and several views in one page (`src/js/lib/views.js`) |
| `src/partials` | Logo, header, footer, the full-screen examples that open a page (`scene-*.html`) and small pieces the pages share |
| `src/icons` | The icons, from Lucide |
| `src/styles` | `base.css` holds the colours, type, buttons and menu. `film.css` holds the passages, the stories and the closings. `ui.css` holds the scenes and what lies on them. The others belong to one page each |
| `src/words` | The French wording |
| `src/js` | One script per page. `site.js` runs everywhere |
| `src/js/lib/turns.js` | Scenes that change under a sweep of ruby silk, by themselves until someone chooses one |
| `src/js/lib/film.js` | The passage from one section to the next, by wheel, finger and keyboard |
| `src/js/lib/story.js` | Sections told in a few steps, each with its own picture |
| `src/js/lib/brief.js` | The project form: its answers and the letter they write |
| `worker` | The endpoint that emails the letter |
| `src/js/three` | The 3D pieces: studio light, figure and bag |
| `tools` | Python and Blender scripts that made the figure, the bag and the model photographs |

The contact address is set at the top of `build.mjs`, `src/js/start.js` and `worker/index.js`.

## French

The English in `src/` is the original. When the site is built, every sentence is looked up in `src/words/*.txt`, which hold two lines for each one: English, then French.

```
What we build
Ce que nous créons
```

- To change a translation, edit its line and run `npm run build`.
- After changing an English sentence, change its first line here too and translate it again. The build stops and names any sentence without a translation, or any translation nobody uses. `node build.mjs --draft` builds anyway.
- `=` on a line repeats the English. Use `’` and `« »`, not straight quotes.
- The letter written by the form is in `src/js/lib/letter.fr.js`. The email you receive is always in English and says which language the visitor was reading.

## The project form

`/start` asks four questions, one at a time. Sending posts the answers to `/api/brief`, and the Worker emails them. Replying to that email answers the visitor. If it cannot be sent, the page offers to open the visitor's email app or to copy the message.

To switch the email on, in the Cloudflare dashboard:

1. **Compute > Email Service > Email Sending**: onboard `webniw.com`.
2. **Compute > Email Service > Email Routing > Destination Addresses**: add the inbox that should receive the letters, and open the link Cloudflare sends to it. Sending to a verified address is free.
3. If that inbox is not `contact@webniw.com`, add it to the `webniw` Worker as a secret called `BRIEF_TO`.

Do not turn on Email Routing for `webniw.com`. The mailbox is on Namecheap Private Email, and Email Routing would take over its incoming mail.

Links can choose the kind of project in advance: `/start?for=academy`, `model`, `professional` or `store`.

## Moving through a page

On every main page the sections are the children of `<div id="film">`. One turn of the wheel, one swipe or one key shows the next picture, and the passage between two sections is animated (`src/js/lib/film.js`). On a section:

- `data-pass="gate"`, `lift`, `silk` or `panels` chooses how it arrives.
- `data-beats="3"` gives it pictures of its own. `src/js/lib/story.js` lights the matching line of its list and lets the page's script draw the picture.
- `data-tone="dark"` tells the menu that it lies on something dark.

On low windows, with reduced motion and without JavaScript, the same sections simply follow each other.

## Credits

- The body shape comes from the MakeHuman base mesh and targets, released under CC0.
- Fonts: Mona Sans, Bodoni Moda and Caveat, and for the examples Italiana, Jost, Archivo, EB Garamond and Instrument Sans, all under the SIL Open Font License. See `public/assets/fonts/LICENSE.txt`.
- 3D in the browser uses three.js (MIT).
- Icons: Lucide (ISC). See `src/icons/LICENSE`.
- Photographs of rooms, desks, food, jewellery, buildings, libraries and classrooms: Unsplash, under the Unsplash License. The model photographs and the bag are our own 3D pictures.
