/* The end of a page: a line to write on. Examples type themselves until someone writes. */
import { $, $$, on, still } from './dom.js';
import { carry } from './carry.js';

export function ending() {
  const f = $('.say'); if (!f) return;
  const field = $('textarea', f), picks = $$('.end__x li').map((x) => x.textContent), ask = field.placeholder, grow = () => { field.style.height = 'auto'; field.style.height = `${field.scrollHeight}px`; };
  let i = 0, t = 0, seen = false, over = false; const stop = () => { clearTimeout(t); over = true; field.placeholder = ask; };
  const type = (n) => { if (over || !seen) return; const s = picks[i]; field.placeholder = s.slice(0, n) || ' '; t = n < s.length ? setTimeout(type, 45, n + 1) : setTimeout(() => { i = (i + 1) % picks.length; type(0); }, 2100); };
  if (!still && picks.length) new IntersectionObserver((es) => { const now = es[es.length - 1].isIntersecting; if (now === seen) return; seen = now; clearTimeout(t); if (seen && !over) t = setTimeout(type, 1500, 0); }, { threshold: .4 }).observe(f);
  on(field, 'focus', stop); on(field, 'input', grow); on(field, 'keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); f.requestSubmit(); } });
  on(f, 'submit', () => carry($('[name=for]', f).value, field.value.trim()));
}
