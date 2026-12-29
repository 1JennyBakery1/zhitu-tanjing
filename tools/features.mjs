import { browse } from './browser.mjs';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { scenes } from '../src/catalog.js';
const dir = 'checks/features';
mkdirSync(dir, { recursive: true });
const { b, p, errors } = await browse();
const lines = [];
function pass(msg) {
  lines.push(msg);
  console.log(msg);
}
const act = (k) => p.click(`[data-act=${k}]`),
  group = (g) => p.click(`[data-group=${g}]`),
  enter = (id) => p.click(`[data-open=${id}]`),
  pref = (g) => p.click(`[data-theme-choice=${g}]`);
const value = (i) => p.inputValue('#r' + i);
const set = async (i, n) => {
  await p.fill('#v' + i, '' + n);
  await p.press('#v' + i, 'Enter');
};
const count = () => p.locator('.tile').count();
const theme = () => p.getAttribute('html', 'data-theme');
const download = async (k, name) => {
  const download = p.waitForEvent('download', { timeout: 15000 });
  await act(k);
  const d = await download;
  const path = `${dir}/${name}`;
  await d.saveAs(path);
  return path;
};
const lesson = async () =>
  JSON.parse(
    readFileSync(await download('export', 'pose.html'), 'utf8').match(/id="lesson">(.*?)<\/script>/s)[1],
  );
const shot = async (name) => {
  await p.mouse.move(1, 1);
  await p.waitForTimeout(350);
  await p.screenshot({ path: `${dir}/${name}.png` });
};
p.on('request', (r) => {
  if (/^https?:/.test(r.url())) errors.push(r.url());
});
try {
  const catalogue = await p.evaluate(() =>
    JSON.parse(document.getElementById('curriculum')?.textContent || '[]'),
  );
  const total = scenes.length + catalogue.length;
  assert.equal(await count(), total);
  assert.equal(await p.locator('[data-new]').count(), 0);
  const all = [...scenes, ...catalogue];
  const subjects = [...new Set(all.map((d) => d.subject))];
  assert.equal(await p.locator('[data-subject]').count(), subjects.length + 1);
  for (const subject of subjects) {
    await p.click(`[data-subject="${subject}"]`);
    const expected = all.filter((d) => d.subject === subject).map((d) => d.id).sort();
    const actual = await p.locator('.tile').evaluateAll((els) => els.map((el) => el.dataset.tile).sort());
    assert.deepEqual(actual, expected);
  }
  await group('all');
  assert.equal(await count(), total);
  assert.equal(await p.innerText('.result-count'), `共 ${total} 个教具`);
  pass('学科筛选与教具总数一致，每件教具只显示一次');
  await p.emulateMedia({ colorScheme: 'dark' });
  await p.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
  await pref('light');
  await p.reload();
  assert.equal(await theme(), 'light');
  await pref('system');
  assert.equal(await theme(), 'dark');
  await p.emulateMedia({ colorScheme: 'light' });
  await p.hover('[data-open=earth]');
  await p.waitForSelector('.art canvas');
  const first = await p.locator('.art canvas').screenshot();
  await p.waitForTimeout(350);
  assert(!first.equals(await p.locator('.art canvas').screenshot()));
  await p.hover('[data-open=dna]');
  await p.waitForSelector('[data-tile=dna] canvas');
  assert.equal(await p.locator('.art canvas').count(), 1);
  await p.mouse.move(1, 1);
  assert.equal(await p.locator('.art canvas').count(), 0);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.hover('[data-open=cell]');
  await p.waitForTimeout(300);
  assert.equal(await p.locator('.art canvas').count(), 0);
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  pass('系统和手动主题切换、偏好记忆、单个悬停预览与减少动效通过');
  await p.click('[data-subject=地理]');
  await p.selectOption('.grades select', '初中');
  assert.equal(
    await count(),
    [...scenes, ...catalogue].filter((d) => d.subject === '地理' && d.level === '初中').length,
  );
  await p.keyboard.press('/');
  await p.keyboard.type('DNA');
  assert.equal(await count(), 0);
  await p.click('[data-clear]');
  assert.equal(await count(), total);
  await p.fill('.finder input', '物理 单摆 周期');
  assert.equal(await p.locator('[data-open=swing]').count(), 1);
  assert.equal(await p.locator('[data-open=seven-phy-pendulum]').count(), catalogue.length ? 1 : 0);
  await p.click('[data-heart=swing]');
  await p.reload();
  await group('hearts');
  assert.equal(await count(), 1);
  await p.click('[data-heart=swing]');
  assert.equal(await count(), 0);
  await p.click('[data-clear]');
  assert.equal(await count(), total);
  pass('学段、学科、多关键词联查、收藏增删、空结果与清除筛选通过');
  // v0.1.0's storage shape had no spin and no camera target.
  await p.evaluate(() =>
    localStorage.setItem(
      'zhitu3d.v1.saves',
      JSON.stringify([
        {
          id: 'earth',
          version: '0.1.0',
          uid: 1,
          name: '旧版冬至',
          values: [270, 23.5, 40],
          layers: [true, true, true],
          rate: 1,
          playing: false,
          time: 0,
          zoom: 1,
          camera: [3, 4, 10],
        },
      ]),
    ),
  );
  await p.reload();
  await group('mine');
  await enter('earth');
  assert.equal(await value(0), '270');
  await act('params');
  await set(1, 22.4);
  assert.equal(await value(1), '22.4');
  await set(2, -42);
  assert.equal(await value(2), '-42');
  await act('undo');
  assert.equal(await value(2), '40');
  await p.keyboard.press('Control+Shift+z');
  assert.equal(await value(2), '-42');
  await act('params');
  await p.keyboard.press('Control+z');
  assert.equal(await value(1), '22.4');
  await set(2, 110);
  assert.equal(await value(2), '89');
  assert(await p.isDisabled('[data-act=redo]'));
  await set(1, 13.26);
  assert.equal(await value(1), '13.3');
  await act('params');
  await p.locator('#r0').evaluate((e) => {
    for (const v of [130, 180, 200]) {
      e.value = v;
      e.dispatchEvent(new Event('input', { bubbles: true }));
    }
    e.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await act('undo');
  assert.equal(await value(0), '90');
  await act('redo');
  assert.equal(await value(0), '200');
  await act('shelf');
  await p.reload();
  await group('recent');
  await enter('earth');
  assert.equal(await value(0), '200');
  await act('save');
  await p.fill('#savename input', '我的方案 <地球>');
  await p.click('#savename .primary');
  await act('shelf');
  await group('mine');
  assert.equal(await count(), 2);
  await p.click('[data-tile=earth] [data-del="0"]');
  await p.click('#confirm');
  assert.equal(await count(), 1);
  pass('v0.1.0 存档兼容、精确数值、越界纠正、连续拖动撤销、重做、最近使用与课件保存删除通过');
  await group('all');
  await enter('earth');
  await act('params');
  await act('library');
  assert(!(await p.isVisible('.library')));
  await act('openlib');
  await act('closetune');
  assert(!(await p.isVisible('.inspector')));
  await act('opentune');
  await p.dblclick('.stage canvas');
  await p.waitForTimeout(630);
  const zoomed = await lesson();
  assert(zoomed.zoom > 1.7);
  assert(Math.hypot(...zoomed.target) > 1);
  await p.dblclick('.stage canvas');
  await p.waitForTimeout(640);
  const restored = await lesson();
  assert(Math.abs(restored.zoom - 1) < 0.01);
  await act('spin');
  await p.waitForTimeout(450);
  const spin = await lesson();
  assert(spin.spin);
  assert(!spin.playing);
  assert(Math.abs(spin.camera[0] - restored.camera[0]) > 0.01);
  await act('spin');
  await act('home');
  await p.waitForTimeout(610);
  pass('面板折叠恢复、双击聚焦与还原、独立自动旋转和导出镜头通过');
  for (const scene of scenes) {
    await p.click(`[data-id=${scene.id}]`);
    await p.waitForTimeout(200);
    const file = await download('png', scene.id + '.png');
    const raw = readFileSync(file);
    assert.equal(Math.max(raw.readUInt32BE(16), raw.readUInt32BE(20)), 3000);
    assert.equal(raw[25], 6);
    assert(raw.length > 38000, `${scene.id} PNG is too small`);
    const check = await p.evaluate(
      async (uri) => {
        const img = new Image();
        img.src = uri;
        await img.decode();
        let c = document.createElement('canvas');
        c.width = 144;
        c.height = 100;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, 144, 100);
        let empty = 0,
          filled = 0;
        const data = ctx.getImageData(0, 0, 144, 100).data;
        for (let j = 3; j < data.length; j += 4) {
          if (data[j] === 0) empty++;
          if (data[j] > 55) filled++;
        }
        return { empty, filled };
      },
      'data:image/png;base64,' + raw.toString('base64'),
    );
    assert(check.filled > 120 && check.empty > 2500, `${scene.id} alpha invalid ${JSON.stringify(check)}`);
    for (let idx = 0; idx < scene.controls.length; idx++) {
      const [, min, max, step] = scene.controls[idx];
      const n = Number((min + step).toFixed(3));
      await set(idx, n);
      assert.equal(await value(idx), '' + n);
      await set(idx, max);
      assert.equal(await value(idx), '' + max);
    }
    await act('params');
    const overlap = await p.evaluate(() => {
      const rects = Array.from(document.querySelectorAll('.pin:not([hidden])'), (node) =>
        node.getBoundingClientRect(),
      );
      return rects.some((r, k) =>
        rects.slice(k + 1).some((o) => o.x < r.right && o.right > r.x && o.y < r.bottom && o.bottom > r.y),
      );
    });
    assert(!overlap, scene.id + ' label collision');
  }
  pass('24 个教具的透明 PNG 内容、透明像素、长边 3000 像素、数值输入和默认标注互不重叠通过');
  await act('shelf');
  await group('all');
  for (const [width, height] of [
    [320, 640],
    [360, 800],
    [375, 812],
    [390, 844],
    [466, 768],
    [540, 800],
    [648, 850],
    [670, 840],
    [701, 768],
    [751, 900],
    [777, 820],
    [844, 390],
    [864, 768],
    [941, 750],
    [1024, 768],
    [1051, 760],
    [1084, 775],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(80);
    const fit = await p.evaluate(() =>
      [...document.querySelectorAll('header,.gallery,.shelf-tools,.collections,.subjects,.finders')].map(
        (el) => el.scrollWidth - el.clientWidth,
      ),
    );
    if (Math.max(...fit) > 2) await shot('overflow-' + width);
    assert(Math.max(...fit) <= 2, `gallery overflow @${width} ${fit}`);
    await enter('earth');
    const edges = await p.evaluate(() =>
      [...document.querySelectorAll('header .actions, .controls,.name, .inspector .section-head')].map(
        (el) => {
          const r = el.getBoundingClientRect();
          return Math.max(-r.x, r.right - window.innerWidth, el.scrollWidth - el.clientWidth);
        },
      ),
    );
    if (Math.max(...edges) > 2) await shot('editor-overflow-' + width);
    assert(Math.max(...edges) <= 2, `editor overflow @${width} ${edges}`);
    await act('shelf');
  }
  pass('首页及工作台 21 种视口宽度检查通过');
  assert.deepEqual(errors, []);
  pass('离线运行无外部网络请求和脚本错误');
  writeFileSync('checks/features.txt', lines.join('\n') + '\n');
} finally {
  await b.close();
}
