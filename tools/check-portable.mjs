import { browse } from './browser.mjs';
import { mkdtempSync, readFileSync, copyFileSync, unlinkSync, rmdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

// Exercise a copy with no neighbouring project files and the network fully disabled.
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const folder = mkdtempSync(join(tmpdir(), 'zhitu-portable-'));
const entry = join(folder, '知途课堂.html');
const lesson = join(folder, '课件.html');
let browser;
try {
  copyFileSync(`dist/知途课堂 v${version}.html`, entry);
  const { b, p, errors } = await browse(entry);
  browser = b;
  p.setDefaultTimeout(25000);
  const act = (key) => p.click(`[data-act="${key}"]`);
  const ready = () => p.waitForSelector('.stage[data-ready="true"]');
  const external = () =>
    p.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .filter((x) => /^(file|https?):/.test(x.name))
        .map((x) => x.name.slice(0, 150)),
    );
  assert.equal(await p.locator('.tile').count(), 574);
  assert.equal(await p.locator('iframe,script[src],[data-source]').count(), 0);
  assert.equal(await p.locator('script[id^="asset-"]').count(), 508);
  assert(
    await p.evaluate(() => {
      const list = JSON.parse(document.querySelector('#curriculum').textContent);
      return (
        list.length === 550 &&
        list.every((r) => r.thumb.startsWith('data:image/webp;base64,')) &&
        !JSON.parse(document.querySelector('#media').textContent).projectFiles
      );
    }),
  );
  assert.deepEqual(await external(), []);
  await p.click('[data-open=earth]');
  await p.evaluate(() => (window.canvas = document.querySelector('.stage canvas')));
  for (const suffix of [
    'zh-peach',
    'math-projectionBox',
    'en-library',
    'phy-lever',
    'chem-distillation',
    'geo-volcanoCut',
    'bio-cellMap',
  ]) {
    const id = 'seven-' + suffix;
    await p.evaluate((id) => document.querySelector(`[data-id="${id}"]`).click(), id);
    await ready();
    assert.equal(await p.getAttribute('.stage', 'data-model'), id);
    assert(await p.evaluate(() => window.canvas === document.querySelector('.stage canvas')));
    await act('materials');
    assert.equal(await p.locator('.lesson-files a').count(), 0);
    if (suffix === 'bio-cellMap')
      assert(await p.locator('.diagram-art img').evaluate((img) => img.naturalWidth > 0));
    await act('close');
    if (suffix.startsWith('zh') || suffix.startsWith('en')) {
      await p.click('[data-line="0"]');
      await p.waitForFunction(() => document.querySelector('main').reader?.playhead()?.[1] > 0.01);
      await act('play');
    }
    await act('quiz');
    await p.click('[data-choice="0"]');
    assert(await p.isVisible('.quiz-feedback'));
    await act('close');
  }
  assert.deepEqual(await external(), []);
  const downloaded = p.waitForEvent('download');
  await act('export');
  await (await downloaded).saveAs(lesson);
  await p.goto(pathToFileURL(lesson).href);
  await ready();
  assert.equal(await p.getAttribute('.stage', 'data-model'), 'seven-bio-cellMap');
  assert.deepEqual(await external(), []);
  assert.deepEqual(errors, []);
  console.log(
    '断网单文件核验通过，574 件教具、550 张封面、508 份内嵌资源，七科切换、朗读、答题、图解和单课重开均无外部请求。',
  );
} finally {
  await browser?.close();
  for (const path of [lesson, entry]) if (existsSync(path)) unlinkSync(path);
  rmdirSync(folder);
}
