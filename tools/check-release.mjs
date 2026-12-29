// Guard the public site and example downloads before making a tag in a clean tree.
import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { scenes } from '../src/catalog.js';
import { decodeCourses } from '../src/course.js';
const read = (path) => readFileSync(path, 'utf8');
const pkg = JSON.parse(read('package.json'));
const index = read('index.html');
assert(index.includes(`<title>知途课堂</title>`));
assert(index.includes(`知途课堂 v${pkg.version}`));
assert(!index.includes('"projectFiles":true'));
assert(!index.includes('id="boot"'));
assert(!index.includes('id="asset-'));
assert(!index.includes('近期新增'));
assert(!index.includes('载入本机教材'));
const catalog = JSON.parse(
  index.match(/<script type="application\/json" id="curriculum">(.*?)<\/script>/s)[1],
);
assert.equal(catalog.length, 550);
assert.equal(new Set([...scenes, ...catalog].map((d) => d.id)).size, 574);
const subjects = new Map();
for (const row of [...scenes, ...catalog]) subjects.set(row.subject, (subjects.get(row.subject) || 0) + 1);
assert.deepEqual(Object.fromEntries(subjects), {
  语文: 50,
  数学: 86,
  英语: 50,
  物理: 116,
  化学: 80,
  生物: 106,
  地理: 86,
});
for (const { id, code, key, thumb, sound, png, blend, scene } of catalog) {
  assert.equal(thumb, `assets/curriculum/${code}/${key}.webp`);
  assert(statSync(thumb).size > 100, id);
  assert(!png && !blend && !scene, id);
  if (sound) assert(existsSync(`assets/curriculum/${code}/${key}.voice.js`), id);
}
const assets = readdirSync('assets/curriculum', { recursive: true });
for (const [ext, n] of [
  ['.webp', 550],
  ['.glb.js', 408],
  ['.voice.js', 100],
])
  assert.equal(assets.filter((f) => f.endsWith(ext)).length, n, ext);
const offline = `知途课堂 v${pkg.version}.html`;
const checks = read('dist/SHA256.txt')
  .trim()
  .split('\n')
  .map((line) => line.split('  '));
assert.equal(checks.length, 26);
const files = new Set(
  readdirSync('dist', { recursive: true })
    .filter((f) => statSync('dist/' + f).isFile())
    .map((f) => f.replaceAll('\\', '/')),
);
files.delete('SHA256.txt');
for (const name of files) if (/^知途课堂 v[0-9.]+\.html$/.test(name) && name !== offline) files.delete(name);
for (const [sha, name] of checks) {
  assert(files.delete(name), name);
  const path = 'dist/' + name;
  assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), sha, name);
  if (!name.endsWith('.html')) continue;
  const html = read(path);
  assert(html.includes('知途课堂') && !html.includes('"projectFiles":true'), name);
  assert(!html.includes('<script src=') && !html.includes('<iframe'), name);
  if (name === offline) {
    assert.equal((html.match(/id="asset-/g) || []).length, 508);
    assert(!html.includes('assets/curriculum/zh/peach.webp'));
  }
}
assert.equal(files.size, 0, Array.from(files).join(', '));
for (const { id, title, subject } of scenes) {
  const html = read(`dist/课堂示例/${subject}-${title}.html`);
  assert(html.includes(`<title>${title} · 知途课堂</title>`));
  const [current, legacy] = ['知途课堂', '知途探境'].map(
    (name) => decodeCourses(html, `${name}-${title}-v${pkg.version}.html`, []).additions[0],
  );
  assert.equal(current.id, id);
  assert.equal(current.name, title);
  assert.deepEqual(current, legacy);
}
console.log('七科 574 件、550 张封面、508 份按需资源、24 份旧课导入和 26 份文件摘要核验通过。');
