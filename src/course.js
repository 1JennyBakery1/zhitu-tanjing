import { choices } from './curriculum.js';
import { scenes, stats } from './catalog.js';
import { lessons } from './lessons.js';
// Store only what is visible in a single step. Never nest a course in its own steps.
export const maxSteps = 24;
export const maxBytes = 12 * 1024 * 1024;
// Keep the on-disk schema identifier used by backups from before the rename.
export const backupType = 'zhitu-tanjing.lessons';
export function exampleFrame(id, index, rate = 1) {
  const d = scenes.find((v) => v.id === id),
    guide = lessons[id];
  const [, values, opts = {}] = guide[index];
  return {
    values: [...values],
    layers: opts.layers || [true, true, true],
    camera: opts.view || (d.model ? undefined : d.view),
    ...(d.model ? { isolated: false } : {}),
    target: [0, 0, 0],
    zoom: opts.zoom || 1,
    time: 0,
    playing: !!opts.play,
    spin: false,
    rate,
    frozen: opts.compare == null ? null : stats(id, guide[opts.compare][1], 0),
  };
}
export function frameOf({
  values,
  layers,
  camera,
  target,
  zoom,
  time,
  rate,
  playing,
  spin,
  frozen,
  isolated,
}) {
  return {
    values: [...values],
    layers: [...layers],
    camera: camera && [...camera],
    target: target && [...target],
    zoom,
    time,
    rate,
    playing,
    spin: !!spin,
    frozen: frozen ?? null,
    ...(isolated != null ? { isolated: !!isolated } : {}),
  };
}
const fail = () => {
  throw new Error('课件数据不完整或超出当前版本支持的范围。');
};
function requireValid(ok) {
  if (!ok) fail();
}
function bounded(n, min, max) {
  return Number.isFinite(n) && n >= min && n <= max;
}
function text(value, length, allowBlank = false) {
  requireValid(typeof value === 'string' && value.length <= length && (allowBlank || value.trim()));
  return value.trim();
}
function vector(v) {
  requireValid(Array.isArray(v) && v.length === 3 && v.every((n) => bounded(n, -50, 50)));
  return [...v];
}
// Pick known keys explicitly, including when importing an old single-lesson HTML file.
function validateFrame(raw, def) {
  requireValid(raw && Array.isArray(raw.values) && raw.values.length === def.controls.length);
  const values = raw.values.map((v, i) => {
    const options = def.model && choices(def, i, raw.values);
    if (options) {
      requireValid(options.some(([n]) => v === n));
      return v;
    }
    const [, min, max, step] = def.controls[i];
    requireValid(bounded(v, min, max) && Math.abs((v - min) / step - Math.round((v - min) / step)) < 1e-5);
    return v;
  });
  requireValid(
    Array.isArray(raw.layers) && raw.layers.length === 3 && raw.layers.every((x) => typeof x === 'boolean'),
  );
  for (const flag of ['spin', 'playing', 'isolated'])
    requireValid(raw[flag] == null || typeof raw[flag] === 'boolean');
  // New models determine their default angle after their geometry has loaded.
  const camera = def.model && raw.camera == null ? undefined : vector(raw.camera ?? def.view),
    target = vector(raw.target ?? [0, 0, 0]);
  if (camera) requireValid(Math.hypot(...camera.map((v, i) => v - target[i])) > 0.001);
  const zoom = raw.zoom ?? 1,
    time = raw.time ?? 0,
    rate = raw.rate ?? 1;
  requireValid(
    bounded(zoom, 0.47, 3.21) && bounded(time, 0, 1e9) && [0.25, 0.5, 1, 1.5, 2, 3].includes(rate),
  );
  let frozen = null;
  if (raw.frozen != null) {
    // A previous observation can contain different measurements (e.g. the radius of a circumcircle).
    requireValid(
      Array.isArray(raw.frozen) && (def.model ? bounded(raw.frozen.length, 1, 5) : raw.frozen.length === 3),
    );
    const labels = def.model ? null : stats(def.id, values, 0);
    frozen = raw.frozen.map((row, i) => {
      requireValid(Array.isArray(row) && row.length === 2);
      return [def.model ? text(row[0], 128) : labels[i][0], text(row[1], def.model ? 512 : 60, !!def.model)];
    });
  }
  return frameOf({
    values,
    layers: raw.layers,
    camera,
    target,
    zoom,
    time,
    rate,
    playing: raw.playing === true,
    spin: raw.spin === true,
    isolated: def.model ? raw.isolated === true : undefined,
    frozen,
  });
}
function validateRecord(raw, filename) {
  const def = scenes.find((d) => d.id === raw?.id);
  requireValid(def);
  const name = filename
    ? filename
        .replace(/\.html?$/i, '')
        .replace(/^知途(?:课堂|探境)-/, '')
        .replace(/-v\d+\.\d+\.\d+$/, '')
        .slice(0, 42)
        .trim() || def.title
    : text(raw.name, 42);
  const entries = raw.plan ?? [];
  requireValid(Array.isArray(entries) && entries.length <= maxSteps);
  const plan = entries.map((p) => ({
    prompt: text(p?.prompt, def.model ? 300 : 56),
    hint: text(p.hint ?? '', 400, true),
    frame: validateFrame(p.frame, def),
  }));
  requireValid(raw.custom == null || typeof raw.custom === 'boolean');
  const custom = raw.custom === true,
    step = raw.step ?? undefined;
  requireValid(
    step === undefined
      ? !custom
      : Number.isInteger(step) && step >= 0 && step < (custom ? plan.length : lessons[def.id].length),
  );
  return { id: def.id, name, ...validateFrame(raw, def), dark: raw.dark === true, plan, custom, step };
}
export function decodeCourses(source, filename, current) {
  let incoming;
  if (/\.html?$/i.test(filename)) {
    // Read the data island as text. Never create a document or run a script from the file.
    const match = source.match(/<script type="application\/json" id="lesson">([^<]*)<\/script>/i);
    if (!match || match[1].trim() === 'null')
      throw Error('请选择从工作台导出的单课 HTML。完整教具库不含个人课件。');
    incoming = [validateRecord(JSON.parse(match[1]), filename)];
  } else {
    const doc = JSON.parse(source.replace(/^\uFEFF/, ''));
    if (doc?.type !== backupType || doc.schema !== 1 || !Array.isArray(doc.courses) || !doc.courses.length)
      throw Error('请使用「备份课件」生成的 JSON 文件或单课 HTML。');
    incoming = doc.courses.map((v) => validateRecord(v));
  }
  const known = new Set();
  for (const item of current) {
    try {
      known.add(JSON.stringify(validateRecord(item)));
    } catch {
      /* Older saves stay untouched. */
    }
  }
  const additions = [];
  for (const v of incoming) {
    const key = JSON.stringify(v);
    if (known.has(key)) continue;
    known.add(key);
    additions.push(v);
  }
  return { additions, skipped: incoming.length - additions.length };
}
