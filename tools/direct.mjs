import { browse } from './browser.mjs';
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { scenes } from '../src/catalog.js';
import * as T from 'three';
const { b, p, errors } = await browse();
p.setDefaultTimeout(10000);
const log = [];
const pass = (line) => {
  log.push(line);
  console.log(line);
};
const act = (name) => p.click(`[data-act=${name}]`);
const choose = async (id) => {
  await p.click(`[data-id=${id}]`);
  await p.waitForTimeout(300);
};
const value = (i) => p.inputValue('#r' + i);
const pos = async (page, id, ...xyz) => {
  const { x, y, width, height } = await page.locator('.stage canvas').boundingBox();
  const scene = scenes.find((d) => d.id === id);
  const h = Math.max(scene.span, (6.8 * height) / width) / 2,
    w = (h * width) / height;
  const camera = new T.OrthographicCamera(-w, w, h, -h, 0.01, 200);
  camera.position
    .set(...scene.view)
    .normalize()
    .multiplyScalar(12);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const pt = new T.Vector3(...xyz).project(camera);
  return [x + ((pt.x + 1) * width) / 2, y + ((1 - pt.y) * height) / 2];
};
const drag = async (from, to) => {
  await p.mouse.move(...from);
  await p.mouse.down();
  await p.mouse.move(...to, { steps: 7 });
  await p.mouse.up();
};
mkdirSync('docs', { recursive: true });
try {
  await p.click('[data-subject=物理]');
  await p.click('[data-default]');
  await p.reload();
  const expanded = (await p.locator('#curriculum').count()) > 0;
  assert.equal(await p.locator('.tile').count(), expanded ? 116 : 6);
  assert.equal(await p.getAttribute('[data-subject=物理]', 'aria-pressed'), 'true');
  await p.click('[data-default]');
  await p.reload();
  assert.equal(await p.locator('.tile').count(), expanded ? 574 : 24);
  await p.click('[data-open=lever]');
  await p.waitForTimeout(480);
  await p.click('.hands');
  const right = await pos(p, 'lever', 1.5, -0.2, 0);
  await drag(right, await pos(p, 'lever', 2.5, -0.2, 0));
  assert.equal(await value(0), '5');
  await act('undo');
  assert.equal(await value(0), '3');
  await p.click('.hands');
  await p.mouse.click(...right);
  await p.click('[data-force="4"]');
  assert.equal(await value(1), '4');
  await p.mouse.click(...(await pos(p, 'lever', -1, -0.2, 0)));
  await p.click('[data-force="6"]');
  assert.equal(await value(2), '6');
  await p.waitForTimeout(350);
  await p.mouse.move(2, 2);
  await p.screenshot({ path: 'docs/操作钩码.png' });
  pass('默认学科记忆与取消、拖钩码改力臂、两侧点选拉力和单次撤销通过');
  await choose('section');
  await p.click('.hands');
  const y = 0.45 * (1.65 + 4 * 0.105);
  await drag(await pos(p, 'section', 0, y, 0), await pos(p, 'section', 0, 0, 0));
  assert(Math.abs(Number(await value(0))) <= 1);
  await act('undo');
  assert.equal(await value(0), '45');
  await choose('coords');
  await p.click('.hands');
  const point = await pos(p, 'coords', 0, 0, 2.14);
  await p.mouse.click(...point);
  assert.equal(await value(0), '116');
  assert.equal(await value(1), '0');
  const a = Math.PI / 6;
  await p.mouse.click(
    ...(await pos(
      p,
      'coords',
      2.14 * Math.sin(a) * Math.cos(a),
      2.14 * Math.sin(a),
      2.14 * Math.cos(a) ** 2,
    )),
  );
  assert.equal(await value(0), '146');
  assert.equal(await value(1), '30');
  await act('undo');
  assert.equal(await value(0), '116');
  assert.equal(await value(1), '0');
  pass('球截面拖至球心、经纬网表面选点及双参数一起撤销通过');
  for (const id of ['cell', 'plant', 'flower', 'leaf', 'lungs', 'dna']) {
    await choose(id);
    assert((await p.locator('button.pin:visible').count()) > 0, id);
    const pin = p.locator('button.pin:visible').first();
    const name = await pin.textContent();
    await pin.click();
    assert.equal(await p.innerText('dialog h2'), name);
    await act('close');
    if (id === 'cell' || id === 'plant') {
      await p.click('.hands');
      const center = id === 'cell' ? [-0.31, 0.13, 0.24] : [0.23, 0.02, 0.06];
      await p.mouse.click(...(await pos(p, id, ...center)));
      await p.waitForSelector('dialog[open]');
      assert.equal(await p.innerText('dialog h2'), id === 'cell' ? '细胞核' : '中央液泡');
      await act('close');
    }
  }
  pass('全部六个生物教具的结构卡片和动植物细胞的模型点选通过');
  await choose('lever');
  const event = p.waitForEvent('download');
  await act('export');
  const dest = 'checks/direct.html';
  await (await event).saveAs(dest);
  await p.goto(pathToFileURL(dest).href);
  await p.waitForSelector('.hands');
  await p.click('.hands');
  await p.mouse.click(...(await pos(p, 'lever', 1.5, -0.2, 0)));
  await p.click('[data-force="5"]');
  assert.equal(await value(1), '5');
  for (const id of ['earth', 'swing', 'flower', 'volume']) {
    await p.goto(pathToFileURL('index.html').href + '#sample-' + id);
    await p.waitForSelector('.stage[data-model=' + id + ']');
    assert.equal(await p.innerText('.stepbar strong'), '1 / 4');
  }
  assert.deepEqual(errors, []);
  pass('离线单课钩码点选和四科示范课直达链接通过');
  writeFileSync('checks/direct.txt', log.join('\n') + '\n');
} catch (e) {
  await p.screenshot({ path: 'checks/direct-error.png' });
  throw e;
} finally {
  await b.close();
}
