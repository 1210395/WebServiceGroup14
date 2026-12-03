/**
 * All network access for the app. Each call is recorded in `log` so the
 * inspector panel can show the request as it was actually sent.
 */

export const PROVIDERS = {
  aladhan: {
    key: 'aladhan',
    name: 'AlAdhan',
    root: 'https://api.aladhan.com',
    site: 'https://aladhan.com/prayer-times-api',
    what: { en: 'Prayer times, Hijri calendar, qibla', ar: 'مواقيت الصلاة والتقويم الهجري والقبلة' },
    minGapMs: 0,
  },
  quran: {
    key: 'quran',
    name: 'Quran Cloud',
    root: 'https://api.alquran.cloud',
    site: 'https://alquran.cloud/api',
    what: { en: 'Verse text in Arabic and English, and recitation', ar: 'نص الآية بالعربية والإنجليزية والتلاوة' },
    minGapMs: 0,
  },
  meteo: {
    key: 'meteo',
    name: 'Open-Meteo',
    root: 'https://api.open-meteo.com',
    site: 'https://open-meteo.com',
    what: { en: 'Weather at iftar, and the city timezone', ar: 'الطقس عند الإفطار والمنطقة الزمنية' },
    minGapMs: 0,
  },
  osm: {
    key: 'osm',
    name: 'OpenStreetMap Nominatim',
    root: 'https://nominatim.openstreetmap.org',
    site: 'https://openstreetmap.org/copyright',
    what: { en: 'City name to coordinates', ar: 'تحويل اسم المدينة إلى إحداثيات' },
    // Nominatim's usage policy allows anonymous clients one request per second.
    minGapMs: 1100,
  },
};

const TIMEOUT_MS = 12000;
const LOG_LIMIT = 40;

export const log = [];
const subscribers = new Set();
export function onLog(fn) {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}
const emit = () => subscribers.forEach((fn) => fn(log));

const nextFree = {};
function throttle(providerKey) {
  const gap = PROVIDERS[providerKey].minGapMs;
  if (!gap) return Promise.resolve(0);
  const now = Date.now();
  const wait = Math.max(0, (nextFree[providerKey] ?? 0) - now);
  nextFree[providerKey] = now + wait + gap;
  return wait ? new Promise((done) => setTimeout(() => done(wait), wait)) : Promise.resolve(0);
}

let seq = 0;

async function call({ provider, path, params = {}, method = 'GET', label }) {
  const query = new URLSearchParams(params);
  const hasQuery = [...query.keys()].length > 0;
  const entry = {
    id: ++seq,
    label,
    provider,
    providerName: PROVIDERS[provider].name,
    method,
    root: PROVIDERS[provider].root,
    path,
    params: [...query.entries()],
    url: PROVIDERS[provider].root + path + (method === 'GET' && hasQuery ? '?' + query : ''),
    state: 'FLIGHT',
    status: 0,
    ct: '',
    bytes: 0,
    ms: 0,
    waited: 0,
    body: '',
    error: null,
  };
  log.unshift(entry);
  if (log.length > LOG_LIMIT) log.length = LOG_LIMIT;
  emit();

  entry.waited = await throttle(provider);

  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(new Error('timeout')), TIMEOUT_MS);
  const started = performance.now();
  try {
    const response = method === 'GET'
      ? await fetch(entry.url, { signal: abort.signal })
      : await fetch(entry.url, {
          method,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: query,
          signal: abort.signal,
        });
    entry.status = response.status;
    entry.ct = response.headers.get('content-type') || '(none)';
    entry.body = await response.text();
    entry.bytes = new TextEncoder().encode(entry.body).length;
    entry.ms = Math.round(performance.now() - started);
    if (!response.ok) {
      entry.state = 'FAIL';
      entry.error = 'HTTP ' + response.status + ' ' + response.statusText;
      emit();
      throw new Error(entry.error);
    }
    entry.state = 'OK';
    emit();
    return entry;
  } catch (err) {
    entry.ms = Math.round(performance.now() - started);
    entry.state = 'FAIL';
    entry.error = entry.error
      || (err?.name === 'AbortError' ? 'timed out after ' + TIMEOUT_MS / 1000 + 's' : String(err?.message || err));
    emit();
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

const json = (entry) => JSON.parse(entry.body);

/** AlAdhan and Quran Cloud both wrap their payload in { code, status, data }. */
function unwrap(entry) {
  const body = json(entry);
  if (body.code !== 200) throw new Error('provider returned ' + body.code + ' ' + body.status);
  return body.data;
}

export const FORMATS = ['jsonv2', 'xml', 'geojson'];

export async function geocode(place, format = 'jsonv2') {
  const entry = await call({
    provider: 'osm',
    path: '/search',
    label: 'Geocode · ' + place,
    params: { q: place, format, limit: '6', addressdetails: '1', 'accept-language': 'ar,en' },
  });
  return { entry, places: parsePlaces(entry, format) };
}

/** Nominatim serves one resource in several formats; each needs its own reader. */
export function parsePlaces(entry, format) {
  if (format === 'xml') {
    const doc = new DOMParser().parseFromString(entry.body, 'application/xml');
    return [...doc.querySelectorAll('place')].map((el) => ({
      label: el.getAttribute('display_name') || '',
      lat: Number(el.getAttribute('lat')),
      lon: Number(el.getAttribute('lon')),
      kind: (el.getAttribute('class') || '') + '/' + (el.getAttribute('type') || ''),
    }));
  }
  if (format === 'geojson') {
    return (json(entry).features || []).map((feature) => ({
      label: feature.properties.display_name || feature.properties.name || '',
      lat: feature.geometry.coordinates[1],
      lon: feature.geometry.coordinates[0],
      kind: (feature.properties.category || '') + '/' + (feature.properties.type || ''),
    }));
  }
  return json(entry).map((place) => ({
    label: place.display_name,
    lat: Number(place.lat),
    lon: Number(place.lon),
    kind: (place.category || place.class || '') + '/' + (place.type || ''),
  }));
}

/** Also the source of the city's UTC offset, which the prayer call needs. */
export async function weather(lat, lon, { method = 'GET' } = {}) {
  const entry = await call({
    provider: 'meteo',
    path: '/v1/forecast',
    method,
    label: 'Weather · ' + method,
    params: {
      latitude: lat.toFixed(4),
      longitude: lon.toFixed(4),
      hourly: 'temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m',
      daily: 'sunrise,sunset',
      forecast_days: '2',
      timezone: 'auto',
    },
  });
  return { entry, data: json(entry) };
}

/**
 * Always call this by coordinates with an explicit timezone. The city variant
 * (timingsByCity?city=Ramallah) resolves Ramallah to America/Chicago and comes
 * back 44 minutes wrong.
 */
export async function timings(lat, lon, { date, method = 4, tz }) {
  const params = { latitude: lat.toFixed(4), longitude: lon.toFixed(4), method: String(method) };
  if (tz) params.timezonestring = tz;
  const entry = await call({
    provider: 'aladhan',
    path: '/v1/timings/' + date,
    label: 'Prayer times · ' + date,
    params,
  });
  return { entry, data: unwrap(entry) };
}

/**
 * Two cards want the same Gregorian month on load: the month table and the
 * seven-day strip. They share one promise per month so that is one request and
 * not two — the service worker cannot swallow the repeat on a first, uncached
 * visit, which is exactly when a 40 KB duplicate costs the most.
 */
const months = new Map();

export async function monthCalendar(lat, lon, { year, month, method = 4, tz }) {
  const params = { latitude: lat.toFixed(4), longitude: lon.toFixed(4), method: String(method) };
  if (tz) params.timezonestring = tz;
  const key = [year, month, params.latitude, params.longitude, params.method, tz || ''].join('|');

  if (!months.has(key)) {
    const pending = call({
      provider: 'aladhan',
      path: '/v1/calendar/' + year + '/' + month,
      label: 'Month · ' + month + '/' + year,
      params,
    }).then((entry) => ({ entry, data: unwrap(entry) }));
    // Never cache a failure, or the card could never recover from one.
    pending.catch(() => months.delete(key));
    months.set(key, pending);
  }
  return months.get(key);
}

/** A Hijri month, which is how you ask for Ramadan rather than a Gregorian span. */
export async function hijriMonth(lat, lon, { month, year, method = 4, tz }) {
  const params = {
    latitude: lat.toFixed(4), longitude: lon.toFixed(4),
    month: String(month), year: String(year), method: String(method),
  };
  if (tz) params.timezonestring = tz;
  const entry = await call({
    provider: 'aladhan',
    path: '/v1/hijriCalendar',
    label: 'Hijri month · ' + month + '/' + year,
    params,
  });
  return { entry, data: unwrap(entry) };
}

export async function qibla(lat, lon) {
  const entry = await call({
    provider: 'aladhan',
    path: '/v1/qibla/' + lat.toFixed(4) + '/' + lon.toFixed(4),
    label: 'Qibla bearing',
  });
  return { entry, data: unwrap(entry) };
}

export async function hijriToGregorian(hijriDate) {
  const entry = await call({
    provider: 'aladhan',
    path: '/v1/hToG/' + hijriDate,
    label: 'Hijri to Gregorian · ' + hijriDate,
  });
  return { entry, data: unwrap(entry) };
}

export async function ayahText(ref) {
  const entry = await call({
    provider: 'quran',
    path: '/v1/ayah/' + ref + '/editions/quran-uthmani,en.sahih',
    label: 'Ayah ' + ref + ' · AR+EN',
  });
  const [arabic, english] = unwrap(entry);
  return {
    entry,
    ayah: {
      ref,
      ar: arabic.text,
      en: english.text,
      surah: { number: arabic.surah.number, ar: arabic.surah.name, en: arabic.surah.englishName },
      numberInSurah: arabic.numberInSurah,
    },
  };
}

/** The same ayah asked for a reciter edition answers with audio instead of text. */
export async function ayahAudio(ref) {
  const entry = await call({
    provider: 'quran',
    path: '/v1/ayah/' + ref + '/ar.alafasy',
    label: 'Ayah ' + ref + ' · recitation',
  });
  return { entry, audio: unwrap(entry).audio };
}
