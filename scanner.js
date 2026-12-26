// Live-Scanner (Kamera, automatische Auslösung) und Werkzeug zum Verschieben der Ecken.
import { detect, order } from './scan.js';

let w, seq = 0; const jobs = new Map();
/** Karte ausschneiden. Ergebnis {blob, quad} oder null, wenn kein Rand gefunden wurde. */
export function cut(src, o = {}) {
  if (!w) {
    w = new Worker('scan-worker.js', { type: 'module' });
    w.onmessage = ({ data: d }) => { const j = jobs.get(d.id); jobs.delete(d.id); d.error ? j.no(Error(d.error)) : j.ok(d.ok); };
    w.onerror = e => { for (const j of jobs.values()) j.no(Error(e.message || 'scan')); jobs.clear(); w.terminate(); w = null; };
  }
  return new Promise((ok, no) => { const id = ++seq; jobs.set(id, { ok, no }); w.postMessage({ id, src, ...o }); });
}
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const pts = q => q.map(p => `${p.x},${p.y}`).join(' ');

/** Ecken von Hand setzen. Löst mit dem neuen Viereck oder null (Abbruch) auf. */
export async function adjust(src, quad, t) {
  const b = await createImageBitmap(src, { imageOrientation: 'from-image' }), W = b.width, H = b.height, url = URL.createObjectURL(src);
  let q = quad || [[.06, .06], [.94, .06], [.94, .94], [.06, .94]].map(([x, y]) => ({ x: x * W, y: y * H })); q = q.map(p => ({ ...p })); b.close();
  const box = el('div', 'over crop', `<p>${t('cropHint')}</p><div class="stage"><img alt=""><svg><polygon/></svg>${'<i tabindex="0" role="slider" aria-valuenow="0"></i>'.repeat(4)}</div><div class="row"><button class="grow" data-x="no">${t('cancel')}</button><button class="grow main" data-x="ok">${t('use')}</button></div>`);
  document.body.append(box);
  const stage = box.querySelector('.stage'), img = box.querySelector('img'), dots = [...box.querySelectorAll('i')], names = t('corners').split('|'); let k, ox, oy;
  img.src = url; dots.forEach((d, i) => d.setAttribute('aria-label', names[i]));
  const draw = () => {
    const pad = 24, sw = stage.clientWidth - 2 * pad, sh = stage.clientHeight - 2 * pad; k = Math.min(sw / W, sh / H); ox = (stage.clientWidth - W * k) / 2; oy = (stage.clientHeight - H * k) / 2;
    Object.assign(img.style, { left: ox + 'px', top: oy + 'px', width: W * k + 'px', height: H * k + 'px' });
    const s = q.map(p => ({ x: p.x * k + ox, y: p.y * k + oy }));
    box.querySelector('polygon').setAttribute('points', pts(s)); dots.forEach((d, i) => { d.style.left = s[i].x + 'px'; d.style.top = s[i].y + 'px'; });
  };
  const set = (i, x, y) => { q[i] = { x: Math.min(W, Math.max(0, x)), y: Math.min(H, Math.max(0, y)) }; draw(); };
  dots.forEach((d, i) => {
    let g = null;
    d.onpointerdown = e => { d.setPointerCapture(e.pointerId); g = { x: e.clientX, y: e.clientY, p: { ...q[i] } }; e.preventDefault(); };
    d.onpointermove = e => g && set(i, g.p.x + (e.clientX - g.x) / k, g.p.y + (e.clientY - g.y) / k);
    d.onpointerup = d.onpointercancel = () => { g = null; };
    d.onkeydown = e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); set(i, q[i].x + m[0] * 3 / k, q[i].y + m[1] * 3 / k); } };
  });
  const ro = new ResizeObserver(draw); ro.observe(stage);
  return new Promise(ok => {
    box.done = v => { ro.disconnect(); URL.revokeObjectURL(url); box.remove(); ok(v); };
    box.addEventListener('click', e => { const x = e.target.closest('[data-x]')?.dataset.x; if (x) box.done(x === 'ok' ? order(q) : null); });
  });
}

/**
 * Öffnet den Scanner. single: genau ein Foto (Rückseite im Formular), sonst beliebig viele Karten.
 * save({front, back}) wird je Karte aufgerufen, fallback(input-Datei) nutzt die normale Kamera-App.
 */
let close = null;
export const closeOverlays = () => { close?.(); document.querySelectorAll('.crop').forEach(c => c.done?.(null)); };
export function openScanner({ t, single, save, onFile }) {
  closeOverlays();
  const box = el('div', 'over scanner', `<video playsinline muted></video><svg class="veil"><path fill-rule="evenodd"/><rect rx="10"/><polygon/></svg>
    <div class="bar1"><button data-x="close">${t('close')}</button><span class="grow"></span><button data-x="torch" hidden>${t('torch')}</button></div>
    <p class="hint" role="status"></p><button class="shot" data-x="shot" aria-label="${t('shoot')}"></button><div class="after" hidden></div>`);
  document.body.append(box);
  const $ = s => box.querySelector(s), video = $('video'), small = document.createElement('canvas'), hint = $('.hint'), after = $('.after');
  let stream, timer, alive = true, steady = 0, prev = null, busy = false, card = {}, shot = null, url, held = null, seen = null;
  const say = k => { if (hint.dataset.k !== k) { hint.dataset.k = k; hint.textContent = t(k); } };
  const geo = () => { // Zusammenhang Bildschirm <-> Videobild (object-fit: cover)
    const cw = box.clientWidth, ch = box.clientHeight, vw = video.videoWidth || 1, vh = video.videoHeight || 1, s = Math.max(cw / vw, ch / vh), gw = Math.min(cw * .9, ch * .62 * 1.55), gh = gw / 1.55;
    return { cw, ch, vw, vh, s, ox: (cw - vw * s) / 2, oy: (ch - vh * s) / 2, g: { x: (cw - gw) / 2, y: (ch - gh) * .44, w: gw, h: gh } };
  };
  // Grobes Helligkeitsmuster im Rahmen, um eine andere Karte an gleicher Stelle zu erkennen
  const thumb = o => {
    const c = document.createElement('canvas'); c.width = 24; c.height = 16; const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(video, (o.g.x - o.ox) / o.s, (o.g.y - o.oy) / o.s, o.g.w / o.s, o.g.h / o.s, 0, 0, 24, 16);
    const d = g.getImageData(0, 0, 24, 16).data, a = Array.from({ length: 384 }, (_, i) => d[4 * i] * .3 + d[4 * i + 1] * .59 + d[4 * i + 2] * .11), m = a.reduce((x, y) => x + y) / 384;
    return a.map(x => x - m);
  };
  const differs = (a, b) => a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0) / a.length > 12;
  const frame = () => {
    const { cw, ch, g } = geo(), v = $('.veil'), r = v.querySelector('rect');
    v.setAttribute('viewBox', `0 0 ${cw} ${ch}`); v.querySelector('path').setAttribute('d', `M0 0H${cw}V${ch}H0zM${g.x} ${g.y}h${g.w}v${g.h}h${-g.w}z`);
    for (const k of ['x', 'y']) r.setAttribute(k, g[k]); r.setAttribute('width', g.w); r.setAttribute('height', g.h);
    hint.style.top = g.y + g.h + 14 + 'px';
  };
  const nearOf = o => ({ x: (o.g.x + o.g.w / 2 - o.ox) / o.s, y: (o.g.y + o.g.h / 2 - o.oy) / o.s, w: o.g.w / o.s });
  function look() {
    if (!alive || busy || shot) return;
    if (video.readyState >= 2) {
      const o = geo(), near = nearOf(o), k = 320 / Math.max(o.vw, o.vh); small.width = Math.round(o.vw * k); small.height = Math.round(o.vh * k);
      const g = small.getContext('2d', { willReadFrequently: true }); g.drawImage(video, 0, 0, small.width, small.height);
      const r = detect(g.getImageData(0, 0, small.width, small.height), { x: near.x * k, y: near.y * k, w: near.w * k }), q = r && r.quad.map(p => ({ x: p.x / k, y: p.y / k }));
      const long = q && Math.max(Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y), Math.hypot(q[1].x - q[2].x, q[1].y - q[2].y));
      box.querySelector('polygon').setAttribute('points', q ? pts(q.map(p => ({ x: p.x * o.s + o.ox, y: p.y * o.s + o.oy }))) : '');
      const same = q && prev && q.every((p, i) => Math.hypot(p.x - prev[i].x, p.y - prev[i].y) < near.w * .02);
      prev = q;
      // Nach einem Scan erst wieder auslösen, wenn die Karte bewegt oder gewechselt wurde
      if (held && (!q || q.some((p, i) => Math.hypot(p.x - held.quad[i].x, p.y - held.quad[i].y) > near.w * .06) || differs(held.look, thumb(o)))) held = null;
      if (held) { steady = 0; say(card.front ? 'scanFlip' : 'scanSwap'); timer = setTimeout(look, 90); return; }
      if (!q) { steady = 0; say('scanPlace'); } else if (long < near.w * .6) { steady = 0; say('scanCloser'); } else { steady = same ? steady + 1 : 0; say('scanHold'); if (steady >= 6) return take(q); }
    }
    timer = setTimeout(look, 90);
  }
  async function take(auto) {
    if (busy || shot || video.readyState < 2) return;
    busy = true; clearTimeout(timer); navigator.vibrate?.(40); say('scanWork');
    try {
      const o = geo(), near = nearOf(o), c = document.createElement('canvas'); c.width = o.vw; c.height = o.vh; c.getContext('2d').drawImage(video, 0, 0); seen = thumb(o);
      const src = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .93)), h = near.w / 1.55;
      const guide = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(([x, y]) => ({ x: Math.min(o.vw, Math.max(0, near.x + x * near.w)), y: Math.min(o.vh, Math.max(0, near.y + y * h)) }));
      // Kein Rand erkennbar (z. B. weiß auf weiß): genau den Rahmen ausschneiden
      const r = await cut(src, { near }) || await cut(src, { quad: auto || guide, exact: true });
      if (alive) result({ src, ...r });
    } catch (e) { console.error(e); busy = false; if (alive) restart(); }
    busy = false;
  }
  function result(s) {
    shot = s; card[card.front ? 'back' : 'front'] = s; URL.revokeObjectURL(url); url = URL.createObjectURL(s.blob);
    const b = (x, k, c = '') => `<button class="${c}" data-x="${x}">${t(k)}</button>`;
    after.innerHTML = `<div class="pic"><img alt="" src="${url}"></div><div class="row">${b('again', 'scanAgain', 'grow')}${b('corners', 'cropEdit', 'grow')}</div>${single ? b('done', 'use', 'main wide') : `${card.back ? '' : b('back', 'scanBack', 'wide')}${b('next', 'scanNext', 'wide')}${b('done', 'finish', 'main wide')}`}`;
    after.hidden = false;
  }
  const restart = (wait = false) => { held = wait ? { quad: shot.quad, look: seen } : null; shot = null; prev = null; steady = 0; after.hidden = true; box.querySelector('polygon').setAttribute('points', ''); say(card.front && !single ? 'scanBackHint' : 'scanPlace'); timer = setTimeout(look, wait ? 150 : 600); };
  const commit = () => { if (!card.front) return; const c = card; card = {}; save(c); };
  const stop = () => { clearTimeout(timer); stream?.getTracks().forEach(x => x.stop()); stream = null; };
  async function start() {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } } });
      if (!alive || document.hidden) return s.getTracks().forEach(x => x.stop());
      stream = s; video.srcObject = s; await video.play();
      const tr = s.getVideoTracks()[0], cap = tr.getCapabilities?.() || {};
      if (cap.focusMode?.includes('continuous')) tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
      $('[data-x=torch]').hidden = !cap.torch; frame(); if (!shot) restart();
    } catch (e) {
      console.warn('Kamera', e.name); if (!alive) return;
      $('.shot').hidden = true; hint.hidden = true; after.hidden = false;
      after.innerHTML = `<p>${t(e.name === 'NotAllowedError' ? 'camDenied' : 'camFail')}</p><label class="btn main wide">${t('camApp')}<input id="cam" type="file" accept="image/*" capture="environment"></label><button class="wide" data-x="close">${t('close')}</button>`;
      after.querySelector('input').onchange = ev => { const f = ev.target.files[0]; if (f) { onFile(f); history.back(); } };
    }
  }
  const DO = {
    close: () => history.back(), shot: () => take(null),
    torch() { const tr = stream.getVideoTracks()[0], on = !tr.getSettings().torch; tr.applyConstraints({ advanced: [{ torch: on }] }).catch(() => {}); },
    again() { delete card[card.back ? 'back' : 'front']; restart(); }, back: () => restart(true), next() { commit(); restart(true); }, done: () => history.back(),
    async corners() {
      const s = shot, side = card.back ? 'back' : 'front', q = await adjust(s.src, s.quad, t); if (!q || !alive) return;
      const r = await cut(s.src, { quad: q, exact: true }); delete card[side]; result({ src: s.src, ...r });
    },
  };
  box.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b && box.contains(b)) DO[b.dataset.x]?.(); });
  const vis = () => { if (document.hidden) stop(); else if (!stream && !$('.shot').hidden) start(); }, size = new ResizeObserver(frame);
  close = () => { close = null; alive = false; commit(); stop(); size.disconnect(); document.removeEventListener('visibilitychange', vis); removeEventListener('popstate', pop); URL.revokeObjectURL(url); box.remove(); };
  const pop = () => close?.();
  // Eigener Verlaufseintrag: Die Zurück-Taste schließt nur den Scanner
  history.pushState({ scan: 1 }, ''); addEventListener('popstate', pop); document.addEventListener('visibilitychange', vis); size.observe(box);
  say('scanPlace'); start();
}
