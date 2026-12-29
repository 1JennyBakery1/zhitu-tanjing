// Run against the public build from a private development tree. The selected file is read via
// the normal course picker. In online mode, assert that only the page itself is requested.
import { browse } from './browser.mjs';
import assert from 'node:assert/strict';
import {
  readFileSync,
  mkdirSync,
  statSync,
  copyFileSync,
  openSync,
  writeSync,
  closeSync,
  unlinkSync,
} from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';
const { version, size } = JSON.parse(readFileSync('src/approved-library.json', 'utf8'));
const [target = 'index.html', personal = `dist/知途课堂 v${version}.html`] = process.argv.slice(2);
const file = resolve(personal),
  live = target.startsWith('https://');
assert.equal(statSync(file).size, size, '请指定已核验的本机完整文件');
const dest = 'checks/import-library';
mkdirSync(dest, { recursive: true });
const { p, b, errors } = await browse(live ? 'index.html' : target);
p.setDefaultTimeout(30000);
const act = (k) => p.click(`[data-act="${k}"]`);
const tab = (g) => p.click(`[data-group="${g}"]`);
const choose = async (source) => {
  const picker = p.waitForEvent('filechooser');
  await act('restore');
  await (await picker).setFiles(source);
  await p.waitForSelector('dialog[open]');
};
const count = async (n) =>
  p.waitForFunction((n) => document.querySelectorAll('.tile').length === n, n, { timeout: 60000 });
const load = async () => {
  await tab('mine');
  await choose(file);
  await p.click('#install-library');
  await count(574);
  assert.equal(await p.locator('iframe,[data-source],script[src]').count(), 0);
  assert.equal(await p.title(), '知途课堂');
  assert(await p.evaluate(() => globalThis.zhituLibrary.active));
};
try {
  if (live) {
    await p.context().setOffline(false);
    await p.goto(target, { timeout: 90000 });
  }
  const address = p.url();
  const network = [];
  p.context().on('request', (r) => {
    if (
      /^https?:/.test(r.url()) &&
      (r.method() !== 'GET' ||
        r.resourceType() !== 'document' ||
        r.url().split('#')[0] !== address.split('#')[0])
    )
      network.push(r.url().slice(0, 180));
  });
  await count(24);
  assert.equal(await p.title(), '知途课堂');
  assert.equal(await p.innerText('h1'), '知途课堂');
  assert.equal(await p.locator('#curriculum').count(), 0);
  const topics = await p
    .locator('[data-topic] option')
    .evaluateAll((opts) => opts.map((o) => o.value).filter(Boolean));
  let total = 0;
  for (const t of topics) {
    await p.selectOption('[data-topic]', t);
    total += await p.locator('.tile').count();
  }
  assert.equal(total, 24);
  await tab('all');
  await p.click('[data-heart=earth]');
  await tab('mine');
  await choose(file);
  await act('close');
  assert.equal(await p.locator('#curriculum').count(), 0);
  if (!live) {
    const damaged = join(dest, `damaged-${process.pid}.html`);
    copyFileSync(file, damaged);
    try {
      const fd = openSync(damaged, 'r+');
      writeSync(fd, Buffer.from('XXX'), 0, 3, 0);
      closeSync(fd);
      await choose(damaged);
      await p.click('#install-library');
      await p.waitForSelector('dialog[open] :text("校验未通过")');
      await act('close');
      assert.equal(await p.locator('#curriculum').count(), 0);
    } finally {
      unlinkSync(damaged);
    }
  }
  console.log('内置 24 件专题筛选、取消导入' + (live ? '' : '、文件完整性校验') + '通过');
  await load();
  assert.equal(p.url(), address);
  await p.click('[data-heart=seven-zh-peach]');
  await p.reload({ timeout: 60000 });
  await count(574);
  await tab('hearts');
  await count(2);
  await tab('all');
  await count(574);
  if (live) await p.context().setOffline(true);
  await p.mouse.move(0, 0);
  await p.screenshot({ path: join(dest, live ? 'live-attached.png' : 'attached.png') });
  await p.click('[data-open=earth]');
  await p.evaluate(() => (window.canvas = document.querySelector('.stage canvas')));
  for (const part of [
    'math-projectionBox',
    'phy-lever',
    'chem-distillation',
    'geo-volcanoCut',
    'bio-cellMap',
    'zh-peach',
    'en-library',
  ]) {
    const id = 'seven-' + part;
    await p.evaluate((id) => document.querySelector(`[data-id="${id}"]`).click(), id);
    await p.waitForSelector('.stage[data-ready=true]');
    assert.equal(await p.getAttribute('.stage', 'data-model'), id);
    assert(await p.evaluate(() => window.canvas === document.querySelector('.stage canvas')));
    if (/^(zh|en)/.test(part)) {
      await p.click('[data-line="0"]');
      await p.waitForFunction(() => document.querySelector('main').reader?.playhead()?.[1] > 0);
      await act('play');
    }
    await act('quiz');
    await p.click('[data-choice="0"]');
    assert(await p.isVisible('.quiz-feedback'));
    await act('close');
  }
  await act('save');
  await p.fill('#savename input', '英语试讲');
  await p.click('#savename .primary');
  const waiting = p.waitForEvent('download');
  await act('export');
  const item = await waiting;
  assert(item.suggestedFilename().startsWith('知途课堂-'));
  const exported = join(dest, '英语.html');
  await item.saveAs(exported);
  const lesson = await p.context().newPage();
  lesson.on('pageerror', (e) => errors.push(e.message));
  await lesson.goto(pathToFileURL(exported).href, { timeout: 40000 });
  await lesson.waitForSelector('.stage[data-ready=true]');
  assert.equal(await lesson.getAttribute('.stage', 'data-model'), 'seven-en-library');
  assert((await lesson.title()).endsWith(' · 知途课堂'));
  assert.equal(await lesson.locator('#boot,iframe,script[src]').count(), 0);
  await lesson.close();
  await act('shelf');
  await count(574);
  if (live) await p.context().setOffline(false);
  assert.deepEqual(network, []);
  console.log('本机教材载入、刷新、七科同画布、听读答题、单课断网重开通过，未发出教材请求');
  await act('help');
  await act('forgetLibrary');
  await p.click('#remove-library');
  await count(24);
  await p.click('[data-heart=moon]');
  await tab('hearts');
  await count(2);
  await load();
  await tab('hearts');
  await count(3);
  await tab('mine');
  await count(1);
  assert.equal(await p.innerText('.caption b'), '英语试讲');
  assert.deepEqual(network, []);
  assert.deepEqual(errors, []);
  console.log('移除缓存、内置教具收藏、重新载入、已保存课件及收藏恢复通过');
} finally {
  await b.close();
}
