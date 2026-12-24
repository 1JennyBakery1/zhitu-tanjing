import { stats } from './catalog.js';
import { exampleFrame } from './course.js';

// The four sample lessons use the same editable plan format as teacher-created lessons.
const scripts = {
  volume: [
    [
      '同底等高的圆锥和圆柱，谁装的水更多？',
      '先比较底面和高，再看上端。圆柱的横截面保持不变，圆锥向上逐渐变细。猜一猜装满圆柱需要几份水。',
      [0, 3, 6],
      { layers: [true, false, true] },
    ],
    [
      '倒入一满锥水，水面升高了几厘米？',
      '圆柱高 6 厘米。水面在第一条等分线上，高 2 厘米。圆柱中水的体积占总容积的三分之一。',
      [1, 3, 6],
    ],
    [
      '再倒入两份水，水面会到哪里？',
      '共倒入 3 份，水面恰好到达杯口。同底等高时，圆锥体积等于圆柱体积的三分之一。',
      [3, 3, 6],
      { compare: 1 },
    ],
    [
      '两个容器的半径都变为 4 厘米，还需要三份水吗？',
      '所需份数仍是 3。圆柱体积为 πr²h，圆锥体积为 πr²h/3。试着只改变共同的高度，再验证一次。',
      [3, 4, 6],
      { compare: 2 },
    ],
  ],
  swing: [
    [
      '两只摆等长，松手后怎样判断它们是否同步？',
      '两摆初始角度相同且同时由静止释放。看它们经过最低点的时刻和方向是否一致。',
      [1, 9.8, 8],
      { playing: true, rate: 0.5 },
    ],
    [
      '只把右摆缩短一半，它的周期也会减半吗？',
      '比较右摆周期和原读数。小角度下，周期与摆长的平方根成正比，摆长减半后周期约为原来的 0.71 倍。',
      [0.5, 9.8, 8],
      { playing: true, compare: 0, rate: 0.5 },
    ],
    [
      '右摆缩至 25 厘米，左摆往返一次，右摆往返几次？',
      '右摆的摆长是左摆的四分之一，周期是左摆的一半。左摆往返一次的时间里，右摆恰好往返两次。',
      [0.25, 9.8, 8],
      { playing: true, compare: 0, rate: 0.5 },
    ],
    [
      '保持两摆长度不变，减小重力加速度，周期比会变吗？',
      '根据 T = 2π√(L/g)，两只摆的周期都会变长。相同的重力加速度在计算周期比时约去，所以右摆与左摆的周期比仍为 1∶2。',
      [0.25, 1.6, 8],
      { playing: true, compare: 2 },
    ],
  ],
  flower: [
    [
      '花还未展开时，哪一部分包在花瓣外面？',
      '观察花苞下部的绿色萼片。萼片组成花萼，在花蕾阶段能保护里面的结构。',
      [15, 0],
      { layers: [true, true, false] },
    ],
    [
      '花瓣展开后，怎样区分花药和柱头？',
      '看花的中央与外围。花药在雄蕊的花丝顶端，柱头在雌蕊顶端。转动模型，从侧面比较。',
      [85, 15],
    ],
    [
      '暂时隐藏花瓣和雄蕊，沿着花柱向下会找到什么？',
      '向下找到雌蕊基部膨大的子房。子房内有胚珠。图中采用简化的外部结构。',
      [85, 45],
      { layers: [false, false, true], zoom: 1.18 },
    ],
    [
      '关掉标注后，能指出花药、花丝、柱头和子房吗？',
      '先找出中央的雌蕊，再找周围的雄蕊。请同桌互相指出各部位，打开「结构标注」核对。',
      [85, 75],
      { layers: [false, true, false] },
    ],
  ],
  earth: [
    [
      '夏至这一天，北纬 40° 的白昼有多长？',
      '先找出太阳直射点，再看北纬 40° 的昼长。按地轴倾角 23.5° 计算，白昼约 14.85 小时。',
      [90, 23.5, 40],
    ],
    [
      '同一天，南纬 40° 的白昼有多长？',
      '两地纬度绝对值相同，分处赤道两侧。南纬 40° 昼长约 9.15 小时，和北纬 40° 的昼长相加约为 24 小时。',
      [90, 23.5, -40],
      { compare: 0 },
    ],
    [
      '十二月，南纬 40° 的白昼变长了吗？',
      '太阳直射点移至南回归线附近。南纬 40° 的白昼增加到约 14.85 小时，比六月长约 5.7 小时。',
      [270, 23.5, -40],
      { compare: 1 },
    ],
    [
      '地轴倾角为 0° 时，昼长还会变吗？',
      '此时太阳始终直射赤道。拖动公转位置，在南纬 40° 比较全年昼长。在当前几何模型中，昼夜各为 12 小时。',
      [270, 0, -40],
      { compare: 2 },
    ],
  ],
};
export const sampleIds = Object.keys(scripts);
export function sampleCourse(id) {
  const steps = scripts[id];
  const plan = steps.map(([prompt, hint, values, options = {}]) => {
    const { compare, ...extra } = options;
    const frozen = compare == null ? null : stats(id, steps[compare][2], 0);
    return {
      prompt,
      hint,
      frame: { ...exampleFrame(id, 0), layers: [true, true, true], ...extra, values, frozen },
    };
  });
  return { id, plan, step: 0, custom: true, ...plan[0].frame };
}
