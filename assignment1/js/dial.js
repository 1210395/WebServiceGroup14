/**
 * The day dial: one ring showing where the city stands in its own day.
 *
 * The brass arc spans Fajr to Maghrib — the fasting day. Ticks mark each
 * prayer, and the hand sits at the current minute. It is the mark in the
 * header and the centrepiece of the hero, drawn from the same data as the
 * table, so it is never decorative.
 */

const TAU = Math.PI * 2;

/** Midnight at the top, clockwise, so the dial reads like a clock face. */
const angleFor = (minutes) => (minutes / 1440) * TAU - Math.PI / 2;

const pointOn = (cx, cy, r, minutes) => {
  const a = angleFor(minutes);
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

const fmt = (n) => Number(n.toFixed(2));

/** SVG arc path between two points on the same circle. */
function arcPath(cx, cy, r, fromMinutes, toMinutes) {
  const [x1, y1] = pointOn(cx, cy, r, fromMinutes);
  const [x2, y2] = pointOn(cx, cy, r, toMinutes);
  const large = (toMinutes - fromMinutes + 1440) % 1440 > 720 ? 1 : 0;
  return `M${fmt(x1)} ${fmt(y1)}A${r} ${r} 0 ${large} 1 ${fmt(x2)} ${fmt(y2)}`;
}

/**
 * @param {object} o
 * @param {Array}  o.events  from buildEvents()
 * @param {number} o.secondsOfDay  where the city's day stands
 * @param {number} o.size  viewBox size
 * @param {boolean} o.compact  header version: no ticks, no hand cap
 */
export function dialSvg({ events = [], secondsOfDay = 0, size = 64, compact = false }) {
  const c = size / 2;
  const r = c - (compact ? 5 : 10);
  const nowMinutes = secondsOfDay / 60;

  const fajr = events.find((e) => e.key === 'fajr');
  const maghrib = events.find((e) => e.key === 'maghrib');

  const parts = [
    `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="${compact ? 3 : 1.5}"/>`,
  ];

  if (fajr && maghrib) {
    parts.push(
      `<path d="${arcPath(c, c, r, fajr.minutes, maghrib.minutes)}" fill="none" stroke="currentColor"` +
      ` stroke-width="${compact ? 3 : 3.5}" stroke-linecap="round" class="dial__fast"/>`,
    );
  }

  if (!compact) {
    for (const e of events) {
      if (e.key === 'sunrise') continue;
      const [ix, iy] = pointOn(c, c, r - 5.5, e.minutes);
      const [ox, oy] = pointOn(c, c, r + 5.5, e.minutes);
      parts.push(
        `<line x1="${fmt(ix)}" y1="${fmt(iy)}" x2="${fmt(ox)}" y2="${fmt(oy)}"` +
        ` stroke="currentColor" stroke-opacity="0.5" stroke-width="1" class="dial__tick"/>`,
      );
    }
    const [hx, hy] = pointOn(c, c, r - 11, nowMinutes);
    parts.push(
      `<line x1="${c}" y1="${c}" x2="${fmt(hx)}" y2="${fmt(hy)}" stroke="currentColor"` +
      ` stroke-width="1.5" stroke-linecap="round" class="dial__hand"/>`,
      `<circle cx="${c}" cy="${c}" r="2" fill="currentColor"/>`,
    );
  }

  const [nx, ny] = pointOn(c, c, r, nowMinutes);
  parts.push(`<circle cx="${fmt(nx)}" cy="${fmt(ny)}" r="${compact ? 4 : 3.5}" fill="currentColor" class="dial__now"/>`);

  return `<svg viewBox="0 0 ${size} ${size}" fill="none" aria-hidden="true">${parts.join('')}</svg>`;
}

/** Static version for the favicon and the header before data arrives. */
export function dialPlaceholder(size = 64, compact = false) {
  return dialSvg({
    events: [{ key: 'fajr', minutes: 300 }, { key: 'maghrib', minutes: 1020 }],
    secondsOfDay: 14 * 3600,
    size,
    compact,
  });
}
