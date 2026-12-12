/**
 * Time maths for the prayer table. Kept free of DOM and fetch so it can be
 * tested directly.
 *
 * Nothing here uses the browser's timezone. Prayer times belong to the city's
 * wall clock, so looking up Dubai from Ramallah must not count down on the
 * visitor's clock. Everything is seconds since the city's own midnight.
 */

// AlAdhan also sends Imsak, a precaution ten minutes before Fajr. The fast
// starts at Fajr, so the page leaves it out rather than show two starts.
export const PRAYER_KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

/** AlAdhan sometimes decorates a time, e.g. "05:16 (EET)". Take the clock part. */
export function toMinutes(value) {
  const m = String(value).match(/(\d{1,2}):(\d{2})/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

export const pad2 = (n) => String(n).padStart(2, '0');
export const minutesToHHMM = (mins) => pad2(Math.floor(mins / 60) % 24) + ':' + pad2(mins % 60);

/** Where the city's own day currently stands, in seconds since its midnight. */
export function citySecondsOfDay(utcOffsetSeconds, nowMs = Date.now()) {
  const s = Math.floor(nowMs / 1000) + utcOffsetSeconds;
  return ((s % 86400) + 86400) % 86400;
}

/** Ordered events for the day, dropping anything the provider did not send. */
export function buildEvents(timings, keys = PRAYER_KEYS) {
  const out = [];
  for (const key of keys) {
    const raw = timings[key] ?? timings[key[0].toUpperCase() + key.slice(1)];
    const mins = toMinutes(raw);
    if (mins === null) continue;
    out.push({ key, minutes: mins, hhmm: minutesToHHMM(mins) });
  }
  return out.sort((a, b) => a.minutes - b.minutes);
}

/**
 * The next event from a point in the city's day. When every event has passed,
 * it rolls to the first one of tomorrow rather than returning nothing.
 */
export function nextEvent(events, secondsOfDay) {
  if (!events.length) return null;
  const mins = secondsOfDay / 60;
  const upcoming = events.find((e) => e.minutes > mins);
  if (upcoming) {
    return { ...event0(upcoming), tomorrow: false, inSeconds: Math.round(upcoming.minutes * 60 - secondsOfDay) };
  }
  const first = events[0];
  return { ...event0(first), tomorrow: true, inSeconds: Math.round((first.minutes + 1440) * 60 - secondsOfDay) };
}
const event0 = (e) => ({ key: e.key, minutes: e.minutes, hhmm: e.hhmm });

/** The event currently in force -- the last one that has already happened. */
export function currentEvent(events, secondsOfDay) {
  const mins = secondsOfDay / 60;
  let out = null;
  for (const e of events) if (e.minutes <= mins) out = e;
  return out;
}

export function fmtCountdown(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  return { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

/** 12-hour clock without a locale's stray punctuation, in either language. */
export function fmtClock(hhmm, langCode = 'en') {
  const mins = toMinutes(hhmm);
  if (mins === null) return '--:--';
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const am = h24 < 12;
  const suffix = langCode === 'ar' ? (am ? 'ص' : 'م') : am ? 'AM' : 'PM';
  return h12 + ':' + pad2(m) + ' ' + suffix;
}

/** Ramadan is the 9th Hijri month. */
export function ramadanInfo(hijri) {
  const month = Number(hijri?.month?.number);
  const day = Number(hijri?.day);
  if (month === 9) return { inRamadan: true, day };
  return { inRamadan: false, day: null };
}

/** Whole days between two YYYY-MM-DD dates, calendar-wise, never negative-zero. */
export function daysBetweenISO(fromISO, toISO) {
  const a = Date.parse(fromISO + 'T00:00:00Z');
  const b = Date.parse(toISO + 'T00:00:00Z');
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / 86400000);
}

/** AlAdhan speaks DD-MM-YYYY on the way in. */
export function toApiDate(d = new Date()) {
  return pad2(d.getDate()) + '-' + pad2(d.getMonth() + 1) + '-' + d.getFullYear();
}

export function toISODate(d = new Date()) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

/**
 * Clock without the meridiem, for cells too narrow to hold one. Only safe where
 * the half of the day is already certain from context: fajr is always before
 * sunrise and maghrib always at dusk, so "5:12" cannot be read two ways there.
 */
export function fmtClockShort(hhmm) {
  const mins = toMinutes(hhmm);
  if (mins === null) return '--:--';
  const h24 = Math.floor(mins / 60);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return h12 + ':' + pad2(mins % 60);
}

const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Which column a day belongs in, counting from Sunday, which is where the week
 * starts across the Arab world. Used to pad the calendar grid so the first of
 * the month lands under its real weekday instead of always in column one.
 */
export function weekdayIndex(weekdayEn) {
  return WEEKDAYS_EN.indexOf(weekdayEn);
}

/** Index of the hourly slot a local wall-clock time falls in, for the weather. */
export function hourIndexAt(hourlyTimes, isoDate, minutes) {
  if (minutes === null) return -1;
  const stamp = isoDate + 'T' + minutesToHHMM(Math.floor(minutes / 60) * 60);
  const exact = hourlyTimes.indexOf(stamp);
  if (exact !== -1) return exact;
  return hourlyTimes.findIndex((t) => t.startsWith(isoDate));
}
