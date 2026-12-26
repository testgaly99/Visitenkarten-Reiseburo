// Kartenrand finden, gerade ziehen und ausschneiden. Reines JavaScript, läuft auf dem Gerät.
// Ein Viereck ist immer [links oben, rechts oben, rechts unten, links unten] mit {x, y} in Bildpixeln.

function gradients({ data, width: w, height: h }) {
  const n = w * h, a = new Float32Array(n), b = new Float32Array(n), gx = new Float32Array(n), gy = new Float32Array(n);
  for (let i = 0; i < n; i++) a[i] = .3 * data[4 * i] + .59 * data[4 * i + 1] + .11 * data[4 * i + 2];
  for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++)
    b[i] = (4 * a[i] + 2 * (a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) + a[i - w - 1] + a[i - w + 1] + a[i + w - 1] + a[i + w + 1]) / 16;
  for (let y = 2; y < h - 2; y++) for (let x = 2, i = y * w + 2; x < w - 2; x++, i++) {
    gx[i] = (2 * (b[i + 1] - b[i - 1]) + b[i - w + 1] - b[i - w - 1] + b[i + w + 1] - b[i + w - 1]) / 4;
    gy[i] = (2 * (b[i + w] - b[i - w]) + b[i + w - 1] - b[i - w - 1] + b[i + w + 1] - b[i - w + 1]) / 4;
  }
  return { gx, gy, w, h };
}
const MIN = 3.5, TB = 120, TAU = 2 * Math.PI; // Mindestkontrast, Winkelstufen (3°)
const cross = (a, b) => { const d = a.nx * b.ny - a.ny * b.nx; return { x: (a.r * b.ny - b.r * a.ny) / d, y: (a.nx * b.r - b.nx * a.r) / d }; };
const area = q => Math.abs(q.reduce((s, p, i) => { const n = q[(i + 1) % 4]; return s + p.x * n.y - n.x * p.y; }, 0)) / 2;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function order(q) {
  const cx = q.reduce((s, p) => s + p.x, 0) / 4, cy = q.reduce((s, p) => s + p.y, 0) / 4;
  const r = [...q].sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
  let k = 0; for (let i = 1; i < 4; i++) if (r[i].x + r[i].y < r[k].x + r[k].y) k = i;
  return [0, 1, 2, 3].map(i => r[(i + k) % 4]);
}

/** Findet die Karte in einem kleinen Bild (längste Seite etwa 320 px). near: erwartete Mitte und Breite, z. B. der Rahmen im Sucher. */
export function detect(img, near) {
  const { gx, gy, w, h } = gradients(img), R = Math.ceil(Math.hypot(w, h) / 2), RB = R + 1, acc = new Float32Array(TB * RB * 1), cx = w / 2, cy = h / 2;
  // Hough: Richtung des Gradienten (zur helleren Seite) und Abstand zur Bildmitte. rho in 2-px-Stufen.
  const at = (t, r) => t * RB + r;
  for (let y = 2; y < h - 2; y++) for (let x = 2, i = y * w + 2; x < w - 2; x++, i++) {
    const m = Math.hypot(gx[i], gy[i]); if (m < MIN) continue;
    const t0 = Math.round((Math.atan2(gy[i], gx[i]) + TAU) / TAU * TB), v = Math.min(m, 18);
    for (let d = -1; d <= 1; d++) { const t = (t0 + d) % TB, a = t / TB * TAU, r = Math.round(((x - cx) * Math.cos(a) + (y - cy) * Math.sin(a) + R) / 2); if (r >= 0 && r < RB) acc[at(t, r)] += d ? v * .7 : v; }
  }
  const lines = [], work = acc.slice();
  while (lines.length < 36) {
    let k = 0; for (let i = 1; i < work.length; i++) if (work[i] > work[k]) k = i;
    if (work[k] < Math.min(w, h) * .9) break;
    const t = Math.floor(k / RB), r = k % RB, a = t / TB * TAU;
    lines.push({ a, nx: Math.cos(a), ny: Math.sin(a), r: r * 2 - R });
    for (let dt = -3; dt <= 3; dt++) for (let dr = -2; dr <= 2; dr++) if (r + dr >= 0 && r + dr < RB) work[at((t + dt + TB) % TB, r + dr)] = 0;
  }
  const hit = (x, y, nx, ny) => {
    let best = 0;
    for (let o = -1.5; o <= 1.5; o += .75) {
      const X = Math.round(x + o * nx), Y = Math.round(y + o * ny); if (X < 2 || Y < 2 || X >= w - 2 || Y >= h - 2) continue;
      const i = Y * w + X, d = gx[i] * nx + gy[i] * ny, m = Math.hypot(gx[i], gy[i]);
      if (m >= MIN && Math.abs(d) > .8 * m && Math.abs(d) > Math.abs(best)) best = d;
    }
    return Math.sign(best);
  };
  const support = (p, q, l) => {
    let s = 0, e = 0; const N = 28, L = (t) => hit(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, l.nx, l.ny);
    // Text wechselt ständig zwischen hell und dunkel. Ein echter Rand wechselt höchstens ein- bis zweimal (zweifarbige Karte, Nachbarkarte).
    let abs = 0, flips = 0, last = 0;
    for (let i = 0; i < N; i++) { const v = L(.05 + .9 * i / (N - 1)); s += v; if (v) { abs++; if (last && v !== last) flips++; last = v; } }
    for (let i = 1; i <= 5; i++) e += Math.abs(L(-.03 - i * .025)) + Math.abs(L(1.03 + i * .025));
    return { s: (flips <= 2 ? abs - flips : Math.abs(s)) / N, e: e / 10 };
  };
  // Gegenüberliegende Ränder: Normalen zeigen gegeneinander (helle Karte) oder auseinander (dunkle Karte).
  const pairs = [], min = Math.min(w, h) * .16;
  lines.forEach((a, i) => lines.forEach((b, j) => {
    if (j <= i) return;
    const c = a.nx * b.nx + a.ny * b.ny, d = c < 0 ? a.r + b.r : a.r - b.r;
    if (Math.abs(c) > .93 && Math.abs(d) > min) pairs.push({ a, b, pol: c > 0 ? 0 : d < 0 ? 1 : -1 });
  }));
  let best = null;
  for (let i = 0; i < pairs.length; i++) for (let j = i + 1; j < pairs.length; j++) {
    const p = pairs[i], o = pairs[j];
    if (Math.abs(p.a.nx * o.a.nx + p.a.ny * o.a.ny) > .34) continue;
    const c = [[p.a, o.a], [o.a, p.b], [p.b, o.b], [o.b, p.a]].map(([x, y]) => cross(x, y)).map(q => ({ x: q.x + cx, y: q.y + cy }));
    if (c.some(q => q.x < -w * .03 || q.y < -h * .03 || q.x > w * 1.03 || q.y > h * 1.03)) continue;
    const A = area(c) / (w * h); if (A < .05) continue;
    const s1 = (dist(c[0], c[1]) + dist(c[2], c[3])) / 2, s2 = (dist(c[1], c[2]) + dist(c[3], c[0])) / 2, asp = Math.max(s1, s2) / Math.min(s1, s2);
    if (asp > 2.3) continue;
    // Seite k liegt zwischen Ecke k und k+1 auf der gemeinsamen Linie
    const sides = [[c[0], c[1], o.a], [c[1], c[2], p.b], [c[2], c[3], o.b], [c[3], c[0], p.a]].map(x => support(...x));
    const lo = Math.min(...sides.map(x => x.s)); if (lo < .42) continue;
    const mean = sides.reduce((s, x) => s + x.s, 0) / 4; if (mean < .62) continue;
    const mx = c.reduce((s, q) => s + q.x, 0) / 4, my = c.reduce((s, q) => s + q.y, 0) / 4, off = Math.hypot(mx - (near?.x ?? cx), my - (near?.y ?? cy)) / Math.min(w, h);
    const score = (p.pol && p.pol === o.pol ? .15 : 0) + mean + .5 * lo - .45 * sides.reduce((s, x) => s + x.e, 0) / 4 + .7 * Math.sqrt(A) - .35 * Math.abs(asp - 1.6) - (near ? 1 : .45) * off - (near ? .5 * Math.abs(Math.max(s1, s2) - near.w) / near.w : 0);
    if (!best || score > best.score) best = { score, quad: order(c) };
  }
  return best;
}

/** Kanten im größeren Bild nachmessen, damit kein Streifen vom Tisch übrig bleibt. */
export function refine(img, quad, reach) {
  const { gx, gy, w, h } = gradients(img), ctr = { x: quad.reduce((s, p) => s + p.x, 0) / 4, y: quad.reduce((s, p) => s + p.y, 0) / 4 };
  const lines = quad.map((p, k) => {
    const q = quad[(k + 1) % 4], L = dist(p, q); let nx = -(q.y - p.y) / L, ny = (q.x - p.x) / L;
    if ((ctr.x - p.x) * nx + (ctr.y - p.y) * ny < 0) { nx = -nx; ny = -ny; } // zeigt nach innen
    let pts = [];
    for (let i = 0; i < 60; i++) {
      const t = .06 + .88 * i / 59, x = p.x + (q.x - p.x) * t, y = p.y + (q.y - p.y) * t; let bo = null, bv = MIN;
      for (let o = -reach; o <= reach; o++) { const X = Math.round(x + o * nx), Y = Math.round(y + o * ny); if (X < 2 || Y < 2 || X >= w - 2 || Y >= h - 2) continue; const v = Math.abs(gx[Y * w + X] * nx + gy[Y * w + X] * ny); if (v > bv) { bv = v; bo = o; } }
      if (bo !== null) pts.push([t * L, bo]);
    }
    let m = 0, c = 0;
    for (let it = 0; it < 4 && pts.length > 11; it++) {
      if (!it) { const s = pts.map(x => x[1]).sort((a, b) => a - b); c = s[s.length >> 1]; }
      else { const n = pts.length, sx = pts.reduce((s, x) => s + x[0], 0), sy = pts.reduce((s, x) => s + x[1], 0), xx = pts.reduce((s, x) => s + x[0] * x[0], 0), xy = pts.reduce((s, x) => s + x[0] * x[1], 0); m = (n * xy - sx * sy) / (n * xx - sx * sx); c = (sy - m * sx) / n; }
      const tol = [reach * .6, 3, 2, 2][it], keep = pts.filter(x => Math.abs(x[1] - m * x[0] - c) <= tol);
      if (keep.length < 12) break; pts = keep;
    }
    if (pts.length < 12) m = c = 0;
    c += 1; // knapp innerhalb der Kante schneiden
    const a = { x: p.x + nx * c, y: p.y + ny * c }, b = { x: q.x + nx * (c + m * L), y: q.y + ny * (c + m * L) }, l = dist(a, b), N = { nx: -(b.y - a.y) / l, ny: (b.x - a.x) / l };
    return { ...N, r: a.x * N.nx + a.y * N.ny };
  });
  const r = [cross(lines[3], lines[0]), cross(lines[0], lines[1]), cross(lines[1], lines[2]), cross(lines[2], lines[3])];
  return r.every((p, i) => Number.isFinite(p.x + p.y) && dist(p, quad[i]) < reach * 2.5) ? r : quad;
}

/** Perspektive entzerren: aus dem Viereck wird ein gerades Rechteck, das nur die Karte zeigt. */
export function warp(img, q, limit = 1800) {
  const W0 = Math.max(dist(q[0], q[1]), dist(q[3], q[2])), H0 = Math.max(dist(q[0], q[3]), dist(q[1], q[2])), k = Math.min(1, limit / Math.max(W0, H0));
  const W = Math.max(16, Math.round(W0 * k)), H = Math.max(16, Math.round(H0 * k)), out = new Uint8ClampedArray(W * H * 4), { data: s, width: w, height: h } = img;
  const [a, b, c, d] = q, dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x, dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y, D = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / D, e = (dx1 * dy3 - dx3 * dy1) / D, A = b.x - a.x + g * b.x, B = d.x - a.x + e * d.x, C = b.y - a.y + g * b.y, E = d.y - a.y + e * d.y;
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) {
    const u = (x + .5) / W, v = (y + .5) / H, z = g * u + e * v + 1, X = Math.min(w - 1.001, Math.max(0, (A * u + B * v + a.x) / z - .5)), Y = Math.min(h - 1.001, Math.max(0, (C * u + E * v + a.y) / z - .5));
    const x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0, i = (y0 * w + x0) * 4, j = i + w * 4;
    for (let n = 0; n < 3; n++) out[o + n] = (s[i + n] * (1 - fx) + s[i + 4 + n] * fx) * (1 - fy) + (s[j + n] * (1 - fx) + s[j + 4 + n] * fx) * fy;
    out[o + 3] = 255;
  }
  // Helligkeit behutsam strecken, damit graue Scans klar lesbar werden
  const hist = new Uint32Array(256); for (let i = 0; i < out.length; i += 4) hist[(out[i] * .3 + out[i + 1] * .59 + out[i + 2] * .11) | 0]++;
  const pct = p => { let n = 0; for (let i = 0; i < 256; i++) if ((n += hist[i]) >= p * W * H) return i; return 255; };
  const lo = Math.min(50, pct(.004)), hi = Math.max(150, pct(.98)), f = Math.min(1.7, 250 / (hi - lo));
  if (f > 1.03) for (let i = 0; i < out.length; i++) if ((i & 3) < 3) out[i] = (out[i] - lo) * f;
  return { data: out, width: W, height: H };
}
