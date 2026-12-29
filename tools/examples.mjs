import { browse } from './browser.mjs';
import { scenes } from '../src/catalog.js';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const { b, p, errors } = await browse();
const out = 'dist/课堂示例';
mkdirSync(out, { recursive: true });
mkdirSync('docs', { recursive: true });
try {
  await p.click('[data-open=earth]');
  for (const [i, scene] of scenes.entries()) {
    await p.click(`[data-id="${scene.id}"]`);
    await p.click('[data-act=guide]');
    await p.click('[data-step="0"]');
    await p.waitForTimeout(120);
    const evt = p.waitForEvent('download');
    await p.click('[data-act=export]');
    const item = await evt;
    const dest = `${out}/${scene.subject}-${scene.title}.html`;
    await item.saveAs(dest);
    const cl = await p.context().newPage();
    cl.setDefaultTimeout(5500);
    cl.on('pageerror', (e) => errors.push(e.message));
    cl.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 200));
    });
    cl.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    await cl.goto(pathToFileURL(dest).href);
    assert.equal(await cl.locator('.stepbar strong').innerText(), '1 / 3');
    await cl.click('[data-act=nextStep]');
    assert.equal(await cl.locator('.stepbar strong').innerText(), '2 / 3');
    if (!i) {
      await cl.waitForTimeout(380);
      await cl.screenshot({ path: 'docs/示例课.png' });
    }
    await cl.click('[data-act=nextStep]');
    assert.equal(await cl.locator('.stepbar strong').innerText(), '3 / 3');
    await cl.click('[data-act=endStep]');
    await cl.close();
    console.log('离线三步示例通过', scene.title);
  }
  await p.click('[data-act=shelf]');
  await p.reload();
  await p.mouse.move(1, 1);
  await p.waitForTimeout(500);
  await p.screenshot({ path: 'docs/浅色.png' });
  await p.click('[data-theme-choice=dark]');
  await p.mouse.move(1, 1);
  await p.waitForTimeout(400);
  await p.screenshot({ path: 'docs/暗黑.png' });
  await p.click('[data-new]');
  await p.mouse.move(1, 1);
  await p.waitForTimeout(400);
  await p.screenshot({ path: 'docs/本版新增.png' });
  if (await p.locator('#curriculum').count()) {
    await p.click('[data-open=seven-chem-distillation]');
    await p.waitForSelector('.stage[data-ready=true]', { timeout: 20000 });
  } else await p.click('[data-open=interior]');
  await p.waitForFunction(() => getComputedStyle(document.querySelector('.toast')).opacity === '0');
  await p.mouse.move(1, 1);
  await p.waitForTimeout(560);
  await p.screenshot({ path: 'docs/工作台暗黑.png' });
  await p.click('[data-act=theme]');
  await p.mouse.move(1, 1);
  await p.waitForTimeout(400);
  await p.screenshot({ path: 'docs/工作台浅色.png' });
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
