/* What a visitor already told us on another page is waiting for them in the project form. It stays in this browser tab. */
export const KEY = 'webniw-project';
export function carry(kind, note) {
  try { const was = JSON.parse(sessionStorage.getItem(KEY) || '{}'); sessionStorage.setItem(KEY, JSON.stringify({ ...was, ...(kind && { kind }), ...(note && { note }) })); } catch { /* a private window: the form starts empty */ }
}
