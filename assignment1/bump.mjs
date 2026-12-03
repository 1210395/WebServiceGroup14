// Bumps every ?v=N in the pages and in app.js's imports. Run it before
// committing any change to the stylesheet or the scripts, or returning visitors
// get new HTML running the old modules out of their cache.
//   node bump.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const FILES = ['index.html', 'privacy.html', '404.html', 'js/app.js', 'sw.js', 'styles.css'];
const VERSION = /\?v=(\d+)/g;

let next = 0;
for (const file of FILES) {
  for (const [, n] of readFileSync(file, 'utf8').matchAll(VERSION)) {
    next = Math.max(next, Number(n) + 1);
  }
}
if (!next) {
  console.error('no ?v= markers found — nothing to bump');
  process.exit(1);
}

for (const file of FILES) {
  const before = readFileSync(file, 'utf8');
  // sw.js also names its caches after the version, so old caches get dropped.
  const after = before
    .replace(VERSION, '?v=' + next)
    .replace(/const VERSION = 'v\d+'/, "const VERSION = 'v" + next + "'");
  if (after !== before) {
    writeFileSync(file, after);
    console.log(file, '->', (before.match(VERSION) || []).length, 'markers at v=' + next);
  }
}
