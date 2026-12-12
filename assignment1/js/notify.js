/**
 * Reminders before suhoor ends and before iftar.
 *
 * These are scheduled, not pushed: there is no server and no push subscription,
 * so a reminder fires only while the browser still has the page alive (a
 * backgrounded tab usually counts, a closed one does not). The UI says so
 * rather than implying an alarm clock.
 */

const LEAD_CHOICES = [5, 10, 15, 30];

let timers = [];

export const supported = () => 'Notification' in window && 'serviceWorker' in navigator;

export const permission = () => (supported() ? Notification.permission : 'unsupported');

export async function ask() {
  if (!supported()) return 'unsupported';
  if (Notification.permission !== 'default') return Notification.permission;
  return Notification.requestPermission();
}

function clearAll() {
  timers.forEach(clearTimeout);
  timers = [];
}

/**
 * @param {object} o
 * @param {Array}  o.events       from buildEvents()
 * @param {number} o.secondsOfDay where the city's day stands
 * @param {number} o.leadMinutes  how far ahead to warn
 * @param {string} o.cityName
 * @param {string} o.lang
 * @param {function} o.label      translator for a prayer key
 */
export async function schedule({ events, secondsOfDay, leadMinutes, cityName, lang, label }) {
  clearAll();
  if (permission() !== 'granted') return 0;

  const registration = await navigator.serviceWorker.ready.catch(() => null);
  const lead = leadMinutes * 60;
  let placed = 0;

  for (const key of ['fajr', 'maghrib']) {
    const event = events.find((e) => e.key === key);
    if (!event) continue;
    const untilEvent = event.minutes * 60 - secondsOfDay;
    const untilWarning = untilEvent - lead;
    // Only today's remaining events; tomorrow's are scheduled on the next load.
    if (untilWarning <= 0 || untilWarning > 86400) continue;

    const isIftar = key === 'maghrib';
    const title = lang === 'ar'
      ? (isIftar ? 'اقترب الإفطار' : 'اقترب بدء الصيام')
      : (isIftar ? 'Iftar is close' : 'Suhoor is nearly over');
    const body = lang === 'ar'
      ? `${label(key)} بعد ${leadMinutes} دقيقة · ${cityName}`
      : `${label(key)} in ${leadMinutes} minutes · ${cityName}`;

    if (registration && registration.active) {
      registration.active.postMessage({
        type: 'remind',
        inMs: untilWarning * 1000,
        title, body, lang, tag: 'hilal-' + key,
      });
    } else {
      timers.push(setTimeout(() => new Notification(title, { body, lang }), untilWarning * 1000));
    }
    placed++;
  }
  return placed;
}

export { LEAD_CHOICES };
