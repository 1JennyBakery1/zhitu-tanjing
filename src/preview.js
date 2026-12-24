import * as T from 'three';
import { builders, dispose } from './models.js';
import { studio } from './view.js';

// Shared by the offline cover generator and the single live preview on the shelf.
const shots = {
  earth: { span: 5.25, view: [0.68, 0.16, 1], values: [66, 23.5, 40] },
  cube: { span: 5.44, view: [-0.48, 1.74, 1], values: [39, 5] },
  swing: { span: 5.1, view: [0.54, 0.35, 1], values: [0.73, 9.8, 10], time: 1.1 },
  dna: { span: 5.65, view: [0.12, 0.08, 1], values: [21, 0, 18] },
  terrain: { span: 5.85, view: [0.58, 0.7, 1], values: [50, 1.32, 33], target: -0.22 },
  cone: { span: 6.05, view: [-0.45, 0.42, 1] },
  throw: { span: 5.04, view: [0.28, 0.44, 1], values: [64, 20, 9.8], time: 1.33, target: -0.32 },
  cell: { span: 5.05, view: [0.44, 0.46, 1], values: [125, 3, 1] },
};
export function preview(assets) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  const canvas = renderer.domElement;
  renderer.setSize(720, 480, false);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.01, 100),
    model = new T.Group();
  studio(scene);
  scene.add(model);
  let frame, world;
  const globe = new T.TextureLoader().loadAsync(assets.earth).then((tex) => {
    tex.userData.shared = true;
    tex.colorSpace = T.SRGBColorSpace;
    world = tex;
  });
  function stop() {
    cancelAnimationFrame(frame);
    canvas.remove();
    dispose(model);
  }
  function show(def, host, live = true) {
    stop();
    const {
      view,
      values = def.controls.map((c) => c[4]),
      span,
      time = 0,
      target = 0,
    } = shots[def.id] || { view: def.view, span: def.span * 0.88, ...def.shot };
    camera.top = span / 2;
    camera.bottom = -camera.top;
    camera.left = -span * 0.75;
    camera.right = -camera.left;
    camera.updateProjectionMatrix();
    const start = new T.Vector3(...view).normalize().multiplyScalar(12),
      up = new T.Vector3(0, 1, 0);
    const tick = builders[def.id](model, values, [true, true, false], { world, dark: false }, { values });
    tick(time, false);
    const t = performance.now();
    let last = -Infinity;
    function paint(now) {
      if (live) frame = requestAnimationFrame(paint);
      if (now - last < 32 || document.hidden) return;
      last = now;
      const theta = 0.85 * Math.sin((now - t) * 0.00054);
      camera.position.copy(start).applyAxisAngle(up, theta);
      camera.position.y += target;
      camera.lookAt(0, target, 0);
      renderer.render(scene, camera);
    }
    paint(t);
    host.append(canvas);
    return canvas;
  }
  return { globe, show, stop };
}
