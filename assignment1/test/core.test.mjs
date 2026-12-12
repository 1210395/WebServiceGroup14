// Run: node test/core.test.mjs      (no framework, no install)
import assert from 'node:assert/strict';
import {
  toMinutes, citySecondsOfDay, buildEvents, nextEvent, currentEvent,
  fmtClock, fmtClockShort, fmtCountdown, ramadanInfo, daysBetweenISO, hourIndexAt,
  minutesToHHMM, weekdayIndex,
} from '../js/clock.js';
import { buildIcs, escapeText, fold, localDateTime } from '../js/ics.js';

// Shaped like a real AlAdhan response, decorations and all.
const TIMINGS = {
  Imsak: '04:43', Fajr: '04:53', Sunrise: '06:22 (EET)', Dhuhr: '11:36',
  Asr: '14:17', Maghrib: '16:35', Isha: '17:52',
};

// 1. Time parsing survives the provider's decorations and rejects nonsense.
assert.equal(toMinutes('04:43'), 283);
assert.equal(toMinutes('06:22 (EET)'), 382);
assert.equal(toMinutes('--'), null);
assert.equal(toMinutes('99:99'), null);
assert.equal(minutesToHHMM(382), '06:22');

// 2. 2026-12-02T12:00:00Z at +02:00 is 14:00 in the city, not 12:00.
const noon = Date.parse('2026-12-02T12:00:00Z');
assert.equal(citySecondsOfDay(7200, noon), 14 * 3600);
assert.equal(citySecondsOfDay(0, noon), 12 * 3600);
assert.equal(citySecondsOfDay(-21600, noon), 6 * 3600, 'negative offsets wrap correctly');

// 3. Events come back ordered, and only the ones the provider sent.
const events = buildEvents(TIMINGS);
assert.deepEqual(events.map((e) => e.key), ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'], 'Imsak is sent but not shown');
assert.deepEqual(buildEvents({ Fajr: '04:53', Maghrib: '16:35' }).map((e) => e.key), ['fajr', 'maghrib']);

// 4. Mid-afternoon, the next event is Maghrib.
{
  const at = 15 * 3600; // 15:00 city time
  const n = nextEvent(events, at);
  assert.equal(n.key, 'maghrib');
  assert.equal(n.tomorrow, false);
  assert.equal(n.inSeconds, 95 * 60, '16:35 is 95 minutes after 15:00');
  assert.equal(currentEvent(events, at).key, 'asr');
}

// 5. After the last event it rolls to tomorrow instead of returning nothing.
{
  const n = nextEvent(events, 23 * 3600 + 59 * 60);
  assert.equal(n.key, 'fajr');
  assert.equal(n.tomorrow, true);
  assert.ok(n.inSeconds > 0 && n.inSeconds < 86400, 'countdown stays inside one day');
}

// 6. Same instant, two cities: someone in Ramallah (+2) checking Dubai (+4)
//    must get Dubai's answer on Dubai's clock.
{
  const instant = Date.parse('2026-12-02T14:00:00Z'); // 16:00 in Ramallah, 18:00 in Dubai
  const inRamallah = nextEvent(events, citySecondsOfDay(7200, instant));
  const inDubai = nextEvent(events, citySecondsOfDay(14400, instant));
  assert.equal(inRamallah.key, 'maghrib', 'Ramallah is still before Maghrib');
  assert.equal(inRamallah.tomorrow, false);
  // 18:00 in Dubai is past Isha, so its countdown rolls to tomorrow.
  assert.equal(inDubai.key, 'fajr');
  assert.equal(inDubai.tomorrow, true);
  assert.ok(inDubai.inSeconds > inRamallah.inSeconds);
}

// 7. Clock formatting, including the midnight and noon edges.
assert.equal(fmtClock('00:30'), '12:30 AM');
assert.equal(fmtClock('12:00'), '12:00 PM');
assert.equal(fmtClock('16:35'), '4:35 PM');
assert.equal(fmtClock('16:35', 'ar'), '4:35 م');
assert.deepEqual(fmtCountdown(3725), { h: 1, m: 2, s: 5 });
assert.deepEqual(fmtCountdown(-5), { h: 0, m: 0, s: 0 }, 'never counts below zero');

// 8. Ramadan detection keys off the Hijri month, not a guessed date.
assert.deepEqual(ramadanInfo({ month: { number: 9 }, day: '12' }), { inRamadan: true, day: 12 });
assert.deepEqual(ramadanInfo({ month: { number: 6 }, day: '22' }), { inRamadan: false, day: null });
assert.equal(daysBetweenISO('2026-12-02', '2027-02-08'), 68);
assert.equal(daysBetweenISO('2026-12-02', '2026-12-02'), 0);

// 9. The weather hour is the hour Maghrib falls in.
{
  const times = ['2026-12-02T15:00', '2026-12-02T16:00', '2026-12-02T17:00'];
  assert.equal(hourIndexAt(times, '2026-12-02', toMinutes('16:35')), 1);
  assert.equal(hourIndexAt(times, '2026-12-02', null), -1);
}

// 10. iCalendar: escaping, folding and floating times.
assert.equal(escapeText('a,b;c\\d\ne'), 'a\\,b\\;c\\\\d\\ne');
{
  const long = 'SUMMARY:' + 'رام الله والبيرة وبيتونيا '.repeat(6);
  const folded = fold(long);
  const enc = new TextEncoder();
  for (const line of folded.split('\r\n')) {
    assert.ok(enc.encode(line).length <= 75, 'folded line fits 75 octets: ' + enc.encode(line).length);
  }
  assert.ok(folded.split('\r\n').slice(1).every((l) => l.startsWith(' ')), 'continuations are indented');
}
assert.equal(localDateTime('01-03-2027', '05:16'), '20270301T051600');
assert.equal(localDateTime('bad', '05:16'), null);

// 11. A whole-month file: one event per requested time per day, floating.
{
  const days = [
    { date: { gregorian: { date: '01-03-2027' } }, timings: { Imsak: '05:16', Fajr: '05:26', Maghrib: '18:20 (EET)' } },
    { date: { gregorian: { date: '02-03-2027' } }, timings: { Imsak: '05:15', Fajr: '05:25', Maghrib: '18:21' } },
    { date: { gregorian: {} }, timings: { Fajr: '05:24' } }, // malformed: must be skipped
  ];
  const ics = buildIcs({ days, cityName: 'رام الله', keys: ['fajr', 'maghrib'], lang: 'ar', methodName: 'أم القرى' });
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'), 'CRLF line endings');
  assert.ok(ics.trimEnd().endsWith('END:VCALENDAR'));
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 4, '2 days x 2 events, malformed day skipped');
  assert.ok(ics.includes('DTSTART:20270301T182000'), 'Maghrib time survives its (EET) decoration');
  assert.ok(ics.includes('DTSTART:20270301T052600'), 'the fast is written from Fajr');
  assert.ok(ics.includes('SUMMARY:بدء الصيام (الفجر)'), 'and labelled as the start of the fast');
  assert.ok(!ics.includes('DTSTART:20270301T051600'), 'nothing is written at Imsak');
  assert.ok(!/DTSTART:[0-9T]+Z/.test(ics), 'times are floating, never UTC');
  assert.throws(() => buildIcs({ days: [], cityName: 'x' }), /no events/);
}


// 12. The qibla needle counter-rotates against the phone's heading.
{
  const { needleAngle } = await import('../js/compass.js');
  const close = (a, b, why) => assert.ok(Math.abs(a - b) < 1e-6, why + ` (got ${a})`);
  assert.equal(needleAngle(157.4, null), 157.4, 'no compass: show the raw bearing');
  close(needleAngle(157.4, 0), 157.4, 'facing north: needle sits on the bearing');
  assert.equal(Math.round(needleAngle(157.4, 157.4)), 0, 'facing the qibla: needle points straight up');
  assert.equal(Math.round(needleAngle(10, 350)), 20, 'wraps past north without going negative');
  assert.ok(needleAngle(10, 350) >= 0 && needleAngle(10, 350) < 360, 'always inside one turn');

  // The card works the distance out itself; only the bearing comes from AlAdhan.
  const { distanceKm, KAABA } = await import('../js/compass.js');
  const near = (got, want, tol, why) =>
    assert.ok(Math.abs(got - want) <= tol, `${why}: got ${Math.round(got)}, wanted ~${want}`);
  near(distanceKm(31.9038, 35.2034), 1252, 15, 'Ramallah to Makkah');
  near(distanceKm(51.5074, -0.1278), 4794, 40, 'London to Makkah');
  assert.equal(Math.round(distanceKm(KAABA.lat, KAABA.lon)), 0, 'the Kaaba is no distance from itself');
  assert.ok(distanceKm(-33.87, 151.21) < 20100, 'never more than half the earth round');
}

// 13. The calendar grid: compact clocks, and the column the first day lands in.
{
  assert.equal(fmtClockShort('16:35'), '4:35', 'no meridiem in a grid cell');
  assert.equal(fmtClockShort('04:43'), '4:43');
  assert.equal(fmtClockShort('00:08'), '12:08', 'after midnight is twelve, not zero');
  assert.equal(fmtClockShort('12:00'), '12:00', 'noon is twelve, not zero');
  assert.equal(fmtClockShort('06:22 (EET)'), '6:22', 'the timezone decoration is stripped');
  assert.equal(fmtClockShort('-:-'), '--:--', 'a missing time stays missing');

  // 1 Ramadan 1448 is a Monday, so the month opens in the second column.
  assert.equal(weekdayIndex('Monday'), 1);
  assert.equal(weekdayIndex('Sunday'), 0, 'the week starts on Sunday');
  assert.equal(weekdayIndex('Saturday'), 6);
  assert.equal(weekdayIndex('Yawm al-Ithnayn'), -1, 'an unknown name must not pad the grid');
  // The renderer clamps that -1, or every cell would shift a column left.
  assert.equal(Math.max(0, weekdayIndex('nonsense')), 0);
}

console.log('core: 13 groups passed');
