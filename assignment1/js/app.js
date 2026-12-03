import * as api from './api.js?v=31';
import { STR, METHODS, CITIES, DEFAULT_CITY, AYAT, setLang, lang, t, pick } from './i18n.js?v=31';
import {
  PRAYER_KEYS, buildEvents, nextEvent, currentEvent, citySecondsOfDay,
  fmtClock, fmtClockShort, fmtCountdown, toMinutes, ramadanInfo, daysBetweenISO,
  toApiDate, toISODate, hourIndexAt, weekdayIndex,
} from './clock.js?v=31';
import { buildIcs } from './ics.js?v=31';
import { dialSvg } from './dial.js?v=31';
import * as notify from './notify.js?v=31';
import * as compass from './compass.js?v=31';

const STORE_KEY = 'hilal.prefs.v1';
const SNAPSHOT_KEY = 'hilal.lastday.v1';
const ICS_KEYS = ['imsak', 'fajr', 'maghrib'];

const state = {
  city: null,
  method: 4,
  tz: null,
  utcOffset: 0,
  timings: null,
  hijri: null,
  weather: null,
  ayah: null,
  audio: null,
  qiblaDeg: null,
  month: null,
  ramadanStartISO: null,
  geoFormat: 'jsonv2',
  weatherVerb: 'GET',
  selectedCall: null,
  remindLead: 15,
  remindOn: false,
  monthView: 'greg',
  heading: null,
  compassLive: false,
  week: null,
};

let installPrompt = null;

const el = (id) => document.getElementById(id);
const html = (strings, ...values) => strings.raw.reduce((out, s, i) => out + s + (values[i] ?? ''), '');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

// ---------------------------------------------------------------- prefs

function loadPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    if (saved.city?.lat && saved.city?.lon) state.city = saved.city;
    if (saved.method) state.method = Number(saved.method);
    if (saved.remindLead) state.remindLead = Number(saved.remindLead);
    if (saved.remindOn) state.remindOn = true;
    return saved.lang;
  } catch {
    return null;
  }
}

function savePrefs() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      city: state.city, method: state.method, lang: lang(),
      remindLead: state.remindLead, remindOn: state.remindOn,
    }));
  } catch {
    // Private browsing refuses writes. The app still works for this visit.
  }
}

function saveSnapshot() {
  if (!state.timings) return;
  try {
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify({
      date: toApiDate(new Date()),
      lat: state.city.lat,
      lon: state.city.lon,
      method: state.method,
      tz: state.tz,
      utcOffset: state.utcOffset,
      timings: state.timings,
    }));
  } catch {
    // Out of quota or private mode; the snapshot is a nicety.
  }
}

/** Only usable for the same day, place and method it was taken for. */
function readSnapshot() {
  try {
    const saved = JSON.parse(localStorage.getItem(SNAPSHOT_KEY) || 'null');
    if (!saved || saved.date !== toApiDate(new Date())) return null;
    if (saved.method !== state.method) return null;
    if (Math.abs(saved.lat - state.city.lat) > 0.01 || Math.abs(saved.lon - state.city.lon) > 0.01) return null;
    return saved;
  } catch {
    return null;
  }
}

// ------------------------------------------------------------ translation

function applyStrings() {
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((node) => {
    node.alt = t(node.dataset.i18nAlt);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
    node.setAttribute('aria-label', t(node.dataset.i18nAria));
  });
  document.title = lang() === 'ar'
    ? 'هلال — مواقيت الصلاة والعدّ حتى الإفطار'
    : 'Hilal — prayer times, iftar countdown and a verse for the day';

  const canonical = 'https://ramadan.novus.ps/' + (lang() === 'ar' ? '?lang=ar' : '');
  document.querySelector('link[rel=canonical]').href = canonical;
  document.querySelector('meta[property="og:url"]').content = canonical;
  document.querySelector('meta[property="og:locale"]').content = lang() === 'ar' ? 'ar_PS' : 'en_US';
}

function fillMethods() {
  el('method').innerHTML = METHODS
    .map((m) => html`<option value="${m.id}" ${m.id === state.method ? 'selected' : ''}>${esc(m[lang()] || m.en)}</option>`)
    .join('');
  el('method').title = t('methodHint');
}

function methodName() {
  const found = METHODS.find((m) => m.id === state.method);
  return found ? (found[lang()] || found.en) : String(state.method);
}

function fillSources() {
  el('sources').innerHTML = Object.values(api.PROVIDERS).map((p) => html`
    <li><a href="${p.site}" rel="noopener nofollow" target="_blank"
        ><strong>${esc(p.name)}</strong><span aria-hidden="true"> ↗</span></a> — ${esc(pick(p.what))}</li>
  `).join('') + html`
    <li>${lang() === 'ar'
      ? 'بيانات الأماكن © مساهمو OpenStreetMap، رخصة ODbL. بيانات الطقس من Open-Meteo، رخصة CC BY 4.0.'
      : 'Place data © OpenStreetMap contributors, ODbL. Weather by Open-Meteo, CC BY 4.0.'}</li>`;
}

// -------------------------------------------------------------- rendering

function cityLabel() {
  if (!state.city) return '—';
  return pick(state.city.name) || state.city.label || '—';
}

function renderHeader() {
  el('cityName').textContent = cityLabel();

  if (!state.timings) { el('dateLine').textContent = '—'; return; }
  const greg = state.timings.date?.gregorian;
  const hij = state.hijri;
  const gregText = greg ? greg.date : '';
  const hijText = hij
    ? (lang() === 'ar'
        ? `${hij.day} ${hij.month.ar} ${hij.year}هـ`
        : `${hij.day} ${hij.month.en} ${hij.year} AH`)
    : '';
  el('dateLine').textContent = [hijText, gregText].filter(Boolean).join(' · ');
}

function renderRamadanBadge() {
  const node = el('ramadanText');
  if (!state.hijri) { node.textContent = '—'; return; }
  const info = ramadanInfo(state.hijri);
  if (info.inRamadan) {
    node.textContent = lang() === 'ar'
      ? `${t('ramadanDay')} ${info.day} ${t('ramadanOf')} · ${t('ramadanNow')}`
      : `${t('ramadanDay')} ${info.day} ${t('ramadanOf')} · ${t('ramadanNow')}`;
    return;
  }
  if (state.ramadanStartISO) {
    const days = daysBetweenISO(toISODate(new Date()), state.ramadanStartISO);
    node.textContent = days !== null && days >= 0
      ? `${t('ramadanCountdownPre')} ${state.ramadanStartISO.slice(0, 4)} · ${days} ${t('ramadanCountdownDays')}`
      : `${t('ramadanCountdownPre')} ${state.ramadanStartISO.slice(0, 4)}`;
  } else {
    node.textContent = t('ramadanCountdownPre');
  }
}

let dialSignature = null;

function renderDials(events, secondsOfDay) {
  // Rebuilding the SVG restarts its draw animation, so only do it when the
  // underlying times change -- not on every tick of the countdown.
  const host = el('heroDial');
  if (!host) return; // a missing dial must not take the countdown down with it
  const signature = events.map((e) => e.key + e.minutes).join('|');
  if (signature !== dialSignature) {
    dialSignature = signature;
    el('heroDial').innerHTML = dialSvg({ events, secondsOfDay, size: 220 });
  }
  moveDialHands(secondsOfDay);
}

function moveDialHands(secondsOfDay) {
  const minutes = secondsOfDay / 60;
  const angle = (minutes / 1440) * Math.PI * 2 - Math.PI / 2;
  for (const host of [el('heroDial')]) {
    const svg = host && host.querySelector('svg');
    if (!svg) continue;
    const size = Number(svg.getAttribute('viewBox').split(' ')[2]);
    const centre = size / 2;
    const radius = centre - (size < 80 ? 5 : 10);
    const bead = svg.querySelector('.dial__now');
    if (bead) {
      bead.setAttribute('cx', (centre + radius * Math.cos(angle)).toFixed(2));
      bead.setAttribute('cy', (centre + radius * Math.sin(angle)).toFixed(2));
    }
    const hand = svg.querySelector('.dial__hand');
    if (hand) {
      hand.setAttribute('x2', (centre + (radius - 11) * Math.cos(angle)).toFixed(2));
      hand.setAttribute('y2', (centre + (radius - 11) * Math.sin(angle)).toFixed(2));
    }
  }
}

const DAY_MINUTES = 1440;
const pct = (minutes) => (minutes / DAY_MINUTES) * 100;

/** Pack labels into the first lane where the previous one has cleared. */
function assignLanes(events, minGapMinutes = 110, lanes = 3) {
  const lastInLane = new Array(lanes).fill(-Infinity);
  return events.map((e) => {
    for (let lane = 0; lane < lanes; lane++) {
      if (e.minutes - lastInLane[lane] >= minGapMinutes) {
        lastInLane[lane] = e.minutes;
        return lane;
      }
    }
    lastInLane[lanes - 1] = e.minutes;
    return lanes - 1;
  });
}

function renderStats() {
  const box = el('stats');
  if (!box) return;
  if (!state.timings) {
    box.innerHTML = '<div class="stat"><span class="skeleton" style="width:70%"></span></div>'.repeat(4);
    return;
  }

  const events = buildEvents(state.timings.timings);
  const seconds = citySecondsOfDay(state.utcOffset);
  const next = nextEvent(events, seconds);
  const imsak = events.find((e) => e.key === 'imsak');
  const maghrib = events.find((e) => e.key === 'maghrib');

  const toIftar = maghrib ? Math.round(maghrib.minutes * 60 - seconds) : null;
  const iftarText = toIftar === null ? '—'
    : toIftar > 0 ? hoursMinutes(toIftar / 60) : t('statPassed');

  // How far through today's fast we are, as a share of its length.
  let progress = 0;
  if (imsak && maghrib) {
    const span = (maghrib.minutes - imsak.minutes) * 60;
    progress = Math.max(0, Math.min(1, (seconds - imsak.minutes * 60) / span));
  }

  const ramadanDays = state.ramadanStartISO
    ? daysBetweenISO(toISODate(new Date()), state.ramadanStartISO)
    : null;
  const info = ramadanInfo(state.hijri);

  const tile = (label, value, note, extra = '') => html`
    <div class="stat">
      <p class="stat__label">${esc(label)}</p>
      <p class="stat__value">${value}</p>
      ${note ? html`<p class="stat__note">${esc(note)}</p>` : ''}
      ${extra}
    </div>`;

  box.innerHTML = [
    tile(t('statNext'), esc(next ? t(next.key) : '—'),
      next ? fmtClock(next.hhmm, lang()) : ''),
    tile(t('statIftar'), esc(iftarText),
      maghrib ? fmtClock(maghrib.hhmm, lang()) : '',
      html`<span class="stat__bar" style="--p:${(progress * 100).toFixed(1)}%"></span>`),
    tile(t('statFast'), imsak && maghrib ? esc(fastLength(imsak, maghrib)) : '—',
      imsak && maghrib ? fmtClock(imsak.hhmm, lang()) + ' → ' + fmtClock(maghrib.hhmm, lang()) : ''),
    info.inRamadan
      ? tile(t('statRamadan'), esc(t('ramadanDay') + ' ' + info.day), t('ramadanNow'))
      : tile(t('statRamadan'), ramadanDays === null ? '—' : esc(String(ramadanDays)),
          ramadanDays === null ? '' : t('ramadanCountdownDays')),
  ].join('');
}

function hoursMinutes(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = Math.round(totalMinutes % 60);
  if (lang() === 'ar') return h ? `${h} س ${m} د` : `${m} د`;
  return h ? `${h}h ${m}m` : `${m}m`;
}

// --- one tap to the places people ask for most ---------------------------

function renderCities() {
  const box = el('cities');
  if (!box) return;
  box.innerHTML = CITIES.map((c, i) => {
    const here = state.city && Math.abs(state.city.lat - c.lat) < 0.02
      && Math.abs(state.city.lon - c.lon) < 0.02;
    return html`<button class="chip" type="button" data-i="${i}" aria-pressed="${here}">${esc(c[lang()])}</button>`;
  }).join('');

  box.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const c = CITIES[Number(btn.dataset.i)];
      state.city = { name: { en: c.en, ar: c.ar }, label: c.en, lat: c.lat, lon: c.lon };
      state.month = null;
      renderCities();
      refresh();
    });
  });
}

function renderTimeline() {
  const box = el('timeline');
  if (!box) return;
  if (!state.timings) { box.innerHTML = '<span class="skeleton" style="width:100%"></span>'; return; }

  const events = buildEvents(state.timings.timings);
  const imsak = events.find((e) => e.key === 'imsak');
  const maghrib = events.find((e) => e.key === 'maghrib');
  const nowMinutes = citySecondsOfDay(state.utcOffset) / 60;

  const fast = imsak && maghrib
    ? html`<span class="timeline__fast" style="--from:${pct(imsak.minutes).toFixed(2)}%;--to:${pct(maghrib.minutes).toFixed(2)}%">
        <span class="timeline__fastLabel">${esc(t('fastWindow'))} · ${esc(fastLength(imsak, maghrib))}</span>
      </span>`
    : '';

  const lanes = assignLanes(events);
  const marks = events.map((e, i) => html`
    <span class="timeline__mark" data-lane="${lanes[i]}" data-key="${e.key}" style="--at:${pct(e.minutes).toFixed(2)}%">
      <span class="timeline__tick"></span>
      <span class="timeline__label">
        <span class="timeline__name">${esc(t(e.key))}</span>
        <bdi class="num">${esc(fmtClock(e.hhmm, lang()))}</bdi>
      </span>
    </span>`).join('');

  box.innerHTML = html`
    <div class="timeline__track">
      ${fast}
      ${marks}
      <span class="timeline__now" style="--at:${pct(nowMinutes).toFixed(2)}%">
        <span class="timeline__nowLabel">${esc(t('nowMarker'))}</span>
      </span>
    </div>
    <div class="timeline__axis">
      <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span>
    </div>`;
}

function fastLength(imsak, maghrib) {
  const minutes = maghrib.minutes - imsak.minutes;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return lang() === 'ar' ? `${h} س ${m} د` : `${h}h ${m}m`;
}

function renderTimes() {
  const list = el('timesList');
  if (!state.timings) {
    list.innerHTML = '<li><span class="skeleton" style="width:60%"></span></li>'.repeat(6);
    return;
  }
  const events = buildEvents(state.timings.timings);
  const secs = citySecondsOfDay(state.utcOffset);
  const next = nextEvent(events, secs);
  const current = currentEvent(events, secs);

  list.innerHTML = events.map((e) => {
    let flag = 'future';
    if (next && !next.tomorrow && e.key === next.key) flag = 'next';
    else if (current && e.minutes <= current.minutes) flag = 'past';
    const extra = e.key === 'maghrib' ? t('iftarIs') : e.key === 'imsak' ? t('suhoorEnds') : '';
    return html`
      <li data-state="${flag}">
        <span class="times__name">${esc(t(e.key))}${extra ? html` <span class="muted">· ${esc(extra)}</span>` : ''}</span>
        <bdi class="times__time num">${esc(fmtClock(e.hhmm, lang()))}</bdi>
      </li>`;
  }).join('');
}

const WEATHER_WORDS = {
  0: { en: 'Clear sky', ar: 'سماء صافية' },
  1: { en: 'Mostly clear', ar: 'صحو غالبًا' },
  2: { en: 'Partly cloudy', ar: 'غيوم جزئية' },
  3: { en: 'Overcast', ar: 'غائم' },
  45: { en: 'Fog', ar: 'ضباب' },
  48: { en: 'Freezing fog', ar: 'ضباب متجمد' },
  51: { en: 'Light drizzle', ar: 'رذاذ خفيف' },
  53: { en: 'Drizzle', ar: 'رذاذ' },
  55: { en: 'Heavy drizzle', ar: 'رذاذ كثيف' },
  61: { en: 'Light rain', ar: 'مطر خفيف' },
  63: { en: 'Rain', ar: 'مطر' },
  65: { en: 'Heavy rain', ar: 'مطر غزير' },
  71: { en: 'Light snow', ar: 'ثلج خفيف' },
  73: { en: 'Snow', ar: 'ثلج' },
  75: { en: 'Heavy snow', ar: 'ثلج كثيف' },
  80: { en: 'Rain showers', ar: 'زخات مطر' },
  81: { en: 'Rain showers', ar: 'زخات مطر' },
  82: { en: 'Violent showers', ar: 'زخات عنيفة' },
  95: { en: 'Thunderstorm', ar: 'عاصفة رعدية' },
  96: { en: 'Thunderstorm with hail', ar: 'عاصفة رعدية مع برد' },
  99: { en: 'Thunderstorm with hail', ar: 'عاصفة رعدية مع برد' },
};

const WEEKDAYS = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
};

function renderWeek() {
  const box = el('week');
  if (!box) return;
  if (!state.week || !state.week.length) {
    box.innerHTML = '<span class="skeleton" style="width:100%"></span>';
    return;
  }

  const rows = state.week.map((day, i) => {
    const imsak = toMinutes(day.timings.Imsak);
    const maghrib = toMinutes(day.timings.Maghrib);
    const length = maghrib - imsak;
    const previous = i > 0
      ? toMinutes(state.week[i - 1].timings.Maghrib) - toMinutes(state.week[i - 1].timings.Imsak)
      : length;
    const delta = length - previous;
    const [d, m, y] = day.date.gregorian.date.split('-');
    const weekday = WEEKDAYS[lang()][new Date(`${y}-${m}-${d}T12:00:00`).getDay()];
    const trend = delta === 0
      ? t('weekSame')
      : (delta > 0 ? '+' : '−') + Math.abs(delta) + (lang() === 'ar' ? ' د' : 'm');

    return html`
      <li class="week__day ${i === 0 ? 'is-today' : ''}">
        <p class="week__name">${esc(weekday)}</p>
        <p class="week__date"><bdi class="num">${esc(d + '/' + m)}</bdi></p>
        <dl class="week__times">
          <div><dt>${esc(t('imsak'))}</dt><dd><bdi class="num">${esc(fmtClock(day.timings.Imsak, lang()))}</bdi></dd></div>
          <div><dt>${esc(t('maghrib'))}</dt><dd><bdi class="num">${esc(fmtClock(day.timings.Maghrib, lang()))}</bdi></dd></div>
        </dl>
        <p class="week__len">
          <bdi class="num">${Math.floor(length / 60)}${lang() === 'ar' ? ' س ' : 'h '}${length % 60}${lang() === 'ar' ? ' د' : 'm'}</bdi>
          <span class="week__trend ${delta > 0 ? 'is-up' : delta < 0 ? 'is-down' : ''}">${esc(trend)}</span>
        </p>
      </li>`;
  }).join('');

  box.innerHTML = `<ol class="week__list">${rows}</ol>`;
}

// ------------------------------------------------------------- method panel

function renderMethod() {
  const box = el('methodPanel');
  if (!box) return;
  const meta = state.timings?.meta;
  if (!meta) { box.innerHTML = '<span class="skeleton" style="width:60%"></span>'; return; }

  const isha = meta.method?.params?.Isha;
  const row = (label, value) => html`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`;

  box.innerHTML = html`
    <dl class="method__grid">
      ${row(t('mAuthority'), meta.method?.name || '—')}
      ${row(t('mFajrAngle'), meta.method?.params?.Fajr != null ? meta.method.params.Fajr + '°' : '—')}
      ${row(t('mIshaParam'), typeof isha === 'number' ? isha + '°' : (isha || '—'))}
      ${row(t('mSchool'), meta.school || '—')}
      ${row(t('mMidnight'), meta.midnightMode || '—')}
      ${row(t('mLatAdj'), meta.latitudeAdjustmentMethod || '—')}
      ${row(t('mCoords'), Number(meta.latitude).toFixed(4) + ', ' + Number(meta.longitude).toFixed(4))}
      ${row(t('mTz'), meta.timezone || '—')}
      ${row(t('mElevation'), state.weather?.elevation != null ? Math.round(state.weather.elevation) + ' m' : '—')}
      ${row(t('mSource'), 'AlAdhan /v1/timings')}
    </dl>
    <p class="method__note">${esc(t('mNote'))}</p>`;
}

function renderTimesTools() {
  const box = el('timesTools');
  if (!box) return;
  const blocked = notify.permission() === 'denied';
  const canNotify = notify.supported() && !blocked;

  box.innerHTML = html`
    ${canNotify ? html`
      <div class="tools__row">
        <button class="ghost" id="remindBtn" type="button" aria-pressed="${state.remindOn}">
          ${esc(state.remindOn ? t('remindOn') : t('remindEnable'))}
        </button>
        ${state.remindOn ? html`
          <label class="tools__lead">
            <span>${esc(t('remindLead'))}</span>
            <select id="remindLead">
              ${notify.LEAD_CHOICES.map((n) => html`
                <option value="${n}" ${n === state.remindLead ? 'selected' : ''}>${n}</option>`).join('')}
            </select>
            <span>${esc(t('remindMinutes'))}</span>
          </label>` : ''}
      </div>
      ${state.remindOn ? html`<p class="tools__note">${esc(t('remindNote'))}</p>` : ''}
    ` : ''}
    ${blocked ? html`<p class="tools__note">${esc(t('remindBlocked'))}</p>` : ''}
    <div class="tools__row">
      <button class="ghost" id="shareBtn" type="button">${esc(t('share'))}</button>
      <span class="tools__msg" id="shareMsg" role="status"></span>
    </div>`;

  el('remindBtn')?.addEventListener('click', toggleReminders);
  el('remindLead')?.addEventListener('change', (e) => {
    state.remindLead = Number(e.target.value);
    savePrefs();
    applyReminders();
  });
  el('shareBtn')?.addEventListener('click', shareToday);
}

async function toggleReminders() {
  if (state.remindOn) {
    state.remindOn = false;
    savePrefs();
    renderTimesTools();
    return;
  }
  const result = await notify.ask();
  if (result !== 'granted') {
    renderTimesTools();
    return;
  }
  state.remindOn = true;
  savePrefs();
  renderTimesTools();
  applyReminders();
}

function applyReminders() {
  if (!state.remindOn || !state.timings) return;
  notify.schedule({
    events: buildEvents(state.timings.timings),
    secondsOfDay: citySecondsOfDay(state.utcOffset),
    leadMinutes: state.remindLead,
    cityName: cityLabel(),
    lang: lang(),
    label: t,
  });
}

function todaySummary() {
  const times = state.timings?.timings;
  if (!times) return '';
  const line = (key, value) => t(key) + ' ' + fmtClock(value, lang());
  return [
    cityLabel(),
    [line('imsak', times.Imsak), line('fajr', times.Fajr), line('maghrib', times.Maghrib)].join(' · '),
    'ramadan.novus.ps',
  ].join('\n');
}

async function shareToday() {
  const text = todaySummary();
  if (!text) return;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Hilal', text });
      return;
    }
    await navigator.clipboard.writeText(text);
    el('shareMsg').textContent = t('shareCopied');
    setTimeout(() => { el('shareMsg').textContent = ''; }, 2500);
  } catch {
    // The user dismissed the sheet, which is not an error worth shouting about.
  }
}

function renderWeather() {
  const box = el('weather');
  if (!state.weather || !state.timings) {
    // Without the times there is no Maghrib hour, so this card can never do its
    // job — and by the time this runs the times are only absent on failure.
    // Either way, say so rather than show a skeleton that will not resolve.
    box.innerHTML = (state.weatherFailed || !state.timings)
      ? html`<p class="muted">${esc(t('failTitle'))}</p>`
      : '<span class="skeleton" style="width:50%"></span>';
    return;
  }
  const hourly = state.weather.hourly;
  const today = toISODate(new Date(Date.now() + state.utcOffset * 1000 - new Date().getTimezoneOffset() * -60000));
  const isoDay = state.timings.date?.gregorian?.date
    ? state.timings.date.gregorian.date.split('-').reverse().join('-')
    : today;
  const index = hourIndexAt(hourly.time, isoDay, toMinutes(state.timings.timings.Maghrib));
  if (index < 0) { box.innerHTML = html`<p class="muted">${esc(t('failTitle'))}</p>`; return; }

  const code = hourly.weather_code[index];
  const words = WEATHER_WORDS[code] || { en: '—', ar: '—' };
  box.innerHTML = html`
    <p class="weather__temp">${Math.round(hourly.temperature_2m[index])}°<span class="muted" style="font-size:1rem">C</span></p>
    <p class="weather__desc">${esc(pick(words))}</p>
    ${hourlyStrip(hourly, index)}
    <ul class="weather__rows">
      <li>${esc(t('feelsWind'))} <bdi class="num">${Math.round(hourly.wind_speed_10m[index])} km/h</bdi></li>
      <li>${esc(t('feelsRain'))} <bdi class="num">${Math.round(hourly.precipitation_probability[index] ?? 0)}%</bdi></li>
      <li>${esc(t('maghrib'))} <bdi class="num">${esc(fmtClock(state.timings.timings.Maghrib, lang()))}</bdi></li>
    </ul>`;
}

/** Five hours centred on Maghrib, so the gap in this card carries real data. */
function hourlyStrip(hourly, centre) {
  const from = Math.max(0, centre - 2);
  const slice = hourly.time.slice(from, from + 5).map((iso, i) => ({
    iso,
    temp: hourly.temperature_2m[from + i],
    rain: hourly.precipitation_probability[from + i] ?? 0,
    isCentre: from + i === centre,
  }));
  if (slice.length < 2) return '';

  const temps = slice.map((h) => h.temp);
  const low = Math.min(...temps);
  const span = Math.max(1, Math.max(...temps) - low);

  return html`
    <div class="hourly">
      <p class="hourly__title">${esc(t('hourlyTitle'))}</p>
      <ol class="hourly__list">
        ${slice.map((h) => html`
          <li class="${h.isCentre ? 'is-centre' : ''}">
            <span class="hourly__temp"><bdi class="num">${Math.round(h.temp)}°</bdi></span>
            <span class="hourly__bar" style="--h:${(18 + ((h.temp - low) / span) * 42).toFixed(0)}px"></span>
            <span class="hourly__hour"><bdi class="num">${esc(h.iso.slice(11, 16))}</bdi></span>
          </li>`).join('')}
      </ol>
    </div>`;
}

function renderQibla() {
  const box = el('qibla');
  if (state.qiblaDeg === null) { box.innerHTML = '<span class="skeleton" style="width:40%"></span>'; return; }

  const angle = compass.needleAngle(state.qiblaDeg, state.compassLive ? state.heading : null);
  box.innerHTML = html`
    <div class="compass ${state.compassLive ? 'is-live' : ''}" style="--deg:${angle.toFixed(1)}deg" role="img"
         aria-label="${esc(Math.round(state.qiblaDeg) + '° ' + t('qiblaDeg'))}">
      <span class="compass__needle"></span><span class="compass__hub"></span>
    </div>
    <div class="qibla__read">
      <p class="qibla__deg">${state.qiblaDeg.toFixed(1)}°</p>
      <p class="muted">${esc(t('qiblaDeg'))}</p>
      ${compass.supported() && !state.compassLive
        ? html`<button class="ghost" id="compassBtn" type="button">${esc(t('compassUse'))}</button>`
        : ''}
      ${state.compassLive ? html`<p class="muted">${esc(t('compassLive'))}</p>` : ''}
      ${!compass.supported() ? html`<p class="muted">${esc(t('compassNone'))}</p>` : ''}
    </div>
    <dl class="qibla__facts">
      <div>
        <dt>${esc(t('qiblaDistance'))}</dt>
        <dd><bdi>${esc(Math.round(compass.distanceKm(state.city.lat, state.city.lon)).toLocaleString(lang() === 'ar' ? 'en' : lang()))} ${esc(t('km'))}</bdi></dd>
      </div>
      <div>
        <dt>${esc(t('qiblaKaabaAt'))}</dt>
        <dd><bdi>${esc(compass.KAABA.lat)}, ${esc(compass.KAABA.lon)}</bdi></dd>
      </div>
    </dl>`;

  el('compassBtn')?.addEventListener('click', startCompass);
}

let compassStop = null;

async function startCompass() {
  const result = await compass.ask();
  if (result !== 'granted') {
    el('qibla').insertAdjacentHTML('beforeend', html`<p class="muted">${esc(t('compassDenied'))}</p>`);
    return;
  }
  state.compassLive = true;
  renderQibla();
  // Repaint on a frame rather than per event: the sensor fires far faster than
  // the screen refreshes.
  let pending = false;
  compassStop = compass.watch((heading) => {
    state.heading = heading;
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const node = document.querySelector('.compass');
      if (!node) return;
      node.style.setProperty('--deg',
        compass.needleAngle(state.qiblaDeg, state.compassLive ? state.heading : null).toFixed(1) + 'deg');
    });
  });
}

function renderAyah() {
  const box = el('ayah');
  if (!state.ayah) { box.innerHTML = '<span class="skeleton" style="width:80%"></span>'; return; }
  const a = state.ayah;
  el('ayahRef').textContent = lang() === 'ar'
    ? `${t('ayahSurah')} ${a.surah.ar} · ${a.ref}`
    : `${t('ayahSurah')} ${a.surah.en} · ${a.ref}`;
  box.innerHTML = html`
    <p class="ayah__ar" lang="ar" dir="rtl">${esc(a.ar)}</p>
    <p class="ayah__en" lang="en" dir="ltr">${esc(a.en)}</p>
    <span class="ayah__tools">
      <button class="ghost" id="playBtn" type="button">${esc(t('ayahListen'))}</button>
    </span>`;
  el('playBtn').addEventListener('click', toggleRecitation);
}

async function toggleRecitation() {
  const btn = el('playBtn');
  if (state.audio && !state.audio.paused) {
    state.audio.pause();
    btn.textContent = t('ayahListen');
    return;
  }
  try {
    btn.disabled = true;
    if (!state.audioUrl) {
      const { audio } = await api.ayahAudio(state.ayah.ref);
      state.audioUrl = audio;
    }
    state.audio = state.audio || new Audio();
    state.audio.src = state.audioUrl;
    state.audio.onended = () => { btn.textContent = t('ayahListen'); };
    await state.audio.play();
    btn.textContent = t('ayahPause');
  } catch {
    btn.textContent = t('failRetry');
  } finally {
    btn.disabled = false;
  }
}

function renderMonth() {
  const box = el('month');
  const tabs = html`
    <div class="switcher" role="group">
      <button type="button" data-view="greg" aria-pressed="${state.monthView === 'greg'}">${esc(t('monthThis'))}</button>
      <button type="button" data-view="ramadan" aria-pressed="${state.monthView === 'ramadan'}">${esc(t('monthRamadan'))}</button>
    </div>`;
  if (!state.month) {
    box.innerHTML = tabs + '<span class="skeleton" style="width:70%"></span>';
    wireMonthTabs();
    return;
  }
  const body = state.monthView === 'ramadan' ? monthGrid(state.month) : monthTable(state.month);
  box.innerHTML = tabs + body + html`
    <button class="btn" id="icsBtn" type="button">
      <span>${esc(t('calDownload'))}</span>
      <span class="btn__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25"><path d="M12 4v12m0 0 5-5m-5 5-5-5M4 20h16"/></svg>
      </span>
    </button>`;
  el('icsBtn').addEventListener('click', downloadIcs);
  wireMonthTabs();
}

function monthTable(days) {
  const todayDate = toApiDate(new Date());
  return html`
    <div class="month__scroll">
      <table>
        <thead><tr>
          <th>${esc(t('calTableDay'))}</th><th>${esc(t('imsak'))}</th><th>${esc(t('fajr'))}</th><th>${esc(t('maghrib'))}</th>
        </tr></thead>
        <tbody>
          ${days.map((d) => html`
            <tr data-today="${d.date.gregorian.date === todayDate ? '1' : '0'}">
              <td>${esc(dayLabel(d))}</td>
              <td>${esc(fmtClock(d.timings.Imsak, lang()))}</td>
              <td>${esc(fmtClock(d.timings.Fajr, lang()))}</td>
              <td>${esc(fmtClock(d.timings.Maghrib, lang()))}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

/**
 * Ramadan as the wall calendar people actually read: one cell a day, padded so
 * the first lands under its real weekday. The month is however many days the
 * calculation returns — 1448 is 29 — so nothing here counts to thirty.
 */
function monthGrid(days) {
  const todayDate = toApiDate(new Date());
  const first = days[0];
  const offset = Math.max(0, weekdayIndex(first?.date.gregorian.weekday.en));
  const heads = t('weekdaysShort')
    .map((d) => html`<div class="calgrid__head">${esc(d)}</div>`)
    .join('');
  const pad = (n) => Array.from({ length: n }, () => '<div class="calgrid__pad" aria-hidden="true"></div>').join('');
  const blanks = pad(offset);
  // Without the trailing slots the final week reads as one empty block rather
  // than the leftover days of a week.
  const tail = pad((7 - ((offset + days.length) % 7)) % 7);
  const cells = days.map((d) => {
    const hijriDay = Number(d.date.hijri?.day);
    const marks = [];
    if (hijriDay === 1) marks.push('is-first');
    if (hijriDay >= 21) marks.push('is-ten');
    if (hijriDay === 27) marks.push('is-qadr');
    if (d.date.gregorian.date === todayDate) marks.push('is-today');
    const note = hijriDay === 27 ? t('gridQadr') : hijriDay === 1 ? t('gridFirstDay') : '';
    return html`
      <div class="calgrid__day ${marks.join(' ')}">
        <span class="calgrid__n">${esc(d.date.hijri?.day ?? '')}</span>
        <span class="calgrid__greg">${esc(d.date.gregorian.day)}/${esc(d.date.gregorian.month.number)}</span>
        <span class="calgrid__t calgrid__t--imsak"><bdi>${esc(fmtClockShort(d.timings.Imsak))}</bdi></span>
        <span class="calgrid__t calgrid__t--iftar"><bdi>${esc(fmtClockShort(d.timings.Maghrib))}</bdi></span>
        ${note ? html`<span class="sr">${esc(note)}</span>` : ''}
      </div>`;
  }).join('');

  const length = t('gridLength')
    .replace('{n}', days.length)
    .replace('{year}', first?.date.hijri?.year ?? '');

  return html`
    <div class="calgrid" role="group" aria-label="${esc(t('monthRamadan'))}">
      ${heads}${blanks}${cells}${tail}
    </div>
    <ul class="calgrid__key">
      <li><span class="calgrid__swatch calgrid__swatch--ten"></span>${esc(t('gridLastTen'))}</li>
      <li><span class="calgrid__swatch calgrid__swatch--qadr"></span>${esc(t('gridQadr'))}</li>
      <li class="calgrid__key-note">${esc(t('gridLegend'))} · <bdi>${esc(length)}</bdi></li>
    </ul>`;
}

/** In the Ramadan view the Hijri day is the one people are counting. */
function dayLabel(entry) {
  if (state.monthView !== 'ramadan') return entry.date.gregorian.date.slice(0, 2);
  const hijriDay = entry.date.hijri?.day;
  const gregorian = entry.date.gregorian.date.slice(0, 5).replace('-', '/');
  return hijriDay ? hijriDay + ' · ' + gregorian : gregorian;
}

function wireMonthTabs() {
  el('month').querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.monthView === btn.dataset.view) return;
      state.monthView = btn.dataset.view;
      state.month = null;
      renderMonth();
      loadMonth(state.city.lat, state.city.lon);
    });
  });
}

function downloadIcs() {
  const file = buildIcs({
    days: state.month,
    cityName: cityLabel(),
    keys: ICS_KEYS,
    lang: lang(),
    methodName: methodName(),
  });
  const blob = new Blob([file], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'hilal-' + cityLabel().replace(/\s+/g, '-').toLowerCase() + '.ics';
  link.click();
  URL.revokeObjectURL(url);
}

// -------------------------------------------------------------- countdown

let tick = null;

function startCountdown() {
  if (tick) clearInterval(tick);
  tick = setInterval(updateCountdown, 1000);
  updateCountdown();
}

let lastSpokenMinute = null;

function updateCountdown() {
  if (!state.timings) return;
  const events = buildEvents(state.timings.timings);
  const next = nextEvent(events, citySecondsOfDay(state.utcOffset));
  if (!next) return;

  const { h, m, s } = fmtCountdown(next.inSeconds);
  el('countdown').textContent = [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
  renderDials(events, citySecondsOfDay(state.utcOffset));
  renderStats();
  const nowMark = document.querySelector('.timeline__now');
  if (nowMark) nowMark.style.setProperty('--at', pct(citySecondsOfDay(state.utcOffset) / 60).toFixed(2) + '%');
  el('dialCaption').textContent = state.tz
    ? (lang() === 'ar' ? `القوس من الفجر إلى المغرب · ${state.tz}` : `Fajr to Maghrib · ${state.tz}`)
    : '';
  el('nextName').textContent = t(next.key) + (next.key === 'maghrib' ? ' · ' + t('iftarIs') : '');
  el('nextLabel').textContent = next.tomorrow ? t('nextUp') + ' · ' + t('tomorrow') : t('nextUp');

  // Announce once a minute rather than once a second.
  if (m !== lastSpokenMinute) {
    lastSpokenMinute = m;
    el('countdownSpoken').textContent = lang() === 'ar'
      ? `${t('remaining')} ${h} ساعة و ${m} دقيقة حتى ${t(next.key)}`
      : `${h}h ${m}m until ${t(next.key)}`;
  }

  if (next.inSeconds <= 1) setTimeout(refresh, 2000);
}

// ----------------------------------------------------------------- loading

function setBusy(busy) {
  document.body.classList.toggle('is-loading', busy);
}

async function refresh() {
  if (!state.city) return;
  setBusy(true);
  const { lat, lon } = state.city;

  state.weatherFailed = false;
  try {
    const { data: wx } = await api.weather(lat, lon, { method: state.weatherVerb });
    state.weather = wx;
    state.tz = wx.timezone;
    state.utcOffset = wx.utc_offset_seconds;
  } catch {
    state.tz = null;
    // Remember that it FAILED, so the card can say so instead of showing a
    // loading skeleton for ever — a skeleton that never resolves reads as broken.
    state.weatherFailed = true;
  }

  try {
    const { data } = await api.timings(lat, lon, {
      date: toApiDate(new Date()), method: state.method, tz: state.tz,
    });
    state.timings = data;
    state.hijri = data.date?.hijri || null;
  } catch (err) {
    const saved = readSnapshot();
    if (!saved) {
      showFatal(err);
      renderWeather();
      setBusy(false);
      stopSkeletons();
      loadPanels(lat, lon);
      return;
    }
    // Fall back to the last good answer for today rather than showing nothing.
    state.timings = saved.timings;
    state.hijri = saved.timings.date?.hijri || null;
    state.tz = state.tz || saved.tz;
    state.utcOffset = saved.utcOffset;
    el('offline').hidden = false;
  }

  renderHeader();
  renderRamadanBadge();
  renderTimes();
  renderTimesTools();
  renderWeather();
  renderTimeline();
  renderStats();
  renderCities();
  renderMethod();
  startCountdown();
  applyReminders();
  savePrefs();
  saveSnapshot();
  setBusy(false);

  // Secondary panels fill in as they arrive; none of them block the times.
  loadPanels(lat, lon);
}

/**
 * The cards that do not depend on the prayer-times answer. The verse needs no
 * AlAdhan call at all, so a failure there must never leave it blank: these run
 * even when the times could not be fetched, and each renders its own message if
 * its own request is the one that fails.
 */
function loadPanels(lat, lon) {
  loadAyah();
  loadQibla(lat, lon);
  loadMonth(lat, lon);
  loadWeek(lat, lon);
  loadRamadanStart();
}

async function loadAyah() {
  try {
    const ref = AYAT[new Date().getDate() % AYAT.length];
    const { ayah } = await api.ayahText(ref);
    state.ayah = ayah;
    state.audioUrl = null;
    renderAyah();
  } catch {
    el('ayah').innerHTML = html`<p class="muted">${esc(t('failTitle'))}</p>`;
  }
}

async function loadQibla(lat, lon) {
  try {
    const { data } = await api.qibla(lat, lon);
    state.qiblaDeg = data.direction;
    renderQibla();
  } catch {
    el('qibla').innerHTML = html`<p class="muted">${esc(t('failTitle'))}</p>`;
  }
}

async function loadMonth(lat, lon) {
  try {
    const now = new Date();
    const { data } = state.monthView === 'ramadan'
      ? await api.hijriMonth(lat, lon, {
          month: 9,
          year: ramadanYear(),
          method: state.method,
          tz: state.tz,
        })
      : await api.monthCalendar(lat, lon, {
          year: now.getFullYear(), month: now.getMonth() + 1, method: state.method, tz: state.tz,
        });
    state.month = data;
    renderMonth();
  } catch {
    el('month').innerHTML = html`<p class="muted">${esc(t('failTitle'))}</p>`;
  }
}

/**
 * The real next seven days, independent of whichever month the card is showing.
 * Near the end of a month this needs the following month too; the service
 * worker serves the repeat of the current month from cache.
 */
async function loadWeek(lat, lon) {
  const now = new Date();
  try {
    const { data } = await api.monthCalendar(lat, lon, {
      year: now.getFullYear(), month: now.getMonth() + 1, method: state.method, tz: state.tz,
    });
    let days = data.filter((d) => Number(d.date.gregorian.date.slice(0, 2)) >= now.getDate());
    if (days.length < 7) {
      const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      const more = await api.monthCalendar(lat, lon, {
        year: next.getFullYear(), month: next.getMonth() + 1, method: state.method, tz: state.tz,
      });
      days = days.concat(more.data);
    }
    state.week = days.slice(0, 7);
    renderWeek();
  } catch {
    el('week').innerHTML = html`<p class="muted">${esc(t('failTitle'))}</p>`;
  }
}

async function loadRamadanStart() {
  if (!state.hijri) return;
  const info = ramadanInfo(state.hijri);
  if (info.inRamadan) { renderRamadanBadge(); return; }
  // Ramadan 9 of this Hijri year, or next year's if it has already passed.
  const year = Number(state.hijri.year) + (Number(state.hijri.month.number) > 9 ? 1 : 0);
  try {
    const { data } = await api.hijriToGregorian('01-09-' + year);
    const [d, m, y] = data.gregorian.date.split('-');
    state.ramadanStartISO = `${y}-${m}-${d}`;
    renderRamadanBadge();
    renderStats();
  } catch {
    // The badge stays on the plain month name.
  }
}

/** This Hijri year while Ramadan is still ahead of us, next year's once it has passed. */
function ramadanYear() {
  const year = Number(state.hijri?.year) || 1448;
  return Number(state.hijri?.month?.number) > 9 ? year + 1 : year;
}

function showFatal(err) {
  el('timesList').innerHTML = html`
    <li><div class="error">
      <strong>${esc(t('failTitle'))}</strong>
      <span class="muted">${esc(err?.message || err)}</span>
      <button class="ghost" id="retryBtn" type="button">${esc(t('failRetry'))}</button>
    </div></li>`;
  el('retryBtn')?.addEventListener('click', refresh);
}

/**
 * A loading skeleton that will never resolve reads as a broken page, which is
 * worse than an error: it tells the visitor to keep waiting for something that
 * is not coming. When the times cannot be fetched at all, say so wherever one
 * is still spinning. Panels that load independently overwrite this when their
 * own answers arrive.
 */
function stopSkeletons() {
  document.querySelectorAll('.skeleton').forEach((bone) => {
    const said = document.createElement('p');
    said.className = 'muted';
    said.textContent = t('failTitle');
    bone.replaceWith(said);
  });
}

// ------------------------------------------------------------------ search

async function runSearch(event) {
  event.preventDefault();
  const query = el('q').value.trim();
  if (!query) return;
  el('searchMsg').textContent = t('searching');
  el('results').innerHTML = '';
  try {
    const { places } = await api.geocode(query, state.geoFormat);
    if (!places.length) { el('searchMsg').textContent = t('noResults'); return; }
    el('searchMsg').textContent = '';
    el('results').innerHTML = places.map((p, i) => html`
      <li><button type="button" data-i="${i}">${esc(p.label)}</button></li>`).join('');
    el('results').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const place = places[Number(btn.dataset.i)];
        state.city = {
          name: { en: place.label.split(',')[0], ar: place.label.split('،')[0] },
          label: place.label,
          lat: place.lat,
          lon: place.lon,
        };
        el('results').innerHTML = '';
        el('q').value = '';
        refresh();
      });
    });
  } catch (err) {
    el('searchMsg').textContent = (err?.message || t('failTitle'));
  }
}

function useMyLocation() {
  if (!navigator.geolocation) { el('searchMsg').textContent = t('locationDenied'); return; }
  el('searchMsg').textContent = t('locating');
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      state.city = {
        name: { en: 'My location', ar: 'موقعي' },
        label: coords.latitude.toFixed(3) + ', ' + coords.longitude.toFixed(3),
        lat: coords.latitude,
        lon: coords.longitude,
      };
      el('searchMsg').textContent = '';
      refresh();
    },
    () => { el('searchMsg').textContent = t('locationDenied'); },
    { timeout: 10000, maximumAge: 300000 },
  );
}

// --------------------------------------------------------------- inspector

function renderCallList(entries) {
  el('reqs').innerHTML = entries.map((e) => html`
    <li><button type="button" data-id="${e.id}" aria-pressed="${state.selectedCall === e.id}">
      <span class="reqs__top">
        <span class="reqs__verb">${e.method}</span>
        <span class="reqs__label">${esc(e.label)}</span>
        <span class="state-${e.state}" style="margin-inline-start:auto">${e.state}</span>
      </span>
      <span class="reqs__meta">${e.status || '—'} · ${e.ms}ms · ${(e.bytes / 1024).toFixed(1)}kB${e.waited ? ' · +' + e.waited + 'ms queued' : ''}</span>
    </button></li>`).join('');

  el('reqs').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedCall = Number(btn.dataset.id);
      renderCallList(api.log);
      renderCallDetail();
    });
  });
  if (state.selectedCall) renderCallDetail();
}

function renderCallDetail() {
  const entry = api.log.find((e) => e.id === state.selectedCall);
  if (!entry) return;
  const params = entry.params.length
    ? entry.params.map(([k, v]) => html`<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')
    : html`<tr><td colspan="2" class="muted">${esc(t('apiNoParams'))}</td></tr>`;

  let switcher = '';
  if (entry.provider === 'osm') {
    switcher = html`<p class="switcher"><span>${esc(t('apiReprLabel'))}</span>
      ${api.FORMATS.map((f) => html`<button type="button" data-fmt="${f}" aria-pressed="${state.geoFormat === f}">${f}</button>`).join('')}</p>`;
  } else if (entry.provider === 'meteo') {
    switcher = html`<p class="switcher"><span>${esc(t('apiVerbLabel'))}</span>
      ${['GET', 'POST'].map((v) => html`<button type="button" data-verb="${v}" aria-pressed="${state.weatherVerb === v}">${v}</button>`).join('')}</p>`;
  }

  el('reqDetail').innerHTML = html`
    <dl class="anat">
      <div><dt>${esc(t('apiMethod'))}</dt><dd>${entry.method}</dd></div>
      <div><dt>${esc(t('apiRoot'))}</dt><dd>${esc(entry.root)}</dd></div>
      <div><dt>${esc(t('apiPath'))}</dt><dd>${esc(entry.path)}</dd></div>
      <div><dt>${esc(t('apiStatus'))}</dt><dd class="state-${entry.state}">${entry.status || entry.state}${entry.error ? ' · ' + esc(entry.error) : ''}</dd></div>
      <div><dt>${esc(t('apiType'))}</dt><dd>${esc(entry.ct)}</dd></div>
      <div><dt>${esc(t('apiSize'))}</dt><dd>${(entry.bytes / 1024).toFixed(2)} kB</dd></div>
      <div><dt>${esc(t('apiTime'))}</dt><dd>${entry.ms} ms</dd></div>
      <div><dt>${esc(t('apiParams'))}</dt><dd>${entry.params.length}</dd></div>
    </dl>
    ${entry.waited ? html`<p class="muted">${esc(t('apiThrottled'))} · +${entry.waited}ms</p>` : ''}
    <table class="ptable">
      <thead><tr><th>${esc(t('apiParams'))}</th><th></th></tr></thead>
      <tbody>${params}</tbody>
    </table>
    ${switcher}
    <div>
      <p class="muted">${esc(t('apiBody'))}</p>
      <pre class="raw">${esc(entry.body.slice(0, 4000))}${entry.body.length > 4000 ? '\n…' : ''}</pre>
    </div>`;

  el('reqDetail').querySelectorAll('[data-fmt]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      state.geoFormat = btn.dataset.fmt;
      const probe = el('q').value.trim() || cityLabel();
      try { await api.geocode(probe, state.geoFormat); } catch { /* shown in the list */ }
    });
  });
  el('reqDetail').querySelectorAll('[data-verb]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      state.weatherVerb = btn.dataset.verb;
      try {
        const { data } = await api.weather(state.city.lat, state.city.lon, { method: state.weatherVerb });
        state.weather = data;
        renderWeather();
      } catch { /* shown in the list */ }
    });
  });
}

function openInspector() {
  el('inspector').hidden = false;
  el('inspector').scrollIntoView({ behavior: 'smooth', block: 'start' });
  renderCallList(api.log);
}

// -------------------------------------------------------------------- boot

function revealCards() {
  const cards = document.querySelectorAll('.card');
  document.documentElement.classList.add('js');
  if (!('IntersectionObserver' in window)) {
    cards.forEach((card) => card.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (!entry.isIntersecting) return;
      setTimeout(() => entry.target.classList.add('in'), i * 70);
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  cards.forEach((c) => io.observe(c));
}

function chooseLang(savedLang) {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  if (fromUrl && STR[fromUrl]) return fromUrl;
  if (savedLang && STR[savedLang]) return savedLang;
  return navigator.language?.startsWith('ar') ? 'ar' : 'en';
}

function switchLang() {
  setLang(lang() === 'ar' ? 'en' : 'ar');
  applyStrings();
  fillMethods();
  fillSources();
  renderHeader();
  renderRamadanBadge();
  renderTimes();
  renderTimesTools();
  renderWeather();
  renderTimeline();
  renderStats();
  renderCities();
  renderWeek();
  renderMethod();
  renderQibla();
  if (state.ayah) renderAyah();
  if (state.month) renderMonth();
  if (state.selectedCall) renderCallDetail();
  lastSpokenMinute = null;
  updateCountdown();
  savePrefs();
  const url = new URL(location.href);
  if (lang() === 'ar') url.searchParams.set('lang', 'ar');
  else url.searchParams.delete('lang');
  history.replaceState(null, '', url);
}

function boot() {
  const savedLang = loadPrefs();
  setLang(chooseLang(savedLang));
  if (!state.city) state.city = DEFAULT_CITY;

  applyStrings();
  fillMethods();
  fillSources();
  renderTimes();
  renderTimeline();
  renderStats();
  renderCities();
  renderWeek();
  renderMethod();
  revealCards();

  el('searchForm').addEventListener('submit', runSearch);
  el('geoBtn').addEventListener('click', useMyLocation);
  el('langBtn').addEventListener('click', switchLang);
  el('method').addEventListener('change', (e) => {
    state.method = Number(e.target.value);
    refresh();
  });
  el('inspOpen').addEventListener('click', openInspector);
  el('ctaIcs').addEventListener('click', () => {
    if (state.month) downloadIcs();
    else document.querySelector('.card--month').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  const showOffline = () => { el('offline').hidden = navigator.onLine; };
  addEventListener('online', () => { showOffline(); refresh(); });
  addEventListener('offline', showOffline);
  showOffline();

  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
    el('installBtn').hidden = false;
  });
  el('installBtn').addEventListener('click', async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    el('installBtn').hidden = true;
  });

  if ('serviceWorker' in navigator) {
    addEventListener('load', () => {
      // updateViaCache:none keeps the worker script out of the HTTP cache; the zone
      // forces a 4 hour TTL on scripts, which would otherwise stall worker updates.
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {
        // Offline support is a bonus; the page works without it.
      });
    });
  }
  el('inspClose').addEventListener('click', () => { el('inspector').hidden = true; });
  api.onLog((entries) => {
    if (!el('inspector').hidden) renderCallList(entries);
  });
  if (location.hash === '#api') openInspector();

  refresh();
}

boot();
