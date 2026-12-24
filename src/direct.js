import * as T from 'three';
import { icon } from './icons.js';

// Structure names are shared with the 3D labels so the same card can be reached by keyboard.
export const structures = {
  细胞膜: '细胞与外界之间的一层薄膜，能控制物质进出。植物细胞的细胞膜在细胞壁内侧。',
  细胞壁: '植物细胞最外侧的坚固结构，主要成分包括纤维素，起保护和支持作用。',
  细胞核: '细胞内大部分遗传信息储存在这里。转动模型，比较它与周围细胞器的位置。',
  内质网: '细胞内相连的膜性管道和扁囊，参与蛋白质、脂质的合成与运输。',
  高尔基体: '一叠扁平的膜囊，能加工、分类和包装来自内质网的物质。',
  线粒体: '细胞进行有氧呼吸的主要场所。橙色小体内的弯曲线条示意内膜向内折叠形成的嵴。',
  叶绿体: '绿色植物进行光合作用的主要场所。叶绿素等色素能吸收光能。并非所有植物细胞都有叶绿体。',
  中央液泡: '成熟植物细胞里常有一个很大的液泡，内含细胞液。试着改变它的大小，观察它占据的空间。',
  花药: '位于花丝顶端，里面能形成花粉。和花丝一起组成雄蕊。',
  花丝: '雄蕊中支撑花药的细长部分。沿着它向上找一找花药。',
  柱头: '雌蕊顶端接受花粉的部位。沿花柱向下，可以找到子房。',
  子房: '雌蕊基部膨大的部分，内部有胚珠。受精后，子房通常发育成果实，胚珠发育成种子。',
  萼片: '位于花瓣外侧，在花蕾时期保护花的内部结构。把花瓣张角调小，看看它包住了哪里。',
  花瓣: '花瓣共同组成花冠。许多虫媒花的花瓣有鲜艳的颜色，能吸引传粉昆虫。',
  肺: '肺内有大量肺泡，是氧气和二氧化碳交换的场所。观察吸气时肺的体积变化。',
  支气管: '气管下端分成左右两支，进入肺后继续分支。沿着气流找出左右两条通路。',
  气管: '连接喉和支气管，空气经这条通道进出肺。',
  膈肌: '胸腔与腹腔之间的肌肉。吸气时收缩，顶部下降，胸腔容积增大。',
  上表皮: '覆盖叶片上侧，保护内部组织。透过表皮，找到排列较紧密的栅栏组织。',
  下表皮: '覆盖叶片下侧。许多陆生植物的叶片下表皮分布着较多气孔。',
  栅栏组织: '在本模型中靠近上表皮，细胞排列紧密，富含叶绿体，有利于吸收光能。',
  海绵组织: '细胞排列疏松，细胞间隙较大，便于气体在叶片内部扩散。',
  气孔: '由保卫细胞围成的孔隙，开闭能调节气体交换和水分散失。',
  糖磷酸骨架: '脱氧核糖和磷酸交替连接，构成每条 DNA 链外侧的骨架。',
  'A – T': '腺嘌呤与胸腺嘧啶互补配对，之间形成两条氢键。',
  'T – A': '胸腺嘧啶与腺嘌呤互补配对，之间形成两条氢键。',
  'G – C': '鸟嘌呤与胞嘧啶互补配对，之间形成三条氢键。',
  'C – G': '胞嘧啶与鸟嘌呤互补配对，之间形成三条氢键。',
};
const modes = {
  section: ['拖动截面', '上下拖动截面'],
  lever: ['操作钩码', '拖动右钩码，点击改拉力'],
  coords: ['地球选点', '点击地球定位'],
  plant: ['辨认结构', '点击细胞结构'],
  cell: ['辨认结构', '点击细胞结构'],
};
// Only consume a gesture when it starts on a manipulable mesh in the active mode.
export function direct({ el, canvas, camera, model, edit, describe, force }) {
  const toggle = document.createElement('button');
  toggle.className = 'hands glass';
  toggle.hidden = true;
  el.append(toggle);
  let enabled = false,
    mode,
    state,
    drag;
  const ray = new T.Raycaster();
  function display(on) {
    enabled = on;
    drag = null;
    toggle.hidden = !mode;
    toggle.setAttribute('aria-pressed', String(on));
    toggle.innerHTML = mode ? icon('hand') + `<span>${mode[+on]}</span>` + (on ? icon('close') : '') : '';
    canvas.classList.toggle('picking', on);
  }
  toggle.onclick = () => display(!enabled);
  function consume(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
  }
  function start(e) {
    if (!enabled || e.button !== 0 || !e.isPrimary || drag) return;
    const { left, top, width, height } = canvas.getBoundingClientRect();
    ray.setFromCamera(
      { x: (2 * (e.clientX - left)) / width - 1, y: 1 - (2 * (e.clientY - top)) / height },
      camera,
    );
    const hits = ray.intersectObject(model, true);
    let selected;
    for (const hit of hits) {
      let object = hit.object;
      while (object && !object.userData.tool) object = object.parent;
      if (!object) continue;
      const tool = object.userData.tool;
      if (!selected || selected.tool === '细胞膜' || selected.tool === '细胞壁')
        selected = { tool, object, point: hit.point };
      if (!['细胞膜', '细胞壁'].includes(tool)) break;
    }
    if (!selected) return;
    consume(e);
    canvas.setPointerCapture(e.pointerId);
    const { tool, object, point } = selected;
    const local = object.worldToLocal(point.clone()).normalize();
    const unit =
      tool === 'section' ? new T.Vector3(0, object.userData.radius / 100, 0) : new T.Vector3(0.5, 0, 0);
    const delta = unit.project(camera).sub(new T.Vector3().project(camera));
    const axis = new T.Vector2((delta.x * width) / 2, (-delta.y * height) / 2);
    if (tool === 'section' && Math.abs(axis.y) < 0.35) axis.set(0, -height / 250);
    if (tool === 'right' && axis.length() < 8) axis.set(width / 12, 0);
    drag = {
      pointer: e.pointerId,
      tool,
      local,
      axis,
      x: e.clientX,
      y: e.clientY,
      original: state.values[0],
      moved: false,
    };
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.pointer) return;
    consume(e);
    const { tool, x, y, axis, original } = drag,
      offset = new T.Vector2(e.clientX - x, e.clientY - y);
    if (!drag.moved && offset.length() < 4) return;
    drag.moved = true;
    if (tool === 'section' || tool === 'right')
      edit(0, Math.round(original + offset.dot(axis) / axis.lengthSq()), drag);
  }
  function end(e) {
    if (!drag || e.pointerId !== drag.pointer) return;
    consume(e);
    const { tool, local, moved } = drag,
      key = drag;
    drag = null;
    if (moved || e.type !== 'pointerup') return;
    if (tool === 'globe') {
      edit(0, Math.round(T.MathUtils.radToDeg(Math.atan2(-local.z, local.x))), key);
      edit(1, Math.round(T.MathUtils.radToDeg(Math.asin(T.MathUtils.clamp(local.y, -1, 1)))), key);
    } else if (tool === 'left' || tool === 'right') force(tool === 'left' ? 2 : 1);
    else if (Object.hasOwn(structures, tool)) describe(tool);
  }
  for (const [event, listener] of Object.entries({
    pointerdown: start,
    pointermove: move,
    pointerup: end,
    pointercancel: end,
    lostpointercapture: end,
  }))
    canvas.addEventListener(event, listener, true);
  canvas.addEventListener(
    'dblclick',
    (e) => {
      if (enabled) consume(e);
    },
    true,
  );
  return {
    reset(def, s) {
      state = s;
      mode = modes[def.id];
      display(false);
    },
    get active() {
      return !!drag;
    },
  };
}
