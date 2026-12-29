import { scenes } from '../src/catalog.js';
import { compileSeven, codes } from './seven.mjs';
import { build } from 'esbuild';
import { adaptStudio } from './studio-adapter.mjs';
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  appendFileSync,
  readdirSync,
  renameSync,
} from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const read = (p) => readFileSync(p, 'utf8');
const pkg = JSON.parse(read('package.json'));
const encode = (p) => 'data:image/webp;base64,' + readFileSync(p).toString('base64');
const editable = existsSync('src/seven/subjects');
const projectFiles = editable && !process.argv.includes('--site');
const dir = 'assets/curriculum';
const options = { bundle: true, minify: true, legalComments: 'none', target: ['chrome105', 'safari16'] };

// The repository ships just the classroom runtime. A checkout can rebuild both outputs
// without the illustration archive, recordings, Blender projects or the source editor.
let sourceItems;
if (editable) {
  const { items, ...library } = compileSeven();
  sourceItems = items;
  const publicItems = items.map(({ png, blend, scene, ...row }) => row);
  writeFileSync(`${dir}/lessons.json`, JSON.stringify({ ...library, items: publicItems }) + '\n');
  await build({
    ...options,
    stdin: {
      resolveDir: process.cwd(),
      contents: `export { mountCourse } from './src/course-scene.js';
                 export { zones } from './src/seven/source/work/studio/src/plate-zones.js';`,
    },
    external: ['three', './src/curriculum.js'],
    format: 'esm',
    outfile: `${dir}/studio.js`,
    plugins: [
      {
        name: 'compile-studio',
        setup(api) {
          api.onLoad({ filter: /course-scene\.js$/ }, ({ path }) => ({ contents: adaptStudio(read(path)) }));
          api.onLoad({ filter: /studio[\\/]src[\\/]direct\.js$/ }, ({ path }) => ({
            contents:
              `const paramName=q=>q.label;
            const textVal=(q,v)=>q.options?.find(([id])=>id===v)?.[1]??String(v)+(q.unit||'');\n` +
              read(path),
          }));
        },
      },
    ],
  });
}
const { scripts, credits, plates, items: published } = JSON.parse(read(`${dir}/lessons.json`));
const items = projectFiles ? sourceItems : published;
assert.equal(new Set([...scenes, ...items].map((d) => d.id)).size, 574);
for (const item of items) assert(existsSync(item.thumb), item.id);
const js = await build({
  ...options,
  entryPoints: ['src/app.js'],
  write: false,
  format: 'iife',
  define: { VERSION: JSON.stringify(pkg.version) },
  plugins: [
    {
      name: 'classroom',
      setup(api) {
        api.onResolve({ filter: /\/(course-scene|plate-zones)\.js$/ }, () => ({
          path: resolve(dir, 'studio.js'),
        }));
      },
    },
  ],
});
const assets = {
  projectFiles,
  plates,
  apple: encode('assets/apple.webp'),
  earth: encode('assets/earth.webp'),
  thumbs: Object.fromEntries(scenes.map(({ id }) => [id, encode(`assets/${id}-thumb.webp`)])),
};
const bundle = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0,viewport-fit=cover"><title>知途课堂</title><link rel="icon" href="${assets.apple}"><style>${['style', 'gallery', 'editor', 'course', 'curriculum'].map((f) => read('src/' + f + '.css')).join('\n')}</style></head><body><div id="root"></div><script type="application/json" id="media">${JSON.stringify(assets)}</script><script type="application/json" id="lesson">null</script><script type="text/plain" id="credits">知途课堂 v${pkg.version}\nEarth image: NASA Earth Observatory, Blue Marble: Next Generation, August 2004.\nhttps://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/\n${read('docs/Three-LICENSE.txt')}\n${credits}</script>${scripts}<script type="application/json" id="curriculum">${JSON.stringify(items).replaceAll('<', '\\u003c')}</script><script id="bundle">${bundle}</script></body></html>`;
mkdirSync('dist', { recursive: true });
writeFileSync('index.html', html);
console.log(`知途课堂 v${pkg.version} · 首页 ${Math.round(Buffer.byteLength(html) / 1024)} KiB`);
// Portable HTML embeds the same catalog and renderer. The website fetches only visible
// thumbnails and the models or speech needed by the current lesson.
if (!process.argv.includes('--quick')) {
  const dest = `dist/知途课堂 v${pkg.version}.html`;
  const tmp = dest + '.tmp';
  const split = html.indexOf('<script id="bundle">');
  const head = html
    .slice(0, html.indexOf('<script type="application/json" id="curriculum">'))
    .replace('"projectFiles":true', '"projectFiles":false');
  const portable = published.map((item) => ({ ...item, thumb: encode(item.thumb) }));
  writeFileSync(
    tmp,
    head +
      `<script type="application/json" id="curriculum">${JSON.stringify(portable).replaceAll('<', '\\u003c')}</script>`,
  );
  let count = 0;
  for (const code of codes) {
    const path = `${dir}/${code}`;
    for (const file of readdirSync(path).sort()) {
      if (!/^[\w-]+\.(glb|voice)\.js$/.test(file)) continue;
      const payload = read(`${path}/${file}`);
      const key = `${code}/${file.slice(0, -3)}`;
      const prefix = `globalThis.zhituAsset(${JSON.stringify(key)},`;
      assert(payload.startsWith(prefix) && payload.endsWith(');'), file);
      appendFileSync(
        tmp,
        `<script type="application/json" id="asset-${key}">${payload.slice(prefix.length, -2)}</script>`,
      );
      count++;
    }
  }
  assert.equal(count, 508);
  appendFileSync(tmp, html.slice(split));
  renameSync(tmp, dest);
  console.log('离线单文件已构建', dest);
}
