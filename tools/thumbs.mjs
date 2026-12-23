import { browse } from './browser.mjs';
import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
const { b, p } = await browse();
try {
  // Compile a temporary renderer for the generator. The teaching app exposes no test API.
  const code = await build({
    stdin: {
      contents: `import {preview} from './src/preview.js';import {scenes} from './src/catalog.js';
  window.covers=async()=>{
    const view=preview(JSON.parse(document.querySelector('#media').textContent)); await view.globe;
    const out={};for (const d of scenes){
      const canvas=view.show(d,document.createElement('div'),false);
      out[d.id]=canvas.toDataURL('image/webp',.95).split(',')[1];
    }view.stop();return out;
  }`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    format: 'iife',
    write: false,
  });
  await p.addScriptTag({ content: code.outputFiles[0].text });
  const results = await p.evaluate(() => window.covers());
  for (const [k, value] of Object.entries(results)) {
    if (value.length < 3500) throw Error(k + ' empty cover');
    writeFileSync('assets/' + k + '-thumb.webp', Buffer.from(value, 'base64'));
    console.log(k, value.length);
  }
} finally {
  await b.close();
}
