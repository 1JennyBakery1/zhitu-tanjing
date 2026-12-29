import { browse } from './browser.mjs';
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
import { codes } from './seven.mjs';
const { b, p, errors } = await browse();
const targets = process.argv.slice(2);
const output = 'checks/integration';
mkdirSync(output, { recursive: true });
let active = '';
const reports = [];
p.on('console', async (msg) => {
  if (msg.type() === 'error')
    for (const x of msg.args()) {
      const text = await x
        .evaluate((v) => v?.stack?.slice(0, 420) || String(v).slice(0, 200))
        .catch(() => null);
      if (text) console.log(active, text);
    }
});
p.on('pageerror', (e) => console.log(active, e.stack?.slice(0, 480)));
p.on('request', (r) => {
  if (/^https?:/.test(r.url())) errors.push('网络请求 ' + r.url());
});
try {
  assert.equal(await p.locator('.tile').count(), 574);
  assert.equal(await p.locator('iframe,[data-source],[data-decks],.seven-stage').count(), 0);
  const data = await p.evaluate(() => JSON.parse(document.querySelector('#curriculum').textContent));
  assert.equal(data.length, 550);
  await p.setViewportSize({ width: 1090, height: 696 });
  await p.evaluate(() => {
    document.querySelector('[data-open=earth]').click();
    window.canvas = document.querySelector('.stage canvas');
  });
  // Record a low-resolution readback of the rendered frame. The screenshot comes from the live shared canvas.
  await p.evaluate(() => {
    const copy = document.createElement('canvas');
    copy.width = 136;
    copy.height = 100;
    const ctx = copy.getContext('2d', { willReadFrequently: true });
    let previous = '';
    const watch = () => {
      const stage = document.querySelector('.stage');
      if (stage?.dataset.ready === 'true' && previous !== stage.dataset.model) {
        previous = stage.dataset.model;
        ctx.clearRect(0, 0, 136, 100);
        ctx.drawImage(window.canvas, 0, 0, 136, 100);
        const pixels = ctx.getImageData(0, 0, 136, 100).data;
        let count = 0;
        for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 24) count++;
        window.lastFrame = { id: previous, count, png: copy.toDataURL() };
      }
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  });
  for (const code of codes) {
    const items = data.filter(
      (d) => d.code === code && (!targets.length || targets.includes(code) || targets.includes(d.key)),
    );
    if (!items.length) continue;
    await p.evaluate((name) => document.querySelector(`[data-sub="${name}"]`).click(), items[0].subject);
    const start = Date.now();
    for (const [i, { id, title }] of items.entries()) {
      active = id;
      const before = errors.length;
      try {
        const result = await p.evaluate(async (id) => {
          const $ = (s) => document.querySelector(s),
            all = (s) => [...document.querySelectorAll(s)];
          const check = (condition, text) => {
            if (!condition) throw Error(text);
          };
          $(`[data-id="${id}"]`).click();
          const stage = $('.stage'),
            begin = performance.now();
          while (window.lastFrame?.id !== id && stage.dataset.ready !== 'error') {
            if (performance.now() - begin > 22000) throw Error('模型超时');
            await new Promise(requestAnimationFrame);
          }
          check(stage.dataset.ready === 'true' && stage.dataset.model === id, '模型未就绪');
          check(canvas === $('.stage canvas') && !$('iframe') && location.hash === '#' + id, '画布发生切换');
          const { count, png } = window.lastFrame;
          const presets = all('[data-preset]');
          for (const b of presets) {
            b.click();
            check(!/NaN|undefined|Infinity/.test($('.readings').textContent), '读数无效');
          }
          const controls = all('.sliders [data-range],.sliders [data-select]');
          for (const el of controls) {
            if (el.options)
              el.value = [...el.options].find((o) => !o.disabled && o.value !== el.value)?.value ?? el.value;
            else el.value = el.value === el.min ? el.max : el.min;
            el.dispatchEvent(new Event('input', { bubbles: true }));
          }
          presets[0].click();
          $('.lesson-buttons [data-act=quiz]').click();
          let quizzes = 0;
          while ($('.quiz') && quizzes < 10) {
            check(all('[data-choice]').length >= 2, '未加载选项');
            $('[data-choice]').click();
            check(!!$('.quiz-feedback p')?.textContent, '无解析');
            quizzes++;
            $('[data-next-quiz]').click();
          }
          $('#dialog').close();
          check(quizzes > 0, '没有练习');
          const stepCount = (() => {
            $('[data-act=guide]').click();
            let n = all('[data-step]').length;
            $('#dialog').close();
            return n;
          })();
          check(stepCount > 0, '没有示例');
          await new Promise(requestAnimationFrame);
          check(stage.dataset.ready === 'true', '参数更新失败');
          return {
            count,
            png,
            controls: controls.length,
            presets: presets.length,
            quizzes,
            stepCount,
            triangles: canvas.getAttribute('aria-label'),
            labels: all('.vLabel:not([hidden])').length,
            width: stage.clientWidth,
            height: stage.clientHeight,
          };
        }, id);
        const { png, ...stats } = result;
        writeFileSync(`${output}/${id}.png`, Buffer.from(png.split(',')[1], 'base64'));
        reports.push({ id, title, ...stats, errors: errors.slice(before) });
        if (!result.count || before !== errors.length)
          console.log('检查', id, result.count, errors.slice(before));
      } catch (e) {
        console.log('失败', id, e.message.slice(0, 280));
        reports.push({ id, title, error: e.message, errors: errors.slice(before) });
        await p.evaluate(() => document.querySelector('dialog[open]')?.close());
      }
      if (i % 10 === 9 || i === items.length - 1) {
        console.log(code, i + 1, '/', items.length, '耗时', Math.round((Date.now() - start) / 1000), '秒');
        writeFileSync(
          output + `/sweep${targets.length ? '-' + targets.join('-') : ''}.json`,
          JSON.stringify(reports, null, 2),
        );
      }
    }
  }
  await p.evaluate(() => {
    document.querySelector('[data-sub="全部"]').click();
    document.querySelector('[data-id=cube]').click();
  });
  assert(
    await p.evaluate(
      () =>
        window.canvas === document.querySelector('.stage canvas') &&
        document.querySelectorAll('.pin').length > 0,
    ),
  );
  const totals = ['presets', 'quizzes', 'stepCount'].map((k) => reports.reduce((s, v) => s + (v[k] || 0), 0));
  console.log(
    '核验',
    reports.length,
    totals,
    '空白',
    reports.filter((r) => !r.count).length,
    '异常',
    errors.length,
  );
  if (!targets.length) assert.deepEqual(totals, [1850, 829, 1648]);
  assert.deepEqual(
    reports.filter((v) => v.error || !v.count).map((v) => v.id),
    [],
  );
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
