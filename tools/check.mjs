import { browse } from './browser.mjs';
import { scenes, stats } from '../src/catalog.js';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
const dir = 'checks/test';
mkdirSync(dir, { recursive: true });
const { b, p, errors } = await browse(),
  log = [];
p.setDefaultTimeout(5000);
const act = (page, k) => page.locator(`[data-act="${k}"]`).first().click();
const range = async (page, i, num) => {
  await page.locator('#r' + i).evaluate((node, value) => {
    node.value = value;
    node.dispatchEvent(new Event('input', { bubbles: true }));
  }, num);
  await page.waitForTimeout(115);
};
const shot = async (page, name) => {
  await page.waitForTimeout(240);
  await page.screenshot({ path: `${dir}/${name}.png` });
};
const pass = (msg) => {
  console.log(msg);
  log.push(msg);
};
try {
  await p.click('[data-open=earth]');
  assert.deepEqual(stats('earth', [90, 23.5, 40])[1], ['白昼时长', '14.85 h']);
  assert.equal(stats('earth', [270, 23.5, 40])[1][1], '9.15 h');
  assert.equal(stats('earth', [90, 0, 87])[1][1], '12.00 h');
  assert.equal(stats('throw', [30, 18, 9.8])[0][1], stats('throw', [60, 18, 9.8])[0][1]);
  assert.equal(stats('swing', [1, 9.8, 7], 0)[1][1], '2.01 s');
  assert.equal(stats('cube', [90, 4])[2][1], '64 cm³');
  pass('数值检查通过');
  const expanded = (await p.locator('#curriculum').count()) > 0;
  assert.equal(await p.locator('.entry').count(), scenes.length + (expanded ? 550 : 0));
  await p.locator('[data-sub="生物"]').click();
  assert.equal(await p.locator('.entry').count(), expanded ? 106 : 6);
  await p.fill('.search input', '配对');
  assert.equal(await p.locator('[data-id=dna]').count(), 1);
  assert.equal(await p.locator('.entry:not([data-id^=seven-])').count(), 1);
  await p.fill('.search input', '');
  await p.locator('[data-sub="全部"]').click();
  await act(p, 'theme');
  await p.reload();
  assert.equal(await p.locator('html').getAttribute('data-theme'), 'dark');
  await act(p, 'freeze');
  await p.locator('[data-preset="270"]').click();
  assert((await p.locator('.prior').nth(1).innerText()).includes('14.85'));
  assert.ok((await p.locator('.readings').innerText()).includes('9.15 h'));
  await act(p, 'save');
  await p.locator('#savename input').fill('冬至 40°');
  await p.locator('#savename .primary').click();
  assert.equal(await p.locator('[data-saved]').count(), 1);
  await p.reload();
  await p.locator('[data-tab=mine]').click();
  await p.locator('[data-saved]').click();
  assert.equal(await p.locator('#r0').inputValue(), '270');
  assert.equal(await p.locator('.prior').count(), 3);
  await p.locator('[data-del]').click();
  await p.click('#confirm');
  await p.locator('[data-tab=all]').click();
  pass('筛选、搜索、暗色记忆、保存、重开、删除通过');
  await act(p, 'present');
  await act(p, 'opentune');
  assert(await p.locator('.inspector').isVisible());
  await act(p, 'closetune');
  await p.keyboard.press('Escape');
  assert(await p.locator('.library').isVisible());
  await act(p, 'params');
  await act(p, 'views');
  await p.click('[data-view="2"]');
  await act(p, 'home');
  await act(p, 'in');
  await act(p, 'out');
  await act(p, 'answer');
  await p.locator('details summary').click();
  await p.keyboard.press('Escape');
  await act(p, 'notes');
  await act(p, 'close');
  pass('课堂模式、视角、问答与说明通过');
  for (const [i, d] of scenes.entries()) {
    await p.click(`[data-id="${d.id}"]`);
    await p.waitForTimeout(160);
    assert.equal(await p.locator('.heading h2').innerText(), d.title);
    await act(p, 'guide');
    await p.locator('[data-step="0"]').click();
    assert(await p.locator('.stepbar').isVisible());
    await act(p, 'nextStep');
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.locator('.stepbar strong').innerText(), '3 / 3');
    await act(p, 'prevStep');
    await act(p, 'endStep');
    await act(p, 'params');
    await act(p, 'theme');
    for (let j = 0; j < d.controls.length; j++) {
      const cfg = d.controls[j];
      await range(p, j, cfg[1]);
      await range(p, j, cfg[2]);
      await range(p, j, cfg[4]);
    }
    for (let k of d.sets) await p.locator(`[data-preset="${k[1]}"]`).click();
    await p.waitForTimeout(180);
    await act(p, 'play');
    await p.waitForTimeout(290);
    await act(p, 'play');
    await act(p, 'restart');
    await act(p, 'params');
    await p.locator('[data-layer="1"]').click();
    await p.locator('.speed select').selectOption('1.5');
    if (i === 0) await act(p, 'freeze');
    await p.locator('.presets button').last().click();
    await p.waitForTimeout(140);
    const pos = await p.locator('canvas').boundingBox();
    await p.mouse.move(pos.x + pos.width / 2, pos.y + pos.height / 2);
    await p.mouse.down();
    await p.mouse.move(pos.x + pos.width / 2 + 28, pos.y + pos.height / 2 + 19, { steps: 4 });
    await p.mouse.up();
    await p.waitForTimeout(340);
    const dld = p.waitForEvent('download');
    await act(p, 'export');
    const download = await dld;
    const dest = dir + '/' + download.suggestedFilename();
    await download.saveAs(dest);
    const page = await p.context().newPage();
    page.on('pageerror', (e) => errors.push(d.id + ': ' + e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 300));
    });
    const requests = [];
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) requests.push(r.url());
    });
    page.setDefaultTimeout(4500);
    await page.goto(pathToFileURL(dest).href);
    await page.waitForTimeout(360);
    assert(await page.locator('canvas').isVisible());
    assert.equal(await page.locator('.heading h2').innerText(), d.title);
    assert.equal(await page.locator('html').getAttribute('data-theme'), i % 2 ? 'dark' : 'light');
    assert.equal(await page.locator('.speed select').inputValue(), '1.5');
    assert(!(await page.locator('.library').isVisible()));
    assert.equal(await page.locator('.readings').innerText(), await p.locator('.readings').innerText());
    if (i === 0) await shot(page, 'class-open');
    await act(page, 'present');
    assert(await page.locator('.inspector').isVisible());
    assert.equal(await page.locator('#r0').inputValue(), String(d.sets.at(-1)[1]));
    assert(!(await page.locator('[data-layer="1"]').isChecked()));
    await page.locator('.presets button').first().click();
    await act(page, 'params');
    assert.equal(await page.locator('#r0').inputValue(), String(d.sets.at(-1)[1]));
    await act(page, 'theme');
    await act(page, 'play');
    await page.waitForTimeout(170);
    await act(page, 'play');
    assert.deepEqual(requests, []);
    await page.close();
    pass(
      `${d.title} · 离线单文件 ${Math.round(statSync(dest).size / 1024)} KiB · 参数、播放、主题、重新打开通过`,
    );
  }
  await p.click('[data-id=earth]');
  await act(p, 'params');
  await act(p, 'theme');
  for (let [width, height] of [
    [1366, 768],
    [1280, 720],
    [1024, 768],
    [390, 844],
    [320, 640],
    [844, 390],
  ]) {
    await p.setViewportSize({ width, height });
    await shot(p, 'size-' + width);
    if (width < 1051) {
      await act(p, 'opentune');
      await shot(p, 'param-' + width);
      const r = await p.locator('.stage').boundingBox();
      const box = await p.locator('.inspector').boundingBox();
      assert(r.x + r.width <= box.x + 1 || r.y + r.height <= box.y + 1);
      await act(p, 'closetune');
      await act(p, 'openlib');
      await p.click('[data-id=earth]');
    }
    const fit = await p.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
      document.querySelector('.controls').getBoundingClientRect().right,
      document.querySelector('.actions').getBoundingClientRect().right,
    ]);
    console.log(width, fit);
    assert(fit[0] === fit[1] && fit[2] <= width + 1 && fit[3] <= width + 1);
  }
  assert.deepEqual(errors, []);
  pass('六种窗口尺寸检查通过，无脚本错误');
  writeFileSync('checks/regression.txt', log.join('\n') + '\n');
} finally {
  await b.close();
}
