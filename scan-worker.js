import { detect, refine, warp } from './scan.js';
const make = (w, h) => new OffscreenCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
const pixels = (src, w, h) => { const c = make(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height); return g.getImageData(0, 0, c.width, c.height); };
const scale = (q, k) => q.map(p => ({ x: p.x * k, y: p.y * k }));
// Eingabe: Bild als Blob oder ImageBitmap. quad (optional): vorgegebene Ecken, exact: nicht nachmessen. Ergebnis: Ausschnitt oder null.
self.onmessage = async ({ data: { id, src, quad, exact, near } }) => {
  try {
    const b = src instanceof Blob ? await createImageBitmap(src, { imageOrientation: 'from-image' }) : src;
    const m = Math.max(b.width, b.height), full = Math.min(1, 3600 / m), F = pixels(b, b.width * full, b.height * full); b.close();
    const M = Math.max(F.width, F.height), k = Math.min(1, 320 / M), f = make(F.width, F.height); f.getContext('2d').putImageData(F, 0, 0);
    let q = quad && scale(quad, full), found = !!quad;
    if (!q || !exact) {
      const r = detect(pixels(f, F.width * k, F.height * k), near && { x: near.x * full * k, y: near.y * full * k, w: near.w * full * k });
      if (r) { q = scale(r.quad, 1 / k); found = true; const mid = Math.min(1, 1100 / M); q = scale(refine(pixels(f, F.width * mid, F.height * mid), scale(q, mid), Math.ceil(2.6 * mid / k)), 1 / mid); }
    }
    if (!q) return self.postMessage({ id, ok: null });
    const o = warp(F, q), c = make(o.width, o.height); c.getContext('2d').putImageData(new ImageData(o.data, o.width, o.height), 0, 0);
    self.postMessage({ id, ok: { blob: await c.convertToBlob({ type: 'image/jpeg', quality: .9 }), quad: scale(q, 1 / full), found } });
  } catch (e) { self.postMessage({ id, error: String(e?.message || e) }); }
};
