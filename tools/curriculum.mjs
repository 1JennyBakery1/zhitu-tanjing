import assert from 'node:assert/strict';
import { scenes, stats } from '../src/catalog.js';
import { builders } from '../src/models.js';
import { lessons } from '../src/lessons.js';
import { readFileSync } from 'node:fs';
import { refraction } from '../src/extensions.js';
const apt = (n, c) =>
  n >= c[1] && n <= c[2] && Math.abs(Math.round((n - c[1]) / c[3]) - (n - c[1]) / c[3]) < 1e-6;
assert.equal(new Set(scenes.map((d) => d.id)).size, 24);
assert.equal(new Set(scenes.map((d) => d.title)).size, 24);
for (const d of scenes) {
  assert.equal(typeof builders[d.id], 'function');
  assert.equal(d.layers.length, 3);
  assert.equal(lessons[d.id].length, 3);
  assert(readFileSync(`assets/${d.id}-thumb.webp`).length > 2500);
  for (const [, value] of d.sets) assert(apt(value, d.controls[0]), d.id + ' preset');
  for (const [i, [q, values, opts]] of lessons[d.id].entries()) {
    assert(q.length > 0 && values.length === d.controls.length);
    assert(opts?.compare == null || opts.compare < i);
    values.forEach((n, j) => assert(apt(n, d.controls[j]), d.id + ' step ' + i));
  }
  const sample = (idx, values) => {
    if (idx === d.controls.length) {
      for (const t of [0, 0.3, 12.36]) {
        const readings = stats(d.id, values, t);
        assert.equal(readings.length, 3);
        assert(!/NaN|undefined|Infinity/.test(JSON.stringify(readings)), d.id + ' ' + values);
      }
      return;
    }
    for (const j of [1, 4, 2]) sample(idx + 1, [...values, d.controls[idx][j]]);
  };
  sample(0, []);
}
const values = (id, v, time = 0) => stats(id, v, time).map((p) => p[1]);
assert.deepEqual(values('section', [60, 5]), ['3 cm', '4 cm', '50.27 cm²']);
assert.equal(values('section', [-100, 6])[1], '0 cm');
assert.equal(values('volume', [3, 3, 6])[2], '6 cm');
assert.deepEqual(values('prism', [6, 3]), ['12 个', '18 条', '8 个']);
assert.equal(values('pythagoras', [6, 8])[2], '10 cm');
assert.equal(refraction(42, 1.5, 1), null);
assert(refraction(41, 1.5, 1) > 75);
assert.equal(values('optics', [0, 1, 1.5])[1], '0°');
assert.equal(values('lever', [3, 2, 3])[2], '平衡');
assert.equal(values('float', [100, 1, 1000])[2], '9.8 N');
assert.equal(values('spring', [1, 10, 10])[2], '-1 N');
assert.equal(values('lungs', [15, 100], 2)[2], '100%');
assert.equal(values('lungs', [15, 100], 4)[2], '0%');
assert.deepEqual(
  [0, 90, 180, 270].map((x) => values('moon', [x, 16])[1]),
  ['0%', '50%', '100%', '50%'],
);
assert.equal(values('moon', [90, 16], 4)[1], '100%');
assert.deepEqual(values('coords', [-120, -30, 15]), ['120°W', '30°S', '南半球']);
assert.deepEqual(
  [0, 35, 2900, 5150].map((x) => values('interior', [x, 125])[0]),
  ['地壳', '地幔', '外核', '内核'],
);
assert.deepEqual(values('shadow', [0, 45, 2]), ['45°', '2 m', '向北']);
assert.equal(values('shadow', [-23.5, -23.5, 2])[1], '0 m');
console.log('24 个教具、72 个步骤、参数边界与参考读数通过');
