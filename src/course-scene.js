// Render directly in the active viewport. The optional studio hooks below are resolved
// from the user's own local source during the build. See tools/studio-adapter.mjs.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { observer } from './seven/source/work/studio/src/observe.js';
import {
  labelAt,
  pathFor,
  directPath,
  pinTarget,
  tapSlop,
  connectPin,
} from './seven/source/work/studio/src/targets.js';
import { restoreGLB } from './seven/source/work/studio/src/meshpack.js';
import { studio } from './seven/source/work/studio/src/surfaces.js';
import { makeEditor } from './seven/source/work/studio/src/direct.js';
import { outline, layoutPins } from './seven/source/work/studio/src/callouts.js';
import { create as human } from './seven/source/work/studio/human/scenes.js';
import { create as life } from './seven/source/work/studio/life/scenes.js';
import { create as physical } from './seven/source/work/studio/physical/scenes.js';
import { gallery } from './seven/source/work/studio/edition/gallery.js';
import { parameters, duration } from './curriculum.js';

const environments = new WeakMap();
function lighting(renderer) {
  if (!environments.has(renderer)) {
    const room = new RoomEnvironment(),
      pmrem = new T.PMREMGenerator(renderer);
    environments.set(renderer, pmrem.fromScene(room, 0.028));
    room.dispose();
    pmrem.dispose();
  }
  return environments.get(renderer);
}
async function loadMesh(encoded) {
  const raw = Uint8Array.fromBase64
    ? Uint8Array.fromBase64(encoded)
    : Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
  const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
  const data = restoreGLB(await new Response(stream).arrayBuffer());
  return (await new GLTFLoader().parseAsync(data, '')).scene;
}
export function mountCourse({
  renderer,
  scene,
  model,
  camera,
  ctl,
  box,
  def,
  state,
  files,
  events: host,
  invalidate,
  restoreView,
  card = false,
}) {
  const can = renderer.domElement,
    root = new T.Group(),
    sub = def.code,
    mod = def.model;
  const labels = [],
    area = card ? document.createElement('span') : box.querySelector('.labels');
  const actions = card ? null : box.parentElement.querySelector('.model-tools');
  if (card) {
    area.hidden = true;
    box.append(area);
  }
  const extent = card ? box : area;
  let ticking = false,
    animationKey = {};
  const params = (patch) => {
    if (!card && !dead)
      host.patch(
        patch,
        moving || document.activeElement?.closest('.vTune input') || (ticking ? animationKey : null),
      );
  };
  const read = () => [parameters(def, state.values), state.time, state.layers[0]];
  const rotatable = def.orbit,
    envMap = lighting(renderer);
  let api = null,
    live = false,
    lifeTime = 0,
    scale = 1,
    distance = 12,
    down = null,
    drag = 0,
    dead = false;
  const refresh = () => {
    if (!dead) invalidate();
  };
  const rotate = (on) => {
    if (!dead && state.spin !== on) host.rotate(on);
  };
  const explain = (name, desc) => {
    if (!card && !dead) host.explain(name, desc);
  };
  const reframe = () => {
    if (live && !dead) {
      findFit();
      restoreView();
      refresh();
    }
  };
  box.classList.add('vWorld');
  area.classList.add('vFrame');
  box.dataset.ready = 'loading';
  ctl.enableRotate = rotatable;
  model.add(root);
  // @studio geometry
  function resize() {
    const w = extent.clientWidth,
      h = extent.clientHeight;
    if (dead || !live || w < 4 || h < 4) return;
    half = (Math.max(hFit, wFit / (w / h)) / 2) * scale;
    dimensions = '';
    fitProjection();
    refresh();
  }
  let wFit = 1,
    hFit = 1;
  // @studio fitting
  function update() {
    if (!live || dead) return;
    api.update?.(...read());
    edit.sync();
    inspector.sync();
    host.specimen(api.specimen?.());
    refresh();
  }
  function inspect() {
    if (dead || !live || !api.inspect) return;
    host.beforeChange();
    api.inspect(!api.specimen()?.inspecting);
    update();
  }
  // @studio pointing
  const load = async (key) => {
    const obj = await loadMesh(await files.asset(key));
    if (dead) {
      disposeGraph(obj);
      throw new Error('已切换教具');
    }
    return obj;
  };
  async function setup() {
    const create = mod.gallery
      ? gallery
      : { en: human, zh: human, math: human, bio: life, geo: life, phy: physical, chem: physical }[sub];
    const args = {
      T,
      reframe,
      identify: inspector.identify,
      closeUp: inspect,
      seek: (phase) => host.seek(phase),
      finish: rig.finish,
      subject: sub,
      id: mod.id,
      m: mod,
      p: read()[0],
      base: { id: mod.id, title: mod.name, ask: mod.question },
      load,
      label,
      root,
      refresh,
      params,
      focus,
      explain,
      area,
      cue: (i) => host.cue(i),
    };
    try {
      api = await create(args);
      if (dead) {
        api?.dispose?.();
        disposeGraph(root);
        return;
      }
      if (!api) throw new Error('缺少场景 ' + def.title);
      if (card) {
        // A shelf preview needs geometry and framing only. Leave the workbench and its handlers untouched.
        live = true;
        api.update?.(...read());
        findFit();
        rig.configure();
        box.dataset.ready = 'true';
        return;
      }
      for (const [k, fn] of Object.entries(events))
        can.addEventListener(k, fn, k === 'pointerdown' || k === 'pointermove');
      live = true;
      update();
      findFit();
      rig.configure();
      restoreView();
      for (const o of labels) armTag(o);
      for (const [i, a] of (api.actions || []).entries()) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = a.name;
        button.dataset.ui = 'extra-' + i;
        button.dataset.modelAction = i;
        button.onclick = () => {
          animationKey = {};
          a.run(button);
          refresh();
        };
        actions.append(button);
      }
      if (api.inspect) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.inspect = '';
        button.onclick = inspect;
        actions.append(button);
        if (state.isolated && state.layers[0]) api.inspect(true);
      }
      host.specimen(api.specimen?.());
      host.ready({
        hint: api.hint || mod.hint || (rotatable ? '拖动旋转 · 点按模型调节' : '点按模型调节'),
        rotatable,
        dynamic: !!api.tick,
      });
      refresh();
    } catch (error) {
      if (!dead) {
        live = false;
        host.failed(error);
      }
    }
  }
  function dispose() {
    dead = true;
    cancel();
    inspector.dispose();
    cancelAnimationFrame(hoverFrame);
    can.title = '';
    edit.dismiss();
    for (const [k, fn] of Object.entries(events))
      can.removeEventListener(k, fn, k === 'pointerdown' || k === 'pointermove');
    rig.dispose();
    api?.dispose?.();
    disposeGraph(root);
    model.remove(root);
    scene.remove(hem, key, rim, key.target);
    scene.environment = null;
    scene.environmentIntensity = 1;
    renderer.shadowMap.enabled = false;
    ctl.enableRotate = true;
    camera.far = 200;
    box.classList.remove('vWorld');
    area.classList.remove('vFrame', 'inkSpots');
    for (const key of ['orbit', 'ready', 'poetry']) delete box.dataset[key];
    if (card) area.remove();
    else {
      area.replaceChildren();
      actions.replaceChildren();
    }
  }
  const ready = setup();
  return {
    ready,
    resize,
    update,
    dispose,
    center,
    inspect,
    get distance() {
      return distance;
    },
    get live() {
      return live;
    },
    get moving() {
      return !!moving;
    },
    get dynamic() {
      return !!api?.tick && api.running?.() !== false;
    },
    get isolated() {
      return !!api?.specimen?.()?.inspecting;
    },
    fitProjection,
    beforeRender(dt) {
      if (state.playing && mod.duration) {
        const limit = duration(def, state.values);
        if (!limit || state.time >= limit) {
          state.time = limit;
          host.stopPlay();
        }
        api.update?.(...read());
      }
      if (api.tick) {
        lifeTime += dt;
        ticking = true;
        try {
          api.tick(lifeTime, dt);
        } finally {
          ticking = false;
        }
      }
      fitProjection();
    },
    afterRender() {
      positionLabels();
      inspector.draw();
      box.dataset.ready = 'true';
    },
    dismiss: () => edit.dismiss() || inspector.clear(),
  };
}
