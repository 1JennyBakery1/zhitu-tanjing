import { browse } from './browser.mjs';
import { codes, compileSubject } from './seven.mjs';
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const full = process.argv.includes('--all');
const { b, p, errors } = await browse();
const targets = [];
p.on('console', (m) => {
  if (m.type() === 'warning' && m.text().includes('预览不可用')) errors.push(m.text().slice(0, 180));
});
try {
  mkdirSync('checks/previews', { recursive: true });
  // The browser is free to clear the WebGL buffer before a test reads it on the next frame.
  // Keep it for the bulk pixel check only, and use real compositor screenshots in the smoke test.
  if (full) {
    await p.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, config) {
        return get.call(this, kind, kind === 'webgl2' ? { ...config, preserveDrawingBuffer: true } : config);
      };
    });
    await p.reload();
  }
  for (const code of codes) {
    const { items } = compileSubject(code);
    const list = items.filter((d) => d.orbit);
    targets.push(
      ...(full
        ? list
        : list.filter(
            (d, i) =>
              i === 0 ||
              i === list.length - 1 ||
              d.key === 'cellMap' ||
              d.key === 'ion' ||
              d.key === 'volcanoCut',
          )),
    );
  }
  console.log('可旋转的新增教具预览', targets.length);
  const gaps = [];
  await p.mouse.move(1, 1);
  for (const [i, { id, code }] of targets.entries()) {
    const selector = `[data-tile="${id}"]`;
    let result = await p.evaluate(
      async ([selector, full]) => {
        const tile = document.querySelector(selector);
        const frame = () => new Promise(requestAnimationFrame);
        tile.scrollIntoView({ block: 'center' });
        await frame();
        await frame();
        tile.dispatchEvent(new PointerEvent('pointerover', { pointerType: 'mouse', bubbles: true }));
        const begin = performance.now();
        while (!tile.querySelector('canvas') && performance.now() - begin < 7000) await frame();
        if (!tile.querySelector('canvas')) return '没有三维预览';
        const canvas = tile.querySelector('canvas');
        if (document.querySelectorAll('.art canvas').length !== 1) return '预览数量错误';
        if (!full) return '';
        const image = document.createElement('canvas');
        image.width = 80;
        image.height = 60;
        const ctx = image.getContext('2d', { willReadFrequently: true });
        const pixels = new Set();
        for (let k = 0; k < 16; k++) {
          await frame();
          ctx.clearRect(0, 0, 80, 60);
          ctx.drawImage(canvas, 0, 0, 80, 60);
          const rgba = ctx.getImageData(0, 0, 80, 60).data;
          if (rgba.some((n, i) => i % 4 === 3 && n > 0)) pixels.add(image.toDataURL());
          if (pixels.size >= 2) break;
        }
        return pixels.size > 1 ? '' : `预览帧数 ${pixels.size}`;
      },
      [selector, full],
    );
    if (!result && !full) {
      const first = await p.locator(selector + ' canvas').screenshot();
      await p.waitForTimeout(400);
      const second = await p.locator(selector + ' canvas').screenshot();
      if (first.equals(second) || first.length < 1500) result = '预览没有变化';
    }
    if (result) {
      gaps.push([id, result]);
      console.log(id, result);
    }
    if (!full || i % 40 === 0) await p.locator(selector).screenshot({ path: `checks/previews/${id}.png` });
    await p.dispatchEvent(selector, 'pointerout', { pointerType: 'mouse', bubbles: true });
    assert.equal(await p.locator('.art canvas,.art .vFrame').count(), 0);
    if ((i + 1) % 20 === 0) console.log(code, i + 1, '/', targets.length);
  }
  assert.deepEqual(gaps, []);
  assert.deepEqual(errors, []);
  console.log('新增模型共享卡片预览，旋转、切换和释放检查通过', targets.length);
} finally {
  await b.close();
}
