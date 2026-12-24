import * as T from 'three';
import {
  V,
  rad,
  tau,
  group,
  mesh,
  ball,
  box,
  rod,
  tube,
  path,
  arrow,
  label,
  series,
  mat,
  plain,
  blue,
  aqua,
  gold,
  orange,
  white,
  ink,
} from './shapes.js';
import { phase } from './extensions.js';
const red = 0xff5243;
const globe = (world) =>
  mat(white, {
    map: world,
    roughness: 0.94,
    metalness: 0,
    emissive: 0x628fc2,
    emissiveMap: world,
    emissiveIntensity: 0.43,
  });
const spin = (m) => (t) => (m.rotation.y = (t * tau) / 24);
function coords(g, [lon, lat, step], on, ctx) {
  const m = group(g),
    earth = group(m);
  earth.rotation.y = -(90 + lon) * rad;
  ball(earth, 2.14, globe(ctx.world), V(), 100).userData.tool = 'globe';
  const point = (x, y, r = 2.16) =>
    V(
      r * Math.cos(y * rad) * Math.cos(x * rad),
      r * Math.sin(y * rad),
      -r * Math.cos(y * rad) * Math.sin(x * rad),
    );
  const meridian = (x) => series(80, (t) => point(x, t * 180 - 90));
  const parallel = (y) => series(140, (t) => point(t * 360, y));
  if (on[0]) {
    for (let i = -Math.floor(179 / step); i <= Math.floor(180 / step); i++)
      path(earth, meridian(i * step), white, 0.46);
    for (let i = step; i < 90; i += step) for (const s of [-1, 1]) path(earth, parallel(i * s), white, 0.52);
  }
  if (on[1]) {
    tube(earth, parallel(0), 0.014, plain(white));
    tube(earth, meridian(0), 0.014, plain(white));
  }
  tube(earth, meridian(lon), 0.022, plain(gold));
  tube(earth, parallel(lat), 0.02, plain(aqua));
  const pin = point(lon, lat, 2.2);
  ball(earth, 0.126, white, pin);
  ball(earth, 0.103, red, point(lon, lat, 2.28));
  rod(m, V(0, -2.51, 0), V(0, 2.51, 0), 0.028, 0x7caadc);
  if (on[2]) {
    label(earth, pin, '定位点', red);
    label(earth, point(lon - 42, lat), '纬线', aqua, -1);
    label(earth, point(lon, lat > 0 ? -26 : 26), '经线', gold);
    label(m, V(0, 2.45, 0), '北极', blue, -1);
  }
  return spin(m);
}
function interior(g, [depth, cut], on, ctx) {
  const m = group(g),
    r = 2.27,
    phi = ((180 - cut) * rad) / 2,
    span = tau - cut * rad;
  // SphereGeometry starts at -X and sweeps toward +Z. The missing sector faces +Z.
  // Keep each meridian on the same longitude as the opening widens.
  const surface = new T.SphereGeometry(r, 128, 72, Math.PI - phi, span);
  const uv = surface.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setX(i, 0.5 + ((uv.getX(i) - 0.5) * span) / tau);
  }
  mesh(m, surface, on[0] ? globe(ctx.world) : mat(0x36a4da));
  const layers = [
    ['地壳', 35, 0x835335],
    ['地幔', 2900, 0xff8439],
    ['外核', 5150, 0xf34432],
    ['内核', 6371, 0xffcc42],
  ];
  const at = (d) => r * (1 - d / 6371);
  for (const s of [-1, 1]) {
    const plane = group(m);
    plane.rotation.y = -s * phi;
    for (const [i, [title, lower, color]] of layers.entries()) {
      const inner = at(lower),
        outer = at(i ? layers[i - 1][1] : 0);
      mesh(
        plane,
        new T.RingGeometry(inner, outer, 80, 1, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI),
        plain(s === 1 ? new T.Color(color).multiplyScalar(0.78) : color),
      );
      if (on[2] && s === (i % 2 ? 1 : -1))
        label(
          plane,
          V(s * (outer + inner) * 0.44, (outer + inner) * 0.237, 0),
          title,
          color,
          s,
          i === 3 ? 22 : -15,
        );
    }
  }
  if (on[1]) {
    const dir = V(0.53 * Math.cos(phi), -0.84, 0.53 * Math.sin(phi) + 0.035).normalize(),
      tip = dir.clone().multiplyScalar(at(depth));
    path(m, [V(), dir.clone().multiplyScalar(r)], ink, 0.8, true);
    rod(m, tip, dir.clone().multiplyScalar(r + 0.15), 0.021, plain(white));
    ball(m, 0.106, 0x104264, tip);
    ball(m, 0.069, plain(white), tip.clone().add(V(0, 0, 0.077)));
    if (on[2]) label(m, tip, depth + ' km', blue, 1, 22);
  }
  return spin(m);
}
function shadow(g, [a, b, h], on) {
  const m = group(g),
    angle = (b - a) * rad,
    len = h * Math.tan(angle),
    size = Math.max(2.65, Math.abs(len) + 0.26, h * 1.1),
    k = 2.65 / size;
  const board = group(m, V(0, (-h * k) / 2 - 0.22, 0));
  board.scale.setScalar(k);
  box(board, size * 2, 0.12, size * 1.17, 0x87cbaf, V(0, -0.08, 0));
  if (on[1]) {
    for (let i = -Math.floor(size); i <= size; i++) {
      path(board, [V(i, 0, size * 0.56), V(i, 0, -size * 0.56)], white, 0.73);
      if (Math.abs(i) < size * 0.57) path(board, [V(-size, 0, i), V(size, 0, i)], white, 0.73);
    }
  }
  const sun = V(Math.sin(angle), Math.cos(angle), 0),
    top = V(0, h, 0),
    end = V(-len, 0, 0),
    sunPos = top.clone().addScaledVector(sun, 0.69 / k);
  rod(board, V(), top, 0.056 / k, 0x1479aa);
  ball(board, 0.086 / k, red, top);
  if (len) rod(board, V(), end, 0.064 / k, plain(ink));
  ball(board, 0.255 / k, mat(gold, { emissive: 0xff8f14, emissiveIntensity: 0.52 }), sunPos);
  if (on[0]) {
    arrow(board, sunPos, end, 0xf38b12, 0.019 / k, 0.16 / k);
    for (const z of [-0.68, 0.68]) {
      const offset = V(0, 0, z / k);
      arrow(board, sunPos.clone().add(offset), end.clone().add(offset), 0xffb327, 0.015 / k, 0.16 / k);
    }
  }
  if (on[2]) {
    label(board, V(-size, 0, 0.36), '北', blue, -1);
    label(board, V(size, 0, 0.36), '南', red);
    label(board, top, '杆顶', red, -1);
    if (Math.abs(len) > 0.12) label(board, end, '影端', ink, len > 0 ? -1 : 1, 20);
  }
  return spin(m);
}
function moon(g, [start, days], on) {
  const left = group(g, V(-1.55, 0, 0));
  const small = group(left),
    right = group(g, V(1.53, 0, 0));
  function lunar(parent, r, overview) {
    const material = new T.ShaderMaterial({
      uniforms: { sun: { value: V(1, 0, 0) } },
      vertexShader: `varying vec3 N;varying vec3 local; void main(){local=normal;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `varying vec3 N;varying vec3 local;uniform vec3 sun;
 void main(){vec3 p=normalize(local);float v=sin(p.x*9.+sin(p.y*6.))*cos(p.y*8.+sin(p.z*9.));float d=dot(normalize(N),sun);float a=smoothstep(-.012,.012,d);float craters=.79+.14*v+.035*sin(p.y*93.)*sin(p.x*103.);vec3 col=mix(vec3(.026,.045,.095),vec3(.96,.935,.82)*craters*(.69+.33*max(d,0.)),a);col+=vec3(.13,.15,.26)*pow(1.-max(0.,normalize(N).z),3.);gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
    });
    const sphere = ball(parent, r, material, V(), 80);
    if (overview)
      sphere.onBeforeRender = (_r, _s, c) =>
        material.uniforms.sun.value.set(1, 0, 0).transformDirection(c.matrixWorldInverse);
    return material.uniforms.sun.value;
  }
  const light = lunar(right, 1.29, false);
  lunar(small, 0.198, true);
  ball(left, 0.39, 0x2378ca, V());
  for (let j = 0; j < 6; j++) {
    const a = j * 2.4;
    const island = ball(left, 0.113, 0x55c69b, V(0.235 * Math.cos(a), 0.236 * Math.sin(a), 0.261), 16);
    island.scale.set(0.76, 1.43, 1);
    island.rotation.z = a;
  }
  if (on[0]) {
    tube(
      left,
      series(96, (t) => V(1.19 * Math.cos(t * tau), 1.19 * Math.sin(t * tau), 0)).slice(0, -1),
      0.016,
      plain(0x468fc8),
      true,
    );
    for (let i = 0; i < 8; i++)
      ball(left, 0.046, blue, V(1.19 * Math.cos((i * tau) / 8), 1.19 * Math.sin((i * tau) / 8), 0));
  }
  if (on[1]) for (const y of [-0.5, 0, 0.5]) arrow(left, V(1.7, y, 0), V(0.64, y, 0), 0xe39820, 0.022, 0.17);
  if (on[2]) {
    label(left, V(0, -0.2, 0.32), '地球', blue, -1, 18);
    label(small, V(), '月球', aqua, -1, -20);
    label(right, V(0, -1.29, 0), '地球上所见', gold, 1, 14);
  }
  return (t) => {
    const angle = phase(start, days, t) * rad;
    small.position.set(1.19 * Math.cos(angle), 1.19 * Math.sin(angle), 0.023);
    light.set(Math.sin(angle), 0, -Math.cos(angle));
  };
}
export const geography = { coords, interior, shadow, moon };
