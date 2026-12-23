import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const read = (p) => readFileSync(p, 'utf8'),
  pkg = JSON.parse(read('package.json'));
const encode = (p) => 'data:image/webp;base64,' + readFileSync(p).toString('base64');
const js = await build({
  entryPoints: ['src/app.js'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  legalComments: 'none',
  target: ['chrome105', 'safari16'],
  define: { VERSION: JSON.stringify(pkg.version) },
});
const assets = { apple: encode('assets/apple.webp'), earth: encode('assets/earth.webp'), thumbs: {} };
for (const key of ['earth', 'cube', 'swing', 'dna', 'terrain', 'cone', 'throw', 'cell'])
  if (existsSync('assets/' + key + '-thumb.webp'))
    assets.thumbs[key] = encode('assets/' + key + '-thumb.webp');
const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0,viewport-fit=cover"><title>知途探境 · 3D 互动</title><link rel="icon" href="${assets.apple}"><style>${['style', 'gallery', 'editor'].map((f) => read('src/' + f + '.css')).join('\n')}</style></head><body><div id="root"></div><script type="application/json" id="media">${JSON.stringify(assets)}</script><script type="application/json" id="lesson">null</script><script type="text/plain" id="credits">知途探境 · 3D 互动 v${pkg.version}\nEarth image: NASA Earth Observatory, Blue Marble: Next Generation, August 2004.\nhttps://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/\n${read('node_modules/three/LICENSE')}</script><script id="bundle">${js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
mkdirSync('dist', { recursive: true });
writeFileSync('index.html', html);
writeFileSync(`dist/知途探境 · 3D 互动 v${pkg.version}.html`, html);
console.log(`v${pkg.version} · ${Math.round(Buffer.byteLength(html) / 1024)} KiB`);
