/**
 * Hochzeit Maja & Eric: Gästeliste und Zusagen im Google Sheet.
 *
 * Einrichtung: siehe ANLEITUNG.md
 * Menü im Sheet: "Einladungen" → 1. Tabellen einrichten → 2. Codes & Links erzeugen
 */

// Nach dem Hosting die echte Adresse der Einladung eintragen (mit / am Ende).
const SITE_URL = 'https://robinkober-droid.github.io/maja-eric/';

const GUESTS = 'Gäste';
const RSVP = 'Zusagen';
const OVERVIEW = 'Übersicht';
const GUEST_HEADERS = ['Code', 'Umschlag', 'Anrede', 'Erwachsene', 'Kind', 'Zusatz', 'Link'];
const RSVP_HEADERS = ['Code', 'Umschlag', 'Name', 'Zusage', 'Erwachsene', 'Essen', 'Hochstuhl',
  'Schlafplatz', 'Allergien', 'Song', 'Nachricht', 'Geantwortet am'];

/* ---------- Menü & Einrichtung ---------- */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Einladungen')
    .addItem('1. Tabellen einrichten', 'setup')
    .addItem('2. Codes & Links erzeugen', 'makeCodes')
    .addToUi();
}

function setup() {
  const ss = SpreadsheetApp.getActive();
  ensureSheet_(ss, GUESTS, GUEST_HEADERS);
  ensureSheet_(ss, RSVP, RSVP_HEADERS);
  const overview = ss.getSheetByName(OVERVIEW) || ss.insertSheet(OVERVIEW);
  const rows = [
    ['Eingeladene Haushalte', "=COUNTA('Gäste'!B2:B)"],
    ['Eingeladene Erwachsene', "=SUM('Gäste'!D2:D)"],
    ['Haushalte mit Kind', "=COUNTIF('Gäste'!E2:E,\"ja\")"],
    ['Zusagen (Haushalte)', '=COUNTIF(Zusagen!D2:D,"ja")'],
    ['Erwachsene zugesagt', '=SUMIF(Zusagen!D2:D,"ja",Zusagen!E2:E)'],
    ['Absagen (Haushalte)', '=COUNTIF(Zusagen!D2:D,"nein")'],
    ['Noch keine Antwort', '=B1-B4-B6'],
    ['Hochstühle', '=COUNTIF(Zusagen!G2:G,"Ja, bitte")'],
  ];
  overview.getRange(1, 1, rows.length, 2).setValues(rows);
  overview.setColumnWidth(1, 220);
}

function ensureSheet_(ss, name, headers) {
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  return sheet;
}

/* ---------- Codes & Links ---------- */

function makeCodes() {
  const sheet = SpreadsheetApp.getActive().getSheetByName(GUESTS);
  const data = sheet.getDataRange().getValues();
  const col = columns_(data[0]);
  const used = new Set(data.slice(1).map(r => String(r[col.Code]).trim()).filter(Boolean));
  for (let i = 1; i < data.length; i++) {
    const envelope = String(data[i][col.Umschlag]).trim();
    if (!envelope) continue;
    let code = String(data[i][col.Code]).trim();
    if (!code) {
      do { code = slug_(envelope) + '-' + random_(4); } while (used.has(code));
      used.add(code);
      sheet.getRange(i + 1, col.Code + 1).setValue(code);
    }
    sheet.getRange(i + 1, col.Link + 1).setValue(SITE_URL + '#' + code);
  }
}

function slug_(text) {
  return text.toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/&/g, 'und').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 24);
}

// Ohne leicht verwechselbare Zeichen (0/o, 1/l/i).
function random_(length) {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function columns_(headers) {
  const col = {};
  headers.forEach((name, i) => { col[String(name).trim()] = i; });
  return col;
}

/* ---------- Web-App: Lesen ---------- */

function doGet(e) {
  const code = normalize_((e && e.parameter && e.parameter.code) || '');
  const guest = findGuest_(code);
  if (!guest) return json_({ ok: false, error: 'unknown_code' });
  return json_({ ok: true, guest: guest, rsvp: findRsvp_(code) });
}

function findGuest_(code) {
  if (!code) return null;
  const data = SpreadsheetApp.getActive().getSheetByName(GUESTS).getDataRange().getValues();
  const col = columns_(data[0]);
  const row = data.slice(1).find(r => normalize_(r[col.Code]) === code);
  if (!row) return null;
  return {
    to: String(row[col.Umschlag]),
    greet: String(row[col.Anrede] || ''),
    adults: Math.max(1, parseInt(row[col.Erwachsene], 10) || 1),
    kid: /^(ja|x|1|true|wahr)$/i.test(String(row[col.Kind]).trim()),
    extra: String(row[col.Zusatz] || ''),
  };
}

function findRsvp_(code) {
  const sheet = SpreadsheetApp.getActive().getSheetByName(RSVP);
  const rowNumber = findRsvpRow_(sheet, code);
  if (!rowNumber) return null;
  const r = sheet.getRange(rowNumber, 1, 1, RSVP_HEADERS.length).getValues()[0];
  const at = r[11] instanceof Date ? r[11].toISOString() : String(r[11] || '');
  return {
    name: String(r[2]), attend: String(r[3]), adults: Number(r[4]) || 0,
    menus: String(r[5]).split(', ').filter(Boolean), highchair: String(r[6]), nap: String(r[7]),
    allergies: String(r[8]), song: String(r[9]), message: String(r[10]), at: at,
  };
}

function findRsvpRow_(sheet, code) {
  const codes = sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), 1).getValues();
  for (let i = 1; i < codes.length; i++) {
    if (normalize_(codes[i][0]) === code) return i + 1;
  }
  return 0;
}

/* ---------- Web-App: Schreiben ---------- */

function doPost(e) {
  let p;
  try { p = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad_request' }); }
  if (p.website) return json_({ ok: true }); // Spam-Falle: Bots füllen das versteckte Feld aus

  const code = normalize_(p.code);
  const guest = findGuest_(code);
  if (!guest) return json_({ ok: false, error: 'unknown_code' });

  const yes = p.attend === 'ja';
  const adults = yes ? Math.min(guest.adults, Math.max(1, parseInt(p.adults, 10) || 1)) : 0;
  const menus = yes && Array.isArray(p.menus) ? p.menus.slice(0, adults).map(m => clean_(m, 30)).join(', ') : '';
  const row = [
    code, guest.to, clean_(p.name, 120), yes ? 'ja' : 'nein', adults, menus,
    yes && guest.kid ? clean_(p.highchair, 30) : '',
    yes && guest.kid ? clean_(p.nap, 30) : '',
    clean_(p.allergies, 300), clean_(p.song, 150), clean_(p.message, 1000), new Date(),
  ];

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActive().getSheetByName(RSVP);
    const existing = findRsvpRow_(sheet, code);
    if (existing) sheet.getRange(existing, 1, 1, row.length).setValues([row]);
    else sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

/* ---------- Helfer ---------- */

function normalize_(value) {
  return String(value == null ? '' : value).trim().toLowerCase();
}

// Kürzt Eingaben und verhindert, dass Gäste Formeln ins Sheet schreiben (z. B. "=HYPERLINK(...)").
function clean_(value, max) {
  const text = String(value == null ? '' : value).trim().slice(0, max);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
