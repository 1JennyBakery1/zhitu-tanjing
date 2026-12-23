import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { stats } from './catalog.js';
export const V = (...a) => new T.Vector3(...a),
  rad = Math.PI / 180,
  tau = 2 * Math.PI;
const add = (g, o, p) => {
  g.add(o);
  if (p) o.position.copy(p);
  return o;
};
const group = (g, p) => add(g, new T.Group(), p);
const mat = (color, opts) =>
  new T.MeshStandardMaterial({ color, roughness: 0.33, metalness: 0.12, ...opts });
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
export function dispose(root) {
  const done = new Set();
  root.traverse((n) => {
    for (const r of [n.geometry, n.material, n.material?.map])
      if (r && !done.has(r)) {
        r.dispose();
        done.add(r);
      }
  });
  root.clear();
}
export function earth(g, [a, b, c], on, ctx) {
  const tilt = group(g),
    spin = group(tilt),
    sun = V(Math.sin(rad * a), 0, Math.cos(rad * a));
  tilt.rotation.z = -b * rad;
  const surface = new T.ShaderMaterial({
    uniforms: { world: { value: ctx.world }, sun: { value: sun } },
    vertexShader: `varying vec2 coord;varying vec3 N;varying vec3 eye;
 void main(){coord=uv; N=mat3(modelMatrix)*normal;eye=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D world;uniform vec3 sun;varying vec2 coord;varying vec3 N;varying vec3 eye;
 void main(){vec3 albedo=texture2D(world,coord).rgb;vec3 n=normalize(N);float d=dot(n,sun);float day=smoothstep(-.035,.035,d);float rim=1.-max(0.,normalize(eye).z);
 float ocean=smoothstep(.02,.10,albedo.b-albedo.r);vec3 blue=vec3(.006,.145,.47);vec3 land=albedo*1.35+vec3(.018,.045,.058);vec3 base=mix(land,albedo*1.45+blue,ocean);
 vec3 color=base*(.56+.65*max(d,0.))+vec3(.012,.03,.058);vec3 night=vec3(.003,.012,.058)+vec3(.12,.24,.41)*albedo*.61;
 color=mix(night,color,day);color+=pow(rim,3.15)*vec3(.10,.46,.88)*(.35+.7*day);color+=pow(rim,12.)*vec3(.32,.6,.75);gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`,
  });
  ball(spin, 2, surface, V(), 128);
  const haze = new T.ShaderMaterial({
    transparent: true,
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `varying vec3 nn;void main(){nn=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 nn;void main(){float a=abs(normalize(nn).z);gl_FragColor=vec4(.19,.67,1.,.48*smoothstep(.03,.405,a));}`,
  });
  ball(g, 2.15, haze, V(), 96);
  const light = ctx.dark ? 0xd1ecff : 0x326b99;
  const circle = (lat, r = 2.009) =>
    series(128, (t) =>
      V(
        Math.cos(t * tau) * r * Math.cos(lat * rad),
        r * Math.sin(lat * rad),
        Math.sin(t * tau) * r * Math.cos(lat * rad),
      ),
    );
  if (on[0]) {
    for (let k = -75; k <= 75; k += 15) if (k) path(tilt, circle(k), 0xb8dbff, 0.29);
    for (let k = 0; k < 12; k++)
      path(
        spin,
        series(128, (t) =>
          V(
            2.01 * Math.cos(t * tau) * Math.cos((k * Math.PI) / 12),
            2.01 * Math.sin(t * tau),
            2.01 * Math.cos(t * tau) * Math.sin((k * Math.PI) / 12),
          ),
        ),
        0xc3e7ff,
        0.23,
      );
    tube(tilt, circle(0, 2.013).slice(0, -1), 0.009, plain(0xc3f7ff, 0.91), true);
  }
  const lr = 2.02 * Math.cos(c * rad),
    ly = 2.02 * Math.sin(c * rad);
  tube(tilt, circle(c, 2.02).slice(0, -1), 0.016, plain(gold), true);
  const point = V(lr * 0.22, ly, lr * Math.sqrt(1 - 0.22 ** 2));
  ball(tilt, 0.064, plain(0xffffff), point);
  ball(tilt, 0.045, plain(0xff9822), point.clone().multiplyScalar(1.015));
  rod(tilt, V(0, -2.54, 0), V(0, 2.54, 0), 0.018, plain(light));
  for (const k of [-1, 1]) ball(tilt, 0.047, plain(light), V(0, 2.54 * k, 0));
  if (on[1]) {
    const ortho = V(sun.z, 0, -sun.x);
    for (let i = -2; i <= 2; i++) {
      const y = i * 0.53,
        offset = V(0, y, 0).addScaledVector(ortho, -0.17);
      const start = offset.clone().addScaledVector(sun, 3.52 - Math.abs(i) * 0.15),
        end = offset.clone().addScaledVector(sun, Math.sqrt(4 - y * y) + 0.17);
      arrow(g, start, end, ctx.dark ? 0xffd980 : 0xf49c18, 0.018, 0.17);
    }
  }
  if (on[2]) {
    label(tilt, V(0, 2.42, 0), '地轴', 0x6ab9fc, 1, -4);
    label(tilt, point, c === 0 ? '赤道' : (c > 0 ? '北纬 ' : '南纬 ') + Math.abs(c) + '°', gold, -1, -4);
    if (on[0] && Math.abs(c) > 12) label(tilt, V(1.34, 0, 1.5), '赤道', aqua, 1, 12);
  }
  return (t) => {
    spin.rotation.y = -3.27 + (t * tau) / 30;
  };
}
export function cube(g, [angle, length], on, ctx, live) {
  const l = 1.48 * (length / 5) ** 0.28,
    frame = group(g),
    colors = [0x3084ef, 0xf29d22, 0xf29d22, 0x0cbfab, 0x0cbfab, 0x3084ef];
  let faces = [];
  function face(parent, i, pos) {
    let p = group(parent, pos);
    box(
      p,
      l - 0.02,
      0.052,
      l - 0.02,
      mat(on[0] ? colors[i] : blue, { roughness: 0.38, metalness: 0.045 }),
      V(),
      0.026,
    );
    if (on[1])
      for (let s of [-1, 1]) {
        rod(p, V(-l / 2, 0, (s * l) / 2), V(l / 2, 0, (s * l) / 2), 0.016, plain(white));
        rod(p, V((s * l) / 2, 0, -l / 2), V((s * l) / 2, 0, l / 2), 0.016, plain(white));
      }
    if (on[2]) label(p, V(), 'ABCDEF'[i], colors[i], 0);
    faces[i] = p;
    return p;
  }
  face(frame, 0, V());
  let hinges = [];
  for (let i = 0; i < 4; i++) {
    const side = group(frame);
    side.rotation.y = (i * Math.PI) / 2;
    let h = group(side, V(l / 2, 0, 0));
    hinges.push(h);
    face(h, [1, 3, 2, 4][i], V(l / 2, 0, 0));
    if (!i) {
      let k = group(h, V(l, 0, 0));
      hinges.push(k);
      face(k, 5, V(l / 2, 0, 0));
    }
  }
  return (t, active) => {
    const x = active ? 45 * (1 - Math.cos((t * tau) / 10)) : live.values[0];
    for (let h of hinges) h.rotation.z = x * rad;
    frame.position.set(0, 0, 0);
    frame.updateMatrixWorld(true);
    let bounds = new T.Box3();
    for (const f of faces)
      for (const a of [-1, 1])
        for (const b of [-1, 1]) bounds.expandByPoint(f.localToWorld(V((a * l) / 2, 0, (b * l) / 2)));
    frame.position.copy(bounds.getCenter(V()).multiplyScalar(-1));
    return x;
  };
}
export function swing(g, [l, grav, start], on, ctx) {
  const metal = mat(0xb4cde0, { metalness: 0.48, roughness: 0.28 }),
    foot = mat(0x2466a7);
  const groups = [];
  floor(g, -1.99, 6.8);
  box(g, 4.85, 0.18, 1.46, foot, V(0, -1.87, 0), 0.088);
  box(g, 4.73, 0.087, 1.38, metal, V(0, -1.74, 0));
  for (const s of [-1, 1]) {
    rod(g, V(s * 2.08, -1.7, 0), V(s * 2.08, 1.99, 0), 0.067, metal);
    rod(g, V(s * 2.08, -1.7, 0), V(s * 2.08, -1.43, 0), 0.13, foot);
    box(g, 0.3, 0.27, 0.31, foot, V(s * 2.08, 1.87, 0));
  }
  box(g, 4.78, 0.18, 0.21, metal, V(0, 1.88, 0));
  for (let i = 0; i < 2; i++) {
    const len = i ? l : 1,
      x = i ? 0.96 : -0.96,
      r = len * 1.95;
    const color = i ? blue : orange;
    box(g, 0.27, 0.35, 0.34, foot, V(x, 1.8, 0));
    const pivot = V(x, 1.62, 0);
    ball(g, 0.106, color, pivot);
    const pend = group(g, pivot);
    groups.push([pend, len]);
    rod(pend, V(), V(0, -r, 0), 0.014, mat(0x54718d));
    rod(pend, V(0, -r + 0.09, 0), V(0, -r + 0.27, 0), 0.045, metal);
    ball(pend, 0.208, mat(color, { metalness: 0.36, roughness: 0.15 }), V(0, -r, 0), 48);
    if (on[0])
      tube(
        g,
        series(36, (t) =>
          V(
            x + r * Math.sin((t - 0.5) * start * rad * 2),
            1.62 - r * Math.cos((t - 0.5) * start * rad * 2),
            0,
          ),
        ),
        0.014,
        plain(color, 0.65),
      );
    if (on[1]) path(g, [pivot, V(x, -1.58, 0)], ctx.dark ? 0xbbd8eb : 0x526783, 0.7, true);
    if (on[2]) label(pend, V(0, -r, 0), len + ' m', color, i ? 1 : -1, 18);
  }
  return (t) => {
    for (const [pend, len] of groups) pend.rotation.z = start * rad * Math.cos(t * Math.sqrt(grav / len));
  };
}
export function projectile(g, [a, b, c], on, ctx) {
  const angle = a * rad,
    flight = (2 * b * Math.sin(angle)) / c,
    r = (b * b * Math.sin(2 * angle)) / c,
    h = (0.5 * (b * Math.sin(angle)) ** 2) / c;
  const scale = Math.min(5.32 / r, 3.35 / h),
    y = -Math.max(0.72, h * scale * 0.5),
    p = (t) => V((t - 0.5) * r * scale, y + 4 * h * scale * t * (1 - t), 0);
  box(g, 6.18, 0.12, 2.92, mat(ctx.dark ? 0x1b4364 : 0xa5d4f6), V(0, y - 0.16, 0));
  const grid = new T.GridHelper(6, 16, 0x36bedb, 0x588bb9);
  grid.scale.z = 0.46;
  grid.position.y = y - 0.095;
  g.add(grid);
  if (on[0]) {
    tube(g, series(70, p), 0.024, plain(0x1b9dd8));
    path(g, [p(0.5), V(0, y, 0)], 0x428ad0, 0.9, true);
  }
  const item = group(g);
  ball(item, 0.138, mat(orange, { metalness: 0.22 }), V());
  let vel = group(item);
  if (on[1]) {
    arrow(vel, V(), V(0.97 * Math.cos(angle), 0, 0), 0x10c792, 0.022);
    let vertical = group(vel);
    arrow(vertical, V(), V(0, Math.sin(angle) * 0.97, 0), 0xff6d49, 0.022);
    vel.userData.y = vertical;
  }
  if (on[2]) {
    label(g, p(0), '发射点', blue, -1, 28);
    label(g, p(1), '落点', orange, 1, 28);
    label(g, p(0.5), '最高点', aqua, 1, -20);
  }
  return (t) => {
    let progress = Math.min(1, (t % (flight + 0.7)) / flight);
    item.position.copy(p(progress));
    if (on[1]) vel.userData.y.scale.y = 1 - 2 * progress;
  };
}
export function dna(g, [n, split, phase], on) {
  const parent = group(g);
  parent.rotation.z = -0.64;
  const helix = group(parent);
  const k = Math.min(1, 23 / n);
  helix.scale.setScalar(k);
  const dy = 0.224,
    cent = (n - 1) / 2;
  const coord = (i, j) => {
    const a = (i * tau) / 10 + j * Math.PI;
    return V(0.92 * Math.cos(a) + (1 - 2 * j) * split * 0.009, (i - cent) * dy, -0.92 * Math.sin(a));
  };
  const shell = [mat(0x1593f8), mat(0x05c3c6)],
    bases = [mat(0xfa5461), mat(0xffb622), mat(0x9e69ff), mat(0x0ed292)],
    bond = plain(0xf1f9ff, 0.9);
  for (let j = 0; j < 2; j++) {
    tube(
      helix,
      series(n * 5, (t) => coord(t * (n - 0.35) - 0.325, j)),
      0.081,
      shell[j],
    );
    for (let i = 0; i < n; i++) ball(helix, 0.111, shell[j], coord(i, j), 18);
  }
  for (let i = 0; i < n; i++) {
    const a = coord(i, 0),
      b = coord(i, 1),
      c = a.clone().lerp(b, 0.44),
      d = b.clone().lerp(a, 0.44);
    c.x += split * 0.00792;
    d.x -= split * 0.00792;
    let pair = [0, 2, 1, 0, 3, 3, 2, 2][i % 8];
    if (on[0]) {
      rod(helix, a, c, 0.067, bases[pair]);
      rod(helix, b, d, 0.067, bases[pair ^ 1]);
      ball(helix, 0.067, bases[pair], c, 12);
      ball(helix, 0.067, bases[pair ^ 1], d, 12);
      if (on[1] && split < 7)
        for (let j = 0; j < (pair > 1 ? 3 : 2); j++) {
          const shift = V(0, (j - (pair > 1 ? 1 : 0.5)) * 0.047, 0);
          rod(helix, c.clone().add(shift), d.clone().add(shift), 0.012, bond, 7);
        }
      if (on[2] && (i === 3 || i === Math.max(6, 1 + 8 * Math.floor((n - 2) / 8))))
        label(
          helix,
          c,
          'ATGC'[pair] + ' – ' + 'ATGC'[pair ^ 1],
          bases[pair].color.getHex(),
          i > 3 ? 1 : -1,
          -6,
        );
    }
  }
  if (on[2]) label(helix, coord(Math.floor(cent), 1), '糖磷酸骨架', aqua, 1, 18);
  return (t) => {
    helix.rotation.y = (t * tau) / 18 + phase * rad;
  };
}
export function cone(g, [angle, d], on, ctx) {
  let model = group(g);
  const h = 2.23,
    k = Math.tan(35 * rad),
    a = angle * rad;
  for (let s of [1, -1]) {
    const col = s > 0 ? 0x0ba8d7 : 0x4073ee;
    const shell = mesh(
      model,
      new T.ConeGeometry(h * k, h, 100, 1, true),
      mat(col, {
        transparent: true,
        opacity: 0.4,
        side: T.DoubleSide,
        depthWrite: false,
        roughness: 0.24,
      }),
      V(0, (h * s) / 2, 0),
    );
    if (s > 0) shell.rotation.z = Math.PI;
    tube(
      model,
      series(100, (t) => V(h * k * Math.cos(t * tau), s * h, h * k * Math.sin(t * tau))).slice(0, -1),
      0.012,
      plain(col),
      true,
    );
    if (on[1])
      for (let i = 0; i < 16; i++) {
        let t = (i * tau) / 16;
        path(model, [V(), V(h * k * Math.cos(t), s * h, h * k * Math.sin(t))], col, 0.56);
      }
  }
  if (on[0]) {
    let p = group(model, V(-d * Math.sin(a), d * Math.cos(a), 0));
    p.rotation.z = a;
    let plane = mesh(p, new T.PlaneGeometry(4.9, 3.72), plain(0xffad39, 0.22));
    plane.rotation.x = -Math.PI / 2;
    const points = [V(-2.45, 0, 1.86), V(2.45, 0, 1.86), V(2.45, 0, -1.86), V(-2.45, 0, -1.86)];
    tubeOutline(p, points, 0.01, 0xf49a28);
  }
  let tag = null;
  for (let s of [-1, 1]) {
    let list = [];
    const flush = () => {
      if (list.length >= 2) tube(model, list, 0.036, plain(0xff6b26));
      list = [];
    };
    for (let i = 0; i <= 600; i++) {
      const t = (tau * i) / 600,
        den = s * Math.cos(a) - k * Math.cos(t) * Math.sin(a),
        y = d / den;
      if (y > 0 && y <= h) {
        const q = V(y * k * Math.cos(t), y * s, y * k * Math.sin(t));
        list.push(q);
        if (!tag || q.z > tag.z) tag = q;
      } else flush();
    }
    flush();
  }
  if (on[2] && tag) label(model, tag, stats('cone', [angle])[0][1], 0xff6b26, 1, -33);
  return (t) => {
    model.rotation.y = (t * tau) / 24;
  };
}
function tubeOutline(g, p, r, c) {
  for (let i = 0; i < p.length; i++) rod(g, p[i], p[(i + 1) % p.length], r, plain(c));
}
export function terrain(g, [step, height, offset], on, ctx) {
  const hill = group(g);
  const pt = (t, a) => {
    const r = (1 - t) * (1 + 0.095 * Math.sin(3 * a) + 0.093 * Math.cos(5 * a) + 0.027 * Math.cos(8 * a));
    return V(
      (1.65 * t * offset) / 100 + 2.36 * r * Math.cos(a),
      -0.96 + height * 2.12 * t,
      1.84 * r * Math.sin(a),
    );
  };
  const colors = [
    0x086f83, 0x16a5a0, 0x32bc8c, 0x70c769, 0xa1cc58, 0xbed553, 0xe5ce68, 0xf0b043, 0xe8963a, 0xd37727,
    0xa4542b, 0x915134,
  ];
  const n = 144;
  for (let y = 0; y < 600; y += step) {
    const lo = y / 600,
      hi = Math.min(1, (y + step) / 600);
    let verts = [],
      indices = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * tau;
      verts.push(...pt(lo, t).toArray(), ...pt(hi, t).toArray());
      const j = i * 2,
        l = (j + 2) % (n * 2);
      indices.push(j, j + 1, l, l, j + 1, l + 1);
    }
    let geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    mesh(hill, geo, mat(on[1] ? colors[y / 50] : 0x54b6ad, { roughness: 0.85, side: T.DoubleSide }));
    if (on[0]) tube(hill, series(n, (t) => pt(lo, t * tau)).slice(0, -1), 0.011, plain(0xfafff2), true);
    if (on[2] && y > 0 && y % 200 === 0) label(hill, pt(lo, 2.4), y + ' m', 0x18b58c, -1, 9);
  }
  let summit = pt(1, 0);
  if (on[2]) label(hill, summit, '600 m', orange, 1, -18);
  const flag = group(hill, summit);
  rod(flag, V(), V(0, 0.37, 0), 0.015, ink);
  mesh(
    flag,
    new T.BufferGeometry().setAttribute(
      'position',
      new T.Float32BufferAttribute([0, 0.37, 0, 0.28, 0.265, 0, 0, 0.18, 0], 3),
    ),
    plain(0xf95a30),
  );
  box(hill, 5.65, 0.16, 4.62, mat(ctx.dark ? 0x145476 : 0x69c2d9), V(0, -1.065, 0), 0.08);
  floor(hill, -1.19, 7.8);
  return (t) => (hill.rotation.y = (t * tau) / 28);
}
export function cell(g, [cut, sep, nuclear], on, ctx) {
  const cell = group(g),
    body = group(cell);
  body.rotation.y = (90 + cut / 2) * rad;
  body.scale.set(1.07, 0.94, 1.01);
  const r = 2.18,
    phi = tau - cut * rad;
  if (on[0]) {
    mesh(
      body,
      new T.SphereGeometry(r, 88, 64, 0, phi),
      mat(0x14b9ca, {
        opacity: 0.39,
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
        roughness: 0.2,
      }),
    );
    for (let a of [0, phi])
      tube(
        body,
        series(80, (t) =>
          V(
            -r * Math.cos(a) * Math.sin(Math.PI * t),
            r * Math.cos(Math.PI * t),
            r * Math.sin(a) * Math.sin(Math.PI * t),
          ),
        ),
        0.054,
        mat(0x0da7c5),
      );
    if (on[2]) label(cell, V(-2.22, 0.42, 0), '细胞膜', 0x00bfcc, -1, 5);
  }
  const scale = 1 + sep * 0.005;
  const core = group(cell, V(-0.31 * scale, 0.13, 0.24 + sep * 0.008));
  core.scale.setScalar(nuclear);
  ball(
    core,
    0.76,
    mat(0x8d65de, { transparent: true, opacity: 0.57, roughness: 0.18, depthWrite: false }),
    V(),
    64,
  );
  ball(core, 0.37, mat(0x8540c0), V(0.1, 0.03, 0.11));
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4,
      b = Math.acos(1 - (2 * i) / 16);
    ball(
      core,
      0.044,
      0xe8a4ed,
      V(0.76 * Math.sin(b) * Math.cos(a), 0.76 * Math.cos(b), 0.76 * Math.sin(b) * Math.sin(a)),
      12,
    );
  }
  if (on[2]) label(core, V(0, 0.37, 0.6), '细胞核', 0xa97dfa, -1, -30);
  if (on[1]) {
    for (const [i, p] of [
      [1, [0.96, 0.9, 0.31]],
      [2, [-1.23, -0.33, 0.66]],
      [3, [0.58, -1.19, -0.56]],
      [4, [-0.91, 0.92, -0.85]],
      [5, [1.42, -0.22, -0.64]],
    ]) {
      const mito = group(cell, V(...p).multiplyScalar(scale));
      mito.rotation.z = i * 0.68 + 0.9;
      mito.rotation.x = i * 0.41;
      const bean = series(30, (t) => V((t - 0.5) * 0.68, 0.11 * Math.sin(t * Math.PI), 0));
      tube(mito, bean, 0.17, mat(0xff8330));
      for (const e of [0, 30]) ball(mito, 0.17, 0xff8330, bean[e]);
      tube(
        mito,
        series(50, (t) =>
          V((t - 0.5) * 0.64, 0.11 * Math.sin(t * Math.PI) + 0.083 * Math.sin(t * tau * 4), 0.15),
        ),
        0.025,
        plain(0xffed8c),
      );
      if (on[2] && i === 1) label(mito, V(), '线粒体', orange, 1, -15);
    }
    const er = group(cell, V(-0.23, -0.02, -0.15).multiplyScalar(scale));
    for (let j = 0; j < 5; j++)
      tube(
        er,
        series(40, (t) => {
          let a = 1.65 + t * 2.65;
          return V(
            Math.cos(a) * (1.04 + 0.08 * j),
            0.3 + 0.14 * j + 0.095 * Math.sin(11 * t + j),
            Math.sin(a) * 1.12,
          );
        }),
        0.084,
        mat(0x3887cc),
      );
    if (on[2]) label(er, V(-1.05, 0.7, -0.42), '内质网', blue, -1, -12);
    const golgi = group(cell, V(0.93, -0.43, 0.78).multiplyScalar(scale));
    golgi.rotation.z = 0.45;
    for (let j = 0; j < 5; j++)
      tube(
        golgi,
        series(18, (t) =>
          V(
            (t - 0.5) * (0.77 - 0.055 * j),
            0.13 * j - 0.16 * Math.sin(Math.PI * t),
            0.05 * Math.sin(t * tau),
          ),
        ),
        0.062,
        mat(0xf16b8d),
      );
    if (on[2]) label(golgi, V(0.12, 0.15, 0), '高尔基体', 0xf2738c, 1, 20);
    const dots = mat(0x26b993);
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4,
        b = Math.acos(1 - (2 * i) / 46),
        d = scale * (1.42 + 0.33 * Math.cos(i * 8));
      ball(
        cell,
        0.052 + 0.029 * Math.sin(i * 6.13),
        dots,
        V(d * Math.sin(b) * Math.cos(a), d * Math.cos(b), d * Math.sin(b) * Math.sin(a)),
        12,
      );
    }
  }
  return (t) => (cell.rotation.y = (t * tau) / 26);
}
export const builders = { cube, earth, swing, cone, terrain, dna, throw: projectile, cell };
