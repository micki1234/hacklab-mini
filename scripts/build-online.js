import { cpSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { challenges } from '../server/flags.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
mkdirSync(dist, { recursive: true });
// Publish only browser assets. Server code, local databases and docs stay private.
cpSync(join(root, 'public'), dist, { recursive: true });
writeFileSync(join(dist, 'js/edition.js'), 'export const isSimulated = true;\n');
for (const name of ['index.html', 'challenges.html', 'lab.html']) {
  let html = readFileSync(join(dist, name), 'utf8');
  html = html.replaceAll('Local training only', 'Online simulation')
    .replaceAll('Your local sandbox', 'Your practice space')
    .replaceAll('safe, local fake shop', 'safe, simulated fake shop')
    .replaceAll('or a local request', 'or a training request')
    .replaceAll('This shop is intentionally flawed. Everything here is made up.', 'Simulated flaws. Fake data. No SQL runs against a real database.')
    .replaceAll('LIVE TRAINING APP', 'SIMULATED TRAINING APP');
  const notice = '<div class="edition-notice"><strong>Online simulation</strong><span>Practice with fake data and guided SQL examples. No real database is exposed.</span></div>';
  html = html.replace('</header>', '</header>' + notice);
  writeFileSync(join(dist, name), html);
}
function checkAssets(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) checkAssets(path);
    else {
      const content = readFileSync(path, 'utf8');
      for (const { flag } of Object.values(challenges)) {
        if (content.includes(flag)) throw new Error(`Flag leaked in browser asset: ${path}`);
      }
    }
  }
}
checkAssets(dist);
console.log('Online browser assets built. No expected flags are in dist/.');
