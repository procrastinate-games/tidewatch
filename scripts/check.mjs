// What can be checked before publishing without a browser. The platform runs this as `npm test`.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const LIMIT = 25 * 1024 * 1024; // the host refuses a larger file
const problems = [];
const need = (ok, problem) => ok || problems.push(problem);
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const files = (folder) => readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
  entry.isDirectory() ? files(join(folder, entry.name)) : [join(folder, entry.name)]);

for (const name of ['index.html', 'index.js', 'index.wasm.gz', 'index.pck', 'wasm-gz.js', 'version.json', 'licenses.txt']) {
  need(existsSync(join('game', name)), `game/${name} is missing: export the Godot project`);
}
for (const path of [...files('game'), ...files('public')]) {
  need(statSync(path).size <= LIMIT, `${path} is larger than 25 MiB`);
  need(!path.endsWith('.wasm'), `${path}: publish the engine gzipped, as the export script does`);
}
const manifest = read('public/game.json');
const { name, version } = read('package.json');
if (existsSync('game/index.html')) {
  const html = readFileSync('game/index.html', 'utf8');
  need(html.indexOf('wasm-gz.js') >= 0 && html.indexOf('wasm-gz.js') < html.indexOf('"index.js"'),
    'index.html must load wasm-gz.js before index.js');
  // Without an icon link the browser asks for /favicon.ico, and the smoke test fails on the 404.
  need(/<link[^>]+rel="icon"/.test(html), 'index.html has no icon link');
}
if (existsSync('game/version.json')) {
  const built = read('game/version.json').version;
  need(built === version, `the build is version "${built}" and package.json says "${version}"`);
}
if (manifest.status !== 'draft') {
  need(manifest.slug === name, 'the slug, the package name and the repository name must match');
  need(existsSync('public/cover.webp'), 'public/cover.webp (960 x 600) is missing');
  need(readFileSync('README.md', 'utf8').includes('https://procrastinate.games/'),
    'README.md must link to https://procrastinate.games/');
  need(readFileSync('CHANGELOG.md', 'utf8').includes(`## ${version}`),
    `CHANGELOG.md has no entry for ${version}`);
}
if (problems.length) {
  console.error(problems.map((problem) => `✗ ${problem}`).join('\n'));
  process.exit(1);
}
console.log(`✓ the build of ${name} ${version} is ready to publish (status: ${manifest.status})`);
