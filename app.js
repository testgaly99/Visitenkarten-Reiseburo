import { search, index, fold, isDuplicate, merge, brandsIn, country, CCS, TYPES, ROLES } from './search.js';
import { parse, combine, applyQr, qrLinks, typeOf, roleOf } from './parse.js';
import { xlsx, vcard } from './export.js';
import { openScanner, closeOverlays, adjust, cut } from './scanner.js';

// ---------- Texte ----------
const TXT = {
  cards: ['Karten', 'Визитки'], add: ['Erfassen', 'Добавить'], follow: ['Nachfassen', 'Напоминания'], more: ['Mehr', 'Ещё'],
  find: ['Hotel, Airline, Person, Notiz …', 'Отель, авиакомпания, имя, заметка…'], filter: ['Filter', 'Фильтры'], reset: ['Alle Filter löschen', 'Сбросить фильтры'], any: ['Alle', 'Все'],
  company: ['Firma / Hotel / Airline', 'Компания / отель / авиакомпания'], chain: ['Hotelkette / Airline-Gruppe', 'Сеть отелей / группа авиакомпаний'], type: ['Art', 'Тип'], event: ['Veranstaltung', 'Мероприятие'], from: ['Datum von', 'Дата с'], to: ['Datum bis', 'Дата по'], cc: ['Land', 'Страна'], city: ['Stadt', 'Город'], role: ['Bereich', 'Отдел'], position: ['Position', 'Должность'], tag: ['Schlagwort', 'Метка'], notes: ['Notizen zum Gespräch', 'Заметки о разговоре'], noteWord: ['Stichwort in Notizen', 'Слово в заметках'],
  sort: ['Sortierung', 'Сортировка'], sDate: ['Neueste zuerst', 'Сначала новые'], sName: ['Name', 'Имя'], sFirm: ['Firma', 'Компания'],
  one: ['Karte', 'визитка'], hits: ['Karten', 'визиток'], similar: ['Kein genauer Treffer. Ähnlich geschrieben:', 'Точных совпадений нет. Похожие варианты:'], none: ['Nichts gefunden. Weniger Wörter oder andere Filter probieren.', 'Ничего не найдено. Попробуйте меньше слов или другие фильтры.'], showMore: ['Mehr anzeigen', 'Показать ещё'],
  empty: ['Noch keine Visitenkarten', 'Визиток пока нет'], emptyText: ['Scanne deine erste Karte. Das Auslesen passiert direkt auf dem Handy.', 'Отсканируйте первую визитку. Распознавание происходит прямо на телефоне.'], first: ['Erste Karte erfassen', 'Добавить первую визитку'],
  name: ['Name', 'Имя'], represents: ['Zuständig für (Hotels, Airlines, Regionen)', 'Отвечает за (отели, авиакомпании, регионы)'], mobile: ['Mobil', 'Мобильный'], phone: ['Telefon', 'Телефон'], email: ['E-Mail', 'E-mail'], web: ['Website', 'Сайт'], address: ['Adresse', 'Адрес'], date: ['Datum', 'Дата'], tags: ['Schlagwörter (mit Komma trennen)', 'Метки (через запятую)'], alias: ['Weitere Schreibweisen für die Suche', 'Другие варианты написания для поиска'], followDate: ['Nachfassen am', 'Связаться до'],
  camera: ['Karte scannen', 'Сканировать визитку'], close: ['Schließen', 'Закрыть'], torch: ['Licht', 'Свет'], shoot: ['Auslösen', 'Снять'], finish: ['Fertig', 'Готово'],
  scanPlace: ['Karte in den Rahmen legen', 'Поместите визитку в рамку'], scanCloser: ['Näher herangehen', 'Поднесите ближе'], scanHold: ['Ruhig halten …', 'Держите неподвижно…'], scanWork: ['Wird zugeschnitten …', 'Обрезается…'], scanFlip: ['Karte umdrehen', 'Переверните визитку'], scanSwap: ['Nächste Karte auflegen', 'Положите следующую визитку'], scanBackHint: ['Jetzt die Rückseite', 'Теперь обратная сторона'], scanBack: ['Rückseite scannen', 'Сканировать обратную сторону'], scanNext: ['Nächste Karte', 'Следующая визитка'], scanAgain: ['Neu scannen', 'Сканировать заново'],
  cropEdit: ['Ecken anpassen', 'Поправить углы'], cropHint: ['Ziehe die vier Punkte auf die Ecken der Karte.', 'Перетащите четыре точки на углы визитки.'], cropTap: ['Foto antippen, um den Zuschnitt zu ändern.', 'Нажмите на фото, чтобы изменить обрезку.'], corners: ['Ecke links oben|Ecke rechts oben|Ecke rechts unten|Ecke links unten', 'Левый верхний угол|Правый верхний угол|Правый нижний угол|Левый нижний угол'],
  camDenied: ['Die App darf die Kamera nicht benutzen. Tippe in Chrome links neben der Adresse auf das Symbol und erlaube die Kamera. Oder nimm die Karte mit der Kamera-App auf, zugeschnitten wird sie trotzdem.', 'Приложению запрещён доступ к камере. Нажмите в Chrome на значок слева от адреса и разрешите камеру. Или снимите визитку обычной камерой, она всё равно будет обрезана.'], camFail: ['Die Kamera lässt sich nicht öffnen. Nimm die Karte mit der Kamera-App auf, zugeschnitten wird sie trotzdem.', 'Не удалось открыть камеру. Снимите визитку обычной камерой, она всё равно будет обрезана.'], camApp: ['Kamera-App öffnen', 'Открыть камеру'], gallery: ['Fotos auswählen (auch mehrere)', 'Выбрать фото (можно несколько)'], manual: ['Ohne Foto eintragen', 'Ввести вручную'], pair: ['Fotos sind abwechselnd Vorder- und Rückseite', 'Фото идут парами: лицевая и обратная сторона'], where: ['Gilt für alle Karten, die du jetzt aufnimmst.', 'Применяется ко всем визиткам, которые вы сейчас добавляете.'],
  prep: ['Texterkennung laden', 'Загрузить распознавание'], prepText: ['Einmalig etwa {n} MB, am besten im WLAN. Danach liest die App Karten auch ohne Internet.', 'Один раз около {n} МБ, лучше по Wi-Fi. Затем приложение читает визитки и без интернета.'], prepOk: ['Texterkennung ist bereit, auch offline.', 'Распознавание готово, в том числе офлайн.'], prepBad: ['Die Texterkennung konnte nicht geladen werden. Prüfe die Internetverbindung und versuche es noch einmal.', 'Не удалось загрузить распознавание. Проверьте интернет и попробуйте ещё раз.'], loading: ['Wird geladen', 'Загрузка'],
  toCheck: ['Zu prüfen', 'На проверку'], reading: ['Wird gelesen …', 'Распознаётся…'], waiting: ['Wartet', 'В очереди'], failed: ['Nicht lesbar. Bitte selbst eintragen.', 'Не удалось прочитать. Введите данные вручную.'], ready: ['Gelesen, bitte prüfen', 'Прочитано, проверьте'], retry: ['Noch einmal lesen', 'Прочитать ещё раз'], drop: ['Verwerfen', 'Удалить'], readStop: ['Lesen starten', 'Начать распознавание'],
  check: ['Karte prüfen', 'Проверка визитки'], edit: ['Bearbeiten', 'Изменить'], newCard: ['Neue Karte', 'Новая визитка'], save: ['Speichern', 'Сохранить'], cancel: ['Abbrechen', 'Отмена'], back: ['Zurück', 'Назад'], addBack: ['Rückseite scannen', 'Сканировать обратную сторону'], pickBack: ['Rückseite aus Fotos', 'Обратная сторона из галереи'], sideRead: ['Foto wird gelesen …', 'Фото распознаётся…'], backDone: ['Foto gelesen, leere Felder ergänzt', 'Фото прочитано, пустые поля заполнены'], backFail: ['Auf dem Foto wurde kein Text erkannt. Es ist trotzdem gespeichert.', 'На фото текст не распознан. Фото сохранено.'], addFront: ['Karte scannen', 'Сканировать визитку'], pickFront: ['Foto auswählen', 'Выбрать фото'], rawText: ['Erkannter Text', 'Распознанный текст'], rawHint: ['Erst ein Feld antippen, dann die passende Zeile. Sie wird dort eingesetzt.', 'Сначала нажмите на поле, затем на нужную строку. Она вставится в поле.'], needName: ['Bitte mindestens Name oder Firma eintragen.', 'Укажите хотя бы имя или компанию.'],
  saved: ['Gespeichert', 'Сохранено'], deleted: ['Gelöscht', 'Удалено'], undo: ['Rückgängig', 'Отменить'], del: ['Karte löschen', 'Удалить визитку'], delAsk: ['Diese Karte wirklich löschen?', 'Удалить эту визитку?'],
  dupTitle: ['Diese Person ist schon da', 'Этот человек уже есть'], dupText: ['Es bleibt ein Eintrag übrig: Die neueste Karte gilt, die ältere steht darunter im Verlauf.', 'Останется одна запись: действуют данные новой визитки, старая сохраняется в истории.'], dupMerge: ['Aktualisieren und Duplikat entfernen', 'Обновить и убрать дубликат'], dupDrop: ['Neue Karte verwerfen', 'Удалить новую визитку'], dupKeep: ['Andere Person, beide behalten', 'Это другой человек, оставить обе'], merged: ['Aktualisiert, Duplikat entfernt', 'Обновлено, дубликат убран'],
  dups: ['Duplikate prüfen', 'Проверить дубликаты'], noDups: ['Keine Duplikate gefunden.', 'Дубликатов нет.'], history: ['Frühere Karten', 'Прежние визитки'], copy: ['Kopieren', 'Копировать'], copied: ['Kopiert', 'Скопировано'], toContacts: ['In Handy-Kontakte', 'В контакты телефона'],
  qr: ['Link aus QR-Code', 'Ссылка из QR-кода'], qrNote: ['Aus einem QR-Code auf der Visitenkarte übernommen', 'Взято из QR-кода на визитке'], qrText: ['Inhalt aus QR-Code', 'Содержимое QR-кода'], qrFound: ['QR-Code gefunden', 'Найден QR-код'], remove: ['Entfernen', 'Удалить'],
  done: ['Erledigt', 'Готово'], overdue: ['Überfällig', 'Просрочено'], noFollow: ['Nichts nachzufassen. Trage bei einer Karte ein Datum unter „Nachfassen am“ ein.', 'Напоминаний нет. Укажите в визитке дату «Связаться до».'],
  export: ['Export', 'Экспорт'], expAll: ['Alle Karten', 'Все визитки'], expNow: ['Nur aktuelle Suche und Filter', 'Только текущий поиск и фильтры'], expContacts: ['In Handy-Kontakte übernehmen', 'Перенести в контакты телефона'], expContactsText: ['Es wird eine Kontaktdatei gespeichert. Tippe sie nach dem Download an und wähle „Kontakte“.', 'Сохранится файл контактов. После загрузки нажмите на него и выберите «Контакты».'], expExcel: ['Excel-Tabelle speichern', 'Сохранить таблицу Excel'],
  share: ['Sichern und mit Kollegen teilen', 'Резервная копия и обмен с коллегами'], shareText: ['Die Karten liegen nur auf diesem Handy. Die Sicherungsdatei enthält alles samt Fotos. Du kannst sie in Google Drive ablegen oder Kollegen schicken.', 'Визитки хранятся только на этом телефоне. Файл копии содержит всё, включая фото. Его можно сохранить в Google Drive или отправить коллегам.'], backup: ['Sicherungsdatei erstellen', 'Создать файл копии'], imp: ['Sicherungsdatei einlesen', 'Загрузить файл копии'], impHint: ['Für Google Drive im Dateidialog links oben „Drive“ wählen.', 'Для Google Drive выберите «Диск» в меню выбора файла.'], lastBackup: ['Letzte Sicherung', 'Последняя копия'], never: ['noch keine', 'ещё не было'], imported: ['Neu: {a}, aktualisiert: {b}, mögliche Duplikate: {c}', 'Новых: {a}, обновлено: {b}, возможных дубликатов: {c}'], badFile: ['Das ist keine Sicherungsdatei dieser App.', 'Это не файл копии этого приложения.'],
  lang: ['Sprache', 'Язык'], install: ['Auf dem Startbildschirm installieren', 'Установить на главный экран'], notDurable: ['Der Browser kann die Daten bei Platzmangel löschen. Installiere die App und sichere regelmäßig.', 'Браузер может удалить данные при нехватке места. Установите приложение и регулярно делайте копии.'], full: ['Speichern fehlgeschlagen. Ist der Speicher des Handys voll?', 'Не удалось сохранить. Возможно, память телефона заполнена.'], badPhoto: ['Dieses Foto lässt sich nicht öffnen. Bitte als JPG aufnehmen.', 'Не удалось открыть фото. Сохраните его в JPG.'], privacy: ['Kein Foto und kein Kontakt verlässt das Handy, außer du exportierst selbst.', 'Фото и контакты не покидают телефон, пока вы сами их не экспортируете.'], use: ['Übernehmen', 'Применить'], ok: ['OK', 'OK'], gone: ['Diese Karte gibt es nicht mehr.', 'Этой визитки больше нет.'],
};
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* nur Komfort */ } } };
let lang = store.get('lang', navigator.language?.startsWith('ru') ? 'ru' : 'de');
const L = () => lang === 'ru' ? 1 : 0;
const t = (k, v = {}) => TXT[k][L()].replace(/\{(\w)\}/g, (_, x) => v[x]);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
const day = s => /^\d{4}-\d\d-\d\d$/.test(s || '') ? s.split('-').reverse().join('.') : '';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const count = n => `${n} ${n === 1 ? t('one') : t('hits')}`;

// ---------- Speicher (IndexedDB, nur auf diesem Gerät) ----------
const opened = new Promise((ok, no) => {
  const r = indexedDB.open('visitenkarten', 1);
  r.onupgradeneeded = () => { for (const s of ['contacts', 'photos', 'drafts']) r.result.createObjectStore(s, { keyPath: 'id' }); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
// Alle Änderungen eines Aufrufs gelingen gemeinsam oder gar nicht.
async function write(ops) {
  const db = await opened, tx = db.transaction([...new Set(ops.map(o => o[0]))], 'readwrite');
  for (const [s, v] of ops) typeof v === 'string' ? tx.objectStore(s).delete(v) : tx.objectStore(s).put(v);
  return new Promise((ok, no) => { tx.oncomplete = ok; tx.onabort = tx.onerror = () => { toast(t('full')); no(tx.error); }; });
}
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const read = async (s, id) => { const o = (await opened).transaction(s).objectStore(s); return req(id ? o.get(id) : o.getAll()); };

let cards = [], drafts = [];
const put = (list, x) => { const i = list.findIndex(y => y.id === x.id); i < 0 ? list.push(x) : list[i] = x; };
const photosOf = c => [c, ...(c.past || [])].flatMap(x => [x.front, x.back]).filter(Boolean);
/** Fotos, die nach dem Entfernen von "gone" niemand mehr braucht. */
const orphans = (ids, keep) => { const used = new Set(keep.flatMap(photosOf)); return [...new Set(ids)].filter(i => i && !used.has(i)).map(i => ['photos', i]); };

// ---------- Bilder ----------
async function shrink(file) {
  let b; try { b = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw Error('photo'); }
  const k = Math.min(1, 1800 / Math.max(b.width, b.height));
  return draw(b, b.width * k, b.height * k, 0);
}
async function draw(b, w, h, rad) {
  const quarter = Math.abs(Math.sin(rad)) > .5, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = quarter ? h : w; c.height = quarter ? w : h;
  g.translate(c.width / 2, c.height / 2); g.rotate(rad); g.drawImage(b, -w / 2, -h / 2, w, h); b.close();
  return new Promise((ok, no) => c.toBlob(x => x ? ok(x) : no(Error('photo')), 'image/jpeg', .85));
}
const turn = async (blob, rad) => { const b = await createImageBitmap(blob); return draw(b, b.width, b.height, rad); };
let urls = [];
async function showPhotos(root) {
  for (const i of $$('img[data-photo]', root)) {
    const p = await read('photos', i.dataset.photo);
    if (p && i.isConnected) { const u = URL.createObjectURL(p.blob); urls.push(u); i.src = u; }
  }
}

// ---------- Texterkennung ----------
const OCR = 'ocr-1', FILES = { 'vendor/ocr-worker.js': 81e3, 'vendor/ort-wasm-simd-threaded.mjs': 25e3, 'vendor/ort-wasm-simd-threaded.wasm': 14848852, 'models/PP-OCRv6_det_small.onnx': 9929594, 'models/PP-OCRv6_rec_small.onnx': 21234383, 'models/PP-OCRv6_rec_small.txt': 75e3, 'models/eslav_PP-OCRv5_rec_mobile.onnx': 7.9e6, 'models/eslav_PP-OCRv5_rec_mobile.txt': 2e3 };
const SIZE = Object.values(FILES).reduce((a, b) => a + b);
const ocr = { ready: false, load: null, p: 0, error: false };
async function ocrCached() { try { const c = await caches.open(OCR); return (await Promise.all(Object.keys(FILES).map(f => c.match(f)))).every(Boolean); } catch { return false; } }
function prepare() {
  return ocr.load ??= (async () => {
    ocr.error = false; ocr.p = 0; let got = 0, seen = 0;
    const c = await caches.open(OCR);
    for (const f of Object.keys(FILES)) {
      if (await c.match(f)) { got += FILES[f]; continue; }
      const r = await fetch(f, { cache: 'no-cache' });
      if (!r.ok) throw Error(f);
      const parts = [], rd = r.body.getReader();
      for (let x; !(x = await rd.read()).done;) { parts.push(x.value); got += x.value.length; if (got - seen > 5e5) { seen = got; ocr.p = Math.min(1, got / SIZE); progress(); } }
      await c.put(f, new Response(new Blob(parts), { headers: { 'Content-Type': /js$/.test(f) ? 'text/javascript' : /wasm$/.test(f) ? 'application/wasm' : 'application/octet-stream' } }));
    }
    ocr.ready = true;
  })().catch(e => { console.error(e); ocr.error = true; throw e; }).finally(() => { ocr.load = null; progress(); });
}
let worker, seq = 0; const jobs = new Map();
function ask(msg, step) {
  if (!worker) {
    worker = new Worker('vendor/ocr-worker.js', { type: 'module' });
    worker.onmessage = ({ data: d }) => {
      const j = jobs.get(d.id); if (!j) return;
      if (d.phase) return j.step?.(d);
      jobs.delete(d.id); 'error' in d ? j.no(Error(d.error)) : j.ok(d.ok);
    };
    worker.onerror = e => { for (const j of jobs.values()) j.no(Error(e.message || 'worker')); jobs.clear(); worker.terminate(); worker = null; };
  }
  return new Promise((ok, no) => { const id = ++seq; jobs.set(id, { ok, no, step }); worker.postMessage({ id, ...msg }); });
}
let qrw, qseq = 0; const qjobs = new Map();
/** Liest QR-Codes aus einem Foto. Ohne Fund oder bei Fehlern kommt eine leere Liste zurück. */
function scanQr(blob) {
  if (!qrw) {
    qrw = new Worker('vendor/qr-worker.js', { type: 'module' });
    qrw.onmessage = ({ data: d }) => { if (d.error) console.error('QR', d.error); qjobs.get(d.id)?.(d.ok || []); qjobs.delete(d.id); };
    qrw.onerror = e => { console.error('QR', e.message); for (const f of qjobs.values()) f([]); qjobs.clear(); qrw.terminate(); qrw = null; };
  }
  return new Promise(ok => { const id = ++qseq; qjobs.set(id, ok); qrw.postMessage({ id, blob }); });
}
const isLink = s => /^https?:\/\//i.test(s), qrHref = s => isLink(s) || /^(mailto|tel):/i.test(s) ? s : '';
const qrLine = (s, act = '') => `<div class="line"><div><div class="small dim">${t(qrHref(s) ? 'qr' : 'qrText')}</div>${qrHref(s) ? `<a href="${esc(s)}"${isLink(s) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(s)}</a>` : `<span class="val pre">${esc(s)}</span>`}<div class="small dim">${t('qrNote')}</div></div>${act}</div>`;
let busy = false;
async function pump() {
  if (busy) return;
  busy = true;
  try {
    if (drafts.some(d => d.state === 'new') && !ocr.ready) { progress(); await prepare(); }
    for (let d; (d = drafts.find(x => x.state === 'new'));) {
      d.state = 'reading'; d.p = 0; draftList();
      let next;
      try {
        const lines = [], sides = [], ops = [];
        for (const side of ['front', 'back']) {
          if (!d[side]) continue;
          const ph = await read('photos', d[side]), r = await ask({ blob: ph.blob }, s => { if (s.phase === 'read') { d.p = s.p; draftBar(d); } });
          lines.push(...r.lines); if (r.lines.length) sides.push(parse(r.lines));
          if (r.turned) ops.push(['photos', { ...ph, blob: await turn(ph.blob, r.turned) }]);
        }
        if (ops.length) await write(ops);
        next = { state: lines.length || d.qr?.length ? 'ready' : 'failed', data: applyQr(sides.length ? sides.reduce(combine) : {}, d.qr || [], true), raw: lines.map(l => l.text) };
        // Kette aus früheren Karten derselben Firma übernehmen
        const same = next.data.company && cards.find(c => c.chain && fold(c.company) === fold(next.data.company));
        if (same && !next.data.chain) next.data.chain = same.chain;
      } catch (e) { console.error(e); next = { state: 'failed', data: applyQr({}, d.qr || [], true), raw: [] }; }
      if (!drafts.includes(d)) continue; // inzwischen verworfen
      Object.assign(d, next); delete d.p;
      await write([['drafts', { ...d }]]);
      draftList(); nav();
    }
  } catch { /* Ladefehler wird im Kasten angezeigt */ } finally { busy = false; draftList(); }
}
/** Foto aus einer Datei: Karte automatisch ausschneiden. src bleibt bis zum Speichern, damit der Zuschnitt änderbar ist. */
async function fromFile(file) {
  const src = new Blob([file], { type: file.type });
  try { const r = await cut(src); if (r) return { src, blob: r.blob, quad: r.quad }; } catch (e) { console.warn('Zuschnitt', e); }
  return { src, blob: await shrink(file) };
}
async function addDraft({ front, back }, info) {
  const d = { id: uid(), state: 'new', ...info, at: Date.now(), front: uid(), qr: await scanQr(front.blob) }, ops = [['photos', { ...front, id: d.front }]];
  if (back) { d.back = uid(); ops.push(['photos', { ...back, id: d.back }]); d.qr = [...new Set([...d.qr, ...await scanQr(back.blob)])]; }
  await write([...ops, ['drafts', { ...d }]]);
  drafts.push(d); draftList(); nav(); pump();
}
async function capture(files, info, pair) {
  const step = pair ? 2 : 1;
  for (let i = 0; i < files.length; i += step) {
    try { await addDraft({ front: await fromFile(files[i]), back: pair && files[i + 1] ? await fromFile(files[i + 1]) : null }, info); } catch (e) { console.error(e); if (e.message === 'photo') toast(t('badPhoto')); }
  }
}
const info = () => { const l = store.get('last', {}); return { event: ($('#ev')?.value ?? l.event ?? '').trim(), date: $('#ed')?.value || (l.on === today() && l.date) || today() }; };

// ---------- Filter ----------
let q = '', F = {}, sort = 'date', open = false, shown = 60;
const meets = c => [c, ...(c.past || [])].filter(x => x.event || x.date);
const TESTS = {
  company: (c, v) => fold(c.company) === v, chain: (c, v) => fold(c.chain) === v, type: (c, v) => c.type === v, cc: (c, v) => c.cc === v, city: (c, v) => fold(c.city) === v, role: (c, v) => c.role === v,
  tag: (c, v) => (c.tags || []).some(x => fold(x) === v), position: (c, v) => fold(c.position).includes(fold(v)), noteWord: (c, v) => fold(v).split(' ').every(w => fold(c.notes).includes(w)),
};
function filtered() {
  const r = search(cards, q), on = Object.entries(F).filter(([k, v]) => v && TESTS[k]);
  // Veranstaltung und Zeitraum müssen auf dieselbe Begegnung passen, frühere Karten zählen mit.
  const list = r.list.filter(c => on.every(([k, v]) => TESTS[k](c, v)) && (!(F.event || F.from || F.to) || meets(c).some(m => (!F.event || fold(m.event) === F.event) && (!F.from || m.date >= F.from) && (!F.to || m.date && m.date <= F.to))));
  const by = { date: (a, b) => (b.date || '').localeCompare(a.date || '') || (b.updated || 0) - (a.updated || 0), name: (a, b) => (a.name || a.company).localeCompare(b.name || b.company, lang), company: (a, b) => (a.company || '').localeCompare(b.company || '', lang) }[sort];
  return { list: [...list].sort(by), fuzzy: r.fuzzy };
}
const label = (k, v) => k === 'type' ? TYPES[v]?.[L()] : k === 'role' ? ROLES[v]?.[L()] : k === 'cc' ? country(v, lang) : ['from', 'to'].includes(k) ? `${t(k)} ${day(v)}` : options(k).find(o => o[0] === v)?.[1] || v;
function options(k) {
  const m = new Map(), add = (v, l, g) => { if (v) { const o = m.get(v) || [v, l, 0, g]; o[2]++; m.set(v, o); } };
  for (const c of cards) {
    if (k === 'event') new Map(meets(c).filter(x => x.event).map(x => [fold(x.event), x.event])).forEach((l, v) => add(v, l));
    else if (k === 'tag') (c.tags || []).forEach(x => add(fold(x), x));
    else if (k === 'type') add(c.type, TYPES[c.type]?.[L()]); else if (k === 'role') add(c.role, ROLES[c.role]?.[L()]); else if (k === 'cc') add(c.cc, country(c.cc, lang));
    else add(fold(c[k]), c[k], k === 'company' ? c.type : '');
  }
  return [...m.values()].sort((a, b) => a[1].localeCompare(b[1], lang));
}
const opt = (v, l, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`;
function pick(k) {
  const o = options(k), one = x => opt(x[0], `${x[1]} (${x[2]})`, F[k]);
  const body = k === 'company' ? Object.keys(TYPES).map(g => { const l = o.filter(x => x[3] === g); return l.length ? `<optgroup label="${esc(TYPES[g][L()])}">${l.map(one).join('')}</optgroup>` : ''; }).join('') : o.map(one).join('');
  return `<label>${t(k)}<select id="f-${k}" data-f="${k}">${opt('', t('any'), F[k] || '')}${body}</select></label>`;
}

// ---------- Ansichten ----------
const app = $('#app');
const ICON = { cards: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 11h6M7 14h4"/>', add: '<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.5"/>', follow: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', more: '<path d="M4 7h16M4 12h16M4 17h16"/>' };
const due = () => cards.filter(c => c.follow && c.follow <= today()).length;
function nav() {
  const v = route()[0], cur = { draft: 'add', new: 'add', dups: 'more', card: 'cards', edit: 'cards' }[v] || v, n = { add: drafts.length, follow: due() };
  $('#nav').innerHTML = Object.keys(ICON).map(k => `<a href="#${k}"${k === cur ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${t(k)}${n[k] ? `<i>${n[k]}</i>` : ''}</a>`).join('');
}
const route = () => (location.hash.slice(1) || 'cards').split('-');
const head = (h, extra = '') => `<header class="top"><div class="row"><h1 class="grow">${esc(h)}</h1>${extra}</div></header>`;
const backHead = h => head(h, `<button data-do="back">${t('back')}</button>`);
const PIC = '<svg class="pic" viewBox="0 0 260 170" aria-hidden="true"><g transform="rotate(-7 130 85)"><rect x="34" y="30" width="190" height="112" rx="6" fill="#00565f"/></g><g transform="rotate(4 130 85)"><rect x="34" y="32" width="190" height="112" rx="6" fill="#0a2f34" opacity=".25"/><rect x="32" y="28" width="190" height="112" rx="6" fill="#fff"/><rect x="50" y="48" width="86" height="12" rx="2" fill="#10272b"/><rect x="50" y="68" width="60" height="7" rx="2" fill="#7fa3a7"/><rect x="50" y="102" width="74" height="6" rx="2" fill="#b9cdcf"/><rect x="50" y="114" width="92" height="6" rx="2" fill="#b9cdcf"/><circle cx="190" cy="62" r="16" fill="#d8432b"/><path d="m181 65 18-8-6 13-3-4z" fill="#fff"/></g></svg>';
const cardHtml = c => `<button class="card" data-go="card-${c.id}"><b>${esc(c.name || c.company)}</b>${c.name ? `<span class="firm">${esc(c.company)}</span>` : ''}${c.position ? `<div class="dim">${esc(c.position)}</div>` : ''}${c.represents ? `<div class="small">${esc(c.represents)}</div>` : ''}<span class="meta"><span>${esc([c.event, c.city].filter(Boolean).join(' · ') || '–')}</span><span>${day(c.date)}</span></span></button>`;

const V = {
  cards() {
    if (!cards.length) { app.innerHTML = head(t('cards')) + `<div class="empty">${PIC}<h2>${t('empty')}</h2><p>${t('emptyText')}</p><a class="btn main" href="#add">${t('first')}</a></div>`; return; }
    app.innerHTML = `<header class="top stick"><div class="row nowrap"><h1 class="grow">${t('cards')}</h1><button id="fbtn" data-do="filters" aria-expanded="${open}"></button></div><input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="${t('find')}" aria-label="${t('find')}" value="${esc(q)}"></header><div id="fbox"></div><div id="list"></div>`;
    filterBox(); list();
  },
  add() {
    const last = store.get('last', {}), ev = last.event || '';
    app.innerHTML = head(t('add')) + `<div class="panel"><div class="grid form"><label>${t('event')}<input id="ev" list="evs" value="${esc(ev)}" autocomplete="off"></label><label>${t('date')}<input id="ed" type="date" value="${last.on === today() ? last.date : today()}"></label></div><datalist id="evs">${options('event').map(o => `<option value="${esc(o[1])}">`).join('')}</datalist><p class="small dim" style="margin:8px 0 14px">${t('where')}</p>
      <button class="main wide" data-do="scan">${t('camera')}</button>
      <label class="btn wide" style="margin-top:10px;color:inherit;font-size:16px">${t('gallery')}<input id="gal" type="file" accept="image/*" multiple></label>
      <label class="row nowrap" style="margin-top:12px"><input id="pair" type="checkbox" style="width:22px;min-height:22px;margin:0;flex:none"> ${t('pair')}</label>
      <button class="wide" data-go="new" style="margin-top:12px">${t('manual')}</button></div><div id="ocr"></div><div id="drafts"></div>`;
    progress(); draftList();
  },
  follow() {
    const l = cards.filter(c => c.follow).sort((a, b) => a.follow.localeCompare(b.follow));
    app.innerHTML = head(t('follow')) + (l.map(c => `<div class="panel"><div class="${c.follow < today() ? 'warn' : 'dim'}">${day(c.follow)}${c.follow < today() ? ' · ' + t('overdue') : ''}</div>${cardHtml(c).replace('class="card"', 'class="card" style="padding:8px 0;box-shadow:none"')}${c.notes ? `<p class="small pre">${esc(c.notes)}</p>` : ''}<button data-do="done" data-id="${c.id}">${t('done')}</button></div>`).join('') || `<p class="empty">${t('noFollow')}</p>`);
  },
  more() {
    const n = filtered().list.length, part = q || Object.values(F).some(Boolean);
    app.innerHTML = head(t('more')) + `<section class="panel"><h2 style="margin-top:0">${t('export')}</h2><label>&#8203;<select id="scope">${opt('all', `${t('expAll')} (${cards.length})`, part ? 'now' : 'all')}${part ? opt('now', `${t('expNow')} (${n})`, 'now') : ''}</select></label>
      <button class="wide main" style="margin-top:12px" data-do="vcf">${t('expContacts')}</button><p class="small dim" style="margin-top:6px">${t('expContactsText')}</p><button class="wide" data-do="xlsx">${t('expExcel')}</button></section>
      <section class="panel"><h2 style="margin-top:0">${t('share')}</h2><p>${t('shareText')}</p><button class="wide" data-do="backup">${t('backup')}</button><label class="btn wide" style="margin-top:10px;color:inherit;font-size:16px">${t('imp')}<input id="imp" type="file"></label><p class="small dim" style="margin-top:6px">${t('impHint')}</p><p class="small dim">${t('lastBackup')}: ${day(store.get('backup', '')) || t('never')}</p></section>
      <section class="panel"><button class="wide" data-go="dups">${t('dups')}</button></section>
      <section class="panel"><label>${t('lang')}<select id="lang">${opt('de', 'Deutsch', lang)}${opt('ru', 'Русский', lang)}</select></label>${prompter ? `<button class="wide main" style="margin-top:12px" data-do="install">${t('install')}</button>` : ''}<p class="small dim" style="margin-top:12px">${t('privacy')}</p><p class="small warn" id="durable" hidden>${t('notDurable')}</p></section>`;
    navigator.storage?.persisted?.().then(p => { const e = $('#durable'); if (e) e.hidden = p; });
  },
  card(id) {
    const c = cards.find(x => x.id === id);
    if (!c) { app.innerHTML = backHead(t('cards')) + `<p class="empty">${t('gone')}</p>`; return; }
    const line = (k, v, href) => v ? `<div class="line"><div><div class="small dim">${t(k)}</div>${href ? `<a href="${esc(href)}"${/^https/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(v)}</a>` : `<span class="val pre">${esc(v)}</span>`}</div>${['mobile', 'phone', 'email', 'address'].includes(k) ? `<button data-do="copy" data-v="${esc(v)}">${t('copy')}</button>` : ''}</div>` : '';
    const num = s => 'tel:' + s.replace(/\(0\)/g, '').replace(/[^\d+]/g, '');
    const pics = x => [x.front, x.back].filter(Boolean).map(p => `<img data-photo="${p}" alt="">`).join('');
    app.innerHTML = backHead(c.name || c.company) + `${pics(c) ? `<div class="photos">${pics(c)}</div>` : ''}<div class="panel">${line('company', c.name ? c.company : '')}${line('position', c.position)}${line('represents', c.represents)}${line('mobile', c.mobile, num(c.mobile || ''))}${line('phone', c.phone, num(c.phone || ''))}${line('email', c.email, 'mailto:' + c.email)}${line('web', c.web, 'https://' + (c.web || '').replace(/^https?:\/\//i, ''))}${(c.qr || []).map(q => qrLine(q)).join('')}${line('address', c.address)}${line('city', [c.city, country(c.cc, lang)].filter(Boolean).join(', '))}${line('event', c.event)}${line('date', day(c.date))}${line('type', TYPES[c.type]?.[L()])}${line('chain', c.chain)}${line('role', c.role !== 'other' ? ROLES[c.role]?.[L()] : '')}${line('tag', (c.tags || []).join(', '))}${line('notes', c.notes)}${line('followDate', day(c.follow))}</div>
      <div class="row"><button class="main grow" data-do="one" data-id="${c.id}">${t('toContacts')}</button><button class="grow" data-go="edit-${c.id}">${t('edit')}</button></div>
      ${c.past?.length ? `<h2>${t('history')}</h2>${c.past.map(p => `<div class="panel"><b>${esc([p.event, day(p.date)].filter(Boolean).join(' · ') || '–')}</b><div>${esc([p.name, p.company, p.position].filter(Boolean).join(', '))}</div><div class="small dim">${esc([p.mobile, p.phone, p.email].filter(Boolean).join(' · '))}</div>${(p.qr || []).map(q => qrLine(q)).join('')}${pics(p) ? `<div class="photos" style="margin:10px 0 0">${pics(p)}</div>` : ''}</div>`).join('')}` : ''}
      <p style="margin-top:24px"><button class="danger" data-do="del" data-id="${c.id}">${t('del')}</button></p>`;
    showPhotos(app);
  },
  edit: id => form(cards.find(c => c.id === id), 'edit'),
  draft: id => { const d = drafts.find(x => x.id === id); form(d && { ...d.data, qr: qrLinks(d.qr || []), event: d.event, date: d.date, front: d.front, back: d.back }, 'check', d); },
  new: () => { const l = store.get('last', {}); form({ event: l.event || '', date: today() }, 'newCard'); },
  dups() {
    const p = pairs();
    app.innerHTML = backHead(t('dups')) + (p.length ? `<p>${t('dupText')}</p>` : `<p class="empty">${t('noDups')}</p>`) + p.map(([a, b]) => `<div class="panel">${cardHtml(a)}${cardHtml(b)}<button class="main wide" data-do="join" data-id="${a.id}" data-b="${b.id}">${t('dupMerge')}</button><button class="wide" style="margin-top:10px" data-do="apart" data-id="${a.id}" data-b="${b.id}">${t('dupKeep')}</button></div>`).join('');
  },
};
function pairs() { const r = [], used = new Set(); for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) if (!used.has(cards[i].id) && !used.has(cards[j].id) && isDuplicate(cards[i], cards[j])) { r.push([cards[i], cards[j]]); used.add(cards[j].id); } return r; }

function filterBox() {
  const on = Object.entries(F).filter(([, v]) => v), b = $('#fbtn');
  if (!b) return;
  b.textContent = t('filter') + (on.length ? ` (${on.length})` : ''); b.setAttribute('aria-expanded', open);
  const text = k => `<label>${t(k)}<input id="f-${k}" data-f="${k}" value="${esc(F[k] || '')}"${['from', 'to'].includes(k) ? ' type="date"' : ' autocomplete="off"'}></label>`;
  $('#fbox').innerHTML = (open ? `<div class="panel"><div class="grid form">${['type', 'company', 'chain', 'event'].map(pick).join('')}${text('from')}${text('to')}${['cc', 'city', 'role'].map(pick).join('')}${text('position')}${pick('tag')}${text('noteWord')}<label class="full">${t('sort')}<select id="sort">${opt('date', t('sDate'), sort)}${opt('name', t('sName'), sort)}${opt('company', t('sFirm'), sort)}</select></label></div><button class="wide" style="margin-top:14px" data-do="filters">${t('use')}</button></div>` : '') +
    (on.length ? `<div class="chips">${on.map(([k, v]) => `<button class="chip" data-do="unfilter" data-k="${k}">${esc(label(k, v))} ✕</button>`).join('')}<button class="chip" data-do="reset">${t('reset')}</button></div>` : '');
}
function list() {
  const el = $('#list'); if (!el) return;
  const { list: l, fuzzy } = filtered();
  el.innerHTML = l.length ? `<p class="dim">${fuzzy ? t('similar') : count(l.length)}</p>${l.slice(0, shown).map(cardHtml).join('')}${l.length > shown ? `<button class="wide" data-do="grow">${t('showMore')}</button>` : ''}` : `<p class="empty">${t('none')}</p>`;
}
function progress() {
  const el = $('#ocr'); if (!el) return;
  const mb = Math.round(SIZE / 1e6);
  el.innerHTML = `<div class="panel">${ocr.ready ? `<span class="dim">${t('prepOk')}</span>` : ocr.load ? `<div>${t('loading')} … ${Math.round(ocr.p * 100)} %</div><div class="bar"><i style="width:${ocr.p * 100}%"></i></div>` : `<p>${ocr.error ? `<span class="warn">${t('prepBad')}</span>` : t('prepText', { n: mb })}</p><button data-do="prep">${t('prep')}</button>`}</div>`;
}
function draftList() {
  const el = $('#drafts'); if (!el) return;
  el.innerHTML = drafts.length ? `<h2>${t('toCheck')} (${drafts.length})</h2>${drafts.map(d => `<div class="panel"><div class="draft"><img data-photo="${d.front}" alt=""><div><b>${esc(d.data?.name || d.data?.company || d.event || '')}</b><div class="small ${d.state === 'failed' ? 'warn' : 'dim'}">${t({ new: 'waiting', reading: 'reading', ready: 'ready', failed: 'failed' }[d.state])}</div>${d.state === 'reading' ? `<div class="bar" data-bar="${d.id}"><i style="width:${(d.p || 0) * 100}%"></i></div>` : ''}</div></div><div class="row" style="margin-top:12px">${d.state === 'ready' || d.state === 'failed' ? `<button class="main grow" data-go="draft-${d.id}">${t('check')}</button>` : ''}${d.state === 'failed' ? `<button data-do="reread" data-id="${d.id}">${t('retry')}</button>` : ''}${d.state === 'new' && !busy ? `<button data-do="pump">${t('readStop')}</button>` : ''}<button data-do="drop" data-id="${d.id}">${t('drop')}</button></div></div>`).join('')}` : '';
  showPhotos(el);
}
const draftBar = d => { const b = $(`[data-bar="${d.id}"] i`); if (b) b.style.width = d.p * 100 + '%'; };

// ---------- Formular ----------
let form$ = null;
const FORM = ['name', 'company', 'type', 'chain', 'represents', 'position', 'role', 'mobile', 'phone', 'email', 'web', 'address', 'city', 'cc', 'event', 'date', 'notes', 'tags', 'follow', 'alias'];
function form(c, title, draft) {
  if (!c) { app.innerHTML = backHead(t(title)) + `<p class="empty">${t('gone')}</p>`; return; }
  form$ = { base: c, draft, focus: 'name', front: c.front || '', back: c.back || '', added: [], qr: [...(c.qr || [])], dirty: false };
  const sel = (k, m) => `<select id="e-${k}">${m}</select>`, dict = (o, v) => Object.entries(o).map(([k, n]) => opt(k, n[L()], v || 'other')).join('');
  const KIND = { mobile: 'tel', phone: 'tel', email: 'email', date: 'date', follow: 'date' };
  const field = k => {
    const v = k === 'tags' ? (c.tags || []).join(', ') : c[k] ?? '';
    const input = k === 'type' ? sel(k, dict(TYPES, v)) : k === 'role' ? sel(k, dict(ROLES, v)) : k === 'cc' ? sel(k, opt('', '–', v) + CCS.map(x => [x, country(x, lang)]).sort((a, b) => a[1].localeCompare(b[1], lang)).map(x => opt(x[0], x[1], v)).join('')) : k === 'notes' ? `<textarea id="e-notes">${esc(v)}</textarea>` : `<input id="e-${k}" type="${KIND[k] || 'text'}" value="${esc(v)}" autocomplete="off"${k === 'event' ? ' list="evs"' : k === 'chain' ? ' list="chs"' : ''}>`;
    return `<label${['name', 'company', 'represents', 'address', 'notes', 'tags', 'alias'].includes(k) ? ' class="full"' : ''}>${t(k === 'follow' ? 'followDate' : k)}${input}</label>`;
  };
  const dl = (id, k) => `<datalist id="${id}">${options(k).map(o => `<option value="${esc(o[1])}">`).join('')}</datalist>`;
  app.innerHTML = backHead(t(title)) + `<div class="photos" id="pics" style="margin-bottom:6px"></div><p id="ptap" class="small dim">${t('cropTap')}</p><div class="row" style="margin-bottom:16px"><button class="grow" data-do="scanSide" id="padd"></button><label class="btn grow" style="color:inherit;font-size:16px"><span id="ppick"></span><input id="side2" type="file" accept="image/*"></label></div><p id="pstate" class="dim" role="status" hidden></p>
    <details id="raw" class="panel" hidden><summary>${t('rawText')}</summary><p class="small dim" style="margin:8px 0">${t('rawHint')}</p><div class="chips" style="margin:0"></div></details>
    <div id="qrs" class="panel" hidden></div><form id="form" class="panel" novalidate><div class="grid form">${FORM.map(field).join('')}</div>${dl('evs', 'event')}${dl('chs', 'chain')}<div class="row" style="margin-top:16px"><button class="main grow" type="submit">${t('save')}</button><button type="button" data-do="back">${t('cancel')}</button></div></form>`;
  pics(); rawChips(draft?.raw || []); qrList();
  // Karten, die vor der QR-Funktion gespeichert wurden, einmal nachträglich prüfen
  if (c.id && !c.qr && c.front) (async f => {
    for (const id of [c.front, c.back].filter(Boolean)) { const p = await read('photos', id); if (p) addQr(f, await scanQr(p.blob)); }
  })(form$);
}
function qrList() {
  const el = $('#qrs'); el.hidden = !form$.qr.length;
  el.innerHTML = form$.qr.map((q, i) => qrLine(q, `<button type="button" data-do="unqr" data-i="${i}">${t('remove')}</button>`)).join('');
}
function addQr(f, codes) {
  if (form$ !== f || !codes.length) return;
  f.qr = [...new Set([...f.qr, ...qrLinks(codes)])]; qrList();
  const now = Object.fromEntries(FORM.map(k => [k, $('#e-' + k).value.trim()])), sum = applyQr(now, codes);
  for (const k of FORM) if (sum[k] !== now[k]) $('#e-' + k).value = sum[k];
  toast(t('qrFound'));
}
function rawChips(list) {
  if (!list.length) return;
  $('#raw').hidden = false;
  $('#raw .chips').insertAdjacentHTML('beforeend', list.map(r => `<button type="button" class="chip" data-do="raw" data-v="${esc(r)}">${esc(r)}</button>`).join(''));
}
/** Zuschnitt eines Fotos im Formular ändern. */
async function recrop(id) {
  const f = form$, p = await read('photos', id); if (!p || form$ !== f) return;
  const src = p.src || p.blob, q = await adjust(src, p.src && p.quad, t); if (!q || form$ !== f) return;
  const r = await cut(src, { quad: q, exact: true });
  if (r && form$ === f) await setSide({ src, ...r }, f.front === id ? 'front' : 'back');
}
/** Foto im Formular ergänzen oder ersetzen und sofort lesen. Bereits ausgefüllte Felder bleiben unverändert. */
async function setSide(rec, side) {
  const f = form$, id = uid(), blob = rec.blob; side ||= f.front ? 'back' : 'front';
  const photo = { src: rec.src, quad: rec.quad, id, blob }, before = f[side];
  await write([['photos', photo]]);
  if (form$ !== f) return write([['photos', id]]);
  f[side] = id; f.added.push(id); pics();
  if (f.draft) { f.draft[side] = id; await write([['drafts', { ...f.draft }], ...(before ? orphans([before], [...cards, ...drafts]) : [])]); }
  const codes = await scanQr(blob);
  if (f.draft && codes.length) { f.draft.qr = [...new Set([...(f.draft.qr || []), ...codes])]; await write([['drafts', { ...f.draft }]]); }
  addQr(f, codes);
  const note = m => { if (form$ === f) { $('#pstate').hidden = !m; $('#pstate').textContent = m; } };
  note(t('sideRead'));
  try {
    if (!ocr.ready) await prepare();
    const r = await ask({ blob });
    if (form$ !== f) return;
    if (r.turned) { const fixed = await turn(blob, r.turned); if (form$ !== f) return; await write([['photos', { ...photo, blob: fixed }]]); pics(); }
    const got = r.lines.length ? parse(r.lines) : null, el = k => $('#e-' + k);
    if (form$ !== f) return;
    if (!got) return note(t('backFail'));
    const now = Object.fromEntries(Object.keys(got).map(k => [k, el(k).value.trim()])), sum = combine(now, got);
    for (const k in sum) if (!now[k] || now[k] === 'other' || k === 'alias') el(k).value = sum[k];
    const raw = r.lines.map(l => l.text); rawChips(raw); note(t('backDone'));
    if (f.draft) { f.draft.raw = [...(f.draft.raw || []), ...raw]; await write([['drafts', { ...f.draft }]]); }
  } catch (e) { console.error(e); note(t('backFail')); }
}
function pics() {
  $('#pics').innerHTML = [form$.front, form$.back].filter(Boolean).map(p => `<img data-photo="${p}" data-crop="${p}" tabindex="0" role="button" alt="${t('cropEdit')}">`).join(''); $('#pics').hidden = $('#ptap').hidden = !form$.front;
  $('#padd').textContent = t(form$.front ? 'addBack' : 'addFront'); $('#ppick').textContent = t(form$.front ? 'pickBack' : 'pickFront'); showPhotos($('#pics'));
}
async function submit() {
  const v = Object.fromEntries(FORM.map(k => [k, $('#e-' + k).value.trim()]));
  if (!v.name && !v.company) return toast(t('needName'));
  v.tags = [...new Set(v.tags.split(',').map(x => x.trim()).filter(Boolean))];
  const { base, draft, front, back } = form$, now = Date.now();
  if (!v.chain) v.chain = cards.find(c => c.chain && fold(c.company) === fold(v.company))?.chain || brandsIn(v.company)[0]?.chain || '';
  if (v.type === 'other') v.type = typeOf(v.company);
  if (v.role === 'other') v.role = roleOf(v.position);
  let c = { past: [], ...(base.id ? base : {}), ...v, qr: form$.qr, front, back, id: base.id || uid(), created: base.created || now, updated: now };
  const twin = cards.find(x => isDuplicate(c, x)), ops = []; let msg = t('saved');
  if (twin) {
    const a = await dialog(`<h2>${t('dupTitle')}</h2>${cardHtml(twin).replace(/data-go="[^"]*"/, 'disabled style="opacity:1;background:var(--soft)"')}<p>${t('dupText')}</p>`, [['merge', t('dupMerge'), 'main'], ...(base.id ? [] : [['drop', t('dupDrop')]]), ['keep', t('dupKeep')], ['', t('cancel')]]);
    if (!a) return;
    if (a === 'drop') {
      await write([...(draft ? [['drafts', draft.id]] : []), ...orphans([front, back], cards)]);
      finish(draft); return after(draft, `card-${twin.id}`);
    }
    if (a === 'keep') c.notDup = [...(c.notDup || []), twin.id];
    if (a === 'merge') {
      const lost = [...photosOf(c), ...photosOf(twin)], mine = c.id;
      c = { ...merge(twin, c), updated: now }; msg = t('merged');
      const rest = cards.filter(x => x.id !== mine && x.id !== twin.id);
      if (base.id) ops.push(['contacts', mine]);
      ops.push(...orphans(lost, [...rest, c]));
      cards = rest;
    }
  }
  const old = base.id && !twin ? orphans([base.front, base.back, ...form$.added], [...cards.filter(x => x.id !== c.id), c]) : orphans(form$.added, [...cards, c]);
  await write([...ops, ...old, ['contacts', c], ...(draft ? [['drafts', draft.id]] : [])]);
  slim(photosOf(c));
  put(cards, c); finish(draft); toast(msg); after(draft, `card-${c.id}`);
  if (cards.length === 1) navigator.storage?.persist?.();
}
/** Nach dem Speichern genügt der Zuschnitt, das große Original kann weg. */
async function slim(ids) { for (const id of ids) { const p = await read('photos', id); if (p?.src) await write([['photos', { id, blob: p.blob }]]); } }
const finish = d => { form$ = null; if (d) drafts = drafts.filter(x => x !== d); };
const after = (draft, to) => { const next = draft && drafts.find(d => d.state === 'ready'); location.replace('#' + (next ? 'draft-' + next.id : to)); };

// ---------- Dialog, Hinweis ----------
function dialog(html, buttons) {
  const d = $('#dlg');
  d.innerHTML = html + buttons.map(([v, l, k]) => `<button data-v="${v}" class="${k || ''}">${l}</button>`).join('');
  d.returnValue = ''; d.showModal();
  return new Promise(ok => { d.onclick = e => { const b = e.target.closest('button[data-v]'); if (b) d.close(b.dataset.v); }; d.onclose = () => ok(d.returnValue); });
}
let timer;
function toast(msg, act, fn) {
  const e = $('#toast'); e.textContent = ''; e.append(Object.assign(document.createElement('span'), { textContent: msg }));
  if (act) e.append(Object.assign(document.createElement('button'), { textContent: act, onclick: () => { e.className = ''; fn(); } }));
  e.className = 'on'; clearTimeout(timer); timer = setTimeout(() => { e.className = ''; }, act ? 8000 : 4000);
}

// ---------- Dateien ----------
function download(blob, name) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
const scope = () => $('#scope')?.value === 'now' ? filtered().list : cards;
const land = cc => country(cc, lang);
const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
const unb64 = s => new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))], { type: 'image/jpeg' });
async function backup() {
  // Stückweise zusammensetzen, damit viele Fotos nicht als ein riesiger Text im Speicher liegen
  const parts = ['{"app":"visitenkarten","v":1,"contacts":', JSON.stringify(cards), ',"photos":{']; let n = 0;
  for (const id of new Set(cards.flatMap(photosOf))) { const p = await read('photos', id); if (p) parts.push(new Blob([`${n++ ? ',' : ''}"${id}":"${await b64(p.blob)}"`])); }
  parts.push('}}');
  const name = `visitenkarten-${today()}.json`, file = new File(parts, name, { type: 'application/json' });
  download(file, name); store.set('backup', today()); render();
}
const ID = /^[a-z0-9]{6,40}$/, STR = [...FORM, 'front', 'back'].filter(k => k !== 'tags');
function clean(c) { // fremde Datei: nur bekannte Felder im erwarteten Format übernehmen
  if (!c || typeof c !== 'object' || !ID.test(c.id)) return null;
  const flat = x => ({ ...(Array.isArray(x.qr) ? { qr: x.qr.filter(q => typeof q === 'string').slice(0, 20).map(q => q.slice(0, 3000)) } : {}), ...Object.fromEntries(STR.filter(k => typeof x[k] === 'string' && (!['front', 'back'].includes(k) || !x[k] || ID.test(x[k]))).map(k => [k, x[k].slice(0, 5000)])) });
  const r = { ...flat(c), id: c.id, tags: Array.isArray(c.tags) ? c.tags.filter(x => typeof x === 'string') : [], notDup: Array.isArray(c.notDup) ? c.notDup.filter(x => ID.test(x)) : [], past: Array.isArray(c.past) ? c.past.filter(x => x && typeof x === 'object').map(flat) : [], created: +c.created || Date.now(), updated: +c.updated || 0 };
  if (!TYPES[r.type]) r.type = 'other'; if (!ROLES[r.role]) r.role = 'other';
  if (r.cc && !CCS.includes(r.cc)) r.cc = '';
  return r.name || r.company ? r : null;
}
async function restore(file) {
  let d; try { d = JSON.parse(await file.text()); } catch { /* unten gemeldet */ }
  if (d?.app !== 'visitenkarten' || !Array.isArray(d.contacts)) return toast(t('badFile'));
  let a = 0, b = 0; const before = pairs().length, next = [...cards], ops = [];
  for (const c of d.contacts.map(clean).filter(Boolean)) {
    const mine = cards.find(x => x.id === c.id);
    if (mine && mine.updated >= c.updated) continue;
    mine ? b++ : a++; put(next, c); ops.push(['contacts', c]);
    for (const p of photosOf(c)) if (typeof d.photos?.[p] === 'string') { try { ops.push(['photos', { id: p, blob: unb64(d.photos[p]) }]); } catch { /* defektes Foto auslassen */ } }
  }
  if (ops.length) await write(ops);
  cards = next; navigator.storage?.persist?.();
  const n = Math.max(0, pairs().length - before);
  render(); toast(t('imported', { a, b, c: n }), n ? t('dups') : '', () => { location.hash = 'dups'; });
}
function excel() {
  const cols = ['name', 'company', 'type', 'chain', 'represents', 'position', 'role', 'mobile', 'phone', 'email', 'web', 'qr', 'address', 'city', 'cc', 'event', 'date', 'tags', 'notes', 'follow'];
  const rows = scope().map(c => [...cols.map(k => k === 'type' ? TYPES[c.type]?.[L()] : k === 'role' ? ROLES[c.role]?.[L()] : k === 'cc' ? land(c.cc) : ['date', 'follow'].includes(k) ? day(c[k]) : k === 'tags' ? (c.tags || []).join(', ') : k === 'qr' ? (c.qr || []).join('\n') : c[k]), (c.past || []).map(p => [p.event, day(p.date)].filter(Boolean).join(' ')).join('; ')]);
  download(xlsx([[...cols.map(k => t({ tags: 'tag', follow: 'followDate' }[k] || k)), t('history')], ...rows], t('cards')), `visitenkarten-${today()}.xlsx`);
}

// ---------- Ereignisse ----------
let prompter = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompter = e; if (route()[0] === 'more') render(); });
const DO = {
  back() { history.length > 1 ? history.back() : location.replace('#cards'); },
  filters() { open = !open; filterBox(); if (!open) scrollTo(0, 0); }, reset() { F = {}; filterBox(); list(); }, unfilter(b) { delete F[b.dataset.k]; filterBox(); list(); }, grow() { shown += 60; list(); },
  scan() { const i = info(); openScanner({ t, save: c => addDraft(c, i).catch(console.error), onFile: f => capture([f], i) }); },
  scanSide() { const f = form$; openScanner({ t, single: true, save: c => form$ === f && setSide(c.front), onFile: async x => { try { const r = await fromFile(x); if (form$ === f) setSide(r); } catch { toast(t('badPhoto')); } } }); },
  prep() { prepare().then(pump, () => {}); progress(); }, pump,
  reread(b) { const d = drafts.find(x => x.id === b.dataset.id); d.state = 'new'; pump(); },
  async drop(b) { const d = drafts.find(x => x.id === b.dataset.id); drafts = drafts.filter(x => x !== d); await write([['drafts', d.id], ...orphans([d.front, d.back], cards)]); draftList(); nav(); },
  async done(b) { const c = cards.find(x => x.id === b.dataset.id), n = { ...c, follow: '', updated: Date.now() }; await write([['contacts', n]]); put(cards, n); render(); toast(t('done'), t('undo'), async () => { const o = { ...n, follow: c.follow, updated: Date.now() }; await write([['contacts', o]]); put(cards, o); render(); }); },
  copy(b) { navigator.clipboard.writeText(b.dataset.v).then(() => toast(t('copied')), () => {}); },
  one(b) { const c = cards.find(x => x.id === b.dataset.id); download(vcard([c], land, t('qr')), `${(c.name || c.company).replace(/[^\p{L}\d]+/gu, '-')}.vcf`); toast(t('expContactsText')); },
  vcf() { download(vcard(scope(), land, t('qr')), `kontakte-${today()}.vcf`); toast(t('expContactsText')); }, xlsx: excel, backup,
  unqr(b) { form$.qr.splice(+b.dataset.i, 1); qrList(); },
  raw(b) { const e = $('#e-' + form$.focus); if (!e || e.tagName === 'SELECT') return; e.value = form$.focus === 'notes' && e.value ? e.value + '\n' + b.dataset.v : b.dataset.v; },
  async del(b) {
    if (await dialog(`<h2>${t('delAsk')}</h2>`, [['yes', t('del'), 'danger'], ['', t('cancel')]]) !== 'yes') return;
    const c = cards.find(x => x.id === b.dataset.id), rest = cards.filter(x => x !== c), ph = await Promise.all(orphans(photosOf(c), rest).map(o => read('photos', o[1])));
    await write([['contacts', c.id], ...orphans(photosOf(c), rest)]); cards = rest; location.replace('#cards');
    toast(t('deleted'), t('undo'), async () => { await write([['contacts', c], ...ph.filter(Boolean).map(p => ['photos', p])]); put(cards, c); render(); });
  },
  async join(b) {
    const x = cards.find(c => c.id === b.dataset.id), y = cards.find(c => c.id === b.dataset.b), c = { ...merge(x, y), updated: Date.now() }, rest = cards.filter(z => z !== x && z !== y);
    await write([['contacts', y.id], ['contacts', c], ...orphans([...photosOf(x), ...photosOf(y)], [...rest, c])]); cards = [...rest, c]; render(); toast(t('merged'));
  },
  async apart(b) { const x = cards.find(c => c.id === b.dataset.id), n = { ...x, notDup: [...(x.notDup || []), b.dataset.b], updated: Date.now() }; await write([['contacts', n]]); put(cards, n); render(); },
  async install() { await prompter.prompt(); prompter = null; render(); },
};
document.addEventListener('click', e => {
  const im = e.target.closest('[data-crop]'); if (im) return recrop(im.dataset.crop);
  const b = e.target.closest('[data-do],[data-go]'); if (!b || b.disabled) return;
  if (b.dataset.go) location.hash = b.dataset.go; else DO[b.dataset.do](b);
});
document.addEventListener('input', e => {
  const i = e.target;
  if (i.id === 'q') { q = i.value; shown = 60; list(); }
  else if (i.dataset.f && i.tagName === 'INPUT') { F[i.dataset.f] = i.value; $('#fbtn').textContent = `${t('filter')} (${Object.values(F).filter(Boolean).length})`; list(); }
  if (form$ && i.id.startsWith('e-')) form$.dirty = true;
});
document.addEventListener('focusin', e => { if (form$ && e.target.id?.startsWith('e-')) form$.focus = e.target.id.slice(2); });
document.addEventListener('change', async e => {
  const i = e.target;
  if (i.dataset.f && i.tagName === 'SELECT') { F[i.dataset.f] = i.value; const y = scrollY; filterBox(); list(); $('#f-' + i.dataset.f)?.focus(); scrollTo(0, y); }
  else if (i.id === 'sort') { sort = i.value; list(); }
  else if (i.id === 'lang') { lang = i.value; store.set('lang', lang); render(); }
  else if (i.id === 'ev' || i.id === 'ed') last();
  else if (i.id === 'gal') { const f = [...i.files]; last(); i.value = ''; await capture(f, info(), $('#pair').checked); }
  else if (i.id === 'imp') { const f = i.files[0]; i.value = ''; if (f) await restore(f); }
  else if (i.id === 'side2') { const f = i.files[0], g = form$; i.value = ''; if (f && g) { try { const r = await fromFile(f); if (form$ === g) await setSide(r); } catch (x) { toast(t('badPhoto')); } } }
});
document.addEventListener('submit', e => { e.preventDefault(); submit(); });
const last = () => store.set('last', { event: $('#ev').value.trim(), date: $('#ed').value, on: today() });

let pos = 0, prev = 'cards';
function render() {
  closeOverlays();
  if (prev === 'cards') pos = scrollY;
  urls.forEach(URL.revokeObjectURL); urls = [];
  // Formular ohne Speichern verlassen: neu aufgenommene Fotos nicht liegen lassen
  if (form$?.added.length) write(orphans(form$.added, [...cards, ...drafts])).catch(() => {});
  form$ = null;
  document.documentElement.lang = lang; document.title = L() ? 'Визитки' : 'Visitenkarten';
  const [v, id] = route(); (V[v] || V.cards)(id); nav();
  scrollTo(0, v === 'cards' ? pos : 0); prev = v;
}
addEventListener('hashchange', render);
if ($('#dlg').open) $('#dlg').close();

try {
  [cards, drafts] = await Promise.all([read('contacts'), read('drafts')]);
  drafts.sort((a, b) => a.at - b.at);
} catch (e) { console.error(e); toast(t('full')); }
ocr.ready = await ocrCached();
render();
if (ocr.ready && drafts.some(d => d.state === 'new')) pump();
navigator.serviceWorker?.register('sw.js').catch(console.error);
