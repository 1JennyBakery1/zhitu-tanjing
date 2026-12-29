import { scenes } from './catalog.js';
// Each checkpoint changes the scene itself. Teacher can still adjust individual values in place.
import { additions } from './extensions.js';
export const lessons = {
  ...Object.fromEntries(additions.map((d) => [d.id, d.steps])),
  earth: [
    ['夏至的北纬 40°，白昼有多长？', [90, 23.5, 40]],
    ['切换到冬至，白昼缩短了几小时？', [270, 23.5, 40], { compare: 0 }],
    ['地轴不倾斜时，冬至还会昼短夜长吗？', [270, 0, 40], { compare: 1 }],
  ],
  cube: [
    ['先找 A 面，猜一猜它的相对面。', [0, 5], { layers: [false, true, true], view: [0, 1, 0.001] }],
    ['折起侧面，观察 F 面的位置。', [47, 5]],
    ['合拢后拖动模型，核对三组相对面。', [90, 5], { zoom: 1.7 }],
  ],
  swing: [
    ['摆长相同，两只摆会一直同步吗？', [1, 9.8, 8], { play: true }],
    ['右侧摆长减半，观察周期的变化。', [0.5, 9.8, 8], { compare: 0, play: true }],
    ['右侧摆长缩为四分之一，周期缩为多少？', [0.25, 9.8, 8], { compare: 0, play: true }],
  ],
  dna: [
    ['先看两条骨架怎样螺旋排列。', [20, 0, 15], { layers: [false, false, true], play: true }],
    ['打开碱基，观察两条链怎样连接。', [20, 0, 15], { layers: [true, true, false] }],
    ['找到 A–T 与 G–C，比较氢键条数。', [12, 0, 30], { zoom: 1.26 }],
  ],
  terrain: [
    ['从山脚向上，比较两边的坡度。', [100, 1, 45]],
    ['改用俯视图，哪一侧的线更密？', [100, 1, 45], { view: [0, 1, 0.001] }],
    ['等高距减半后，山体高度改变了吗？', [50, 1, 45], { compare: 1, view: [0, 1, 0.001] }],
  ],
  cone: [
    ['水平切开，截线是什么形状？', [0, 0.68], { view: [-0.4, 0.78, 1] }],
    ['切面倾斜到 32°，圆发生了什么变化？', [32, 0.54]],
    ['切面平行于一条母线，截线还是闭合的吗？', [55, 0.54]],
  ],
  throw: [
    ['用 30° 发射，记下射程和高度。', [30, 20, 9.8], { play: true }],
    ['换成 60°，比较射程和最高点。', [60, 20, 9.8], { compare: 0, play: true }],
    ['再用 45° 发射，哪次飞得最远？', [45, 20, 9.8], { compare: 0, play: true }],
  ],
  cell: [
    ['先找出细胞膜包围的范围。', [35, 0, 1], { layers: [true, false, true] }],
    ['展开剖面，观察细胞核周围的结构。', [160, 0, 1]],
    ['拆开结构并隐藏名称，试着辨认细胞器。', [195, 66, 1], { layers: [true, true, false] }],
  ],
};

for (const d of scenes) if (d.model) lessons[d.id] = d.steps;
