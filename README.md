# 知途探境 · 3D 互动

**[在线体验](https://1jennybakery1.github.io/zhitu-tanjing/)　·　[下载最新版离线 HTML](https://github.com/1JennyBakery1/zhitu-tanjing/releases/latest/download/ZhituTanjing-Offline.html)　·　[课堂示例](#教具内容)　·　[教师使用指南](dist/教师使用指南.txt)　·　[更新日志](CHANGELOG.md)**

**[v0.4.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.4.0) · 2026 年 12 月 24 日**　老师可以把同一教具的不同画面编成一节课，逐步提问、展开提示，再导出为一个可离线互动的 HTML。保留数学、物理、生物、地理共 24 个教具和 72 个基础步骤，新增 4 节可改编的示范课。

![教具库](docs/浅色.png)

## 四科示范课

点课程名从第 1 步试讲。每节课有 4 步，按左右方向键切换，点击画面上方的问题可展开提示。也可从首页的「四科示范课」打开。

| 学科 | 示范课 | 课堂问题 |
| --- | --- | --- |
| 数学 | [圆柱与圆锥](https://1jennybakery1.github.io/zhitu-tanjing/#sample-volume) | 把共同半径改成 4 厘米，还需要三份水吗？ |
| 物理 | [单摆对照实验](https://1jennybakery1.github.io/zhitu-tanjing/#sample-swing) | 右摆缩短一半，周期也会减半吗？ |
| 生物 | [花的结构](https://1jennybakery1.github.io/zhitu-tanjing/#sample-flower) | 隐藏花瓣和雄蕊，沿花柱向下会找到什么？ |
| 地理 | [地球与四季](https://1jennybakery1.github.io/zhitu-tanjing/#sample-earth) | 同一天南北纬 40° 的白昼分别有多长？ |

## 在模型上直接操作

点画面左下角的手形按钮开启操作，再点一次恢复自由旋转。参数面板会同步更新，导出的 HTML 也能用。

- **数学**　在[球的截面](https://1jennybakery1.github.io/zhitu-tanjing/#section)里，按住青色平面上下拖动，找出截面圆最大的位置。
- **物理**　在[杠杆平衡](https://1jennybakery1.github.io/zhitu-tanjing/#lever)里，拖动右边的蓝色钩码改变力臂，单击任意一侧钩码改变拉力。试试用 4 N 的拉力平衡另一边的 6 N。
- **生物**　关闭标注，在[动物细胞](https://1jennybakery1.github.io/zhitu-tanjing/#cell)和[植物细胞](https://1jennybakery1.github.io/zhitu-tanjing/#plant)中点选细胞器，核对名称和作用。六个生物教具的结构标注都能点开查看说明。
- **地理**　在[经纬网定位](https://1jennybakery1.github.io/zhitu-tanjing/#coords)中直接点选地球表面，观察经纬度和半球读数。所选经线会转向前方。

![拖动钩码与力矩对照](docs/操作钩码.png)

## 自编一节课

1. 打开任一教具，调节参数、图层与视角。点「编排步骤 → 记录当前画面」，填写问题和可选提示。也可以先点「沿用示例」复制三步示例。
2. 回到工作台调整模型，继续记录。每节课最多 24 步，支持换序、编辑和删除。需要更新某一步的模型时，在「编辑」中勾选「用当前画面替换原画面」。
3. 点「从头试讲」预演。点「保存课件」在本机另存一份。点「导出整课」从第 1 步开始授课，所有人都能展开提示。只想分享此刻模型可点「导出 HTML → 仅当前画面」，去掉自编问题和提示。
4. 换电脑前，在首页「我的课件 → 备份课件」下载全部已命名课件的 JSON。新电脑打开教具库，点「导入课件」选择备份或一份单课 HTML，确认后写入。已存课件会保留，重复内容自动跳过。

![编排课堂步骤](docs/步骤编排.png)

## 备课与演示

- 选学科后点「设为默认」，下次在同一浏览器打开时优先显示这门课。可组合筛选学段和学科，按 `/` 搜索教具、课件名或知识点。鼠标悬停时只预览一个模型，系统要求减少动画时显示静态封面。
- 首页可选浅色、暗黑或跟随系统。单课保留导出时的颜色模式。点击爱心收藏模板，「最近使用」每个模板保留一条离开工作台时的状态，「我的课件」可保存多个命名版本。
- 支持数字输入、滑块连续调整、重置、撤销与重做。每次切换教具会清空撤销历史。窄屏的撤销与重做按钮位于参数面板内。
- 双击聚焦，切换镜头有平滑过渡。环形箭头可独立控制自动旋转。PNG 导出当前视角的透明模型图，长边目标 3000 像素，不含文字标注和工具栏。

[暗黑教具库](docs/暗黑.png) · [浅色工作台](docs/工作台浅色.png) · [暗黑工作台](docs/工作台暗黑.png) · [离线示例课](docs/示例课.png)

## 第一次上课

- **直接试讲**　打开[地球与四季](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E5%9C%B0%E7%90%83%E4%B8%8E%E5%9B%9B%E5%AD%A3.html)，按右方向键从夏至切换到冬至。比较白昼时长，再按一次右方向键，把地轴倾角调为 0°，观察读数的变化。
- **自己备课**　在[教具库](https://1jennybakery1.github.io/zhitu-tanjing/)打开模板，调整参数和视角。点「保留读数对照」可固定当前读数，再调参数做比较。用「保存」留在本机，用「导出 HTML」带到另一台电脑。
- **教室没有网络**　提前下载 [ZhituTanjing-Offline.html](https://github.com/1JennyBakery1/zhitu-tanjing/releases/latest/download/ZhituTanjing-Offline.html)。只需这一个文件，用支持 WebGL 2 的 Chrome 或 Edge 打开即可使用完整教具库。若下载的是源码压缩包，请先解压，再打开根目录的 `index.html`。

## 教具内容

点教具名称直接打开对应的示例课。按左右方向键切换步骤，点「调整参数」可以自由探索。

| 学科 | v0.3 加入 | 首批教具 |
| --- | --- | --- |
| 数学 | [球的截面](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E6%95%B0%E5%AD%A6-%E7%90%83%E7%9A%84%E6%88%AA%E9%9D%A2.html)、[圆柱与圆锥](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E6%95%B0%E5%AD%A6-%E5%9C%86%E6%9F%B1%E4%B8%8E%E5%9C%86%E9%94%A5.html)、[正棱柱的结构](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E6%95%B0%E5%AD%A6-%E6%AD%A3%E6%A3%B1%E6%9F%B1%E7%9A%84%E7%BB%93%E6%9E%84.html)、[勾股定理](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E6%95%B0%E5%AD%A6-%E5%8B%BE%E8%82%A1%E5%AE%9A%E7%90%86.html) | [正方体展开](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E6%95%B0%E5%AD%A6-%E6%AD%A3%E6%96%B9%E4%BD%93%E5%B1%95%E5%BC%80.html)、[圆锥曲线](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E6%95%B0%E5%AD%A6-%E5%9C%86%E9%94%A5%E6%9B%B2%E7%BA%BF.html) |
| 物理 | [光的折射](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%89%A9%E7%90%86-%E5%85%89%E7%9A%84%E6%8A%98%E5%B0%84.html)、[杠杆平衡](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%89%A9%E7%90%86-%E6%9D%A0%E6%9D%86%E5%B9%B3%E8%A1%A1.html)、[浮力与排水量](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%89%A9%E7%90%86-%E6%B5%AE%E5%8A%9B%E4%B8%8E%E6%8E%92%E6%B0%B4%E9%87%8F.html)、[弹簧振子](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%89%A9%E7%90%86-%E5%BC%B9%E7%B0%A7%E6%8C%AF%E5%AD%90.html) | [单摆对照实验](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%89%A9%E7%90%86-%E5%8D%95%E6%91%86%E5%AF%B9%E7%85%A7%E5%AE%9E%E9%AA%8C.html)、[斜抛运动](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%89%A9%E7%90%86-%E6%96%9C%E6%8A%9B%E8%BF%90%E5%8A%A8.html) |
| 生物 | [花的结构](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%94%9F%E7%89%A9-%E8%8A%B1%E7%9A%84%E7%BB%93%E6%9E%84.html)、[植物细胞](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%94%9F%E7%89%A9-%E6%A4%8D%E7%89%A9%E7%BB%86%E8%83%9E.html)、[呼吸与膈肌](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%94%9F%E7%89%A9-%E5%91%BC%E5%90%B8%E4%B8%8E%E8%86%88%E8%82%8C.html)、[叶片横切面](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%94%9F%E7%89%A9-%E5%8F%B6%E7%89%87%E6%A8%AA%E5%88%87%E9%9D%A2.html) | [DNA 双螺旋](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%94%9F%E7%89%A9-DNA%20%E5%8F%8C%E8%9E%BA%E6%97%8B.html)、[动物细胞剖面](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%94%9F%E7%89%A9-%E5%8A%A8%E7%89%A9%E7%BB%86%E8%83%9E%E5%89%96%E9%9D%A2.html) |
| 地理 | [月相变化](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E6%9C%88%E7%9B%B8%E5%8F%98%E5%8C%96.html)、[经纬网定位](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E7%BB%8F%E7%BA%AC%E7%BD%91%E5%AE%9A%E4%BD%8D.html)、[地球内部圈层](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E5%9C%B0%E7%90%83%E5%86%85%E9%83%A8%E5%9C%88%E5%B1%82.html)、[正午太阳与杆影](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E6%AD%A3%E5%8D%88%E5%A4%AA%E9%98%B3%E4%B8%8E%E6%9D%86%E5%BD%B1.html) | [地球与四季](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E5%9C%B0%E7%90%83%E4%B8%8E%E5%9B%9B%E5%AD%A3.html)、[等高线与地形](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E7%AD%89%E9%AB%98%E7%BA%BF%E4%B8%8E%E5%9C%B0%E5%BD%A2.html) |

每个模板有 3 个预设教学步骤，支持自由调参。主文件可以把教具保存到当前浏览器。用「导出 HTML」单独带走当前一课，课件保留可调整的参数、标签、视角、主题、演示速度、时间、步骤和对照读数。导出后不会携带老师保存的其他记录。

## 使用条件与模型边界

- 在支持 WebGL 2 的浏览器中打开。验证环境为 Windows 上的 Chrome。内置预览器可能限制脚本或下载，建议使用外部浏览器。
- 单摆按小角度近似，抛体忽略空气阻力，发射与落点等高。昼夜长短按几何模型计算，地球采用固定月影像。地形、月相、地球圈层与生物结构用于课堂示意。杠杆偏转只示意方向，力矩按水平初态计算。具体假设见各模板「模型说明」。
- 收藏、最近使用和「我的课件」保存在当前浏览器，在线版和离线版不会自动同步。批量备份不含收藏和最近使用记录。换电脑、换浏览器、移动文件或清理数据前，请先备份命名课件。旧版可以逐课导出 HTML 再导入。
- 每节课使用一个教具，导入文件上限 12 MB。支持本应用的单课 HTML 和课件备份，无法导入整个教具库 HTML、第三方模型或其他应用的课件。

## 工程与测试

本地开发使用 Node.js 24，依赖版本已锁定。安装依赖后可执行下列命令。日常授课无需安装开发工具。

```sh
npm ci
npm run verify
python tools/package.py
```

`npm run verify` 依次打包、运行测试、通过真实导出流程生成 24 个随堂示例，并重写 `dist/SHA256.txt`。测试默认查找 Chrome 或 Edge，也可用 `CHROME_PATH` 指定浏览器路径。`npm run thumbs` 通过预览场景生成全部教具的封面图，之后再运行 `npm run build` 写入主文件。

- `src/gallery.js` 和 `src/preview.js` 管理教具库、筛选、收藏、最近使用和实时预览。
- `src/catalog.js` 和 `src/extensions.js` 保存模板、参数、说明、示例步骤和实时读数。
- `src/geometry.js`、`src/physics.js`、`src/biology.js` 和 `src/geography.js` 负责四科新增模型。`src/shapes.js` 提供基础形状，`src/models.js` 和 `src/view.js` 管理模型注册、播放、镜头和标注。`src/direct.js` 负责模型点选、拖动与生物结构卡片。
- `src/lessons.js` 保存基础步骤和对照参数。`src/samples.js` 提供示范课脚本，`src/arrange.js`、`src/course.js` 和 `src/course.css` 负责步骤编排、课件校验与导入界面。
- `src/app.js`、`src/style.css`、`src/gallery.css`、`src/editor.css` 和 `src/icons.js` 管理交互、双主题和单文件导出。
- `dist` 存放教师交付文件，`docs` 存放实际运行截图及验证说明。`checks` 和 `node_modules` 不进入发布包。

## 版本与发布

查看[本版说明](docs/releases/v0.4.0.md)、[发布规范](RELEASING.md)和[最新发布版](https://github.com/1JennyBakery1/zhitu-tanjing/releases/latest)。

版本取自 `package.json`。变更版本时同步锁文件、使用指南和变更记录，保留历史 ZIP 与本地 Git 标签。`dist` 只放当前版本。打包前请将旧版 `dist` 另存至 `archive/v版本号/dist`，从当前 `dist` 中移除旧版主文件。教师包包含主文件、24 节单课、使用指南和校验清单。源码快照不含开发依赖与测试临时文件。

## 素材和许可

绿色苹果图标来自同一工作区「知途突围」系列。教具场景和图标路径以本项目源码绘制，缩略图取自本机渲染。直接操作教具和常用学科偏好参考了 [AI-jiaoju](https://github.com/cyberdaddyleo/AI-jiaoju) 的教学思路。交互逻辑、模型与结构卡片使用本项目独立实现，没有打包该项目的代码、题库或素材。

地表底图使用 [NASA Earth Observatory 的 Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/) 2004 年 8 月地形及海底地貌合成影像，已缩小并转换为 WebP。Three.js 0.188.0 及 OrbitControls 采用 MIT 许可，声明内嵌于主文件及随堂示例，亦可阅读 [Three.js 许可](docs/Three-LICENSE.txt)。
