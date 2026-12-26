/* Turns a canvas into a one-page PDF, without a library. Sizes are in points (72 per inch). */
export async function canvasToPdf(canvas, w, h) {
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', .93)), img = new Uint8Array(await blob.arrayBuffer()), enc = new TextEncoder(), parts = [], at = []; let n = 0;
  const put = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); n += b.length; }, obj = (i, s) => { at[i] = n; put(`${i} 0 obj\n${s}\nendobj\n`); };
  put('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>'); obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);
  at[4] = n; put(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${canvas.width}/Height ${canvas.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n`); put(img); put('\nendstream\nendobj\n');
  const c = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`; obj(5, `<</Length ${c.length}>>\nstream\n${c}\nendstream`);
  const x = n; put(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map((i) => String(at[i]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
export function save(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
