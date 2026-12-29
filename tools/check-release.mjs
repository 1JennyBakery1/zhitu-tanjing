// Guard the public site and example downloads before making a tag in a clean tree.
import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { scenes } from '../src/catalog.js';
import { decodeCourses } from '../src/course.js';
const read = (path) => readFileSync(path, 'utf8');
const pkg = JSON.parse(read('package.json'));
const approved = JSON.parse(read('src/approved-library.json'));
const index = read('index.html');
for (const directory of ['src/seven', 'assets/curriculum', '七科课堂'])
  assert(!existsSync(directory), `请在不含本机教材的干净副本中发布，检测到 ${directory}`);
assert.equal(pkg.name, 'zhitu-ketang');
assert.equal(pkg.version, approved.version);
assert(index.includes(`<title>知途课堂</title>`));
assert(index.includes('<script id="boot">') && index.includes(approved.sha256));
assert.equal(index, read(`dist/知途课堂 v${pkg.version}.html`));
assert.equal(scenes.length, 24);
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
for (const [sha, name] of checks) {
  assert(files.delete(name), name);
  const path = 'dist/' + name;
  assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), sha, name);
  if (!name.endsWith('.html')) continue;
  const html = read(path);
  assert(html.includes('知途课堂') && !html.includes('知途探境'), name);
  for (const marker of [
    '<script id="definitions-',
    '"projectFiles":true',
    'id="resource-index"',
    'id="curriculum">[{',
    'id="asset-',
    '个人自用与非商业教学许可 1.0',
    '<iframe',
    'data:audio/mpeg',
    '<script src=',
  ])
    assert(!html.includes(marker), `${name} 含非公开内容或外部依赖 ${marker}`);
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
console.log('公开文件核验通过。新旧文件名识别一致，内置 24 份单课可导入，26 份文件摘要匹配。');
