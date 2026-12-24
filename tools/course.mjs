import { browse } from './browser.mjs';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { scenes } from '../src/catalog.js';
import { lessons } from '../src/lessons.js';
import { sampleIds, sampleCourse } from '../src/samples.js';
import { backupType, decodeCourses, exampleFrame, maxSteps } from '../src/course.js';
const dir = 'checks/course';
mkdirSync(dir, { recursive: true });
mkdirSync('docs', { recursive: true });
const output = [];
const pass = (msg) => {
  output.push(msg);
  console.log(msg);
};
const pack = (courses) => JSON.stringify({ type: backupType, schema: 1, courses });
const parse = (records, old = []) => decodeCourses(pack(records), 'backup.json', old);
const records = scenes.map(({ id, title }) => ({
  id,
  name: title,
  ...exampleFrame(id, 0),
  plan: lessons[id].map(([prompt], i) => ({ prompt, frame: exampleFrame(id, i) })),
}));
assert.equal(parse(records).additions.length, 24);
assert.equal(parse(records, records).skipped, 24);
const record = records[0];
for (const change of [
  { values: [0, 0, 99] },
  { id: 'other' },
  { camera: [0, 0, 0] },
  { plan: Array(25).fill(record.plan[0]) },
  { step: 3, custom: true },
  { plan: [null] },
  { layers: [true, false, 0] },
  { rate: -1 },
]) {
  assert.throws(() => parse([record, { ...record, ...change }]));
}
const max = { ...record, plan: Array(maxSteps).fill(record.plan[0]) };
assert.equal(parse([max]).additions[0].plan.length, 24);
assert.throws(() => decodeCourses(readFileSync('index.html', 'utf8'), 'library.html', []));
pass('24 个模板的步骤格式、24 步上限、越界数据和异常文件检查通过');
const { p, b, errors } = await browse();
p.setDefaultTimeout(12000);
p.context().on('request', (r) => {
  if (/^https?:/.test(r.url())) errors.push(r.url());
});
const act = (k) => p.click(`[data-act=${k}]`);
const step = (page = p) => page.innerText('.stepbar strong');
const download = async (selector, name) => {
  const pending = p.waitForEvent('download');
  await p.click(selector);
  const file = await pending;
  const dest = dir + '/' + name;
  await file.saveAs(dest);
  return dest;
};
const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('zhitu3d.v1.saves') || '[]'));
const importAs = async (file) => {
  const pick = p.waitForEvent('filechooser');
  await act('restore');
  await (await pick).setFiles(file);
  await p.waitForSelector('dialog[open]');
};
const fromText = (name, text) => ({
  name,
  mimeType: name.endsWith('.html') ? 'text/html' : 'application/json',
  buffer: Buffer.from(text),
});
const addStep = async (prompt, hint) => {
  await act('arrange');
  await p.click('[data-record-step]');
  await p.fill('#prompt', prompt);
  await p.fill('#hint', hint);
  await p.click('.step-form .primary');
};
const shot = async (name) => {
  await p.mouse.move(1, 1);
  await p.waitForTimeout(400);
  await p.screenshot({ path: name + '.png' });
};
const verifyWidth = async (selector) =>
  assert(await p.locator(selector).evaluate((e) => e.scrollWidth <= e.clientWidth + 2), selector);
try {
  for (const id of sampleIds) {
    const course = sampleCourse(id);
    const converted = parse([{ ...course, name: id }]);
    assert.equal(converted.additions[0].plan.length, 4);
    await act('samples');
    await p.click(`[data-sample=${id}]`);
    for (let i = 0; i < 4; i++) {
      if (i > 0) await p.keyboard.press('ArrowRight');
      assert.equal(await step(), `${i + 1} / 4`);
      assert.equal(await p.textContent('.question span'), course.plan[i].prompt);
      assert.equal(Number(await p.inputValue('#r0')), course.plan[i].frame.values[0]);
      await act('answer');
      assert(!(await p.isVisible('.hint p')));
      await p.click('.hint summary');
      assert.equal(await p.textContent('.hint p'), course.plan[i].hint);
      await act('close');
    }
    if (id === 'earth') {
      await act('arrange');
      await shot('docs/步骤编排');
      await act('close');
      await act('theme');
      await act('arrange');
      await shot(dir + '/dark');
      await act('close');
      await act('theme');
    }
    await act('shelf');
  }
  pass('四科示范课的 16 个画面、参数和折叠提示逐步核对通过');
  await p.click('[data-open=cube]');
  await act('arrange');
  await p.click('[data-copy]');
  assert.equal(await p.locator('[data-recall]').count(), 3);
  await p.click('[data-rehearse]');
  await act('nextStep');
  assert.equal(await p.inputValue('#r0'), '47');
  await p.click('[data-preset="45"]');
  await act('arrange');
  await p.click('[data-edit="1"]');
  await p.check('#replace');
  await p.fill('#prompt', '观察半折');
  await p.click('.step-form .primary');
  await p.click('[data-up="1"]');
  assert(await p.isVisible('.selected [data-recall="0"]'));
  await p.click('[data-down="0"]');
  await p.click('[data-recall="1"]');
  assert.equal(await p.inputValue('#r0'), '45');
  await act('arrange');
  await p.click('[data-edit="1"]');
  await p.click('[data-remove]');
  await p.click('[data-delete]');
  assert.equal(await p.locator('[data-recall]').count(), 2);
  await act('close');
  await act('undo');
  assert.equal(await step(), '2 / 3');
  await act('redo');
  assert(!(await p.isVisible('.stepbar')));
  await act('params');
  await act('guide');
  await p.click('[data-step="2"]');
  assert.equal(await step(), '3 / 3');
  await act('mySteps');
  await p.click('[data-my-step="1"]');
  assert.equal(await step(), '2 / 2');
  pass('沿用预设、编辑和替换画面、上移下移、删除、撤销重做、重置与两套步骤切换通过');
  await p.click('[data-id=lever]');
  await act('in');
  await act('freeze');
  await p.click('[data-layer="0"]');
  const prompt = '给力臂加上 <b> 标注 & 预测方向',
    hint = '第一行\n</script><b>原样显示</b>\n' + '长'.repeat(350);
  await addStep(prompt, hint);
  assert.equal(await step(), '1 / 1');
  await act('answer');
  await p.click('.hint summary');
  assert.equal(await p.textContent('.hint p'), hint);
  assert.equal(await p.locator('.hint b').count(), 0);
  await act('close');
  await act('out');
  await act('freeze');
  await p.selectOption('.speed select', '0.5');
  await act('play');
  await act('spin');
  await addStep('第二步' + '题'.repeat(53), '');
  assert.equal(await step(), '2 / 2');
  await act('arrange');
  await p.click('[data-save-plan]');
  await p.fill('#savename input', '杠杆 <1>');
  await p.click('#savename .primary');
  const stored = (await saved())[0];
  assert.equal(stored.plan.length, 2);
  assert.equal(stored.plan[1].frame.spin, true);
  assert.equal(stored.plan[1].frame.rate, 0.5);
  assert(stored.plan[1].frame.playing);
  assert(!('plan' in stored.plan[0].frame));
  await act('export');
  const single = await download('[data-single]', 'single.html');
  assert(!readFileSync(single, 'utf8').includes('给力臂加上'));
  await act('arrange');
  const whole = await download('[data-export-plan]', 'whole.html');
  const data = decodeCourses(readFileSync(whole, 'utf8'), 'whole.html', []).additions[0];
  assert.equal(data.step, 0);
  assert.equal(data.plan.length, 2);
  assert.equal(data.zoom, 1.18);
  const c = await p.context().newPage();
  c.on('pageerror', (e) => errors.push(e.message));
  c.setDefaultTimeout(9000);
  await c.goto(pathToFileURL(whole).href);
  await c.waitForSelector('canvas');
  assert.equal(await step(c), '1 / 2');
  assert(!(await c.isVisible('[data-act=arrange]')));
  assert.equal(await c.textContent('.question span'), prompt);
  assert.equal(await c.locator('.prior').count(), 3);
  assert(!(await c.isChecked('[data-layer="0"]')));
  await c.click('.question');
  await c.click('.hint summary');
  assert.equal(await c.textContent('.hint p'), hint);
  await c.click('[data-act=close]');
  await c.keyboard.press('ArrowRight');
  assert.equal(await step(c), '2 / 2');
  assert.equal(await c.inputValue('.speed select'), '0.5');
  assert.equal(await c.getAttribute('[data-act=spin]', 'aria-pressed'), 'true');
  await c.click('[data-act=endStep]');
  await c.click('[data-act=present]');
  await c.click('[data-act=mySteps]');
  await c.click('[data-my-step="0"]');
  assert.equal(await step(c), '1 / 2');
  await c.close();
  pass('自编步骤、特殊字符、长提示、单画面与整课离线导出、读数与播放状态恢复通过');
  await act('shelf');
  await p.click('[data-group=mine]');
  await p.fill('.finder input', '给力臂加上');
  assert.equal(await p.locator('.tile').count(), 1);
  const backup = await download('[data-act=backup]', 'backup.json');
  assert.equal(JSON.parse(readFileSync(backup, 'utf8')).courses.length, 1);
  await p.evaluate(() => localStorage.removeItem('zhitu3d.v1.saves'));
  await p.reload();
  await p.click('[data-group=mine]');
  assert(await p.isDisabled('[data-act=backup]'));
  await importAs(backup);
  await act('close');
  assert.equal((await saved()).length, 0);
  await importAs(backup);
  await p.click('#confirm-import');
  assert.equal((await saved())[0].plan[0].prompt, prompt);
  await importAs(backup);
  assert.equal(await p.innerText('dialog h2'), '没有新课件');
  await act('close');
  await importAs(whole);
  await p.click('#confirm-import');
  assert.equal((await saved()).length, 2);
  const old = {
    id: 'earth',
    version: '0.3.0',
    values: [90, 23.5, 40],
    layers: [true, true, true],
    step: 0,
    rate: 1,
    time: 0,
    playing: false,
    camera: [3, 4, 10],
    zoom: 1,
  };
  const legacy = fromText(
    '旧课.html',
    `<script type="application/json" id="lesson">${JSON.stringify(old)}</script><script>throw new Error('导入时不能执行脚本')</script>`,
  );
  await importAs(legacy);
  await p.click('#confirm-import');
  assert.equal((await saved()).length, 3);
  await importAs(
    fromText(
      'same.json',
      pack([
        {
          ...stored,
          values: [...stored.values].map((v, i) =>
            i ? v : scenes.find((d) => d.id === 'lever').controls[0][1],
          ),
        },
      ]),
    ),
  );
  await p.click('#confirm-import');
  assert.equal((await saved()).length, 4);
  await importAs(fromText('bad.json', pack([record, { id: 'unknown' }])));
  assert.equal(await p.innerText('dialog h2'), '无法导入');
  await act('close');
  assert.equal((await saved()).length, 4);
  await importAs(fromText('full.json', pack([max])));
  await p.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw Error('quota');
    };
  });
  await p.click('#confirm-import');
  assert.equal(await p.innerText('dialog h2'), '无法保存');
  assert.equal((await saved()).length, 4);
  await p.reload();
  await p.click('[data-group=mine]');
  pass('备份还原、取消导入、重复跳过、同名保留、旧课导入与损坏文件和存储失败保护通过');
  await importAs(fromText('full.json', pack([max])));
  await p.click('#confirm-import');
  await p.click('[data-record="0"]');
  await act('arrange');
  assert(await p.isDisabled('[data-record-step]'));
  await act('close');
  await act('shelf');
  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [844, 390],
    [1024, 768],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await p.click('[data-group=mine]');
    await verifyWidth('.results-bar');
    await p.click('[data-group=all]');
    await verifyWidth('.results-bar');
    await act('samples');
    await p.click('[data-sample=earth]');
    if (width <= 1050) await act('opentune');
    await act('arrange');
    await verifyWidth('dialog');
    await verifyWidth('.plan-list');
    await p.click('[data-edit="1"]');
    await verifyWidth('dialog');
    await act('close');
    await act('shelf');
  }
  assert.deepEqual(errors, []);
  pass('编排与导入界面的 5 种尺寸、横竖屏模拟与全程断网检查通过');
  writeFileSync('checks/course.txt', output.join('\n') + '\n');
} catch (e) {
  await shot(dir + '/failure');
  throw e;
} finally {
  await b.close();
}
