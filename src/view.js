import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { V, builders, dispose } from './models.js';
export function viewport(el, assets, onRender) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', '三维模型，可拖动旋转、滚轮缩放');
  canvas.tabIndex = 0;
  el.prepend(canvas);
  const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.01, 200),
    scene = new T.Scene(),
    model = new T.Group();
  scene.add(model);
  let world = null,
    dirty = true;
  if (assets.earth) {
    world = new T.TextureLoader().load(assets.earth, () => {
      dirty = true;
    });
    world.colorSpace = T.SRGBColorSpace;
    world.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }
  const ctrl = new OrbitControls(camera, canvas);
  ctrl.enablePan = false;
  ctrl.enableDamping = true;
  ctrl.dampingFactor = 0.13;
  ctrl.rotateSpeed = 0.79;
  ctrl.minZoom = 0.48;
  ctrl.maxZoom = 3.2;
  ctrl.addEventListener('change', () => (dirty = true));
  scene.add(new T.HemisphereLight(0xf1faff, 0xb8c6ef, 1.67));
  for (const [x, y, z, n, c] of [
    [-5, 8, 7, 2.05, 0xffffff],
    [5, 2, -5, 2.3, 0xc3eeff],
    [2, -1, 5, 0.45, 0xffdfab],
  ]) {
    const k = new T.DirectionalLight(c, n);
    k.position.set(x, y, z);
    scene.add(k);
  }
  let w,
    h,
    sceneDef,
    state,
    tick,
    labels = [],
    rebuild = false,
    prev = 0,
    layer = el.querySelector('.labels');
  function size() {
    if (!sceneDef) return;
    w = el.clientWidth;
    h = el.clientHeight;
    if (!w || !h) return;
    const span = Math.max(
      sceneDef.span,
      (h / w) *
        (sceneDef.id === 'cube'
          ? 8.15
          : sceneDef.id === 'throw'
            ? 7.8
            : sceneDef.id === 'earth'
              ? 7.25
              : 6.8),
    );
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.left = (-span * w) / h / 2;
    camera.right = -camera.left;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    dirty = true;
  }
  new ResizeObserver(size).observe(el);
  function view(arr = sceneDef.view, z = 1) {
    ctrl.reset();
    camera.position
      .set(...arr)
      .normalize()
      .multiplyScalar(12);
    camera.lookAt(0, 0, 0);
    camera.zoom = z;
    camera.updateProjectionMatrix();
    ctrl.update();
    dirty = true;
  }
  function make() {
    dispose(model);
    layer.replaceChildren();
    labels = [];
    tick = builders[sceneDef.id](model, state.values, state.layers, { world, dark: state.dark }, state);
    model.traverse((obj) => {
      let spec = obj.userData.label;
      if (!spec) return;
      let e = document.createElement('span');
      e.className = 'pin' + (spec.dir === 0 ? ' face' : '');
      e.textContent = spec.name;
      e.style.setProperty('--dot', '#' + spec.color.toString(16).padStart(6, '0'));
      layer.append(e);
      labels.push({ obj, e, spec, pt: V() });
    });
    dirty = true;
    rebuild = false;
  }
  function drawLabels() {
    let occupied = [];
    for (let { obj, e, spec, pt } of labels) {
      obj.getWorldPosition(pt);
      let face = spec.dir === 0;
      if (face) {
        let normal = V(0, 1, 0).transformDirection(obj.matrixWorld);
        if (normal.dot(camera.position.clone().normalize()) > -0.16 && state.values[0] > 85) {
          e.hidden = true;
          continue;
        }
      }
      pt.project(camera);
      let x = (pt.x * 0.5 + 0.5) * w,
        y = (0.5 - pt.y * 0.5) * h;
      e.hidden = false;
      const ew = e.offsetWidth,
        eh = e.offsetHeight;
      let x2 = Math.max(
          3,
          Math.min(w - ew - 3, x + (spec.dir === 0 ? -ew / 2 : spec.dir > 0 ? 22 : -ew - 22)),
        ),
        y2 = Math.max(3, Math.min(h - eh - 3, y - eh / 2 + spec.dy));
      if (
        x < 0 ||
        y < 0 ||
        x > w ||
        y > h ||
        (face &&
          state.values[0] > 5 &&
          Math.abs(
            V(0, 1, 0).transformDirection(obj.matrixWorld).dot(camera.position.clone().normalize()),
          ) < 0.2)
      ) {
        e.hidden = true;
        continue;
      }
      for (let i = 0; i < 3; i++) {
        let hit = occupied.find(([l, r, t, b]) => x2 < r && x2 + ew > l && y2 < b && y2 + eh > t);
        if (!hit) break;
        if (face) {
          e.hidden = true;
          break;
        }
        y2 = hit[3] + eh + 8 > h ? hit[2] - eh - 5 : hit[3] + 5;
      }
      if (e.hidden) continue;
      occupied.push([x2, x2 + ew, y2, y2 + eh]);
      e.style.transform = `translate(${x2.toFixed(1)}px,${y2.toFixed(1)}px)`;
      let dx = x - (x2 + (spec.dir === 1 ? 0 : ew)),
        dy = y - (y2 + eh / 2);
      e.style.setProperty('--line', Math.hypot(dx, dy) + 'px');
      e.style.setProperty('--theta', Math.atan2(dy, dx) + 'rad');
      e.style.setProperty('--end', spec.dir === 1 ? '0' : '100%');
    }
  }
  function draw(now) {
    const dt = Math.min(0.075, (now - prev) * 0.001);
    prev = now;
    if (!sceneDef || !w || !h || document.hidden) return;
    if (rebuild) make();
    ctrl.update();
    if (state.playing) {
      state.time += dt * state.rate;
      dirty = true;
    }
    if (!dirty) return;
    dirty = false;
    let angle = tick(state.time, state.playing);
    if (sceneDef.id === 'cube' && state.playing) state.values[0] = Math.round(angle);
    renderer.render(scene, camera);
    drawLabels();
    onRender(now);
  }
  renderer.setAnimationLoop(draw);
  return {
    load(def, s) {
      sceneDef = def;
      state = s;
      size();
      view(s.camera || def.view, s.zoom || 1);
      make();
      draw(performance.now());
    },
    refresh() {
      rebuild = true;
    },
    paint() {
      dirty = true;
    },
    view,
    zoom(f) {
      camera.zoom = T.MathUtils.clamp(camera.zoom * f, 0.48, 3.2);
      camera.updateProjectionMatrix();
      dirty = true;
    },
    pose() {
      return { camera: camera.position.toArray(), zoom: camera.zoom };
    },
    canvas,
  };
}
