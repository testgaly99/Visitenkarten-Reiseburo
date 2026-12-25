// QR-Codes auf dem Gerät lesen (ZXing als WASM). Eigene kleine Datei, damit es auch ohne geladene Texterkennung geht.
import { readBarcodes, prepareZXingModule } from 'zxing-wasm/reader';
prepareZXingModule({ overrides: { locateFile: f => new URL(f, self.location.href).href } });
self.onmessage = async ({ data: { id, blob } }) => {
  try {
    const b = await createImageBitmap(blob, { imageOrientation: 'from-image' }), k = Math.min(1, 3000 / Math.max(b.width, b.height));
    const c = new OffscreenCanvas(Math.round(b.width * k), Math.round(b.height * k)), g = c.getContext('2d');
    g.drawImage(b, 0, 0, c.width, c.height); b.close();
    const r = await readBarcodes(g.getImageData(0, 0, c.width, c.height), { formats: ['QRCode', 'MicroQRCode'], tryHarder: true, maxNumberOfSymbols: 6 });
    self.postMessage({ id, ok: [...new Set(r.filter(x => x.isValid).map(x => x.text.trim()).filter(Boolean))] });
  } catch (e) { self.postMessage({ id, error: String(e?.message || e) }); }
};
