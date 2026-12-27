/* The last scene of a page: a line to write in, with examples that type themselves until someone does. */
import { $, $$, on, still } from './dom.js';
import { carry } from './carry.js';

export function ending() {
  const f = $('.end__f'); if (!f) return;
  const field = $('textarea', f), picks = $$('.end__x button'), ask = field.placeholder, grow = () => { field.style.height = 'auto'; field.style.height = `${field.scrollHeight}px`; };
  let i = 0, t = 0, seen = false, over = false; const stop = () => { clearTimeout(t); over = true; field.placeholder = ask; };
  const type = (n) => { if (over || !seen) return; const s = picks[i].textContent; field.placeholder = s.slice(0, n) || ' '; t = n < s.length ? setTimeout(type, 45, n + 1) : setTimeout(() => { i = (i + 1) % picks.length; type(0); }, 1900); };
  if (!still) new IntersectionObserver((es) => { const now = es[es.length - 1].isIntersecting; if (now === seen) return; seen = now; clearTimeout(t); if (seen && !over) t = setTimeout(type, 900, 0); }, { threshold: .4 }).observe(f);
  picks.forEach((b) => on(b, 'click', () => { stop(); const was = field.value.trim(); field.value = `${was ? `${was} ` : ''}${b.textContent}. `; grow(); field.focus(); }));
  on(field, 'focus', stop); on(field, 'input', grow); on(field, 'keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); f.requestSubmit(); } });
  on(f, 'submit', () => carry($('[name=for]', f).value, field.value.trim()));
}
