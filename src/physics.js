import * as T from 'three';
import {
  V,
  rad,
  tau,
  group,
  mesh,
  box,
  ball,
  rod,
  arrow,
  label,
  path,
  series,
  tube,
  mat,
  plain,
  blue,
  aqua,
  gold,
  orange,
  white,
  ink,
  floor,
} from './shapes.js';
import { refraction } from './extensions.js';
const red = 0xf94c44,
  teal = 0x00b795,
  steel = 0x98b9ce;
function optics(g, [a, b, c], on, ctx) {
  const r = refraction(a, b, c),
    point = (angle, s) => V(s * 2.68 * Math.sin(angle * rad), -s * 2.68 * Math.cos(angle * rad), 0),
    start = point(a, -1),
    reflected = point(180 - a, 1),
    refracted = r === null ? null : point(r, 1);
  for (const [n, s] of [
    [b, 1],
    [c, -1],
  ]) {
    const hue = s === 1 ? 0x7dceff : 0x1279d7;
    box(g, 5.75, 2.82, 1.36, plain(hue, 0.08 + 0.28 * (n - 1)), V(0, 1.42 * s, 0));
    if (on[2]) label(g, V(-2, 1.35 * s, 0), 'n = ' + n.toFixed(2), blue, -1);
  }
  box(g, 5.78, 0.026, 1.4, plain(blue, 0.62), V());
  if (on[1]) {
    path(g, [V(0, -2.87, 0), V(0, 2.87, 0)], ctx.dark ? white : ink, 1, true);
    if (on[2]) label(g, V(0, 2.58, 0), '法线', steel);
  }
  const moving = [];
  function ray(p, q, color, name) {
    rod(g, p, q, 0.033, plain(color));
    arrow(g, p.clone().lerp(q, 0.27), p.clone().lerp(q, 0.63), color, 0.043, 0.23);
    if (on[2]) label(g, p.clone().lerp(q, 0.76), name, color, p.x < 0 ? -1 : 1);
    moving.push([ball(g, 0.074, plain(white), p), p, q]);
  }
  ray(start, V(), red, '入射光');
  if (on[0] && b !== c) ray(V(), reflected, orange, '反射光');
  if (refracted) ray(V(), refracted, teal, '折射光');
  if (on[1] && a > 0) {
    tube(
      g,
      series(24, (t) => point(a * t, -1).multiplyScalar(0.29)),
      0.018,
      plain(red),
    );
    if (r > 0)
      tube(
        g,
        series(24, (t) => point(r * t, 1).multiplyScalar(0.29)),
        0.018,
        plain(teal),
      );
  }
  ball(g, 0.088, gold, V());
  return (t) =>
    moving.forEach(([dot, p, q], i) => {
      const u = (t % 2) - (i ? 1 : 0);
      dot.visible = u >= 0 && u < 1;
      dot.position.lerpVectors(p, q, u);
    });
}
function lever(g, [a, b, c], on) {
  floor(g, -1.85);
  box(g, 3.4, 0.19, 1.2, ink, V(0, -1.72, 0));
  mesh(g, new T.CylinderGeometry(0.15, 0.62, 2.12, 4), blue, V(0, -0.6, 0));
  const beam = group(g, V(0, 0.51, 0));
  box(beam, 5.6, 0.25, 0.37, steel, V());
  rod(g, V(0, 0.51, -0.4), V(0, 0.51, 0.4), 0.16, gold);
  for (let i = -5; i <= 5; i++)
    if (i && on[0]) {
      box(beam, 0.035, 0.2, 0.39, ink, V(0.5 * i, 0, 0));
      ball(beam, 0.054, plain(white), V(0.5 * i, -0.015, 0.21), 12);
    }
  const weights = [];
  for (const [x, f, color] of [
    [-1, c, orange],
    [a * 0.5, b, blue],
  ]) {
    const pivot = group(beam, V(x, 0, 0));
    pivot.userData.tool = x < 0 ? 'left' : 'right';
    weights.push(pivot);
    rod(pivot, V(), V(0, -0.64, 0), 0.025, ink);
    const h = 0.13 * f;
    for (let j = 0; j < f; j++)
      mesh(pivot, new T.CylinderGeometry(0.255, 0.255, 0.12, 36), color, V(0, -0.65 - 0.13 * j, 0));
    if (on[1]) arrow(pivot, V(0.28, -0.18, 0.2), V(0.28, -0.3 - 0.2 * f, 0.2), red, 0.025);
    if (on[2])
      label(pivot, V(0, -0.62 - h / 2, 0), f + ' N · 第' + Math.abs(x * 2) + '格', color, Math.sign(x));
  }
  return (t) => {
    beam.rotation.z =
      Math.sign(2 * c - a * b) * 0.21 * (1 - Math.exp(-3 * (t % 5))) * (0.9 + 0.1 * Math.cos(6 * t));
    for (const p of weights) p.rotation.z = -beam.rotation.z;
  };
}
function float(g, [a, b, c], on) {
  const side = 1.48 * Math.cbrt(c / 1000),
    mid = side * (0.5 - a / 100),
    water = -0.02;
  floor(g, -2.02, 6);
  box(g, 3.85, 0.18, 3.25, ink, V(0, -1.98, 0));
  box(g, 3.68, 1.88, 3.08, plain(0x009def, 0.16 + b * 0.12), V(0, -0.96, 0));
  box(g, 3.7, 0.02, 3.1, plain(0x20d7ea, 0.52), V(0, water, 0));
  if (on[0])
    for (const s of [-1, 1]) {
      box(g, 3.8, 2.58, 0.035, plain(0x71c2fb, 0.18), V(0, -0.61, s * 1.59));
      box(g, 0.035, 2.58, 3.2, plain(0x65d3da, 0.18), V(s * 1.89, -0.61, 0));
      for (const d of [-1, 1]) rod(g, V(s * 1.9, -1.9, d * 1.59), V(s * 1.9, 0.68, d * 1.59), 0.021, steel);
    }
  box(g, side, side, side, orange, V(0, mid + water, 0), 0.045);
  for (let i = 0; i <= 10; i++)
    box(
      g,
      i % 5 ? 0.14 : 0.33,
      0.016,
      0.015,
      ink,
      V(0, water + mid + side * (i / 10 - 0.5), side / 2 + 0.01),
    );
  if (on[1] && a > 0)
    arrow(
      g,
      V(1.23, (-0.5 * side * a) / 100, 0),
      V(1.23, (-0.5 * side * a) / 100 + 0.000009 * a * b * c, 0),
      red,
      0.04,
      0.21,
    );
  if (on[2]) {
    label(g, V(-1.66, water, 0.8), '液面', aqua, -1);
    label(g, V(0, water + mid, side / 2), '浸入 ' + a + '%', orange);
  }
  return (t) => (g.rotation.y = (t * tau) / 24);
}
function spring(g, [mass, k, amp], on, ctx) {
  const w = Math.sqrt(k / mass),
    block = group(g),
    coil = group(g, V(-2.56, 0, 0));
  floor(g, -0.81, 6.3);
  box(g, 5.92, 0.23, 1.58, ink, V(0, -0.67, 0));
  box(g, 0.3, 1.98, 1.45, blue, V(-2.72, 0.32, 0));
  for (const s of [-1, 1]) rod(g, V(-2.6, -0.49, 0.36 * s), V(2.8, -0.49, 0.36 * s), 0.057, steel);
  for (let i = -12; i <= 12; i++)
    box(g, 0.024, 0.017, i % 3 ? 0.125 : 0.235, white, V(0.125 * i, -0.55, 0.63));
  tube(
    coil,
    series(192, (t) => V(t * 2.08, 0.255 * Math.sin(12 * tau * t), 0.255 * Math.cos(12 * tau * t))),
    0.041,
    mat(0x4e90be, { metalness: 0.5 }),
  );
  box(block, 0.96, 0.88, 1.01, 0xff9424, V(), 0.11);
  box(block, 0.56, 0.38, 0.03, ink, V(0, 0.01, 0.51));
  for (const s of [-1, 1]) ball(block, 0.046, steel, V(s * 0.2, 0.02, 0.53));
  if (on[0]) {
    path(g, [V(0, -0.55, 0.7), V(0, 1.22, 0.7)], ctx.dark ? white : ink, 1, true);
    if (on[2]) label(g, V(0, 1.1, 0.7), '平衡位置', teal, -1);
  }
  const force = group(block, V(0, 0.71, 0));
  if (on[1]) arrow(force, V(), V(1, 0, 0), red, 0.032, 0.18);
  if (on[2]) label(block, V(0, 0, 0.43), mass + ' kg', orange);
  return (t) => {
    const x = 0.125 * amp * Math.cos(w * t);
    block.position.x = x;
    coil.scale.x = (2.08 + x) / 2.08;
    force.scale.x = -x * Math.sqrt(k / 10);
    force.visible = Math.abs(x) > 0.012;
  };
}
export const physics = { optics, lever, float, spring };
