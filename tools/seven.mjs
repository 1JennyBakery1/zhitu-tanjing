// Compile lesson definitions only. The application owns navigation, view state, rendering and files.
// AI-jiaoju 4.0 by 赛博老爸 (@cyberdaddyleo). See src/seven/LICENSE and THIRD_PARTY_NOTICES.txt.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { transformSync } from 'esbuild';
import assert from 'node:assert/strict';
import { supportsOrbit } from './studio-adapter.mjs';
export const source = 'src/seven';
const read = (path) => readFileSync(path, 'utf8');
export const codes = ['zh', 'math', 'en', 'phy', 'chem', 'bio', 'geo'];
const safe = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');
const out = 'assets/curriculum';

function definitions(folder, code) {
  // Some lessons update an earlier definition or share a closure with several other scenes.
  // Preserve their registration order, excluding the original editor, page UI, network and event handlers.
  const files = ['models', 'runtime']
    .flatMap((dir) =>
      readdirSync(`${folder}/${dir}`)
        .filter((f) => (dir === 'models' ? !f.endsWith('-customAI.js') : f.endsWith('-common.js')))
        .map((name) => ({ name, file: `${folder}/${dir}/${name}`, dir })),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  const chunks = ['const icons = {};'];
  const audio = [];
  for (const { name, file, dir } of files) {
    let s = read(file).trim();
    if (!s || name.startsWith('001-') || /^if\(host\)/.test(s)) continue;
    if (name.startsWith('002-')) {
      const prefix = s.slice(0, s.indexOf('const ico='));
      assert(prefix.includes('register='));
      chunks.push(prefix);
      // Parameter-driven SVG diagrams use just these attribute and text setters when WebGL is unavailable.
      if (!['zh', 'en'].includes(code)) {
        const setters = s.slice(s.indexOf('function attr('), s.indexOf('let sceneCache='));
        assert(setters.includes('function content(') && setters.length < 1000);
        chunks.push(setters);
      }
      // Language reading blocks and the chemistry primitives follow the page logic in v4.
      if (['zh', 'en'].includes(code)) {
        const suffix = s.slice(s.indexOf('const handle='), s.indexOf('function practice('));
        assert(suffix.includes('function learnBlock('));
        chunks.push(
          suffix.slice(0, suffix.indexOf('const speakLine=')),
          suffix.slice(suffix.indexOf('const plain=')),
        );
      } else if (code === 'chem')
        chunks.push(s.slice(s.indexOf('const Lab='), s.indexOf('function buildUnit(')));
      continue;
    }
    if (dir === 'runtime') {
      if (s.includes('function curveDemo(')) s = s.slice(s.indexOf('function curveDemo('));
      else if (s.includes('const LessonQuiz='))
        s = s.slice(s.lastIndexOf('(function(q){for(const id of Object.keys(q))'));
      else if (!s.includes('function addDemonstration(')) throw Error(`未知教材依赖 ${file}`);
    }
    s = s
      .replace(/data:audio\/mpeg;base64,[A-Za-z0-9+/=]+/g, (src) => `audio-${audio.push(src) - 1}`)
      .replace(/data:image\/[a-z+]+;base64,[A-Za-z0-9+/=]+/g, '');
    chunks.push(s);
  }
  // The wrapper is self-contained so that exporting a lesson never needs to fetch source files.
  const script = `function registerSubject(){\n${chunks.join('\n;\n')}\n;return {models,sync:typeof exhibitSync==='function'?exhibitSync:null}}`;
  const text = transformSync(script, { minify: true, charset: 'utf8', target: 'es2021' }).code.trim();
  const { models, sync } = runInNewContext(`(${text})()`, Object.create(null), {
    timeout: 10000,
    filename: code + '.js',
  });
  return { text, models, sync, audio };
}

export function compileSubject(code, emit = false) {
  const folder = `${source}/subjects/${code}`;
  const { subject, models: rows } = JSON.parse(read(`${folder}/catalog.json`));
  const { text, models, sync, audio } = definitions(folder, code);
  const target = `${out}/${code}`;
  const items = [];
  if (emit) {
    mkdirSync(target, { recursive: true });
    const file = readdirSync(`${folder}/runtime`).find((x) => x.endsWith('-library3.json'));
    const meshes = JSON.parse(read(`${folder}/runtime/${file}`));
    for (const [key, data] of Object.entries(meshes)) {
      assert(/^[\w-]+\.glb$/.test(key), key);
      writeFileSync(`${target}/${key}.js`, `globalThis.zhituAsset(${safe(code + '/' + key)},${safe(data)});`);
    }
  }
  for (const row of rows) {
    const { id: key, name: title, level, terms, group, tag, sound, png, blend, scene } = row;
    const id = `seven-${code}-${key}`;
    const m = models[key];
    assert(/^[\w-]+$/.test(key) && m?.params && m?.presets?.length && m.quiz, `未注册 ${id}`);
    assert(existsSync(`${source}/illustrations/${png}`) && existsSync(`${source}/source/${blend}`), id);
    const thumb = `${folder}/thumbs/${key}.webp`;
    assert(existsSync(thumb), thumb);
    const tracks = (m.dialog || m.readingSet)?.voice?.map((v) => audio[+v.src.split('-')[1]]) || [];
    assert(tracks.length === sound && tracks.every(Boolean), `缺少朗读 ${id}`);
    if (sound && emit)
      writeFileSync(
        `${target}/${key}.voice.js`,
        `globalThis.zhituAsset(${safe(code + '/' + key + '.voice')},${safe(tracks)});`,
      );
    items.push({
      id,
      code,
      key,
      title,
      subject,
      level,
      terms,
      group,
      tag,
      sound,
      thumb,
      png,
      blend,
      scene,
      orbit: supportsOrbit(code, m),
    });
  }
  return { text, models, sync, items };
}
export function compileSeven() {
  const credits = ['LICENSE', 'THIRD_PARTY_NOTICES.txt', '教学参考.md']
    .map((s) => read(`${source}/${s}`))
    .join('\n');
  const scripts = [],
    items = [];
  const studio = `${source}/source/work/studio`;
  const labels = read(`${studio}/src/plates.js`);
  const plates = runInNewContext(
    labels.slice(labels.indexOf('const atlases='), labels.indexOf('export function illustrate')) + ';atlases',
    Object.create(null),
    { timeout: 1000 },
  );
  for (const [code, base] of [
    ['bio', 'plantPlate'],
    ['geo', 'terrainPlate'],
  ]) {
    plates[code].src =
      'data:image/webp;base64,' + readFileSync(`${studio}/art/${base}.webp`).toString('base64');
  }
  for (const code of codes) {
    const subject = compileSubject(code, true);
    scripts.push(
      `<script id="definitions-${code}">globalThis.zhituDefinitions??={};globalThis.zhituDefinitions.${code}=${subject.text.replace(/<\/script/gi, '<\\/script')};</script>`,
    );
    items.push(...subject.items);
  }
  assert.equal(new Set(items.map((d) => d.id)).size, 550);
  console.log(`已注册 ${items.length} 件教具，${items.reduce((s, d) => s + d.sound, 0)} 段朗读`);
  return {
    scripts: scripts.join('\n') + `<script type="application/json" id="curriculum">${safe(items)}</script>`,
    credits,
    plates,
  };
}
