import { browse } from './browser.mjs';
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const dir = 'checks/workbench';
mkdirSync(dir, { recursive: true });
const { b, p, errors } = await browse();
p.setDefaultTimeout(18000);
const act = (name, page = p) => page.click(`[data-act="${name}"]`);
const ready = (page = p) => page.waitForSelector('.stage[data-ready=true]', { timeout: 24000 });
const select = async (id) => {
  await p.evaluate((id) => {
    if (document.querySelector('[data-tab=mine]').getAttribute('aria-pressed') === 'true')
      document.querySelector('[data-tab=all]').click();
    (document.querySelector(`[data-id="${id}"]`) || document.querySelector(`[data-open="${id}"]`)).click();
  }, id);
  if (id.startsWith('seven-')) await ready();
  assert.equal(await p.getAttribute('.stage', 'data-model'), id);
  assert(
    await p.evaluate(
      () => !document.querySelector('iframe') && document.querySelectorAll('main .stage canvas').length === 1,
    ),
  );
};
const download = async (filename, cb) => {
  const wait = p.waitForEvent('download', { timeout: 25000 });
  await cb();
  const d = await wait,
    dest = `${dir}/${filename}`;
  await d.saveAs(dest);
  return dest;
};
const idList = [
  'seven-zh-peach',
  'seven-math-projectionBox',
  'seven-en-library',
  'seven-phy-lever',
  'seven-chem-distillation',
  'seven-bio-cellMap',
  'seven-geo-volcanoCut',
];
function monitor(page, external = false) {
  page.on('pageerror', (e) => {
    console.log(e.stack?.slice(0, 300));
    errors.push(e.message);
  });
  page.on('request', (r) => {
    if (
      /^https?:/.test(r.url()) ||
      (external && r.url().startsWith('file:') && r.resourceType() !== 'document')
    )
      errors.push('外部请求 ' + r.url().slice(0, 140));
  });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 210));
  });
}
monitor(p);
try {
  assert.equal(await p.locator('.tile').count(), 574);
  const caption = await p.innerText('.gallery .results-bar');
  assert(!/七科课堂|全部来源|知途模板|单独/.test(caption));
  await p.click('[data-heart=seven-zh-peach]');
  await p.click('[data-heart=earth]');
  await p.click('[data-group=hearts]');
  assert.equal(await p.locator('.tile').count(), 2);
  await p.click('[data-group=all]');
  await act('samples');
  assert.equal(await p.locator('[data-sample]').count(), 7);
  await act('close');
  for (const key of ['seven-zh-peach', 'seven-en-library', 'seven-chem-distillation']) {
    await act('samples');
    await p.click(`[data-sample="${key}"]`);
    await ready();
    for (let step = 1; step <= 4; step++) {
      assert.equal(await p.innerText('.stepbar strong'), step + ' / 4');
      await act('answer');
      await p.click('.hint summary');
      assert(await p.isVisible('.hint p'));
      await act('close');
      if (step < 4) {
        await act('nextStep');
        await ready();
      }
    }
    await act('shelf');
  }
  console.log('七科示范课、跨科收藏、分步讲解通过');
  const save = async (name) => {
    await act('save');
    await p.fill('#savename input', name);
    await p.click('#savename .primary');
  };
  await select('earth');
  await save('四季 · 保留旧课件');
  for (const [i, id] of idList.entries()) {
    console.log('检查', id);
    await select(id);
    await act('params');
    await ready();
    await act('materials');
    await p.waitForFunction(() => document.querySelector('.lesson-figure')?.naturalWidth > 0);
    assert.equal(await p.locator('.lesson-files a[download]').count(), 1);
    const route = p.url();
    await p.click('[data-original]');
    await p.waitForFunction(() => document.querySelector('.original-figure img')?.naturalWidth === 1280);
    assert.equal(p.url(), route);
    await p.click('[data-back-to-notes]');
    if (id === 'seven-chem-distillation') {
      const link = p.locator('.lesson-files a[download]');
      const source = await link.evaluate((el) => el.href);
      const dest = await download('distillation.blend', () => link.click());
      assert(readFileSync(dest).equals(readFileSync(new URL(source))));
      assert.equal(p.url(), route);
      console.log('在工作台查看原图、下载 Blender 工程通过，工程文件与项目原件逐字节一致');
    }
    await act('close');
    const speech = id.includes('-zh-') || id.includes('-en-');
    if (speech) {
      await p.click('[data-line="1"]');
      await p.waitForFunction(() => document.querySelector('main').reader?.playhead()?.[1] > 0.01);
      await act('play');
      await p.click('[data-preset="1"]');
      await p.click('[data-reveal]');
      assert(await p.isVisible('[data-reveal]'));
      await p.click('[data-loop]');
      assert.equal(await p.getAttribute('[data-loop]', 'aria-pressed'), 'true');
    } else {
      await act('freeze');
      await p.click('[data-preset="1"]');
      assert((await p.locator('.readings .prior').count()) > 0);
    }
    await act('undo');
    await ready();
    await act('redo');
    await ready();
    await act('in');
    await p.waitForTimeout(140);
    if (id.includes('projectionBox')) {
      await p.click('[data-inspect]');
      assert.equal(await p.getAttribute('[data-inspect]', 'aria-pressed'), 'true');
      const png = await download('projection.png', () => act('png'));
      const buffer = readFileSync(png);
      assert.equal(Math.max(buffer.readUInt32BE(16), buffer.readUInt32BE(20)), 3000);
    }
    await act('arrange');
    if (await p.locator('[data-copy]').count()) await p.click('[data-copy]');
    const steps = await p.locator('[data-recall]').count();
    assert(steps >= 2);
    await act('close');
    await save(`课堂 ${i} ${id}`);
    await p.screenshot({ path: `${dir}/${id}.png` });
    const file = await download(id + '.html', async () => {
      await act('export');
      await p.click('[data-whole]');
    });
    assert(statSync(file).size < 12 * 1024 * 1024);
    const page = await p.context().newPage();
    page.setDefaultTimeout(16000);
    monitor(page, true);
    await page.goto(pathToFileURL(file).href);
    await ready(page);
    assert.equal(await page.getAttribute('.stage', 'data-model'), id);
    assert.equal(await page.innerText('.stepbar strong'), '1 / ' + steps);
    if (id.includes('projectionBox'))
      assert.equal(await page.getAttribute('[data-inspect]', 'aria-pressed'), 'false');
    assert.equal(await page.locator('iframe,script[src]').count(), 0);
    assert.equal(
      await page.evaluate(() => JSON.parse(document.getElementById('curriculum').textContent).length),
      1,
    );
    assert.equal(await page.textContent('#credits'), await p.textContent('#credits'));
    await act('nextStep', page);
    await ready(page);
    assert.equal(await page.innerText('.stepbar strong'), '2 / ' + steps);
    if (speech) {
      await act('play', page);
      await page.waitForFunction(() => document.querySelector('main').reader?.playhead()?.[1] > 0.01);
      await act('play', page);
    }
    await act('present', page);
    await act('quiz', page);
    await page.click('[data-choice="0"]');
    assert(await page.isVisible('.quiz-feedback'));
    await act('close', page);
    await page.close();
    console.log('整课离线回放', id, steps + '步', Math.ceil(statSync(file).size / 1024) + ' KiB');
  }
  await act('shelf');
  await p.click('[data-group=mine]');
  assert.equal(await p.locator('.tile').count(), 8);
  const file = await download('mixed.json', () => act('backup'));
  const backup = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(backup.courses.length, 8);
  assert.equal(backup.courses.find((r) => r.id.includes('projectionBox')).isolated, true);
  for (const item of backup.courses) assert.equal(item.zoom, item.id === 'earth' ? 1 : 1.18);
  const clean = await b.newContext({ offline: true, viewport: { width: 1440, height: 900 } });
  const page = await clean.newPage();
  monitor(page);
  page.setDefaultTimeout(16000);
  await page.goto(pathToFileURL('index.html').href);
  await page.click('[data-group=mine]');
  const restore = async (path) => {
    const wait = page.waitForEvent('filechooser');
    await act('restore', page);
    await (await wait).setFiles(path);
  };
  await restore(file);
  await page.click('#confirm-import');
  assert.equal(await page.locator('.tile').count(), 8);
  await restore(file);
  await page.waitForSelector('#dialog[open]');
  assert.equal(await page.innerText('#dialog h2'), '没有新课件');
  await act('close', page);
  await restore(`${dir}/seven-en-library.html`);
  await page.click('#confirm-import');
  assert.equal(await page.locator('.tile').count(), 9);
  await page.click('[data-open=seven-math-projectionBox]');
  await ready(page);
  assert.equal(await page.getAttribute('[data-inspect]', 'aria-pressed'), 'true');
  await page.reload();
  await ready(page);
  assert.equal(await page.getAttribute('[data-inspect]', 'aria-pressed'), 'true');
  await clean.close();
  assert.deepEqual(errors, []);
  console.log('已验证 7 科单课导出、朗读、PNG、练习、8 份混合备份、跨浏览器恢复和去重');
} catch (e) {
  await p.screenshot({ path: `${dir}/failed.png` });
  throw e;
} finally {
  await b.close();
}
