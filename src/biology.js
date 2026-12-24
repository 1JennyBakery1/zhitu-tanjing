import * as T from 'three';
import {
  V,
  rad,
  tau,
  group,
  ball,
  box,
  mesh,
  label,
  tube,
  rod,
  arrow,
  series,
  mat,
  plain,
  blue,
  orange,
  gold,
  white,
  aqua,
} from './shapes.js';
import { breathing } from './extensions.js';
const green = 0x53b842,
  dark = 0x18835f,
  lime = 0xb9db40,
  pink = 0xf35f8c;
const oval = (g, p, x, y, z, m) => {
  const item = ball(g, 1, m, p, 28);
  item.scale.set(x, y, z);
  return item;
};
const spin = (m) => (t) => (m.rotation.y = (t * tau) / 24);
function flower(g, [open, sep], on) {
  const m = group(g),
    offset = sep / 100;
  rod(m, V(0, -2.19, 0), V(0, -0.42, 0), 0.105, dark);
  oval(m, V(0, -0.46, 0), 0.48, 0.3, 0.48, green);
  const leaf = oval(m, V(-0.6, -1.35, 0), 0.94, 0.109, 0.39, green);
  leaf.rotation.z = -0.43;
  leaf.rotation.x = 0.43;
  tube(m, [V(0, -1.62, 0), V(-0.6, -1.26, 0.04), V(-1.42, -1, 0.05)], 0.02, lime);
  for (let i = 0; i < 5; i++) {
    const stalk = group(m);
    stalk.rotation.y = (i * tau) / 5 + 0.24;
    const sepal = oval(stalk, V(0.65, -0.58 - 0.34 * offset, 0), 0.81, 0.12, 0.32, green);
    sepal.rotation.z = -0.16;
    const petal = group(stalk, V(0.24 + 0.48 * offset, -0.32, 0));
    petal.rotation.z = -open * rad;
    if (on[0]) {
      const petalMesh = oval(petal, V(0, 0.96, 0), 0.19, 1.1, 0.74, i % 2 ? 0xff7190 : 0xff89a9);
      const attr = petalMesh.geometry.attributes.position;
      for (let n = 0; n < attr.count; n++) {
        const y = attr.getY(n),
          z = attr.getZ(n);
        attr.setX(n, attr.getX(n) - 0.92 * z * z + 0.55 * y * y);
        attr.setZ(n, z * (1 + 0.37 * y));
      }
      petalMesh.geometry.computeVertexNormals();
      for (const k of [-1, 0, 1])
        tube(
          petal,
          series(18, (t) => V(-0.17 - 0.06 * Math.sin(t * 3) + 0.065 * t, 0.08 + t * 1.59, 0.33 * t * k)),
          0.012,
          plain(0xffbfca, 0.8),
        );
    }
    if (on[1]) {
      const base = group(stalk);
      base.rotation.y = 0.57;
      const r = 0.52 + 0.52 * offset;
      const p = V(r, 1.05, 0.0);
      tube(base, [V(0.17, -0.3, 0), V(0.34, 0.56, 0), p], 0.045, 0xffda71);
      oval(base, p, 0.136, 0.235, 0.128, orange).rotation.z = -0.43;
      if (on[2] && i === 0) {
        label(base, p, '花药', orange);
        label(base, V(0.34, 0.56, 0), '花丝', gold, 1, 10);
      }
    }
    if (on[2] && i === 2) {
      if (on[0]) label(petal, V(0, 1.5, 0), '花瓣', pink, -1);
      label(stalk, sepal.position, '萼片', green, -1);
    }
  }
  const core = group(m, V(0, offset * 0.52, 0));
  oval(core, V(0, 0.04, 0), 0.325, 0.42, 0.325, green);
  rod(core, V(0, 0.25, 0), V(0, 1.59, 0), 0.087, lime);
  oval(core, V(0, 1.6, 0), 0.205, 0.108, 0.205, green);
  if (on[2]) {
    label(core, V(0, 1.6, 0), '柱头', green, -1, -10);
    label(core, V(0, 0.02, 0.28), '子房', dark, -1, 8);
  }
  return spin(m);
}
function plant(g, [size, sep], on) {
  const m = group(g),
    k = sep * 0.01;
  const shell = (scale, c, thick) => {
    const wall = group(m, V(-0.36 * k, -0.18 * k, -0.24 * k));
    wall.scale.setScalar(scale);
    for (const sign of [-1, 1]) box(wall, thick, 3.36, 2.52, c, V(2 * sign, 0, 0), 0.08);
    box(wall, 4.08, 3.38, thick, c, V(0, 0, -1.22));
    box(wall, 4.1, thick, 2.5, c, V(0, -1.61, 0));
    for (const s of [-1, 1]) {
      box(wall, 4.1, thick, 0.16, c, V(0, s * 1.61, 1.22));
      box(wall, 0.15, thick, 2.45, c, V(s * 2, 1.61, 0));
    }
    return wall;
  };
  if (on[0]) {
    const wall = shell(1 + 0.08 * k, mat(0x399b43, { transparent: true, opacity: 0.78 }), 0.16);
    wall.userData.tool = '细胞壁';
    if (on[2]) label(wall, V(-2, 1.2, 1.22), '细胞壁', green, -1);
  }
  const membrane = shell(0.935, plain(0xc6ef57, 0.55), 0.08);
  membrane.userData.tool = '细胞膜';
  if (on[2]) label(membrane, V(-1.87, -0.94, 1.2), '细胞膜', lime, -1);
  box(m, 3.68, 2.89, 2.21, plain(0xd0f84c, 0.13), V());
  const vac = group(m, V(0.23 + 0.43 * k, 0.02 + 0.84 * k, 0.06 + 1.23 * k));
  vac.userData.tool = '中央液泡';
  vac.scale.setScalar(size * 0.01);
  box(vac, 2.62, 2.27, 1.72, mat(0x25c9f5, { transparent: true, opacity: 0.68, roughness: 0.17 }), V(), 0.62);
  const nuc = group(m, V(-1.32 - 0.31 * k, 0.08 + 0.61 * k, 0.48 + 0.92 * k));
  nuc.userData.tool = '细胞核';
  ball(nuc, 0.47, mat(0x9363db, { transparent: true, opacity: 0.63 }), V());
  ball(nuc, 0.24, 0x653fb7, V(0.03, 0.08, 0.08));
  if (on[2]) {
    label(vac, V(0.46, 0.24, 0.8), '中央液泡', blue);
    label(nuc, V(-0.23, 0, 0.22), '细胞核', 0x9959e1, -1);
  }
  if (on[1])
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10,
        p = V(1.59 * Math.cos(a), 1.21 * Math.sin(a), 0.91);
      p.multiplyScalar(1 + k * 0.32);
      p.z += k * 0.75;
      const chl = group(m, p);
      chl.userData.tool = '叶绿体';
      chl.rotation.z = a + Math.PI / 2;
      oval(chl, V(), 0.355, 0.17, 0.18, dark);
      for (let j = -1; j <= 1; j++) oval(chl, V(0.155 * j, 0, 0.153), 0.046, 0.078, 0.021, lime);
      if (i === 1 && on[2]) label(chl, V(), '叶绿体', green);
    }
  return spin(m);
}
function lungs(g, [rate, depth], on) {
  const m = group(g),
    sacs = [],
    flows = [];
  rod(m, V(0, 2.37, 0), V(0, 0.61, 0), 0.181, 0x5bc4dc);
  for (let i = 0; i < 10; i++) rod(m, V(0, 2.32 - i * 0.16, 0), V(0, 2.36 - i * 0.16, 0), 0.205, 0xb4e9ec);
  for (const s of [-1, 1]) {
    const lobe = group(m, V(s * 0.93, 1.47, 0));
    sacs.push(lobe);
    const lung = oval(
      lobe,
      V(0, -1.46, 0),
      0.858,
      1.48,
      0.81,
      mat(s > 0 ? 0xf46586 : 0xef7196, {
        transparent: true,
        opacity: 0.62,
        roughness: 0.44,
        depthWrite: false,
      }),
    );
    const pos = lung.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      pos.setX(i, pos.getX(i) * (1 - 0.24 * y) - s * 0.19 * y);
      pos.setY(i, y + 0.16 * y * y - 0.1);
    }
    lung.geometry.computeVertexNormals();
    tube(m, [V(0, 0.74, 0), V(0.25 * s, 0.48, 0), V(0.85 * s, 0.04, 0)], 0.117, 0x47afd2);
    for (let j = 0; j < 5; j++) {
      const y = -0.54 - j * 0.42;
      const start = V(0.03 * s, -1.4, 0),
        end = V((j % 2 ? 0.48 : -0.29) * s, y, 0.23);
      rod(lobe, start, end, 0.051, white);
      for (let k of [-1, 1]) rod(lobe, end, end.clone().add(V(0.12 * k, k * 0.17, 0.12)), 0.025, white);
    }
    if (on[0])
      for (let j = 0; j < 7; j++)
        tube(
          m,
          series(28, (t) =>
            V(
              s * 2.07 * Math.sin(t * 2.96) * (0.82 + 0.18 * Math.sin(j / 3)),
              1.43 - 0.412 * j - 0.26 * Math.sin(t * Math.PI),
              -1.13 * Math.cos(t * 2.96),
            ),
          ),
          0.037,
          plain(0x699cbb, 0.42),
        );
    if (on[1]) {
      const f = group(m, V(0.5 * s, 1.99, 0));
      arrow(f, V(0, 0.35, 0), V(0, -0.35, 0), teal, 0.039, 0.2);
      flows.push(f);
    }
    if (on[2] && s === 1) label(lobe, V(0.45, -0.83, 0.62), '肺', pink);
  }
  const diaphragm = group(m, V(0, -2.13, 0));
  mesh(
    diaphragm,
    new T.SphereGeometry(2.17, 56, 28, 0, tau, 0, Math.PI / 2),
    mat(0xf49c38, { side: T.DoubleSide }),
  );
  diaphragm.scale.z = 0.53;
  if (on[2]) {
    label(m, V(0, 2.02, 0), '气管', aqua);
    label(m, V(-0.61, 0.21, 0), '支气管', blue, -1);
    label(diaphragm, V(0, 2.1, 0.31), '膈肌', orange, -1);
  }
  return (t) => {
    const k = breathing(rate, depth, t),
      sign = ((t * rate) / 60) % 1 < 0.5 ? 1 : -1;
    diaphragm.scale.y = 0.455 - 0.28 * k;
    for (const lobe of sacs) lobe.scale.set(0.91 + 0.1 * k, 0.83 + 0.185 * k, 0.83 + 0.18 * k);
    for (const f of flows) {
      f.scale.y = sign;
      f.position.y = 1.98 + sign * 0.23 * (1 - 2 * (((t * rate) / 30) % 1));
    }
  };
}
const teal = 0x05acac;
function leaf(g, [sep, aperture], on) {
  const m = group(g),
    off = sep * 0.007,
    outer = 1.11 + off;
  for (const s of [-1, 1]) {
    if (s === 1 && !on[0]) continue;
    for (let i = -2; i <= 2; i++)
      for (let j = -1; j <= 1; j++) {
        if (s < 0 && i === 0 && j === 0) continue;
        box(m, 0.87, 0.31, 0.83, (i + j) % 2 ? 0x9ddc7d : 0x6bcb7c, V(0.89 * i, s * outer, 0.85 * j), 0.13);
      }
    if (on[2]) label(m, V(-1.65, s * outer, 0.86), s > 0 ? '上表皮' : '下表皮', dark, -1);
  }
  if (on[1]) {
    for (let i = -4; i <= 4; i++)
      for (let j = -2; j <= 2; j++) {
        const p = V(0.482 * i, 0.49 + off / 3, j * 0.484);
        oval(m, p, 0.232, 0.475, 0.225, (i + j) % 2 ? 0x38b460 : 0x129957);
      }
    for (let i = -3; i <= 3; i++)
      for (let j = -1; j <= 1; j++)
        oval(
          m,
          V(i * 0.61, -0.48 + 0.18 * Math.sin(3 * i + j) - off / 3, j * 0.79 + 0.13 * Math.cos(i)),
          0.33,
          0.24,
          0.32,
          (i + j) % 2 ? lime : 0x67b639,
        ).rotation.z = 0.6 * Math.sin(i * 1.8 + j);
    if (on[2]) {
      label(m, V(1.38, 0.54 + off / 3, 1), '栅栏组织', green);
      label(m, V(1.31, -0.5 - off / 3, 0.76), '海绵组织', lime);
    }
  }
  for (const s of [-1, 1]) {
    tube(
      m,
      series(25, (t) =>
        V(s * (0.101 + 0.00205 * aperture * Math.sin(Math.PI * t)), -outer - 0.05, (t - 0.5) * 0.76),
      ),
      0.105,
      0x077f54,
    );
  }
  if (on[2]) label(m, V(0, -outer - 0.14, 0), '气孔', teal, 1, 21);
  return spin(m);
}
export const biology = { flower, plant, lungs, leaf };
