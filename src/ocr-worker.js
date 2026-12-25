// Texterkennung direkt auf dem Gerät: PaddleOCR-Modelle über ONNX Runtime Web (WASM).
// Kein Bild verlässt das Handy. Wird mit "npm run build" nach vendor/ocr-worker.js gebündelt.
import * as ort from 'onnxruntime-web/wasm';

ort.env.wasm.wasmPaths = new URL('./', self.location.href).href;
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;

const M = new URL('../models/', self.location.href).href;
let ready;

const canvas = (w, h) => new OffscreenCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
const g2d = c => c.getContext('2d', { willReadFrequently: true });

async function bytes(name) {
  const r = await fetch(M + name);
  if (!r.ok) throw Error('Modell fehlt: ' + name);
  return new Uint8Array(await r.arrayBuffer());
}
async function recognizer(model, dict) {
  const [m, d] = await Promise.all([bytes(model), bytes(dict)]);
  const chars = new TextDecoder().decode(d).replace(/\r/g, '').replace(/\n$/, '').split('\n');
  // Klasse 0 ist das CTC-Leerzeichen; manche Tabellen enthalten es schon als leere erste Zeile
  return { s: await ort.InferenceSession.create(m), chars: [...(chars[0] ? [''] : []), ...chars, ' '] };
}
function load() {
  return ready ??= (async () => {
    const det = await ort.InferenceSession.create(await bytes('PP-OCRv6_det_small.onnx'));
    const latin = await recognizer('PP-OCRv6_rec_small.onnx', 'PP-OCRv6_rec_small.txt');
    const cyr = await recognizer('eslav_PP-OCRv5_rec_mobile.onnx', 'eslav_PP-OCRv5_rec_mobile.txt');
    return { det, latin, cyr };
  })().catch(e => { ready = null; throw e; });
}

// RGBA -> BGR, NCHW, auf [-1, 1] normiert
function tensor(c) {
  const { width: w, height: h } = c, p = g2d(c).getImageData(0, 0, w, h).data, n = w * h, f = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) {
    f[i] = p[4 * i + 2] / 127.5 - 1;
    f[i + n] = p[4 * i + 1] / 127.5 - 1;
    f[i + 2 * n] = p[4 * i] / 127.5 - 1;
  }
  return new ort.Tensor('float32', f, [1, 3, h, w]);
}
async function run(s, c) {
  const x = tensor(c), out = await s.run({ [s.inputNames[0]]: x }), o = out[s.outputNames[0]];
  const r = { data: o.data, dims: o.dims };
  x.dispose?.();
  return r;
}

const SIDE = 960;
async function detect(det, img) {
  const k = Math.min(1, SIDE / Math.max(img.width, img.height));
  const w = Math.max(32, Math.round(img.width * k / 32) * 32), h = Math.max(32, Math.round(img.height * k / 32) * 32);
  const c = canvas(w, h);
  g2d(c).drawImage(img, 0, 0, w, h);
  const { data } = await run(det, c), seen = new Uint8Array(w * h), stack = [], boxes = [];
  for (let i = 0; i < w * h; i++) {
    if (seen[i] || data[i] < .3) continue;
    let n = 0, sum = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
    stack.push(i); seen[i] = 1;
    while (stack.length) {
      const j = stack.pop(), x = j % w, y = (j - x) / w;
      n++; sum += data[j]; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const [q, ok] of [[j - 1, x > 0], [j + 1, x < w - 1], [j - w, y > 0], [j + w, y < h - 1]])
        if (ok && !seen[q] && data[q] >= .3) { seen[q] = 1; stack.push(q); }
    }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    if (n < 12 || Math.min(bw, bh) < 3 || sum / n < .5) continue;
    const mx = sx / n, my = sy / n;
    const angle = .5 * Math.atan2(2 * (sxy / n - mx * my), (sxx / n - mx * mx) - (syy / n - my * my));
    const pad = n * 1.6 / (2 * (bw + bh)) + 1, X = img.width / w, Y = img.height / h;
    const bx = Math.max(0, x0 - pad) * X, by = Math.max(0, y0 - pad) * Y;
    boxes.push({ x: bx, y: by, w: Math.min(img.width, (x1 + 1 + pad) * X) - bx, h: Math.min(img.height, (y1 + 1 + pad) * Y) - by, angle, wide: bw / bh, bw });
  }
  return boxes;
}
function rotate(img, rad) {
  const s = Math.abs(Math.sin(rad)), k = Math.abs(Math.cos(rad));
  const c = canvas(img.width * k + img.height * s, img.width * s + img.height * k), g = g2d(c);
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.translate(c.width / 2, c.height / 2); g.rotate(rad); g.drawImage(img, -img.width / 2, -img.height / 2);
  return c;
}

async function read({ s, chars }, crop) {
  const { data, dims: [, T, C] } = await run(s, crop);
  let last = 0, text = '', sum = 0, n = 0;
  for (let t = 0; t < T; t++) {
    let best = 0, v = -1;
    for (let k = 0, o = t * C; k < C; k++) if (data[o + k] > v) { v = data[o + k]; best = k; }
    if (best && best !== last) { text += chars[best] ?? ''; sum += v; n++; }
    last = best;
  }
  return { text: text.trim(), score: n ? sum / n : 0 };
}
const CYR = /[\u0400-\u04FF]/g, count = (s, r) => (s.match(r) || []).length;
// Beide Modelle lesen jede Zeile. Enthält sie überwiegend kyrillische Buchstaben, gilt das kyrillische Modell.
function choose(a, b) {
  const cy = count(b.text, CYR), la = count(b.text, /[A-Za-zÀ-ž]/g);
  if (cy > la && cy >= 2 && b.score > .6 && b.score > a.score - .12) return b;
  return a;
}
async function recognize(m, img, boxes, step) {
  const lines = [];
  for (const [i, b] of boxes.entries()) {
    const c = canvas(Math.min(1600, Math.max(48, b.w * 48 / b.h)), 48);
    g2d(c).drawImage(img, b.x, b.y, b.w, b.h, 0, 0, c.width, 48);
    const r = choose(await read(m.latin, c), await read(m.cyr, c));
    if (r.text && r.score > .5) lines.push({ text: r.text, score: r.score, x: b.x, y: b.y, w: b.w, h: b.h });
    step?.((i + 1) / boxes.length);
  }
  return lines;
}
const mean = l => l.reduce((s, x) => s + x.score * x.text.length, 0) / (l.reduce((s, x) => s + x.text.length, 0) || 1);

async function ocr(blob, step) {
  step('load', 0);
  const m = await load(), bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' });
  const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  let img = canvas(bmp.width * k, bmp.height * k);
  g2d(img).drawImage(bmp, 0, 0, img.width, img.height); bmp.close();
  step('find', 0);
  let boxes = await detect(m.det, img), turned = 0;
  if (boxes.length > 2 && boxes.filter(b => b.wide < .7).length > boxes.length * .6) {
    img = rotate(img, turned = Math.PI / 2); boxes = await detect(m.det, img);
  }
  const wide = boxes.filter(b => b.wide > 2 && b.bw > 60).map(b => b.angle).sort((a, b) => a - b);
  const tilt = wide[wide.length >> 1] || 0;
  if (Math.abs(tilt) > .02 && Math.abs(tilt) < .6) { img = rotate(img, -tilt); boxes = await detect(m.det, img); }
  // Auf dem Kopf? An den drei längsten Zeilen prüfen.
  const probe = [...boxes].sort((a, b) => b.w - a.w).slice(0, 3);
  if (probe.length && mean(await recognize(m, img, probe)) < .8) {
    const flip = rotate(img, Math.PI), fb = probe.map(b => ({ ...b, x: img.width - b.x - b.w, y: img.height - b.y - b.h }));
    if (mean(await recognize(m, flip, fb)) > mean(await recognize(m, img, probe)) + .08) { img = flip; turned += Math.PI; boxes = await detect(m.det, img); }
  }
  boxes.sort((a, b) => (a.y + a.h / 2) - (b.y + b.h / 2));
  return { lines: await recognize(m, img, boxes, p => step('read', p)), turned };
}

let chain = Promise.resolve();
self.onmessage = ({ data: { id, blob, warm } }) => {
  chain = chain.then(async () => {
    try {
      const r = warm ? !!await load() : await ocr(blob, (phase, p) => self.postMessage({ id, phase, p }));
      self.postMessage({ id, ok: r });
    } catch (e) { self.postMessage({ id, error: String(e?.message || e) }); }
  });
};
