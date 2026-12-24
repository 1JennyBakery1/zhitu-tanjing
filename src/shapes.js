import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const V = (...a) => new T.Vector3(...a),
  rad = Math.PI / 180,
  tau = 2 * Math.PI;
const add = (g, o, p) => {
  g.add(o);
  if (p) o.position.copy(p);
  return o;
};
const group = (g, p) => add(g, new T.Group(), p);
const mat = (color, opts) => new T.MeshStandardMaterial({ color, roughness: 0.33, metalness: 0.12, ...opts });
const plain = (color, opacity = 1) =>
  new T.MeshBasicMaterial({
    color,
    opacity,
    transparent: opacity < 1,
    depthWrite: opacity === 1,
    side: T.DoubleSide,
  });
const mesh = (g, geo, m, p) => add(g, new T.Mesh(geo, m.isMaterial ? m : mat(m)), p);
const ball = (g, r, m, p, w = 32) => mesh(g, new T.SphereGeometry(r, w, w / 2), m, p);
const box = (g, x, y, z, m, p, r = 0.035) => mesh(g, new RoundedBoxGeometry(x, y, z, 2, r), m, p);
function rod(g, a, b, r, m, n = 16) {
  const dv = b.clone().sub(a);
  if (dv.length() < 1e-6) return;
  const x = mesh(g, new T.CylinderGeometry(r, r, dv.length(), n), m, a.clone().lerp(b, 0.5));
  x.quaternion.setFromUnitVectors(V(0, 1, 0), dv.normalize());
  return x;
}
function arrow(g, a, b, color, r = 0.016, h = 0.18) {
  const u = b.clone().sub(a);
  if (u.length() < 0.015) return;
  h = Math.min(u.length() * 0.45, h);
  u.normalize();
  rod(g, a, b.clone().addScaledVector(u, -h), r, plain(color));
  const head = mesh(
    g,
    new T.ConeGeometry(r * 3.1, h, 20),
    plain(color),
    b.clone().addScaledVector(u, -h / 2),
  );
  head.quaternion.setFromUnitVectors(V(0, 1, 0), u);
}
const series = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));
function path(g, pts, c, o = 1, dashed = false) {
  let m = dashed
    ? new T.LineDashedMaterial({
        color: c,
        transparent: true,
        opacity: o,
        dashSize: 0.08,
        gapSize: 0.055,
        depthWrite: false,
      })
    : new T.LineBasicMaterial({ color: c, opacity: o, transparent: true, depthWrite: false });
  const l = add(g, new T.Line(new T.BufferGeometry().setFromPoints(pts), m));
  if (dashed) l.computeLineDistances();
  return l;
}
function tube(g, pts, r, m, loop = false) {
  const curve = new T.CatmullRomCurve3(pts, loop);
  return mesh(g, new T.TubeGeometry(curve, Math.max(32, pts.length * 2), r, 10, loop), m);
}
function label(g, p, name, color, dir = 1, dy = 0) {
  const node = group(g, p);
  node.userData.label = { name, color, dir, dy };
  return node;
}
function floor(g, y, width = 5) {
  const tex = new T.CanvasTexture(
    Object.assign(document.createElement('canvas'), { width: 128, height: 128 }),
  );
  const c = tex.image.getContext('2d'),
    q = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  q.addColorStop(0, 'rgba(16,52,102,.32)');
  q.addColorStop(0.65, 'rgba(23,69,124,.14)');
  q.addColorStop(1, 'rgba(42,83,125,0)');
  c.fillStyle = q;
  c.fillRect(0, 0, 128, 128);
  let plane = mesh(
    g,
    new T.PlaneGeometry(width, width * 0.65),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
    V(0, y, 0),
  );
  plane.rotation.x = -Math.PI / 2;
  return plane;
}
const aqua = 0x1bdcd6,
  blue = 0x237cea,
  orange = 0xff9d21,
  gold = 0xffbf46,
  white = 0xeefaff,
  ink = 0x294667;
function dispose(root) {
  const done = new Set();
  root.traverse((n) => {
    for (const r of [n.geometry, n.material, n.material?.map])
      if (r && !r.userData?.shared && !done.has(r)) {
        r.dispose();
        done.add(r);
      }
  });
  root.clear();
  root.rotation.set(0, 0, 0);
}

export {
  V,
  rad,
  tau,
  add,
  group,
  mat,
  plain,
  mesh,
  ball,
  box,
  rod,
  arrow,
  series,
  path,
  tube,
  label,
  floor,
  aqua,
  blue,
  orange,
  gold,
  white,
  ink,
  dispose,
};
