import { mountCourse } from './course-scene.js';
import { direct, structures } from './direct.js';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { V, builders, dispose } from './models.js';
export function studio(scene) {
  scene.add(new T.HemisphereLight(0xf1faff, 0xb8c6ef, 1.42));
  for (const [x, y, z, n, c] of [
    [-5, 8, 7, 2.16, 0xffffff],
    [5, 2, -5, 2.3, 0xc3eeff],
    [2, -1, 5, 0.45, 0xffdfab],
  ]) {
    const k = new T.DirectionalLight(c, n);
    k.position.set(x, y, z);
    scene.add(k);
  }
}
export function createRenderer(powerPreference) {
  const canvas = document.createElement('canvas');
  const options = { alpha: true, antialias: true, powerPreference };
  const context = canvas.getContext('webgl2', options);
  if (!context) throw new Error('WebGL 2 unavailable');
  return new T.WebGLRenderer({ ...options, canvas, context });
}
export function viewport(el, assets, onRender, beforeChange, events) {
  const renderer = createRenderer('high-performance');
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', '三维模型，可拖动旋转、滚轮缩放');
  canvas.tabIndex = 0;
  el.prepend(canvas);
  const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.01, 200),
    scene = new T.Scene(),
    model = new T.Group();
  scene.add(model);
  const hands = direct({ el, canvas, camera, model, ...events });
  let ready,
    world = null,
    dirty = true;
  if (assets.earth) {
    ready = new Promise((resolve) => {
      world = new T.TextureLoader().load(
        assets.earth,
        () => {
          dirty = true;
          resolve();
        },
        undefined,
        () => resolve(),
      );
    });
    world.userData.shared = true;
    world.colorSpace = T.SRGBColorSpace;
    world.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }
  const mounted = () =>
    !el.closest('.browsing') && !document.hidden && !document.querySelector('dialog[open] .sequence');
  let tween,
    active = false,
    wheelEnd,
    lastTap;
  const ctrl = new OrbitControls(camera, canvas);
  ctrl.enablePan = false;
  ctrl.autoRotateSpeed = 1.68;
  ctrl.addEventListener('start', () => {
    active = true;
    tween = null;
  });
  ctrl.addEventListener('end', () => {
    active = false;
  });
  let gesture;
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (e.isPrimary) gesture = [e.clientX, e.clientY];
    },
    true,
  );
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (
        gesture &&
        !course?.moving &&
        e.buttons &&
        Math.hypot(e.clientX - gesture[0], e.clientY - gesture[1]) > 4
      ) {
        gesture = null;
        beforeChange();
      }
    },
    true,
  );
  canvas.addEventListener('pointerup', (e) => {
    if (gesture && e.pointerType === 'touch') {
      if (
        lastTap &&
        performance.now() - lastTap[2] < 380 &&
        Math.hypot(e.clientX - lastTap[0], e.clientY - lastTap[1]) < 26
      ) {
        focusAt(e);
        lastTap = null;
      } else lastTap = [e.clientX, e.clientY, performance.now()];
    }
    gesture = null;
  });
  canvas.addEventListener('pointercancel', () => {
    gesture = null;
    lastTap = null;
  });
  canvas.addEventListener(
    'wheel',
    () => {
      if (!wheelEnd) beforeChange();
      clearTimeout(wheelEnd);
      wheelEnd = setTimeout(() => (wheelEnd = 0), 300);
    },
    { capture: true, passive: true },
  );
  canvas.addEventListener('dblclick', (e) => {
    if (e.sourceCapabilities?.firesTouchEvents) return;
    focusAt(e);
  });
  ctrl.enableDamping = true;
  ctrl.dampingFactor = 0.13;
  ctrl.rotateSpeed = 0.79;
  ctrl.minZoom = 0.48;
  ctrl.maxZoom = 3.2;
  ctrl.addEventListener('change', () => (dirty = true));
  const lightGroup = new T.Group();
  studio(lightGroup);
  scene.add(lightGroup);
  let course;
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
    if (course) {
      renderer.setSize(w, h, false);
      course.resize();
      dirty = true;
      return;
    }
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
  // setSize clears the WebGL buffer. Repaint inside the observer so a presentation toggle
  // cannot display a frame of detached labels before the next animation callback.
  new ResizeObserver(() => {
    size();
    draw(performance.now());
  }).observe(el);
  function place(pos, target, zoom) {
    ctrl.target.copy(target);
    camera.position.copy(pos);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    camera.lookAt(target);
    dirty = true;
  }
  function view(arr = sceneDef.view, z = 1, target = [0, 0, 0], animate = true) {
    const to = V(...target),
      goal = V(...arr)
        .sub(to)
        .normalize(),
      from = ctrl.target.clone();
    const distance = course?.distance || 12;
    if (course) to.add(course.center);
    const start = camera.position.clone().sub(from).normalize();
    // Flush momentum from any ongoing drag before changing camera frames.
    ctrl.autoRotate = false;
    ctrl.enableDamping = false;
    ctrl.update();
    ctrl.enableDamping = true;
    tween = null;
    if (!animate || matchMedia('(prefers-reduced-motion:reduce)').matches) {
      place(goal.multiplyScalar(distance).add(to), to, z);
      ctrl.update();
      return;
    }
    const q = new T.Quaternion().setFromUnitVectors(start, goal),
      started = performance.now(),
      zoom = camera.zoom;
    tween = (now) => {
      const t = T.MathUtils.clamp((now - started) / 460, 0, 1),
        k = t * t * (3 - 2 * t);
      const target = from.clone().lerp(to, k);
      const dir = start.clone().applyQuaternion(new T.Quaternion().slerp(q, k));
      place(dir.multiplyScalar(distance).add(target), target, T.MathUtils.lerp(zoom, z, k));
      if (t >= 1) tween = null;
    };
  }
  function focusAt(e) {
    if (!sceneDef || course) return;
    if (ctrl.target.lengthSq() > 0.00001 || camera.zoom >= 2.95) {
      beforeChange();
      view();
      return;
    }
    const r = canvas.getBoundingClientRect(),
      ray = new T.Raycaster();
    ray.params.Line.threshold = 0.05;
    ray.setFromCamera(
      { x: (2 * (e.clientX - r.left)) / r.width - 1, y: 1 - (2 * (e.clientY - r.top)) / r.height },
      camera,
    );
    const hit = ray
      .intersectObject(model, true)
      .find(
        ({ object: o }) => o.isMesh && !o.material.map?.isCanvasTexture && o.material.side !== T.BackSide,
      );
    if (!hit) return;
    beforeChange();
    const pos = camera.position.clone().add(hit.point);
    view(pos.toArray(), Math.min(3.2, Math.max(1.86, camera.zoom * 1.7)), hit.point.toArray());
  }
  function make() {
    dispose(model);
    layer.replaceChildren();
    labels = [];
    tick = builders[sceneDef.id](model, state.values, state.layers, { world, dark: state.dark }, state);
    model.traverse((obj) => {
      let spec = obj.userData.label;
      if (!spec) return;
      const readable = sceneDef.subject === '生物' && Object.hasOwn(structures, spec.name);
      let e = document.createElement(readable ? 'button' : 'span');
      if (readable) {
        e.title = '查看' + spec.name + '的作用';
        e.onclick = () => events.describe(spec.name);
      }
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
        if (
          normal.dot(camera.position.clone().sub(ctrl.target).normalize()) > -0.16 &&
          state.values[0] > 85
        ) {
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
            V(0, 1, 0)
              .transformDirection(obj.matrixWorld)
              .dot(camera.position.clone().sub(ctrl.target).normalize()),
          ) < 0.2)
      ) {
        e.hidden = true;
        continue;
      }
      // Search both sides of each anchor, favoring short leaders and the intended side.
      let best = Infinity,
        side = spec.dir;
      const baseY = y2;
      for (const dir of face ? [0] : [spec.dir, -spec.dir]) {
        let left = face ? x2 : dir > 0 ? x + 20 : x - ew - 20;
        if (left < 2 || left + ew > w - 2) continue;
        for (const n of face ? [0] : [0, -1, 1, -2, 2, -3, 3]) {
          const top = baseY + n * (eh + 6),
            cost = Math.abs(n) + (dir !== spec.dir ? 1.35 : 0);
          if (top < 2 || top + eh > h - 2 || cost >= best) continue;
          if (
            occupied.some(
              ([l, r, t, b]) => left < r + 4 && left + ew > l - 4 && top < b + 4 && top + eh > t - 4,
            )
          )
            continue;
          x2 = left;
          y2 = top;
          best = cost;
          side = dir;
        }
      }
      if (!Number.isFinite(best)) {
        e.hidden = true;
        continue;
      }
      occupied.push([x2, x2 + ew, y2, y2 + eh]);
      e.style.transform = `translate(${x2.toFixed(1)}px,${y2.toFixed(1)}px)`;
      let dx = x - (x2 + (side === 1 ? 0 : ew)),
        dy = y - (y2 + eh / 2);
      e.style.setProperty('--line', Math.hypot(dx, dy) + 'px');
      e.style.setProperty('--theta', Math.atan2(dy, dx) + 'rad');
      e.style.setProperty('--end', side === 1 ? '0' : '100%');
    }
  }
  function draw(now) {
    const dt = T.MathUtils.clamp((now - prev) * 0.001, 0, 0.075);
    prev = now;
    if (!sceneDef || !w || !h || !mounted()) return;
    if (course && !course.live) return;
    if (rebuild) make();
    ctrl.autoRotate = !!state.spin && !active && !tween && !hands.active && !course?.moving;
    if (tween) tween(now);
    else ctrl.update(dt);
    if (state.playing && !hands.active) {
      if (!sceneDef.sound) state.time += dt * state.rate;
      dirty = true;
    }
    if (!dirty && !course?.dynamic) return;
    dirty = false;
    if (course) {
      try {
        if (state.playing && !sceneDef.model.duration) events.advance();
        course.beforeRender(dt * state.rate);
        renderer.render(scene, camera);
        course.afterRender();
        onRender(now);
      } catch (error) {
        course.dispose();
        course = null;
        sceneDef = null;
        events.failed(error);
      }
      return;
    }
    let angle = tick(state.time, state.playing);
    if (sceneDef.id === 'cube' && state.playing) state.values[0] = Math.round(angle);
    renderer.render(scene, camera);
    drawLabels();
    onRender(now);
  }
  canvas.addEventListener('webglcontextrestored', () => {
    dirty = true;
  });
  renderer.setAnimationLoop(draw);
  return {
    load(def, s, files) {
      course?.dispose();
      course = null;
      tween = null;
      rebuild = false;
      lightGroup.visible = !def.model;
      sceneDef = def;
      state = s;
      hands.reset(def, s);
      size();
      if (def.model) {
        dispose(model);
        layer.replaceChildren();
        labels = [];
        renderer.clear();
        const restoreView = () => view(s.camera || def.view, s.zoom || 1, s.target, false);
        course = mountCourse({
          renderer,
          scene,
          model,
          camera,
          ctl: ctrl,
          box: el,
          def,
          state: s,
          files,
          events,
          invalidate: () => {
            dirty = true;
          },
          restoreView,
        });
        return;
      }
      view(s.camera || def.view, s.zoom || 1, s.target, false);
      make();
      draw(performance.now());
    },
    refresh() {
      if (course) course.update();
      else if (sceneDef) rebuild = true;
    },
    paint() {
      dirty = true;
    },
    view,
    dismiss: () => course?.dismiss(),
    async ready() {
      const opening = course;
      if (opening) await opening.ready;
      if (!sceneDef || (opening && (!opening.live || course !== opening)))
        throw Error('场景已切换或未能加载');
    },
    zoom(f) {
      tween = null;
      camera.zoom = T.MathUtils.clamp(camera.zoom * f, 0.48, 3.2);
      camera.updateProjectionMatrix();
      dirty = true;
    },
    pose() {
      if (course) {
        if (!course.live)
          return { camera: state.camera, target: state.target, zoom: state.zoom, isolated: !!state.isolated };
        const target = ctrl.target.clone().sub(course.center);
        const pos = camera.position.clone().sub(ctrl.target).normalize().multiplyScalar(12).add(target);
        return {
          camera: pos.toArray(),
          target: target.toArray(),
          zoom: camera.zoom,
          isolated: course.isolated,
        };
      }
      return { camera: camera.position.toArray(), target: ctrl.target.toArray(), zoom: camera.zoom };
    },
    cover() {
      const img = document.createElement('canvas');
      const scale = Math.min(480 / Math.max(w, 1), 360 / Math.max(h, 1));
      img.width = Math.max(1, Math.round(w * scale));
      img.height = Math.max(1, Math.round(h * scale));
      renderer.render(scene, camera);
      img.getContext('2d').drawImage(canvas, 0, 0, img.width, img.height);
      return img.toDataURL('image/webp', 0.85);
    },
    async png() {
      await this.ready();
      if ((sceneDef.id === 'earth' || sceneDef.globe) && !world?.image) await ready;
      if (rebuild) make();
      if (course) course.beforeRender(0);
      else tick(state.time, state.playing);
      const ratio = renderer.getPixelRatio(),
        factor = Math.min(3000, renderer.capabilities.maxTextureSize) / Math.max(w, h);
      try {
        renderer.setDrawingBufferSize(Math.round(w * factor), Math.round(h * factor), 1);
        renderer.render(scene, camera);
        return new Promise((resolve, reject) =>
          canvas.toBlob((b) => (b ? resolve(b) : reject(Error('PNG'))), 'image/png'),
        );
      } finally {
        renderer.setDrawingBufferSize(w, h, ratio);
        renderer.render(scene, camera);
        dirty = true;
      }
    },
    canvas,
  };
}
