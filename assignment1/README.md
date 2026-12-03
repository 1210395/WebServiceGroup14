# Hilal — prayer times, iftar countdown and a verse for the day

COM4381 Web Services Technologies, 1st semester 2026/2027 — Project 1, Part 2.

Live: <https://ramadan.novus.ps>

## Group

| Name | Student ID |
| --- | --- |
| Jadallah Baragitha | 1210395 |
| Mohammad Sheikh  | 1221541 |
| Anas Shalabi | 1203261 |

## What it does

Pick a city and the page shows you, for that city's own clock:

- today's prayer times, with the next one highlighted and a live countdown
- the weather in the hour Maghrib falls in, so you know what iftar looks like outside
- a verse of the day in Arabic with an English translation, and the recitation
- the qibla bearing from true north
- the whole month — this one as a table, Ramadan as a weekday-aligned calendar grid
  marking the last ten nights — and a `.ics` file you can add to your phone's calendar
- reminders a set number of minutes before iftar and before suhoor ends
- a live qibla compass on phones that have a magnetometer
- it installs as an app and keeps working with no connection

Arabic and English, and the layout mirrors for Arabic rather than just swapping the words.

## The APIs

Four public REST APIs, none of which needs a key:

| API | What we use it for |
| --- | --- |
| [AlAdhan](https://aladhan.com/prayer-times-api) | `/v1/timings/{date}`, `/v1/calendar/{y}/{m}`, `/v1/qibla/{lat}/{lon}`, `/v1/hToG/{date}` |
| [Quran Cloud](https://alquran.cloud/api) | `/v1/ayah/{ref}/editions/...` for the text, `/v1/ayah/{ref}/ar.alafasy` for the audio |
| [Open-Meteo](https://open-meteo.com) | `/v1/forecast` — weather at Maghrib, and the city's UTC offset |
| [Nominatim](https://nominatim.openstreetmap.org) | `/search` — turns a typed city name into coordinates |

They chain: Nominatim gives coordinates, Open-Meteo gives the timezone for those
coordinates, and AlAdhan needs both to return correct times.

### Two things worth knowing if you touch the API code

**Always call AlAdhan by coordinates with an explicit timezone.** The city form of
the endpoint, `timingsByCity?city=Ramallah&country=Palestine`, resolves Ramallah to
`America/Chicago` and comes back 44 minutes wrong. Cross-checked against Open-Meteo's
sunset for the same day:

```
Open-Meteo sunset                                  16:34
timingsByCity (no timezone)                        17:18   <- wrong
timings/{date} + timezonestring=Asia/Hebron        16:35   <- right
```

**Nominatim allows one request per second** to anonymous clients, so `api.js` queues
its calls instead of hoping. The inspector shows the queue wait when it happens.

## Offline, reminders and the compass

`sw.js` caches the page's own files outright and serves the API answers
stale-while-revalidate, so a second visit works with the network off. Serving a stale
*day* would be worse than serving nothing, but the prayer URLs carry the date in the
path, so yesterday's answer lives under a different cache key and can never be mistaken
for today's. There is also a `hilal.lastday.v1` snapshot in `localStorage`, because the
worker has no answer cached until it has seen one and the first offline visit may come
before that.

Reminders are scheduled, not pushed — there is no server and no push subscription, so
they fire while the page is still alive in the browser. The UI says exactly that rather
than implying an alarm clock.

The compass uses `deviceorientationabsolute` where it exists and
`webkitCompassHeading` on iOS, which also needs `DeviceOrientationEvent.requestPermission()`
from inside a tap. With no magnetometer the card just shows the bearing as a number.

## Running it

No dependencies and no build step. It is plain HTML, CSS and ES modules, so it needs
to be served over HTTP (ES modules don't load from `file://`):

```sh
cd assignment1
python -m http.server 8080
# then open http://localhost:8080
```

Any static server works — `npx serve`, VS Code Live Server, whatever you have.

Tests (no framework, just `node:assert`):

```sh
node test/core.test.mjs
```

They cover the time maths and the calendar file — the parts where a bug is silent.
Including the one that matters most: checking Dubai's times from Ramallah has to count
down on *Dubai's* clock.

## Request inspector

There's a link in the footer, "Open the request inspector" (or add `#api` to the URL).
It lists every REST call the page has made with its HTTP action, root, path, query
parameters, status, content type, payload size and round trip, plus the raw response
body. Two switches in there:

- the geocoding call can be re-asked for `jsonv2`, `xml` or `geojson` — same resource,
  three representations
- the forecast call can be re-sent as `POST` instead of `GET` — same resource, same
  parameters, same answer

That panel is what we demo Part 1 from.

## Postman collection

`postman/Hilal-COM4381.postman_collection.json` is the same walkthrough as an importable
collection: eleven requests in presentation order, each one chosen to show a *different*
REST principle rather than repeat a call. Every request's description names the principle
it demonstrates. Collection variables hold Ramallah's coordinates and timezone, so changing
`lat`, `lon` and `tz` re-points the whole set at another city.

The last request, `G`, is the `timingsByCity` bug above — kept in so the wrong answer can be
put next to the right one.

## Files

```
index.html       the page
privacy.html     what the page stores and which APIs your browser talks to
styles.css
js/api.js        all network access, and the log the inspector reads
js/clock.js      time maths (no DOM, no fetch — this is what the tests hit)
js/ics.js        builds the calendar file in the browser
js/dial.js       the day dial in the header and hero
js/i18n.js       both languages
js/motion.js     pointer and reveal behaviour, all of it optional
js/notify.js     iftar and suhoor reminders
js/compass.js    live qibla heading
js/app.js        wiring
sw.js            offline cache and the reminder timers
bump.mjs         rolls every ?v= marker (see the caching note below)
postman/         the REST walkthrough as an importable collection
test/core.test.mjs
```

## Credits

Place data © OpenStreetMap contributors (ODbL). Weather by Open-Meteo (CC BY 4.0).
Prayer times by AlAdhan. Verse text and recitation by Quran Cloud.

Both photographs are of Ramadan in the Old City of Jerusalem, August 2011, by Guillaume
Paumier, used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) and credited
in the page footer. Attribution-only on purpose: a share-alike photograph would put its
own licence on anything built around it.

Times are calculated, not observed, and conventions differ between authorities — check
against your local mosque before relying on them.

## One wrinkle about caching

Cloudflare rewrites the browser cache lifetime for CSS and JS on this zone to four
hours, whatever the origin asks for. Since there is no build step to hash filenames,
the stylesheet and the scripts carry a `?v=N` query instead — in `index.html`,
`privacy.html` and on the imports at the top of `js/app.js`. Bump every `?v=` together
after a deploy that changes them, or returning visitors can run new HTML against old
JavaScript.
