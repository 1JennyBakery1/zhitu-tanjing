import { curriculum, dataById, lessonReadings } from './curriculum.js';
import { additions } from './extensions.js';
// Controls: name, min, max, step, default, unit. Time is rolled forward by the renderer.
export const scenes = [
  {
    id: 'earth',
    title: '地球与四季',
    subject: '地理',
    level: '高中',
    hint: '昼夜长短 地球公转 地轴倾角 太阳直射点 二分二至',
    controls: [
      ['公转位置', 0, 359, 1, 90, '°'],
      ['地轴倾角', 0, 45, 0.1, 23.5, '°'],
      ['观察纬度', -89, 89, 1, 40, '°'],
    ],
    sets: [
      ['春分', 0],
      ['夏至', 90],
      ['秋分', 180],
      ['冬至', 270],
    ],
    layers: ['经纬网', '太阳光线', '名称标注'],
    question: '同一纬度，夏至和冬至的白昼相差多久？',
    answer:
      '在北纬 40°，夏至比冬至约多 5.7 小时白昼。这里按地轴倾角 23.5° 计算。把地轴倾角调到 0°，再比较四季。',
    note: '以春分为 0°，地球位于画面中心，太阳方向随公转位置变化。按匀速圆轨道、平行光计算，忽略大气折射。地表采用固定月份贴图。',
    demo: '地球自转',
    duration: 30,
    view: [0.42, 0.26, 1],
    span: 5.66,
  },
  {
    id: 'cube',
    title: '正方体展开',
    subject: '数学',
    level: '小学',
    hint: '空间几何 展开图 相对面',
    controls: [
      ['折叠角度', 0, 90, 1, 35, '°'],
      ['棱长', 2, 8, 0.5, 5, ' cm'],
    ],
    sets: [
      ['平铺', 0],
      ['半折', 45],
      ['合拢', 90],
    ],
    layers: ['相对面配色', '棱线', '字母标注'],
    question: '把展开图折起来，谁会和 A 面相对？',
    answer: 'A 与 F 相对，B 与 C 相对，D 与 E 相对。试着关闭配色，再让学生独立判断。',
    note: '展示一种十字形展开图。棱长用于计算表面积和体积，折叠过程中六个面保持全等。',
    demo: '折叠与展开',
    duration: 10,
    view: [-0.39, 1.54, 1],
    span: 5.75,
  },
  {
    id: 'swing',
    title: '单摆对照实验',
    subject: '物理',
    level: '高中',
    hint: '单摆 机械振动 重力加速度 摆长 周期',
    controls: [
      ['右侧摆长', 0.25, 1.5, 0.05, 0.6, ' m'],
      ['重力加速度', 1.6, 16, 0.1, 9.8, ' m/s²'],
      ['初始摆角', 1, 10, 1, 8, '°'],
    ],
    sets: [
      ['短摆', 0.5],
      ['等长', 1],
      ['长摆', 1.5],
    ],
    layers: ['摆动轨迹', '竖直线', '摆长标注'],
    question: '哪只摆先完成十次往返？',
    answer: '同一重力场中，摆长越短，周期越小。把右摆调到 1 米，两只摆应当同步。',
    note: '两个互相独立的理想单摆，左摆固定为 1 米。使用小角度近似 T = 2π√(L/g)，忽略空气阻力、摆线质量和支点摩擦。',
    demo: '同步释放',
    duration: 0,
    view: [0.34, 0.22, 1],
    span: 5.8,
  },
  {
    id: 'dna',
    title: 'DNA 双螺旋',
    subject: '生物',
    level: '高中',
    hint: '碱基配对 双链 脱氧核糖核酸',
    controls: [
      ['碱基对数量', 10, 32, 1, 22, ' 对'],
      ['双链分离', 0, 100, 1, 0, '%'],
      ['观察角度', 0, 360, 1, 15, '°'],
    ],
    sets: [
      ['短片段', 10],
      ['中片段', 20],
      ['长片段', 30],
    ],
    layers: ['碱基配对', '氢键示意', '结构标注'],
    question: '两条链之间，哪些碱基可以配对？',
    answer: 'A 与 T 配对，G 与 C 配对。观察两类配对之间的氢键数量，分别是 2 条和 3 条。',
    note: '采用右手双螺旋教学简图，每圈约 10 对。分离仅为观察内部配对的示意，颜色、比例和间距经过简化。',
    demo: '环绕观察',
    duration: 18,
    view: [0, 0.1, 1],
    span: 6.6,
  },
  {
    id: 'terrain',
    title: '等高线与地形',
    subject: '地理',
    level: '初中',
    hint: '地形图 山脉 陡坡 缓坡 沙盘',
    controls: [
      ['等高距', 50, 200, 50, 100, ' m'],
      ['垂直放大', 0.5, 1.6, 0.1, 1, '×'],
      ['山顶位置', -70, 70, 5, 45, '%'],
    ],
    sets: [
      ['50 米', 50],
      ['100 米', 100],
      ['200 米', 200],
    ],
    layers: ['等高线', '分层设色', '海拔标注'],
    question: '等高线密集的地方，坡度更大吗？',
    answer: '同一张图上，等高线越密，坡度越大。切到俯视图，调整山顶位置，再比较两侧。',
    note: '虚拟地形，山顶海拔 600 米。等高距改变取样间隔，垂直放大只改变立体图的视觉比例。',
    demo: '环绕山体',
    duration: 28,
    view: [0.35, 0.78, 1],
    span: 6.9,
  },
  {
    id: 'cone',
    title: '圆锥曲线',
    subject: '数学',
    level: '高中',
    hint: '圆 椭圆 双曲线 抛物线 立体 截面',
    controls: [
      ['截面倾角', 0, 90, 1, 32, '°'],
      ['平面距顶点', 0.25, 0.8, 0.01, 0.54, ''],
    ],
    sets: [
      ['圆', 0],
      ['椭圆', 32],
      ['抛物线', 55],
      ['双曲线', 80],
    ],
    layers: ['截平面', '辅助母线', '曲线标注'],
    question: '什么时候椭圆会变成抛物线？',
    answer: '截平面与一条母线平行时得到抛物线。继续增大倾角，截平面会与上下两个锥面相交。',
    note: '圆锥半顶角 35°，截面倾角相对水平面测量，距离使用模型单位。只显示有限范围内的交线，锥面和曲线可继续延伸。',
    demo: '环绕截面',
    duration: 24,
    view: [-0.48, 0.46, 1],
    span: 6.1,
  },
  {
    id: 'throw',
    title: '斜抛运动',
    subject: '物理',
    level: '高中',
    hint: '速度分解 射程 抛体 弹道 轨迹',
    controls: [
      ['发射角', 10, 80, 1, 45, '°'],
      ['初速度', 5, 30, 1, 20, ' m/s'],
      ['重力加速度', 1.6, 16, 0.1, 9.8, ' m/s²'],
    ],
    sets: [
      ['30°', 30],
      ['45°', 45],
      ['60°', 60],
    ],
    layers: ['完整轨迹', '速度分解', '位置标注'],
    question: '发射角从 30° 调到 60°，射程会变吗？',
    answer: '同样的初速度下，互余发射角的射程相等，60° 抛得更高。45° 时射程最大。',
    note: '忽略空气阻力，发射点和落点等高。R = v²sin(2θ)/g。视图自动缩放，箭头只表示速度分量的相对大小。',
    demo: '发射小球',
    duration: 0,
    view: [0.18, 0.33, 1],
    span: 5.4,
  },
  {
    id: 'cell',
    title: '动物细胞剖面',
    subject: '生物',
    level: '初中',
    hint: '细胞核 线粒体 细胞膜 细胞质 内质网',
    controls: [
      ['剖开角度', 30, 240, 1, 148, '°'],
      ['结构拆分', 0, 100, 1, 5, '%'],
      ['细胞核放大', 0.7, 1.4, 0.05, 1, '×'],
    ],
    sets: [
      ['小切口', 60],
      ['半剖', 180],
      ['大切口', 240],
    ],
    layers: ['细胞膜', '细胞器', '结构标注'],
    question: '细胞核周围分布着哪些细胞器？',
    answer: '可以看到线粒体、内质网和高尔基体等。关闭标注，再尝试指出各结构。',
    note: '典型动物细胞的结构示意。形态和相对位置经过简化，剖开和拆分用于观察，未按显微尺度等比例绘制。',
    demo: '环绕观察',
    duration: 26,
    view: [0.22, 0.36, 1],
    span: 6.02,
  },
  ...additions,
];
const readings = new Map(additions.map((d) => [d.id, d.stats]));
export const latitude = (n) =>
  Math.abs(n) < 0.05 ? '赤道' : (n > 0 ? '北纬 ' : '南纬 ') + Number(Math.abs(n).toFixed(1)) + '°';
scenes.push(...curriculum());
export function stats(id, values, t = 0) {
  if (dataById.has(id)) return lessonReadings(dataById.get(id), values, t);
  const [a, b, c] = values;
  if (readings.has(id)) return readings.get(id)(a, b, c, t);
  if (id === 'earth') {
    const r = Math.PI / 180,
      d = Math.asin(Math.sin(b * r) * Math.sin(a * r));
    const hours = (24 / Math.PI) * Math.acos(Math.min(1, Math.max(-1, -Math.tan(c * r) * Math.tan(d))));
    return [
      ['太阳直射', latitude(d / r)],
      ['白昼时长', hours.toFixed(2) + ' h'],
      ['夜晚时长', (24 - hours).toFixed(2) + ' h'],
    ];
  }
  if (id === 'swing')
    return [
      ['左摆周期', ((2 * Math.PI) / Math.sqrt(b)).toFixed(2) + ' s'],
      ['右摆周期', (2 * Math.PI * Math.sqrt(a / b)).toFixed(2) + ' s'],
      ['已用时间', t.toFixed(1) + ' s'],
    ];
  if (id === 'throw')
    return [
      ['水平射程', ((b * b * Math.sin((Math.PI * a) / 90)) / c).toFixed(2) + ' m'],
      ['最大高度', (Math.pow(b * Math.sin((Math.PI * a) / 180), 2) / (2 * c)).toFixed(2) + ' m'],
      ['飞行时长', ((2 * b * Math.sin((Math.PI * a) / 180)) / c).toFixed(2) + ' s'],
    ];
  if (id === 'cube')
    return [
      ['折叠角', a + '°'],
      ['表面积', 6 * b * b + ' cm²'],
      ['合拢后体积', b ** 3 + ' cm³'],
    ];
  if (id === 'cone')
    return [
      ['截线类型', a === 0 ? '圆' : a < 55 ? '椭圆' : a === 55 ? '抛物线' : '双曲线'],
      ['母线倾角', '55°'],
      ['截面倾角', a + '°'],
    ];
  if (id === 'terrain')
    return [
      ['山顶海拔', '600 m'],
      ['等高距', a + ' m'],
      ['垂直放大', b + '×'],
    ];
  if (id === 'dna')
    return [
      ['碱基对', a + ' 对'],
      ['碱基总数', a * 2 + ' 个'],
      ['螺旋圈数', '约 ' + (a / 10).toFixed(1) + ' 圈'],
    ];
  return [
    ['剖开角度', a + '°'],
    ['结构拆分', b + '%'],
    ['细胞核比例', Number(c.toFixed(2)) + '×'],
  ];
}
