// Ordnet die erkannten Textzeilen den Feldern zu. Reine Regeln, keine Cloud.
import { fold, brandsIn, citiesIn, country, CCS } from './search.js';

const ROLE = [
  ['groups', /\b(mice|group|groups|events?|gruppen|conference|convention)\b|групп|мероприят/i],
  ['reservation', /reserv|booking|reservier|buchung|бронир/i],
  ['contracting', /contract|einkauf|purchas|procurement|product manager|produktmanag|контракт|закуп/i],
  ['sales', /\bsales\b|vertrieb|verkauf|account manag|key account|business develop|продаж|сбыт/i],
  ['marketing', /marketing|\bpr\b|public relation|communicat|kommunikation|маркетинг|реклам/i],
  ['management', /geschäftsführ|general manager|managing director|\bceo\b|\bcoo\b|\bcfo\b|founder|gründer|inhaber|owner|president|präsident|hoteldire[ck]t|генеральн|директор|руководител|владел|основател|управляющ/i],
  ['operations', /front office|guest relation|operation|concierge|empfang|rezeption|reception|service|приём|прием|портье|обслуж/i],
];
const JOB = /manager|director|direktor|leiter|leitung|assistent|assistant|executive|consultant|berater|coordinator|koordinator|specialist|agent|representative|repräsentant|vertreter|head of|supervisor|officer|менеджер|директор|руководител|специалист|представител|консультант|начальник|заместител|координатор|ассистент|управляющ/i;
const FIRM = /\b(hotels?|resorts?|spa|suites?|inn|palace|airlines?|airways|aviation|travel|tours?|touristi[ck]|tourism|reisen|reisebüro|reiseveranstalter|cruises?|kreuzfahrt|gmbh|ag|kg|ug|ltd|llc|inc|s\.?a|s\.?r\.?l|group|gruppe|holding|dmc|destination|rent a car|transfer|company|fzco|a\.?ş)\b|отел|гостиниц|авиакомпани|авиалини|туроператор|турагент|турфирм|тревел|круиз|(^|[\s"«])(ооо|оао|зао|ао|ип|тоо)([\s"«]|$)/i;
const STREET = /str\.|straße|strasse|\bstr\b|platz|allee|\bweg\b|\bring\b|ufer|damm\b|street|\bst\.|road|\brd\b|avenue|\bave\b|boulevard|\bblvd\b|\bfloor\b|\bfl\b|building|tower|p\.?\s?o\.?\s?box|postfach|\bcad|\bsok|mah\.|calle|\bvia\b|\brue\b|(^|[\s,])(ул|пр|пер|наб|д|стр|оф|корп|пл|ш)\.|улица|проспект|переулок|набережн|площадь|шоссе|офис|этаж/i;
const TYPE = [['airline', /airline|airways|\bair\b|aviation|авиа/i], ['cruise', /cruise|kreuzfahrt|круиз/i], ['dmc', /\bdmc\b|incoming|destination manag/i], ['car', /rent a car|car rental|autovermiet|mietwagen|transfer|limousine|прокат|трансфер/i], ['tourism', /tourism (board|office|authority)|tourist board|tourismusverband|fremdenverkehr|туристическ\S+ (офис|управлен)/i], ['agency', /reisebüro|travel agency|турагент/i], ['operator', /tour|travel|reise|voyage|туроператор|тревел|турфирм/i], ['hotel', /hotel|resort|\bspa\b|suites|\binn\b|palace|отел|гостиниц/i]];
const DIAL = { 49: 'DE', 43: 'AT', 41: 'CH', 44: 'GB', 33: 'FR', 34: 'ES', 39: 'IT', 31: 'NL', 32: 'BE', 30: 'GR', 90: 'TR', 971: 'AE', 974: 'QA', 968: 'OM', 966: 'SA', 20: 'EG', 972: 'IL', 995: 'GE', 374: 'AM', 994: 'AZ', 998: 'UZ', 996: 'KG', 375: 'BY', 380: 'UA', 371: 'LV', 370: 'LT', 372: 'EE', 358: 'FI', 46: 'SE', 45: 'DK', 47: 'NO', 48: 'PL', 420: 'CZ', 421: 'SK', 36: 'HU', 40: 'RO', 359: 'BG', 381: 'RS', 382: 'ME', 385: 'HR', 386: 'SI', 351: 'PT', 357: 'CY', 356: 'MT', 66: 'TH', 65: 'SG', 62: 'ID', 84: 'VN', 86: 'CN', 81: 'JP', 82: 'KR', 91: 'IN', 94: 'LK', 960: 'MV', 230: 'MU', 248: 'SC', 212: 'MA', 216: 'TN', 27: 'ZA', 254: 'KE', 255: 'TZ', 52: 'MX', 55: 'BR', 353: 'IE', 352: 'LU', 354: 'IS', 355: 'AL' };
const dial = tel => { const m = tel.replace(/[^\d+]/g, '').match(/^(?:\+|00)(\d+)/); if (!m) return ''; if (/^7[67]/.test(m[1])) return 'KZ'; if (m[1][0] === '7') return 'RU'; for (const n of [3, 2]) if (DIAL[m[1].slice(0, n)]) return DIAL[m[1].slice(0, n)]; return ''; };
const isMobile = t => /^(\+|00)?(49\s*\(?0?\)?\s*1[5-7]|7\s*\(?9|43\s*\(?0?\)?\s*6[5-9]|41\s*\(?0?\)?\s*7[5-9]|90\s*\(?5|971\s*\(?0?\)?\s*5|44\s*\(?0?\)?\s*7|995\s*\(?5)/.test(t.trim()) || /^0\s*1[5-7]\d/.test(t.trim());

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const WEB = /(?:https?:\/\/|www\.)[^\s,;|]+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|info|travel|aero|biz|eu|de|at|ch|ru|su|by|ua|kz|uz|ge|am|az|tr|ae|qa|om|eg|il|it|es|fr|gr|pt|nl|be|uk|cz|pl|hu|bg|rs|me|hr|lv|lt|ee|fi|se|no|dk|cy|mt|th|lk|mv|cn|in|sg|us|hotel|tours|reisen)\b(?:\/[^\s,;|]*)?/i;
const TEL = /(?:\+|\b00|\b0|\(|\b)\d[\d\s()\/.\-–]{5,}\d/g;
const tidy = s => s.replace(/^[\s|•·,;:.–-]+|[\s|•·,;:–-]+$/g, '').replace(/\s+/g, ' ');
const capital = s => s === s.toUpperCase() && /[A-ZА-ЯÄÖÜ]{2}/.test(s) ? s.toLowerCase().replace(/(^|[\s\-'’])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : s;
const isCyr = s => /[А-Яа-яЁё]/.test(s);
export const typeOf = s => brandsIn(s)[0]?.type || TYPE.find(([, r]) => r.test(s))?.[0] || 'other';
export const roleOf = s => ROLE.find(([, r]) => r.test(s))?.[0] || 'other';

export function parse(lines) {
  const o = { name: '', company: '', type: 'other', chain: '', represents: '', position: '', role: 'other', mobile: '', phone: '', email: '', web: '', address: '', city: '', cc: '', alias: '' };
  const rest = [], tels = [];
  for (const l of lines) {
    let s = l.text.replace(/\s*@\s*/g, '@').replace(/＠/g, '@').replace(/(@\S*)\s*\.\s+(?=[a-z]{2,}\b)/gi, '$1.');
    s = s.replace(EMAIL, m => { if (!o.email) o.email = m.toLowerCase().replace(/\.$/, ''); return ' '; });
    const w = s.match(WEB);
    if (w && (!/^\d/.test(w[0]))) { if (!o.web) o.web = w[0].replace(/^https?:\/\//i, '').replace(/[.,/]+$/, '').toLowerCase(); s = s.replace(w[0], ' '); }
    let had = false, end = 0;
    const src = s;
    s = s.replace(TEL, (m, at) => {
      const n = m.replace(/\D/g, '').length;
      if (n < 7 || n > 15 || /^\d{1,2}\.\d{1,2}\.\d{4}$/.test(m) || (/^\d{5,6}\b/.test(m) && !/^0/.test(m) && n < 9)) return m;
      const label = src.slice(end, at).toLowerCase(); end = at + m.length; had = true;
      const kind = /fax|факс|(^|[^a-zа-я])[fф][.:\s]*$/.test(label) ? 'fax' : /mob|cell|handy|моб|сот|whats|(^|[^a-zа-я])[mм][.:\s]*$/.test(label) || isMobile(m) ? 'mobile' : 'phone';
      tels.push([kind, tidy(m).replace(/\s*[–]\s*/g, '-')]);
      return ' ';
    });
    if (had || l.text !== s) s = s.replace(/\b(tel(efon|ephone)?|phone|ph|mob(il|ile)?|cell|handy|fax|e-?mail|mail|web|website|internet|whatsapp|t|m|f|e|w|p)\b\s*[.:]*|(^|\s)(тел(ефон)?|моб(ильный)?|факс|эл\.?\s?почта|почта|сайт|т|м|ф)(?=[\s.:]|$)[.:]*/gi, ' ');
    s = tidy(s);
    if ((s.match(/\p{L}/gu) || []).length > 1) rest.push({ ...l, text: s });
  }
  const pick = k => tels.find(t => t[0] === k)?.[1] || '';
  o.mobile = pick('mobile'); o.phone = pick('phone');

  const local = fold((o.email.split('@')[0] || '').replace(/[._-]/g, ' ')), dom = fold((o.email.split('@')[1] || o.web).replace(/^www\./, '').replace(/\.[a-z]+$/, '')).replace(/ /g, '');
  const freeMail = /gmail|mail|yahoo|gmx|web|yandex|iandeks|outlok|hotmail|icloud|t online/.test(dom);
  const H = Math.max(1, ...rest.map(l => l.h));
  for (const l of rest) {
    const t = l.text, words = t.split(/\s+/), f = fold(t);
    l.brand = brandsIn(t)[0];
    l.addr = STREET.test(t) || /\b\d{5,6}\b/.test(t) || (/\d/.test(t) && citiesIn(t).length > 0);
    l.job = !l.addr && (JOB.test(t) || roleOf(t) !== 'other') && !/gmbh|\bltd|ооо/i.test(t);
    const domHit = !freeMail && dom.length > 3 && f.replace(/ /g, '').length > 3 && (dom.includes(f.replace(/ /g, '')) || f.replace(/ /g, '').includes(dom));
    l.firm = l.addr ? 0 : (l.brand ? 4 : 0) + (FIRM.test(t) ? 3 : 0) + (domHit ? 3 : 0) + l.h / H - (l.job && !l.brand ? 4 : 0);
    const proper = words.length > 1 && words.length < 5 && !/\d/.test(t) && words.every(w => /^(\p{Lu}[\p{L}'’.\-]*|von|van|de|der|el|al|bin|di|da)$/u.test(w));
    const inMail = f.split(' ').filter(w => w.length > 2 && local.includes(w)).length;
    l.who = l.addr || l.job ? 0 : (proper ? 3 : 0) + (proper || words.length < 4 ? inMail * 3 : 0) + (l.h / H) * 1.5 - (FIRM.test(t) || l.brand ? 4 : 0) - (domHit && !inMail ? 2 : 0) - (citiesIn(t).length || CCS.some(c => fold(country(c, 'de')) === f || fold(country(c, 'en')) === f) ? 3 : 0);
  }
  const names = rest.filter(l => l.who >= 3).sort((a, b) => b.who - a.who), who = names[0];
  if (who) {
    o.name = capital(who.text);
    const other = names.slice(1).find(l => isCyr(l.text) !== isCyr(who.text));
    if (other) o.alias = capital(other.text);
  }
  const firms = rest.filter(l => l !== who && l.firm >= 1.6 && capital(l.text) !== o.alias).sort((a, b) => b.firm - a.firm), firm = firms[0];
  if (firm) o.company = firm.text;
  else if (dom && !freeMail) o.company = capital((o.email.split('@')[1] || o.web.replace(/^www\./, '')).replace(/\.[a-z]+$/, '').replace(/[-.]/g, ' ').toUpperCase());
  const jobs = rest.filter(l => l.job && l !== who && l !== firm).sort((a, b) => a.y - b.y);
  if (jobs[0]) { o.position = capital(jobs[0].text); o.role = roleOf(jobs.map(j => j.text).join(' ')); }
  const addr = rest.filter(l => l.addr && l !== who && l !== firm).sort((a, b) => a.y - b.y);
  o.address = addr.map(l => l.text).join(', ');
  const everything = rest.map(l => l.text).join(' | ');
  const place = citiesIn(o.address)[0] || citiesIn(rest.filter(l => l !== who).map(l => l.text).join(' | '))[0];
  if (place) { o.city = place.names[isCyr(o.address) ? 1 : 0]; o.cc = place.cc; }
  else { const m = o.address.match(/\b\d{5,6}\s+(\p{Lu}[\p{L}\-]+(?:\s\p{Lu}[\p{L}\-]+)?)/u); if (m) o.city = m[1]; }
  const named = ` ${fold(everything)} `, land = CCS.find(c => ['de', 'ru', 'en'].some(l => { const n = fold(country(c, l)); return n.length > 3 && named.includes(` ${n} `); }));
  o.cc = o.cc || land || dial(o.mobile || o.phone) || dial(o.phone) || '';
  const b = brandsIn(o.company)[0] || brandsIn(everything)[0];
  o.type = typeOf(o.company + ' ' + (firms[1]?.text || '')); if (b && (o.type === 'other' || brandsIn(o.company)[0])) o.type = b.type;
  o.chain = b?.chain || '';
  return o;
}

/** Vorder- und Rückseite zu einer Karte verbinden. Hauptseite ist die mit dem Namen; die andere ergänzt leere Felder. */
export function combine(a, b) {
  const [m, o] = !a.name && b.name ? [b, a] : [a, b], r = { ...m };
  for (const k in o) if (o[k] && (!r[k] || r[k] === 'other')) r[k] = o[k];
  const x = fold(m.company), y = fold(o.company);
  if (x && y.length > x.length && ` ${y} `.includes(` ${x} `)) r.company = o.company; // Logo-Seite "Hilton" gegen "Hilton Munich Park"
  const other = [m.alias, o.alias, o.name !== r.name && o.name, o.company !== r.company && y !== x && o.company].filter(Boolean);
  r.alias = [...new Set(other.join(', ').split(', '))].join(', ');
  return r;
}

/** Inhalt eines QR-Codes: Kontaktdaten (vCard/MECARD) als Felder und/oder ein Eintrag für die Linkliste. */
export function readQr(text) {
  const un = s => s.replace(/\\n/gi, ', ').replace(/\\([,;:\\])/g, '$1').trim(), f = {}, links = [];
  const web = u => { u = un(u); if (/^[\w-]+(\.[\w-]+)+/.test(u)) u = 'https://' + u; if (/^https?:\/\//i.test(u)) { links.push(u); f.web ||= u.replace(/^https?:\/\//i, '').replace(/\/$/, ''); } };
  if (/^BEGIN:VCARD/i.test(text)) {
    for (const row of text.replace(/=\r?\n/g, '').replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
      const m = row.match(/^(?:[\w-]+\.)?([\w-]+)((?:;[^:]*)?):(.*)$/); if (!m) continue;
      const k = m[1].toUpperCase(), p = m[2].toUpperCase(); let v = m[3];
      if (p.includes('QUOTED-PRINTABLE')) { try { v = decodeURIComponent(v.replace(/%/g, '%25').replace(/=([0-9A-F]{2})/gi, '%$1')); } catch { /* unverändert */ } }
      if (!v.replace(/;/g, '').trim()) continue;
      const parts = v.split(/(?<!\\);/).map(un);
      if (k === 'FN') f.name = un(v); else if (k === 'N' && !f.name) f.name = [parts[1], parts[0]].filter(Boolean).join(' ');
      else if (k === 'ORG') f.company = parts[0]; else if (k === 'TITLE') f.position = un(v);
      else if (k === 'TEL') { const t = un(v).replace(/^tel:/i, ''); if (!p.includes('FAX')) f[/CELL|MOBIL/.test(p) || isMobile(t) ? 'mobile' : 'phone'] ||= t; }
      else if (k === 'EMAIL') f.email ||= un(v).toLowerCase(); else if (k === 'URL') web(v);
      else if (k === 'ADR' && !f.address) { f.address = [parts[2], [parts[5], parts[3]].filter(Boolean).join(' '), parts[6]].filter(Boolean).join(', '); f.city = parts[3] || ''; }
    }
  } else if (/^MECARD:/i.test(text)) {
    for (const row of text.slice(7).split(/(?<!\\);/)) {
      const i = row.indexOf(':'), k = row.slice(0, i).toUpperCase(), v = un(row.slice(i + 1)); if (!v) continue;
      if (k === 'N') f.name = v.split(',').reverse().map(x => x.trim()).join(' '); else if (k === 'ORG') f.company = v; else if (k === 'TITLE') f.position = v;
      else if (k === 'TEL') f[isMobile(v) ? 'mobile' : 'phone'] ||= v; else if (k === 'EMAIL') f.email = v.toLowerCase(); else if (k === 'ADR') f.address = v; else if (k === 'URL') web(v);
    }
  } else return { fields: {}, links: [/^www\./i.test(text) ? 'https://' + text : text] };
  if (f.position) f.role = roleOf(f.position);
  if (f.company) { f.type = typeOf(f.company); f.chain = brandsIn(f.company)[0]?.chain || ''; }
  const c = citiesIn([f.city, f.address].join(' | '))[0]; f.cc = c?.cc || dial(f.mobile || f.phone || '');
  return { fields: Object.fromEntries(Object.entries(f).filter(([, v]) => v)), links };
}
/** QR-Kontaktdaten in erkannte Daten einsetzen. Nummern, Mail und Website aus dem Code sind verlässlicher als gelesener Text. */
export function applyQr(data, codes, trust) {
  const r = { ...data };
  for (const { fields } of codes.map(readQr)) for (const k in fields) if (!r[k] || r[k] === 'other' || trust && ['mobile', 'phone', 'email', 'web'].includes(k)) r[k] = fields[k];
  return r;
}
export const qrLinks = codes => [...new Set(codes.flatMap(c => readQr(c).links))];
