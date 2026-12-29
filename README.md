# 知途课堂

**[打开知途课堂](https://1jennybakery1.github.io/zhitu-tanjing/)　·　[下载离线 HTML](https://github.com/1JennyBakery1/zhitu-tanjing/releases/latest/download/ZhituKetang-Offline.html)　·　[教师使用指南](dist/教师使用指南.txt)　·　[更新日志](CHANGELOG.md)**

**v0.6.1**　打开首页即可浏览七科 574 件互动教具。选学科、学段或专题，按 `/` 搜课题，再把模型、提问和课堂步骤导出为离线 HTML。旧网址、课件、收藏和示范课链接继续可用。

![知途课堂教具库](docs/浅色.png)

## 第一次使用

1. 打开[地球与四季](https://1jennybakery1.github.io/zhitu-tanjing/#sample-earth)，按右方向键，从北纬 40° 切换到南纬 40°。比较两个地点同一天的白昼时长。
2. 点问题查看提示，或在参数面板修改纬度。点「编排步骤」可以按自己的讲法修改问题、替换画面、调整顺序。
3. 点「保存」将课件留在当前浏览器，点「导出 HTML → 导出整课」带到教室。学生打开文件即可操作。

## 一个教具库，按学科、学段、专题查找

首页与工作台使用同一份目录。搜索「物理 单摆 周期」可以同时找到单摆对照实验和单摆运动。切换教具时无需返回首页。

| 语文 | 数学 | 英语 | 物理 | 化学 | 生物 | 地理 | 合计 |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 50 | 86 | 50 | 116 | 80 | 106 | 86 | **574** |

网上授课按需加载模型和朗读。断网授课可提前下载完整离线文件（约 203 MiB），也可以单独导出一节课。旧版导入过的教材不会重复显示。

## 内置示范课

点课程名从第 1 步试讲。每节课有 4 步，按左右方向键切换，点击画面上方的问题可展开提示。也可从首页的「示范课」打开。

| 学科 | 示范课 | 课堂问题 |
| --- | --- | --- |
| 语文 | [桃花源记](https://1jennybakery1.github.io/zhitu-tanjing/#sample-seven-zh-peach) | 渔人沿途看见的景物怎样变化？ |
| 英语 | [图书馆借书](https://1jennybakery1.github.io/zhitu-tanjing/#sample-seven-en-library) | 听完对话，你能扮演读者借一本书吗？ |
| 化学 | [蒸馏](https://1jennybakery1.github.io/zhitu-tanjing/#sample-seven-chem-distillation) | 水蒸气在哪里变回液体？ |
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

1. 打开任一教具，调节参数、图层与视角。点「编排步骤 → 记录当前画面」，填写问题和可选提示。也可以先点「沿用示例」复制当前课题的示例。
2. 回到工作台调整模型，继续记录。每节课最多 24 步，支持换序、编辑和删除。需要更新某一步的模型时，在「编辑」中勾选「用当前画面替换原画面」。
3. 点「从头试讲」预演。点「保存课件」在本机另存一份。点「导出整课」从第 1 步开始授课，所有人都能展开提示。只想分享此刻模型可点「导出 HTML → 仅当前画面」，去掉自编问题和提示。
4. 换电脑前，在首页「我的课件 → 备份课件」下载全部已命名课件的 JSON。新电脑打开教具库，点「导入课件」选择备份或一份单课 HTML，确认后写入。已存课件会保留，重复内容自动跳过。

![编排课堂步骤](docs/步骤编排.png)

## 备课与演示

- 选学科后点「设为默认」，下次在同一浏览器打开时优先显示这门课。可组合筛选学段和学科，按 `/` 搜索教具、课件名或知识点。鼠标悬停可预览支持旋转的教具，开启减少动效时保留静态封面。
- 首页可选浅色、暗黑或跟随系统。单课保留导出时的颜色模式。点击爱心收藏模板，「最近使用」每个模板保留一条离开工作台时的状态，「我的课件」可保存多个命名版本。
- 支持数字输入、滑块连续调整、重置、撤销与重做。每次切换教具会清空撤销历史。窄屏的撤销与重做按钮位于参数面板内。
- 双击聚焦，切换镜头有平滑过渡。环形箭头可独立控制自动旋转。PNG 导出当前视角的透明模型图，长边目标 3000 像素，不含文字标注和工具栏。

[暗黑教具库](docs/暗黑.png) · [浅色工作台](docs/工作台浅色.png) · [暗黑工作台](docs/工作台暗黑.png) · [离线示例课](docs/示例课.png)

## 可直接打开的课堂示例

点教具名称直接打开对应的示例课。按左右方向键切换步骤，点「调整参数」可以自由探索。

| 学科 | v0.3 加入 | 首批教具 |
| --- | --- | --- |
| 数学 | [球的截面](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E6%95%B0%E5%AD%A6-%E7%90%83%E7%9A%84%E6%88%AA%E9%9D%A2.html)、[圆柱与圆锥](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E6%95%B0%E5%AD%A6-%E5%9C%86%E6%9F%B1%E4%B8%8E%E5%9C%86%E9%94%A5.html)、[正棱柱的结构](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E6%95%B0%E5%AD%A6-%E6%AD%A3%E6%A3%B1%E6%9F%B1%E7%9A%84%E7%BB%93%E6%9E%84.html)、[勾股定理](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E6%95%B0%E5%AD%A6-%E5%8B%BE%E8%82%A1%E5%AE%9A%E7%90%86.html) | [正方体展开](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E6%95%B0%E5%AD%A6-%E6%AD%A3%E6%96%B9%E4%BD%93%E5%B1%95%E5%BC%80.html)、[圆锥曲线](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E6%95%B0%E5%AD%A6-%E5%9C%86%E9%94%A5%E6%9B%B2%E7%BA%BF.html) |
| 物理 | [光的折射](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%89%A9%E7%90%86-%E5%85%89%E7%9A%84%E6%8A%98%E5%B0%84.html)、[杠杆平衡](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%89%A9%E7%90%86-%E6%9D%A0%E6%9D%86%E5%B9%B3%E8%A1%A1.html)、[浮力与排水量](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%89%A9%E7%90%86-%E6%B5%AE%E5%8A%9B%E4%B8%8E%E6%8E%92%E6%B0%B4%E9%87%8F.html)、[弹簧振子](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%89%A9%E7%90%86-%E5%BC%B9%E7%B0%A7%E6%8C%AF%E5%AD%90.html) | [单摆对照实验](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%89%A9%E7%90%86-%E5%8D%95%E6%91%86%E5%AF%B9%E7%85%A7%E5%AE%9E%E9%AA%8C.html)、[斜抛运动](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%89%A9%E7%90%86-%E6%96%9C%E6%8A%9B%E8%BF%90%E5%8A%A8.html) |
| 生物 | [花的结构](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%94%9F%E7%89%A9-%E8%8A%B1%E7%9A%84%E7%BB%93%E6%9E%84.html)、[植物细胞](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%94%9F%E7%89%A9-%E6%A4%8D%E7%89%A9%E7%BB%86%E8%83%9E.html)、[呼吸与膈肌](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%94%9F%E7%89%A9-%E5%91%BC%E5%90%B8%E4%B8%8E%E8%86%88%E8%82%8C.html)、[叶片横切面](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%94%9F%E7%89%A9-%E5%8F%B6%E7%89%87%E6%A8%AA%E5%88%87%E9%9D%A2.html) | [DNA 双螺旋](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%94%9F%E7%89%A9-DNA%20%E5%8F%8C%E8%9E%BA%E6%97%8B.html)、[动物细胞剖面](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E7%94%9F%E7%89%A9-%E5%8A%A8%E7%89%A9%E7%BB%86%E8%83%9E%E5%89%96%E9%9D%A2.html) |
| 地理 | [月相变化](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E6%9C%88%E7%9B%B8%E5%8F%98%E5%8C%96.html)、[经纬网定位](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E7%BB%8F%E7%BA%AC%E7%BD%91%E5%AE%9A%E4%BD%8D.html)、[地球内部圈层](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E5%9C%B0%E7%90%83%E5%86%85%E9%83%A8%E5%9C%88%E5%B1%82.html)、[正午太阳与杆影](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E6%AD%A3%E5%8D%88%E5%A4%AA%E9%98%B3%E4%B8%8E%E6%9D%86%E5%BD%B1.html) | [地球与四季](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E5%9C%B0%E7%90%83%E4%B8%8E%E5%9B%9B%E5%AD%A3.html)、[等高线与地形](https://1jennybakery1.github.io/zhitu-tanjing/dist/%E8%AF%BE%E5%A0%82%E7%A4%BA%E4%BE%8B/%E5%9C%B0%E7%90%86-%E7%AD%89%E9%AB%98%E7%BA%BF%E4%B8%8E%E5%9C%B0%E5%BD%A2.html) |

上表的 24 件教具各有 3 个预设教学步骤，支持自由调参。主文件可以把教具保存到当前浏览器。用「导出 HTML」单独带走当前一课，课件保留可调整的参数、标签、视角、主题、演示速度、时间、步骤和对照读数。导出后不会携带老师保存的其他记录。

## 使用条件与模型边界

- 在支持 WebGL 2 的浏览器中打开。验证环境为 Windows 上的 Chrome。内置预览器可能限制脚本或下载，建议使用外部浏览器。
- 单摆按小角度近似，抛体忽略空气阻力，发射与落点等高。昼夜长短按几何模型计算，地球采用固定月影像。地形、月相、地球圈层与生物结构用于课堂示意。杠杆偏转只示意方向，力矩按水平初态计算。具体假设见各模板「模型说明」。
- 收藏、最近使用和「我的课件」保存在当前浏览器，在线版和离线版不会自动同步。批量备份不含收藏和最近使用记录。换电脑、换浏览器、移动文件或清理数据前，请先备份命名课件。旧版可以逐课导出 HTML 再导入。
- 每节课使用一个教具，单课 HTML 和课件 JSON 导入上限为 12 MB。单课只读取课件数据。教具库本身不含个人课件，换设备前请备份。

## 工程与测试

使用 Node.js 24、Chrome 或 Edge。可用 `CHROME_PATH` 指定浏览器。

```sh
npm ci
npm run verify
npm run test:public
```

- `npm run build:dev` 更新首页。`npm run build` 同时生成 `dist/知途课堂 v0.6.1.html`。运行资源随仓库保存。
- `assets/curriculum` 包含七科课程数据、场景模块、封面、模型和朗读。`src/catalog.js`、`src/curriculum.js` 和 `src/lessons.js` 统一注册教具、参数与步骤。`src/gallery.js` 管理首页和工作台的筛选与搜索。
- `src/resources.js` 只加载当前教具所需的模型与朗读。`src/reading.js`、`src/lesson-tools.js` 提供听读、练习和图解。`src/app.js` 和 `src/course.js` 负责使用、保存、导入和导出课件。
- [版本说明](docs/releases/v0.6.1.md) · [构建与发布](RELEASING.md)

## 素材

绿色苹果图标沿用「知途突围」系列。地表底图使用 [NASA Earth Observatory 的 Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/) 2004 年 8 月地形及海底地貌合成影像，已缩小并转换为 WebP。Three.js 0.188.0 及 OrbitControls 采用 MIT 许可，声明内嵌于主文件及随堂示例，亦可阅读 [Three.js 许可](docs/Three-LICENSE.txt)。
