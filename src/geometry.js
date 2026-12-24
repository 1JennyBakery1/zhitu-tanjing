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
  label,
  path,
  series,
  tube,
  mat,
  plain,
  blue,
  aqua,
  gold,
  white,
  ink,
} from './shapes.js';
const rose = 0xff624e,
  jade = 0x0cb29f;
function ring(g, x, y, r, color) {
  if (r > 0)
    tube(
      g,
      series(72, (t) => V(x + r * Math.cos(t * tau), y, r * Math.sin(t * tau))).slice(0, -1),
      0.022,
      plain(color),
      true,
    );
}
function horizontal(g, x, y, r, color) {
  const face = mesh(g, new T.CircleGeometry(r, 88), color, V(x, y, 0));
  face.rotation.x = -Math.PI / 2;
  return face;
}
const rotate = (m) => (t) => (m.rotation.y = (t * tau) / 24);
function section(g, [a, b], on) {
  const m = group(g),
    R = 1.65 + b * 0.105,
    y = (R * a) / 100,
    r = Math.sqrt(Math.max(0, R * R - y * y));
  if (on[0]) {
    ball(
      m,
      R,
      mat(blue, { transparent: true, opacity: 0.21, side: T.DoubleSide, depthWrite: false }),
      V(),
      80,
    );
    ring(m, 0, 0, R, 0x58beff);
    for (let i = 0; i < 6; i++) {
      const meridian = group(m);
      meridian.rotation.y = (i * Math.PI) / 6;
      path(
        meridian,
        series(96, (t) => V(R * Math.cos(t * tau), R * Math.sin(t * tau), 0)),
        blue,
        0.42,
      );
    }
  }
  const plane = mesh(m, new T.PlaneGeometry(4.95, 4.95), plain(0x32c8db, 0.16), V(0, y, 0));
  plane.userData = { tool: 'section', radius: R };
  plane.rotation.x = -Math.PI / 2;
  if (r > 0) {
    horizontal(m, 0, y, r, plain(gold, 0.61));
    ring(m, 0, y, r, rose);
  }
  const p = V(r, y, 0);
  ball(m, 0.085, blue, V());
  ball(m, 0.08, rose, p);
  if (on[1]) {
    rod(m, V(), p, 0.026, ink);
    rod(m, V(), V(0, y, 0), 0.029, plain(blue));
    rod(m, V(0, y, 0), p, 0.033, plain(rose));
    if (r > 0.16 && Math.abs(y) > 0.18)
      path(m, [V(0, y - Math.sign(y) * 0.15, 0), V(0.15, y - Math.sign(y) * 0.15, 0), V(0.15, y, 0)], ink);
  }
  if (on[2]) {
    label(m, V(), '球心', blue, -1);
    label(m, p, r ? 'r = ' + +((r * b) / R).toFixed(2) + ' cm' : '切点', rose);
    if (Math.abs(y) > 0.3)
      label(m, V(0, y / 2, 0), 'd = ' + +((Math.abs(a) * b) / 100).toFixed(2) + ' cm', blue, -1);
  }
  return rotate(m);
}
function volume(g, [a, b, c], on) {
  const m = group(g),
    k = Math.min(1.27 / b, 3.45 / c),
    r = k * b,
    h = k * c;
  for (const i of [-1, 1]) {
    const x = 1.5 * i,
      top = i < 0 ? 0 : r;
    if (on[0])
      mesh(
        m,
        new T.CylinderGeometry(top, r, h, 72, 1, true),
        mat(0x52abfa, { transparent: true, opacity: 0.23, depthWrite: false, side: T.DoubleSide }),
        V(x, 0, 0),
      );
    ring(m, x, -h / 2, r, blue);
    ring(m, x, h / 2, top, blue);
    const filled = i < 0 ? 1 : a / 3;
    if (filled) {
      const y = ((filled - 1) * h) / 2;
      mesh(
        m,
        new T.CylinderGeometry(top * 0.98, r * 0.98, h * filled, 80),
        mat(i < 0 ? 0xff9640 : 0x00b9d3, { transparent: true, opacity: 0.82 }),
        V(x, y, 0),
      );
      if (i > 0) ring(m, x, h * (filled - 0.5), r, 0x045886);
    }
    if (on[1] && i > 0) for (const j of [-1, 1]) ring(m, x, (j * h) / 6, r + 0.01, 0x046cac);
    if (on[2])
      label(m, V(x, h / 2, 0), i < 0 ? '一份圆锥' : '已倒入 ' + a + ' 份', i < 0 ? gold : blue, i, -12);
  }
  return rotate(m);
}
function prism(g, [n, h], on) {
  const m = group(g),
    r = 1.77,
    y = 0.355 * h;
  const pt = (i, s) => V(r * Math.cos((i * tau) / n), s * y, r * Math.sin((i * tau) / n));
  for (const s of [-1, 1]) {
    const face = mesh(m, new T.CircleGeometry(r, n), plain(s > 0 ? 0x29cbd3 : blue, 0.75), V(0, s * y, 0));
    face.rotation.x = -Math.PI / 2;
    for (let j = 0; j < n; j++) {
      const a = pt(j, s),
        b = pt(j + 1, s);
      rod(m, a, b, 0.035, plain(0x155996));
      if (on[1]) ball(m, 0.095, gold, a, 20);
      if (s < 0) continue;
      rod(m, a, pt(j, -1), 0.03, plain(0x19639e));
      if (on[0]) {
        const v = [a, b, pt(j, -1), pt(j + 1, -1)];
        const geom = new T.BufferGeometry().setFromPoints(v);
        geom.setIndex([0, 1, 2, 1, 3, 2]);
        geom.computeVertexNormals();
        mesh(
          m,
          geom,
          mat(j % 2 ? blue : aqua, {
            side: T.DoubleSide,
            transparent: true,
            opacity: 0.38,
            depthWrite: false,
          }),
        );
      }
    }
  }
  if (on[2]) {
    label(m, pt(0, 1), '顶点', gold);
    label(m, V(0, y, 0), '上底面', aqua, -1, -30);
    label(m, V(r, 0, 0), '侧棱', blue);
  }
  return rotate(m);
}
function pythagoras(g, [a, b], on) {
  const m = group(g),
    body = group(m),
    A = V(),
    B = V(a, 0, 0),
    C = V(0, b, 0),
    verts = [A, B, C],
    squares = [];
  for (const [p, q, color] of [
    [A, B, blue],
    [C, A, jade],
    [B, C, 0xff9b30],
  ]) {
    const d = q.clone().sub(p),
      side = d.length(),
      center = p
        .clone()
        .lerp(q, 0.5)
        .add(V(d.y / 2, -d.x / 2, 0));
    squares.push({ p, q, d, color, center, side });
    verts.push(p.clone().add(V(d.y, -d.x, 0)), q.clone().add(V(d.y, -d.x, 0)));
  }
  const bounds = new T.Box3().setFromPoints(verts),
    k = 5.15 / Math.max(...bounds.getSize(V()).toArray());
  body.scale.setScalar(k);
  body.position.copy(bounds.getCenter(V()).multiplyScalar(-k));
  const triangle = new T.Shape([A, B, C].map((v) => new T.Vector2(v.x, v.y)));
  mesh(body, new T.ExtrudeGeometry(triangle, { depth: 0.21, bevelEnabled: false }), white);
  path(body, [V(0.45, 0, 0.23), V(0.45, 0.45, 0.23), V(0, 0.45, 0.23)], ink);
  for (const [i, { p, q, d, color, center, side }] of squares.entries()) {
    rod(body, p, q, 0.041, ink);
    if (!on[i === 2 ? 1 : 0]) continue;
    const tile = group(body, center);
    tile.rotation.z = Math.atan2(d.y, d.x);
    box(tile, side - 0.035, side - 0.035, 0.38, color, V(0, 0, -0.01), 0.08);
    for (let j = 1; j < side; j++)
      for (const dir of [0, 1]) {
        let line = path(
          tile,
          [V(j - side / 2, -side / 2, 0.19), V(j - side / 2, side / 2, 0.19)],
          white,
          0.8,
        );
        line.rotation.z = (dir * Math.PI) / 2;
      }
    if (on[2]) label(tile, V(0, 0, 0.21), +(side * side).toFixed(2) + ' cm²', color, i === 1 ? -1 : 1);
  }
  return (t) => (m.rotation.y = 0.88 * Math.sin((t * tau) / 12));
}
export const math = { section, volume, prism, pythagoras };
