/**
 * Builds an iCalendar file from the month of JSON the prayer API returns, so
 * the browser hands out text/calendar without a server in the middle.
 *
 * Times are floating (no Z, no TZID). For someone living in the city that is
 * what you want: the wall-clock time is what the mosque announces, and it
 * survives daylight saving. A traveller's copy would drift, which is the
 * trade-off for not shipping a VTIMEZONE block.
 */

const CRLF = '\r\n';
const bytes = (s) => new TextEncoder().encode(s).length;

/** RFC 5545 escaping: backslash, semicolon, comma and newlines. */
export function escapeText(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** RFC 5545 line folding: 75 octets per line, continuations start with a space. */
export function fold(line) {
  if (bytes(line) <= 75) return line;
  const out = [];
  let cur = '';
  let limit = 75;
  for (const ch of line) {
    if (bytes(cur + ch) > limit) {
      out.push(cur);
      cur = ' ' + ch;
      limit = 75;
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out.join(CRLF);
}

const stamp = (d = new Date()) =>
  d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** "DD-MM-YYYY" + "HH:MM" -> "YYYYMMDDTHHMMSS" */
export function localDateTime(ddmmyyyy, hhmm) {
  const [dd, mm, yyyy] = String(ddmmyyyy).split('-');
  const m = String(hhmm).match(/(\d{1,2}):(\d{2})/);
  if (!dd || !mm || !yyyy || !m) return null;
  return yyyy + mm + dd + 'T' + String(m[1]).padStart(2, '0') + m[2] + '00';
}

const LABELS = {
  imsak: { en: 'Suhoor ends (Imsak)', ar: 'ينتهي السحور (الإمساك)' },
  fajr: { en: 'Fajr', ar: 'الفجر' },
  sunrise: { en: 'Sunrise', ar: 'الشروق' },
  dhuhr: { en: 'Dhuhr', ar: 'الظهر' },
  asr: { en: 'Asr', ar: 'العصر' },
  maghrib: { en: 'Iftar (Maghrib)', ar: 'الإفطار (المغرب)' },
  isha: { en: 'Isha', ar: 'العشاء' },
};

/**
 * @param {object} o
 * @param {Array}  o.days    AlAdhan calendar entries
 * @param {string} o.cityName
 * @param {string[]} o.keys  which events to write
 * @param {string} o.lang    'en' | 'ar'
 * @param {string} o.methodName
 */
export function buildIcs({ days, cityName, keys = ['imsak', 'fajr', 'maghrib'], lang = 'en', methodName = '' }) {
  const now = stamp();
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hilal//ramadan.novus.ps//' + (lang === 'ar' ? 'AR' : 'EN'),
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:' + escapeText((lang === 'ar' ? 'مواقيت ' : 'Prayer times — ') + cityName),
    'X-WR-CALDESC:' + escapeText(
      (lang === 'ar' ? 'محسوبة بطريقة: ' : 'Calculated with: ') + methodName +
      (lang === 'ar' ? ' — المصدر AlAdhan' : ' — source: AlAdhan'),
    ),
  ];

  let written = 0;
  for (const day of days || []) {
    const date = day?.date?.gregorian?.date;
    if (!date) continue;
    for (const key of keys) {
      const raw = day.timings?.[key[0].toUpperCase() + key.slice(1)] ?? day.timings?.[key];
      const dt = raw && localDateTime(date, raw);
      if (!dt) continue;
      const label = LABELS[key]?.[lang] ?? key;
      lines.push(
        'BEGIN:VEVENT',
        'UID:' + dt + '-' + key + '@ramadan.novus.ps',
        'DTSTAMP:' + now,
        'DTSTART:' + dt,
        'DURATION:PT15M',
        'SUMMARY:' + escapeText(label + ' · ' + cityName),
        'DESCRIPTION:' + escapeText(
          (lang === 'ar'
            ? 'مواقيت محسوبة لا مرصودة. تأكّد من مسجد حيّك. '
            : 'Calculated, not observed. Confirm with your local mosque. ') +
          'https://ramadan.novus.ps',
        ),
        'TRANSP:TRANSPARENT',
        'END:VEVENT',
      );
      written++;
    }
  }

  lines.push('END:VCALENDAR');
  if (!written) throw new Error('no events to write');
  return lines.map(fold).join(CRLF) + CRLF;
}
