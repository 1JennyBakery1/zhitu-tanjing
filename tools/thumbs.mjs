import { browse } from './browser.mjs';
import { scenes } from '../src/catalog.js';
import { writeFileSync } from 'node:fs';
const { b, p } = await browse();
try {
  await p.addInitScript(() => {
    const prev = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (name, opts) {
      return prev.call(this, name, name === 'webgl2' ? { ...opts, preserveDrawingBuffer: true } : opts);
    };
  });
  await p.reload();
  await p.waitForTimeout(450);
  for (const { id } of scenes) {
    await p.click(`[data-id="${id}"]`);
    await p.waitForTimeout(165);
    const png = await p.locator('canvas').evaluate((el, id) => {
      const o = Object.assign(document.createElement('canvas'), { width: el.width, height: el.height }),
        c = o.getContext('2d');
      c.drawImage(el, 0, 0);
      const buf = c.getImageData(0, 0, o.width, o.height).data;
      let a = el.width,
        b = el.height,
        x = 0,
        y = 0;
      for (let i = 0; i < buf.length; i += 4)
        if (buf[i + 3] > 83) {
          let u = (i / 4) % o.width,
            v = Math.floor(i / 4 / o.width);
          a = Math.min(a, u);
          b = Math.min(b, v);
          x = Math.max(x, u);
          y = Math.max(y, v);
        }
      if (x <= a || y <= b) throw Error(id + ' empty!');
      const out = Object.assign(document.createElement('canvas'), { width: 180, height: 180 }),
        k = out.getContext('2d');
      k.imageSmoothingQuality = 'high';
      let ratio = 162 / Math.max(x - a, y - b);
      k.drawImage(
        o,
        a,
        b,
        x - a,
        y - b,
        90 - ((x - a) * ratio) / 2,
        90 - ((y - b) * ratio) / 2,
        (x - a) * ratio,
        (y - b) * ratio,
      );
      return out.toDataURL('image/webp', 0.94).split(',')[1];
    }, id);
    writeFileSync(`assets/${id}-thumb.webp`, Buffer.from(png, 'base64'));
  }
} finally {
  await b.close();
}
