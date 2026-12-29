import { browse } from './browser.mjs';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
const { b, p, errors } = await browse();
p.setDefaultTimeout(16000);
p.on('console', (m) => {
  if (m.type() === 'warning' && m.text().includes('参数示意图')) console.log(m.text().slice(0, 140));
});
try {
  mkdirSync('checks/compatibility', { recursive: true });
  await p.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (name, ...args) {
      return name === 'webgl2' ? null : native.call(this, name, ...args);
    };
  });
  await p.reload();
  const tests = [
    ['陶渊明', 'seven-zh-peach'],
    ['落英缤纷', 'seven-zh-peach'],
    ['冷凝管', 'seven-chem-distillation'],
    ['borrow this book', 'seven-en-library'],
    ['三视图', 'seven-math-projectionBox'],
    ['复合火山', 'seven-geo-volcanoCut'],
    ['单摆', 'swing'],
    ['细胞', 'seven-bio-cellMap'],
  ];
  for (const [query, id] of tests) {
    await p.fill('.finder input', query);
    assert(await p.locator(`[data-open="${id}"]`).count(), query);
  }
  await p.fill('.finder input', '');
  const topics = await p
    .locator('[data-topic] option')
    .evaluateAll((options) => options.map((o) => o.value).filter(Boolean));
  let total = 0;
  for (const topic of topics) {
    await p.selectOption('[data-topic]', topic);
    const n = await p.locator('.tile').count();
    assert(n, topic);
    total += n;
  }
  assert.equal(total, 574);
  await p.selectOption('[data-topic]', '');
  console.log('原句、关键词与中英文检索通过，专题覆盖全部教具', topics.length, total);
  await p.click('[data-open=earth]');
  const summary = await p.evaluate(async () => {
    const one = (s) => document.querySelector(s),
      all = (s) => [...document.querySelectorAll(s)];
    const result = { diagrams: 0, images: 0, missing: [], invalid: [] };
    for (const el of all('#list [data-id]')) {
      el.click();
      const id = el.dataset.id;
      const svg = one('.class-diagram svg'),
        img = one('.class-diagram img');
      if (svg) {
        result.diagrams++;
        for (const button of all('[data-preset]')) {
          button.click();
          if (!svg.isConnected || !svg.childElementCount || /NaN|Infinity/.test(svg.innerHTML))
            result.invalid.push(id);
        }
      } else if (img) {
        try {
          await img.decode();
          result.images++;
        } catch {
          result.missing.push(id);
        }
      } else result.missing.push(id);
    }
    return result;
  });
  console.log('禁用 WebGL 2', summary);
  assert.deepEqual(summary, { diagrams: 204, images: 370, missing: [], invalid: [] });
  for (const id of ['seven-phy-lever', 'seven-phy-pendulum', 'seven-zh-peach', 'seven-chem-distillation']) {
    await p.evaluate((id) => document.querySelector(`[data-id="${id}"]`).click(), id);
    if (id.includes('pendulum')) {
      await p.click('[data-act=play]');
      await p.waitForTimeout(560);
      await p.click('[data-act=play]');
      assert(+(await p.inputValue('.timeline input')) > 0);
    }
    if (id.includes('peach')) {
      await p.click('[data-line="1"]');
      await p.waitForFunction(() => document.querySelector('main').reader?.playhead()?.[1] > 0.01);
      await p.click('[data-act=play]');
    }
    await p.waitForTimeout(160);
    await p.screenshot({ path: `checks/compatibility/${id}.png` });
    await p.click('[data-act=quiz]');
    await p.click('[data-choice="0"]');
    assert(await p.isVisible('.quiz-feedback'));
    await p.click('[data-act=close]');
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
