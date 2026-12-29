import { codes, compileSubject } from './seven.mjs';
import { scenes, stats } from '../src/catalog.js';
import { curriculum, updatedValues } from '../src/curriculum.js';
import { lessons } from '../src/lessons.js';
import { backupType, exampleFrame, decodeCourses } from '../src/course.js';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('checks', { recursive: true });
const rows = [],
  definitions = {};
for (const code of codes) {
  const { items, models, sync } = compileSubject(code);
  rows.push(...items);
  definitions[code] = () => ({ models, sync });
}
// Every linked illustration and editable project belongs to the same subject, lesson, and stage.
const index = JSON.parse(readFileSync('src/seven/source/模型定位表.json', 'utf8'));
const bySubject = new Map(index.map((item) => [item.subject + '/' + item.id, item]));
for (const { subject, key, png, blend, scene } of rows) {
  const entry = bySubject.get(subject + '/' + key);
  assert.equal(entry?.src, blend, key);
  assert.equal(entry?.stage, scene, key);
  assert(png.startsWith(`透明插图/${subject}/`), png);
  bySubject.delete(subject + '/' + key);
}
assert.equal(bySubject.size, 0);
assert.equal(new Set(rows.map((r) => r.png)).size, 550);
console.log('逐条核对 550 个教具的学科、插图、工程和场景名通过');
const defs = curriculum(rows, definitions);
scenes.push(...defs);
for (const d of defs) lessons[d.id] = d.steps;
const fail = [],
  summary = { models: 0, presets: 0, examples: 0, quizzes: 0, voice: 0 },
  data = [];
for (const def of defs) {
  try {
    const { id, presets, model, quizzes, controls } = def;
    const plan = lessons[id].map(([prompt], index) => ({ prompt, hint: '', frame: exampleFrame(id, index) }));
    const original = stats(id, presets[0][1]);
    const check = (p) => {
      const values = stats(id, p);
      const bad = /undefined|Infinity|NaN/.test(JSON.stringify(values));
      assert(!bad, JSON.stringify(values));
      return { name: def.title, id, plan, ...exampleFrame(id, 0), values: p, frozen: original };
    };
    const records = presets.map(([, p]) => check(p));
    for (const [i, q] of model.params.entries()) {
      for (const value of q.options ? q.options.map(([x]) => x) : [q.min, q.max]) {
        const p = updatedValues(def, presets[0][1], { [q.key]: value });
        records.push(check(p));
      }
    }
    const decoded = decodeCourses(
      JSON.stringify({ type: backupType, schema: 1, courses: records }),
      'test.json',
      [],
    );
    assert.equal(decoded.skipped + decoded.additions.length, records.length);
    assert(
      decoded.additions.every(
        (record) =>
          record.camera === undefined &&
          record.plan.every((step) => step.frame.camera === undefined && step.frame.isolated === false),
      ),
    );
    for (const q of quizzes) {
      assert(q.question && q.choices[q.answer] && q.why);
    }
    data.push(records[0]);
    summary.models++;
    summary.presets += presets.length;
    summary.examples += plan.length;
    summary.quizzes += quizzes.length;
    summary.voice += def.sound;
  } catch (e) {
    fail.push([def.id, e.message.slice(0, 200)]);
  }
}
console.log(summary, '失败', fail.length, fail.slice(0, 20));
writeFileSync('checks/record-issues-v6.json', JSON.stringify(fail, null, 2));
assert.equal(fail.length, 0);
assert.deepEqual(summary, { models: 550, presets: 1850, examples: 1648, quizzes: 829, voice: 489 });
const source = JSON.stringify({ type: backupType, schema: 1, courses: data });
assert.equal(decodeCourses(source, 'whole.json', []).additions.length, 550);
assert.equal(decodeCourses(source, 'whole.json', data).skipped, 550);
console.log('550 件备份及重复导入检查通过');
