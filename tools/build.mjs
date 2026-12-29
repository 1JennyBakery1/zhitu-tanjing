import { scenes } from '../src/catalog.js';
import { compileSeven, codes } from './seven.mjs';
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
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
const read = (p) => readFileSync(p, 'utf8'),
  pkg = JSON.parse(read('package.json'));
const encode = (p) => 'data:image/webp;base64,' + readFileSync(p).toString('base64');
const full = existsSync('src/seven/subjects');
const { scripts = '', credits = '', plates } = full ? compileSeven() : {};
const js = await build({
  plugins: [
    {
      name: 'curriculum',
      setup(build) {
        build.onLoad({ filter: /course-scene\.js$/ }, ({ path }) => ({
          contents: full ? adaptStudio(read(path)) : 'export const mountCourse = undefined;',
        }));
        if (!full)
          build.onResolve({ filter: /plate-zones\.js$/ }, () => ({
            path: 'plate-zones',
            namespace: 'empty',
          }));
        build.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({
          contents: 'export const zones = undefined;',
        }));
        // The mesh editor in the original source uses two free formatters from the subject script.
        build.onLoad({ filter: /studio[\\/]src[\\/]direct\.js$/ }, ({ path }) => ({
          contents:
            `const paramName=q=>q.label;
      const textVal=(q,v)=>q.options?.find(([id])=>id===v)?.[1]??String(v)+(q.unit||'');\n` + read(path),
        }));
      },
    },
  ],
  entryPoints: ['src/app.js'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  legalComments: 'none',
  target: ['chrome105', 'safari16'],
  define: { VERSION: JSON.stringify(pkg.version) },
});
const assets = {
  projectFiles: full,
  plates,
  apple: encode('assets/apple.webp'),
  earth: encode('assets/earth.webp'),
  thumbs: {},
};
for (const { id: key } of scenes)
  if (existsSync('assets/' + key + '-thumb.webp'))
    assets.thumbs[key] = encode('assets/' + key + '-thumb.webp');
const embed = (result) => result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
// Clean distributions can attach a verified personal copy on this device. Local projects and
// exported lessons already contain everything they need and never access the library cache.
const boot = full
  ? ''
  : embed(
      await build({
        entryPoints: ['src/local-library.js'],
        bundle: true,
        minify: true,
        write: false,
        target: ['chrome105', 'safari16'],
        format: 'iife',
        legalComments: 'none',
      }),
    );
const application = full
  ? `<script id="bundle">${embed(js)}</script>`
  : `<script type="text/plain" id="embedded">${embed(js)}</script><script id="boot">${boot}</script>`;
const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0,viewport-fit=cover"><title>知途课堂</title><link rel="icon" href="${assets.apple}"><style>${['style', 'gallery', 'editor', 'course', 'curriculum'].map((f) => read('src/' + f + '.css')).join('\n')}</style></head><body><div id="root"></div><script type="application/json" id="media">${JSON.stringify(assets)}</script><script type="application/json" id="lesson">null</script><script type="text/plain" id="credits">知途课堂 v${pkg.version}\nEarth image: NASA Earth Observatory, Blue Marble: Next Generation, August 2004.\nhttps://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/\n${read('node_modules/three/LICENSE')}\n${credits}</script>${scripts}${application}</body></html>`;
mkdirSync('dist', { recursive: true });
writeFileSync('index.html', html);
console.log(`知途课堂 v${pkg.version} · 首页 ${Math.round(Buffer.byteLength(html) / 1024)} KiB`);
// The regular distribution has the same app and data model as index.html. Inline its assets for a USB drive.
if (!process.argv.includes('--quick')) {
  const dest = `dist/知途课堂 v${pkg.version}.html`;
  const tmp = dest + '.tmp';
  if (!full) {
    writeFileSync(tmp, html);
  } else {
    const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
    const documentHash = createHash('sha256');
    let offset = 0;
    const append = (text) => {
      appendFileSync(tmp, text);
      documentHash.update(text);
      offset += Buffer.byteLength(text);
    };
    const split = html.indexOf('<script id="bundle">');
    const head = html
      .slice(0, split)
      .replace('"projectFiles":true', '"projectFiles":false')
      .replace(/src\/seven\/subjects\/\w+\/thumbs\/[\w-]+\.webp/g, encode);
    writeFileSync(tmp, '');
    append(head);
    const header = [offset, hash(head)],
      ranges = {};
    for (const code of codes) {
      const path = `assets/curriculum/${code}`;
      for (const file of readdirSync(path).sort()) {
        if (!/^[\w-]+\.(glb|voice)\.js$/.test(file)) continue;
        const payload = read(`${path}/${file}`);
        const key = `${code}/${file.slice(0, -3)}`;
        const prefix = `globalThis.zhituAsset(${JSON.stringify(key)},`;
        if (!payload.startsWith(prefix) || !payload.endsWith(');')) throw Error(file);
        const data = payload.slice(prefix.length, -2);
        append(`<script type="application/json" id="asset-${key}">`);
        ranges[key] = [offset, Buffer.byteLength(data), hash(data)];
        append(data);
        append('</script>');
      }
    }
    const tail =
      `<script type="application/json" id="resource-index">${JSON.stringify(ranges)}</script>` +
      html.slice(split);
    const footer = [offset, hash(tail)];
    append(tail);
    // Publishing requires explicitly reviewing the resulting digest. A personal rebuild never
    // changes which input files the public application trusts.
    mkdirSync('checks', { recursive: true });
    writeFileSync(
      'checks/approved-library.json',
      JSON.stringify(
        { version: pkg.version, size: offset, sha256: documentHash.digest('hex'), header, footer },
        null,
        2,
      ) + '\n',
    );
  }
  renameSync(tmp, dest);
  console.log('主程序已构建', dest);
}
