import { browse } from './browser.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const target = process.argv[2] || 'index.html';
const live = /^https?:/.test(target);
const { p, b, errors } = await browse(live ? 'index.html' : target);
p.setDefaultTimeout(45000);
const act = (name) => p.click(`[data-act="${name}"]`);
const group = (name) => p.click(`[data-group="${name}"]`);
const { version } = JSON.parse(readFileSync('package.json'));
try {
  if (live) {
    await p.context().setOffline(false);
    await p.goto(target, { waitUntil: 'domcontentloaded', timeout: 120000 });
  }
  const ids = () => p.locator('.tile').evaluateAll((els) => els.map((el) => el.dataset.tile));
  await p.waitForSelector('[data-open=seven-zh-peach]');
  assert.equal(await p.innerText('h1'), '知途课堂');
  assert.equal(await p.innerText('header .name small'), 'v' + version);
  const all = await ids();
  assert.equal(all.length, 574);
  assert.equal(new Set(all).size, 574);
  assert.equal(await p.innerText('.result-count'), '共 574 个教具');
  assert.equal(await p.locator('#boot,[data-new],[data-source],iframe').count(), 0);
  assert.equal(await p.locator('[data-subject]').count(), 8);
  assert.equal(await p.locator('[data-topic] option').count(), 57);
  await p.waitForFunction(() =>
    [...document.querySelectorAll('.art img')].slice(0, 8).every((i) => i.naturalWidth > 0),
  );
  await p.screenshot({ path: live ? 'checks/live061.png' : 'checks/unified061.png' });
  await act('help');
  assert(!/近期新增|载入本机教材|完整教材|来源与许可/.test(await p.innerText('#content')));
  await act('close');
  await act('samples');
  assert.equal(await p.locator('[data-sample]').count(), 7);
  await act('close');
  await p.fill('.finder input', '物理 单摆 周期');
  for (const id of ['swing', 'seven-phy-pendulum']) assert((await ids()).includes(id), id);
  await group('all');
  for (const id of ['earth', 'seven-zh-peach']) await p.click(`[data-heart=${id}]`);
  await group('hearts');
  assert.equal((await ids()).length, 2);
  console.log('七科、574 件、56 个专题、7 节示范课、联合检索与收藏通过');
  await p.click('[data-open=earth]');
  await p.evaluate(() => (window.lastCanvas = document.querySelector('.stage canvas')));
  assert.deepEqual(await p.locator('[data-id]').evaluateAll((els) => els.map((el) => el.dataset.id)), all);
  for (const suffix of [
    'math-projectionBox',
    'phy-lever',
    'chem-distillation',
    'geo-volcanoCut',
    'bio-cellMap',
    'zh-peach',
    'en-library',
  ]) {
    const id = 'seven-' + suffix;
    await p.locator(`[data-id="${id}"]`).evaluate((el) => el.click());
    await p.waitForSelector(`.stage[data-ready=true][data-model="${id}"]`);
    assert(await p.evaluate(() => window.lastCanvas === document.querySelector('.stage canvas')));
    if (/^(zh|en)/.test(suffix)) {
      await p.click('[data-line="0"]');
      await p.waitForFunction(() => document.querySelector('main').reader?.playhead()?.[1] > 0);
      await act('play');
    }
    await act('quiz');
    await p.click('[data-choice="0"]');
    assert(await p.isVisible('.quiz-feedback'));
    await act('close');
    console.log(id, '通过');
  }
  await act('save');
  await p.fill('#savename input', '英语试讲');
  await p.click('#savename .primary');
  const file = p.waitForEvent('download');
  await act('export');
  const path = 'checks/061-export.html';
  await (await file).saveAs(path);
  const page = await b.newPage({ offline: true });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  await page.goto(pathToFileURL(path).href);
  await page.waitForSelector('.stage[data-ready=true][data-model="seven-en-library"]');
  assert(!readFileSync(path, 'utf8').includes('assets/curriculum/en/library.webp'));
  await page.close();
  await act('shelf');
  await p.reload({ waitUntil: 'domcontentloaded', timeout: 120000 });
  await group('hearts');
  assert.equal((await ids()).length, 2);
  await group('mine');
  // A new tile may not be painted yet because the gallery uses content-visibility: auto.
  await p.waitForFunction(() => document.querySelector('.caption b')?.innerText === '英语试讲');
  await p.click('[data-open="seven-en-library"]');
  await p.waitForSelector('.stage[data-ready=true][data-model="seven-en-library"]');
  assert.deepEqual(errors, []);
  console.log('七科共用画布、听读、答题、导出课件断网重开、刷新与存档通过');
} finally {
  await b.close();
}
