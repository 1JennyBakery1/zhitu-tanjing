import { browse } from './browser.mjs';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
const { b, p, errors } = await browse();
p.setDefaultTimeout(13000);
const dir = 'checks/gestures';
mkdirSync(dir, { recursive: true });
const act = (k) => p.click(`[data-act="${k}"]`);
const ready = () => p.waitForSelector('.stage[data-ready=true]');
const enter = async (id) => {
  await p.evaluate(
    (id) =>
      (document.querySelector(`[data-id="${id}"]`) || document.querySelector(`[data-open="${id}"]`)).click(),
    id,
  );
  await ready();
  await p.waitForTimeout(130);
};
try {
  await enter('seven-phy-lever');
  await p.mouse.move(851, 398);
  await p.mouse.down();
  await p.mouse.move(923, 398, { steps: 10 });
  await p.mouse.up();
  assert(+(await p.inputValue('#r3')) >= 28);
  await act('undo');
  await ready();
  assert.equal(await p.inputValue('#r3'), '20');
  assert(await p.isDisabled('[data-act=undo]'));
  await p.click('.vLabel:text("20 cm")');
  await p.waitForSelector('.vTune');
  await p.fill('[data-tune=b]', '35');
  await p.press('[data-tune=b]', 'Enter');
  assert.equal(await p.inputValue('#r3'), '35');
  await p.click('[data-model-action="0"]');
  assert.equal(+(await p.inputValue('#r2')) * +(await p.inputValue('#r3')), 60);
  console.log('拖动钩码、撤销、直接点选标注调节、调平通过');
  await enter('seven-math-projectionBox');
  await p.click('.vLabel[data-part="1"]');
  assert.equal(await p.inputValue('#r0'), '1');
  assert(await p.isVisible('.observation'));
  await act('clearNote');
  await p.click('[data-inspect]');
  assert.equal(await p.getAttribute('[data-inspect]', 'aria-pressed'), 'true');
  await p.click('[data-inspect]');
  await p.click('[data-layer="0"]');
  await p.waitForFunction(() => !document.querySelector('.vLabel:not([hidden])'));
  assert.equal(await p.locator('.vLabel:visible').count(), 0);
  await enter('seven-bio-cellMap');
  await act('materials');
  await p.click('[data-point="1"]');
  assert((await p.innerText('.diagram p')).includes('叶绿体'));
  await p.click('[data-locate]');
  assert.equal(await p.inputValue('#r1'), '6');
  await p.selectOption('#r0', '1');
  assert.equal(await p.locator('#r1 option:not([disabled])').count(), 7);
  await p.selectOption('#r1', '4');
  assert.equal(await p.textContent('#r1 option:checked'), '内质网');
  await p.selectOption('#r0', '0');
  assert.equal(await p.inputValue('#r1'), '7');
  await enter('seven-geo-rainSlope');
  await act('materials');
  await p.click('[data-point="3"]');
  assert((await p.innerText('.diagram p')).includes('背风坡'));
  await act('close');
  await enter('seven-phy-pendulum');
  await act('play');
  await p.waitForTimeout(550);
  await act('play');
  assert(+(await p.inputValue('.timeline input')) > 0);
  await act('restart');
  assert.equal(+(await p.inputValue('.timeline input')), 0);
  await enter('seven-en-library');
  await p.click('.speakerTag[data-who=B]');
  await p.waitForFunction(() => document.querySelector('main').reader?.playhead()?.[0] === 1);
  await act('play');
  await enter('seven-zh-peach');
  await p.click('.vLabel[data-part="2"]');
  await p.waitForFunction(() => document.querySelector('main').reader?.playhead()?.[0] === 2);
  await p.click('[data-preset="1"]');
  assert((await p.textContent('.now-line')).includes('〇'));
  await p.click('[data-reveal]');
  assert(!(await p.textContent('.now-line')).includes('〇'));
  console.log('模型标注、结构独立观察、动物细胞选项、单摆时间轴、按角色朗读和填空通过');
  for (const [width, height] of [
    [390, 844],
    [320, 640],
    [844, 390],
    [1024, 768],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height });
    for (const id of [
      'seven-zh-peach',
      'seven-math-projectionBox',
      'seven-en-library',
      'seven-chem-distillation',
      'seven-bio-cellMap',
      'seven-geo-volcanoCut',
      'seven-phy-lever',
    ]) {
      await enter(id);
      const limits = await p.evaluate(() => {
        const q = (s) => document.querySelector(s),
          stage = q('.stage').getBoundingClientRect();
        return [
          document.documentElement.scrollWidth,
          stage.width,
          stage.height,
          q('.controls').getBoundingClientRect().right,
          q('.lower').getBoundingClientRect().bottom,
          q('.headline').getBoundingClientRect().width,
        ];
      });
      if (limits[0] > width + 1 || limits[2] < 110 || limits[3] > width + 1 || limits[4] > height + 2)
        throw Error(`${id} ${width}x${height} ${limits}`);
      if ([320, 390, 844, 1280].includes(width)) await p.screenshot({ path: `${dir}/${width}-${id}.png` });
      if (width === 390) {
        await act('opentune');
        assert(await p.isVisible('.inspector'));
        await act('quiz');
        await p.click('[data-choice="0"]');
        assert(await p.isVisible('.quiz-feedback'));
        await act('close');
        await act('closetune');
      }
    }
    console.log('响应式', width, height);
  }
  await act('theme');
  await enter('seven-geo-volcanoCut');
  await p.screenshot({ path: `${dir}/night.png` });
  await act('present');
  await p.screenshot({ path: `${dir}/focus.png` });
  await p.waitForTimeout(650);
  await p.screenshot({ path: `${dir}/focus-settled.png` });
  await act('present');
  await p.evaluate(() => {
    for (const id of [
      'seven-geo-globe',
      'seven-zh-peach',
      'seven-chem-distillation',
      'seven-en-library',
      'seven-phy-lever',
      'cube',
    ])
      document.querySelector(`[data-id="${id}"]`).click();
  });
  await p.waitForTimeout(1300);
  assert.equal(await p.getAttribute('.stage', 'data-model'), 'cube');
  assert.equal(await p.locator('.vLabel').count(), 0);
  assert.deepEqual(errors, []);
  console.log('深色主题、课堂演示、快速跨科切换通过');
} catch (e) {
  await p.screenshot({ path: dir + '/failed.png' });
  throw e;
} finally {
  await b.close();
}
