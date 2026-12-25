// Suche unabhängig von Schreibweise und Alphabet: "Хилтон", "HILTON" und "hilton" ergeben denselben Schlüssel.
const CY = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'s',з:'s',и:'i',й:'i',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'s',ч:'4',ш:'s',щ:'s',ъ:'',ы:'i',ь:'',э:'e',ю:'u',я:'a',і:'i',ї:'i',є:'e',ґ:'g' };
export function fold(s) {
  s = String(s ?? '').toLowerCase().normalize('NFC').replace(/ß/g, 'ss')
    .replace(/(^|[^а-яёіїєґ]|[аеёиоуыэюяьъ])([юя])/g, (_, a, b) => a + 'и' + CY[b])
    .replace(/[а-яёіїєґ]/g, c => CY[c] ?? c)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/æ/g, 'a');
  return s.replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u')
    .replace(/tsch/g, '4').replace(/sch|sh|zh/g, 's').replace(/ch(?=r)/g, 'k').replace(/kh|ch/g, 'h').replace(/ph/g, 'f').replace(/th/g, 't').replace(/t[zs]/g, 's')
    .replace(/ck/g, 'k').replace(/x/g, 'ks').replace(/qu/g, 'kv').replace(/[qc]/g, 'k').replace(/w/g, 'v').replace(/[yj]/g, 'i').replace(/z/g, 's')
    .replace(/(\D)\1+/g, '$1').replace(/['’`´]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

// Marke, weitere Schreibweisen > Kette bzw. Airline-Gruppe
const H = `Marriott,Марриотт,Мариотт>Marriott;JW Marriott>Marriott;Sheraton,Шератон>Marriott;Westin,Вестин>Marriott;Ritz-Carlton,Ritz Carlton,Ритц-Карлтон>Marriott;St. Regis,Сент-Реджис>Marriott;Renaissance,Ренессанс>Marriott;Le Méridien,Ле Меридиен,Меридиан>Marriott;Courtyard,Кортъярд>Marriott;Moxy,Мокси>Marriott;Autograph Collection>Marriott;Aloft,Алофт>Marriott;Four Points>Marriott;
Hilton,Хилтон>Hilton;Conrad,Конрад>Hilton;Waldorf Astoria,Вальдорф Астория>Hilton;DoubleTree,Даблтри>Hilton;Hampton,Хэмптон>Hilton;Curio Collection>Hilton;
Accor,Аккор>Accor;Novotel,Новотель>Accor;Ibis,Ибис>Accor;Mercure,Меркюр,Меркури>Accor;Sofitel,Софитель>Accor;Pullman,Пуллман>Accor;Mövenpick,Мовенпик,Мёвенпик>Accor;Fairmont,Фэрмонт,Фермонт>Accor;Raffles,Раффлз>Accor;Swissôtel,Свиссотель>Accor;MGallery>Accor;Rixos,Риксос>Accor;
InterContinental,Интерконтиненталь>IHG;Holiday Inn,Холидей Инн>IHG;Crowne Plaza,Краун Плаза>IHG;Kimpton>IHG;Six Senses,Сикс Сенсес>IHG;Hotel Indigo>IHG;
Hyatt,Хаятт,Хайятт,Хаят>Hyatt;Andaz>Hyatt;Radisson,Рэдиссон,Радиссон>Radisson;Park Inn,Парк Инн>Radisson;Ramada,Рамада>Wyndham;Wyndham,Виндхэм>Wyndham;
Kempinski,Кемпински>Kempinski;Jumeirah,Джумейра>Jumeirah;Four Seasons,Фор Сизонс>Four Seasons;Mandarin Oriental,Мандарин Ориентал>Mandarin Oriental;Anantara,Анантара>Minor Hotels;Avani,Авани>Minor Hotels;NH Hotels,NH Collection>Minor Hotels;
Best Western,Бест Вестерн>Best Western;Barceló,Барсело>Barceló;Meliá,Мелия>Meliá;Iberostar,Иберостар>Iberostar;RIU,РИУ>RIU;Steigenberger,Штайгенбергер>Steigenberger;Maritim,Маритим>Maritim;Rotana,Ротана>Rotana;Atlantis,Атлантис>Atlantis;Robinson,Робинсон>TUI;TUI Blue,ТУИ Блю>TUI;Club Med,Клаб Мед>Club Med;Azimut,Азимут>Azimut;Titanic,Титаник>Titanic;Delphin,Дельфин>Delphin;Shangri-La,Шангри-Ла>Shangri-La;Motel One>Motel One;Lindner,Линднер>Lindner;Leonardo,Леонардо>Leonardo`;
const A = `Lufthansa,Люфтганза,Луфтганза>Lufthansa Group;Austrian Airlines,Австрийские авиалинии>Lufthansa Group;Swiss International,SWISS,Свисс>Lufthansa Group;Eurowings,Евровингс,Юровингс>Lufthansa Group;Brussels Airlines,Брюссельские авиалинии>Lufthansa Group;ITA Airways>Lufthansa Group;Discover Airlines>Lufthansa Group;
Emirates,Эмирейтс,Эмирайтс>;flydubai,Флайдубай>;Etihad,Этихад>;Qatar Airways,Катарские авиалинии,Катар Эйрвейз>;Turkish Airlines,Турецкие авиалинии,Türk Hava Yolları>;Pegasus,Пегасус>;SunExpress,СанЭкспресс>;Condor,Кондор>;
Air France,Эйр Франс>Air France-KLM;KLM,КЛМ>Air France-KLM;British Airways,Британские авиалинии,Бритиш Эйрвейз>IAG;Iberia,Иберия>IAG;Vueling,Вуэлинг>IAG;Aer Lingus>IAG;
Aeroflot,Аэрофлот>Aeroflot;Rossiya,Россия авиакомпания>Aeroflot;Pobeda,Победа>Aeroflot;S7 Airlines,Сибирь>;Ural Airlines,Уральские авиалинии>;Air Astana,Эйр Астана>;Uzbekistan Airways,Узбекские авиалинии>;Azerbaijan Airlines,АЗАЛ,AZAL>;Belavia,Белавиа>;Georgian Airways,Грузинские авиалинии>;Air Serbia,Эйр Сербия>;
LOT Polish,ЛОТ>;airBaltic,Эйр Балтик>;Finnair,Финнэйр>;Scandinavian Airlines>;Norwegian,Норвежские авиалинии>;Ryanair,Райанэйр>;easyJet,Изиджет>;Wizz Air,Визз Эйр>;TAP Air Portugal>;Aegean,Эгейские авиалинии>;Corendon,Корендон>;Air Arabia,Эйр Арабия>;Oman Air,Оман Эйр>;Royal Jordanian>;Egyptair,Египетские авиалинии>;
Singapore Airlines,Сингапурские авиалинии>;Thai Airways,Тайские авиалинии>;Cathay Pacific>;Air India>;Vietnam Airlines,Вьетнамские авиалинии>;Delta Air,Дельта>;United Airlines>;American Airlines>;Air Canada>;SriLankan>;Ethiopian Airlines,Эфиопские авиалинии>`;
const load = (src, type) => src.replace(/\n/g, '').split(';').map(e => {
  const [n, chain] = e.split('>'), names = n.split(',');
  return { type, name: names[0], names, chain: chain || '', keys: names.map(x => ` ${fold(x)} `) };
});
export const BRANDS = [...load(H, 'hotel'), ...load(A, 'airline')];
export function brandsIn(text) {
  const f = ` ${fold(text)} `, seen = BRANDS.filter(b => b.keys.some(k => f.includes(k)));
  return seen.filter(b => !seen.some(o => o !== b && o.keys[0].length > b.keys[0].length && o.keys[0].includes(b.keys[0]) && o.chain === b.chain));
}

export const CITIES = `Moskau,Москва,Moscow|RU;Sankt Petersburg,Санкт-Петербург,Saint Petersburg,St. Petersburg|RU;Sotschi,Сочи,Sochi|RU;Kasan,Казань,Kazan|RU;Berlin,Берлин|DE;München,Мюнхен,Munich|DE;Frankfurt,Франкфурт|DE;Hamburg,Гамбург|DE;Köln,Кёльн,Cologne|DE;Düsseldorf,Дюссельдорф|DE;Stuttgart,Штутгарт|DE;Leipzig,Лейпциг|DE;Dresden,Дрезден|DE;Nürnberg,Нюрнберг,Nuremberg|DE;Hannover,Ганновер,Hanover|DE;Bremen,Бремен|DE;Baden-Baden,Баден-Баден|DE;Wien,Вена,Vienna|AT;Salzburg,Зальцбург|AT;Zürich,Цюрих,Zurich|CH;Genf,Женева,Geneva,Genève|CH;Basel,Базель|CH;Paris,Париж|FR;Nizza,Ницца,Nice|FR;London,Лондон|GB;Rom,Рим,Rome,Roma|IT;Mailand,Милан,Milan,Milano|IT;Venedig,Венеция,Venice,Venezia|IT;Florenz,Флоренция,Florence,Firenze|IT;Madrid,Мадрид|ES;Barcelona,Барселона|ES;Palma,Пальма|ES;Málaga,Малага|ES;Teneriffa,Тенерифе,Tenerife|ES;Lissabon,Лиссабон,Lisbon,Lisboa|PT;Amsterdam,Амстердам|NL;Brüssel,Брюссель,Brussels|BE;Prag,Прага,Prague,Praha|CZ;Karlsbad,Карловы Вары,Karlovy Vary|CZ;Warschau,Варшава,Warsaw,Warszawa|PL;Budapest,Будапешт|HU;Athen,Афины,Athens|GR;Thessaloniki,Салоники|GR;Kreta,Крит,Crete|GR;Rhodos,Родос,Rhodes|GR;Istanbul,Стамбул|TR;Antalya,Анталия,Анталья|TR;Belek,Белек|TR;Bodrum,Бодрум|TR;Kemer,Кемер|TR;Alanya,Аланья,Алания|TR;Dubai,Дубай|AE;Abu Dhabi,Абу-Даби|AE;Sharjah,Шарджа|AE;Doha,Доха|QA;Maskat,Маскат,Muscat|OM;Kairo,Каир,Cairo|EG;Hurghada,Хургада|EG;Scharm El-Scheich,Шарм-эль-Шейх,Sharm El Sheikh|EG;Tel Aviv,Тель-Авив|IL;Jerusalem,Иерусалим|IL;Tiflis,Тбилиси,Tbilisi|GE;Batumi,Батуми|GE;Eriwan,Ереван,Yerevan|AM;Baku,Баку|AZ;Astana,Астана|KZ;Almaty,Алматы|KZ;Taschkent,Ташкент,Tashkent|UZ;Minsk,Минск|BY;Kiew,Киев,Kyiv,Kiev|UA;Riga,Рига|LV;Vilnius,Вильнюс|LT;Tallinn,Таллин|EE;Helsinki,Хельсинки|FI;Stockholm,Стокгольм|SE;Kopenhagen,Копенгаген,Copenhagen|DK;Oslo,Осло|NO;Belgrad,Белград,Belgrade,Beograd|RS;Bangkok,Бангкок|TH;Phuket,Пхукет|TH;Singapur,Сингапур,Singapore|SG;Bali,Бали|ID;Peking,Пекин,Beijing|CN;Male,Мале,Malé|MV;Colombo,Коломбо|LK;New York,Нью-Йорк|US;Miami,Майами|US;Limassol,Лимасол|CY;Larnaka,Ларнака,Larnaca|CY;Sofia,София|BG;Varna,Варна|BG;Budva,Будва|ME;Dubrovnik,Дубровник|HR;Marrakesch,Марракеш,Marrakech|MA;Punta Cana,Пунта-Кана|DO`
  .split(';').map(e => { const [n, cc] = e.split('|'), names = n.split(','); return { names, cc, keys: names.map(x => ` ${fold(x)} `) }; });
export const citiesIn = text => { const f = ` ${fold(text)} `; return CITIES.filter(c => c.keys.some(k => f.includes(k))); };

const DN = Object.fromEntries(['de', 'ru', 'en'].map(l => [l, new Intl.DisplayNames(l, { type: 'region', fallback: 'none' })]));
export const country = (cc, l) => (cc && DN[l].of(cc)) || '';
const AZ = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], OLD = new Set('AN BU CS DD DY EU EZ FX HV NH NT QO RH SU TP UK UN VD XA XB YD YU ZR ZZ AC CP DG EA IC TA QU'.split(' '));
export const CCS = AZ.flatMap(a => AZ.map(b => a + b)).filter(c => !OLD.has(c) && country(c, 'de'));

export const TYPES = { hotel: ['Hotel', 'Отель'], airline: ['Airline', 'Авиакомпания'], operator: ['Reiseveranstalter', 'Туроператор'], agency: ['Reisebüro', 'Турагентство'], dmc: ['DMC / Incoming', 'DMC / Принимающая компания'], cruise: ['Kreuzfahrt', 'Круизы'], car: ['Autovermietung / Transfer', 'Прокат авто / Трансфер'], tourism: ['Tourismusbüro / Verband', 'Офис по туризму'], other: ['Sonstiges', 'Другое'] };
export const ROLES = { management: ['Geschäftsführung / Leitung', 'Руководство'], sales: ['Sales / Vertrieb', 'Продажи'], reservation: ['Reservierung', 'Бронирование'], groups: ['Gruppen / MICE', 'Группы / MICE'], contracting: ['Einkauf / Contracting', 'Контрактация'], marketing: ['Marketing / PR', 'Маркетинг / PR'], operations: ['Betrieb / Empfang', 'Операционный отдел'], other: ['Sonstige', 'Другое'] };

const cards = c => [c, ...(c.past || [])];
const cache = new WeakMap();
export function index(c) {
  let r = cache.get(c);
  if (r) return r;
  const all = cards(c), firms = all.map(x => x.company).join(' | ') + ' | ' + [c.chain, c.represents].join(' | ');
  const parts = [c.name, firms, c.position, c.city, c.address, c.notes, (c.tags || []).join(' | '), c.alias, c.email, c.web, ...(c.qr || []),
    ...all.flatMap(x => [x.event, x.name, x.position, x.city]),
    ...brandsIn(firms).flatMap(b => [...b.names, b.chain]),
    ...citiesIn(c.city + ' | ' + c.address).flatMap(x => x.names),
    ...['de', 'ru', 'en'].map(l => country(c.cc, l)), ...(TYPES[c.type] || []), ...(ROLES[c.role] || [])];
  const text = ' ' + [...new Set(parts.filter(Boolean).map(fold))].join(' ') + ' ';
  r = { text, words: [...new Set(text.trim().split(' '))], tight: text.replace(/ /g, ''), digits: all.map(x => [x.mobile, x.phone].join('|').replace(/[^\d|]/g, '')).join('|') };
  cache.set(c, r);
  return r;
}
function near(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false;
  let pp, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const q = [i];
    for (let j = 1; j <= b.length; j++) {
      q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) q[j] = Math.min(q[j], pp[j - 2] + 1);
    }
    pp = p; p = q;
  }
  return p[b.length] <= max;
}
/** Liefert {list, fuzzy}: erst genaue Treffer, sonst ähnliche (Tippfehler). */
export function search(list, q) {
  const raw = q.trim();
  if (!raw) return { list, fuzzy: false };
  const num = /^[\d\s+()\/.-]+$/.test(raw) && raw.replace(/\D/g, '').replace(/^0+/, '');
  const tok = fold(raw).split(' ').filter(Boolean);
  if (!tok.length) return { list: [], fuzzy: false };
  const hit = list.filter(c => {
    const x = index(c);
    return (num && num.length > 2 && x.digits.includes(num)) || tok.every(t => t.length < 3 ? x.text.includes(' ' + t) : x.text.includes(t)) || (tok.join('').length > 4 && x.tight.includes(tok.join('')));
  });
  if (hit.length) return { list: hit, fuzzy: false };
  const like = list.filter(c => {
    const { text, words } = index(c);
    return tok.every(t => text.includes(t) || (t.length > 4 && words.some(w => { const m = t.length > 7 ? 2 : 1; return near(t, w, m) || (w.length > t.length && near(t, w.slice(0, t.length), m)); })));
  });
  return { list: like, fuzzy: like.length > 0 };
}

// ---- Duplikate ----
const tel = s => { const d = String(s || '').replace(/\D/g, '').replace(/^00/, '').replace(/^0/, ''); return d.length > 6 ? d.slice(-9) : ''; };
const nameKey = s => fold(s).split(' ').filter(w => w.length > 1 && !/^(dr|prof|dipl|ing|herr|frau|mr|mrs|ms|mba)$/.test(w)).sort().join(' ');
const GENERIC = /^(info|sales|office|reservation|reservations|booking|contact|hotel|mail|service|groups|marketing|kontakt|welcome)@/i;
export function isDuplicate(a, b) {
  if (a.id && a.id === b.id || (a.notDup || []).includes(b.id) || (b.notDup || []).includes(a.id)) return false;
  const na = nameKey(a.name), nb = nameKey(b.name), wa = na.split(' '), share = na && nb && wa.some(w => w.length > 2 && nb.split(' ').includes(w));
  if (na && na === nb && wa.length > 1) return true;
  const ea = cards(a).map(x => (x.email || '').toLowerCase()).filter(Boolean), eb = cards(b).map(x => (x.email || '').toLowerCase());
  if (ea.some(e => eb.includes(e) && (!GENERIC.test(e) && (share || !na || !nb) || share))) return true;
  const ma = tel(a.mobile), sameTel = ma && [b.mobile, b.phone].map(tel).includes(ma);
  if (sameTel && (share || !na || !nb)) return true;
  return !!(na && nb && share && na.length > 7 && near(na, nb, 1) && fold(a.company) === fold(b.company));
}
const FIELDS = ['name', 'company', 'type', 'chain', 'represents', 'position', 'role', 'mobile', 'phone', 'email', 'web', 'address', 'city', 'cc'];
const PAST = ['event', 'date', 'name', 'company', 'position', 'mobile', 'phone', 'email', 'web', 'address', 'city', 'qr', 'front', 'back'];
export const pastOf = c => Object.fromEntries(PAST.filter(k => c[k]?.length).map(k => [k, c[k]]));
/** Führt zwei Einträge zu einem zusammen: Angaben der neuesten Karte gelten, die ältere wird Verlauf. */
export function merge(old, neu) {
  const [m, o] = (neu.date || '') >= (old.date || '') ? [neu, old] : [old, neu], r = { ...old, ...m, id: old.id, created: old.created || neu.created };
  for (const k of FIELDS) if (!r[k] || (k === 'type' || k === 'role') && r[k] === 'other') r[k] = m[k] && m[k] !== 'other' ? m[k] : o[k] || m[k] || '';
  // Hat die Person die Firma gewechselt, gehören alte Firmenangaben nur noch in den Verlauf.
  if (m.company && o.company && fold(m.company) !== fold(o.company)) for (const k of ['chain', 'represents', 'phone', 'email', 'web', 'address', 'city', 'cc', 'position']) r[k] = m[k] || '';
  r.qr = fold(m.company) !== fold(o.company) && m.company && o.company ? m.qr || [] : [...new Set([...(m.qr || []), ...(o.qr || [])])];
  r.tags = [...new Set([...(old.tags || []), ...(neu.tags || [])])];
  r.notes = [...new Set([m.notes, o.notes].map(x => (x || '').trim()).filter(Boolean))].join('\n');
  r.alias = [...new Set([m.alias, o.alias].filter(Boolean))].join(', ');
  r.follow = m.follow || o.follow || '';
  r.notDup = [...new Set([...(old.notDup || []), ...(neu.notDup || [])])];
  const seen = new Set(), key = x => JSON.stringify(PAST.map(k => k === 'front' || k === 'back' ? '' : x[k]?.length ? x[k] : ''));
  seen.add(key(m));
  r.past = [pastOf(o), ...(old.past || []), ...(neu.past || [])].filter(x => !seen.has(key(x)) && seen.add(key(x))).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  r.front = m.front || (r.past.length ? '' : o.front) || ''; r.back = m.back || (r.past.length ? '' : o.back) || '';
  return r;
}
