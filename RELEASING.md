# 知途课堂发布规范

网站继续使用原来的 `1JennyBakery1/zhitu-tanjing` 仓库和 [GitHub Pages 地址](https://1jennybakery1.github.io/zhitu-tanjing/)。Pages 自动从 `main` 根目录发布。项目名、标题和新下载文件使用「知途课堂」。保留旧网址、课件标识、存储键和历史标签。

## 准备与验证

1. 版本取自 `package.json`，同步更新锁文件、教师指南、版本说明和更新日志。首页与离线版共用 574 件教具。
2. 可编辑工程在 `src/seven`，只保留在本机。运行 `npm run build` 重新编译 `assets/curriculum`。在不带工程的工作副本中也可以直接用这些资源构建。禁止提交完整建模工程、原图、个人资料、开发缓存和自用备份。
3. 在干净副本中执行 `npm ci`、`npm run verify` 和 `npm run test:public`。在可编辑工程中可用 `node tools/build.mjs --site` 输出网站首页，发布前确认 `projectFiles` 为 `false`，并检查序列化目录没有工程路径。
4. 提交根目录 `index.html`、运行资源、应用、示例、说明和校验清单。完整离线 HTML 超过普通 Git 文件上限，只作为 Release 附件上传。保留 `.nojekyll`，Pages 从 `main` 根目录部署。
5. 用 `node tools/check-library.mjs https://1jennybakery1.github.io/zhitu-tanjing/` 验证线上版本。用 `node tools/check-portable.mjs` 验证离线文件。离线附件名为 `ZhituKetang-Offline.html`，`SHA256SUMS.txt` 用于核对下载。

## 发布记录

| 日期 | 标签 | 应用提交 | 验收 | 备份 |
| --- | --- | --- | --- | --- |
| 2026-12-30 | [v0.6.1](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.6.1) | [8b7216d](https://github.com/1JennyBakery1/zhitu-tanjing/commit/8b7216d28e87774d817307029c458eac623fd904) | 正式站与离线版均可直接使用七科 574 件教具和 7 节示范课。通过七科换课、听读、答题、保存及导出复测。 | [v0.6.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.6.0) |
| 2026-12-30 | [v0.6.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.6.0) | [276313d](https://github.com/1JennyBakery1/zhitu-tanjing/commit/276313d4571752b08e80ba3b1dea7b157654dc6c) | 已更名为知途课堂。Pages 首页与新旧离线下载内容一致，34 个链接、24 份示例和 56 份旧课件通过。正式站使用本机文件载入七科 574 件教具，验证刷新、听读、答题、整课导出、缓存移除与恢复。详见[验证记录](docs/验证记录.txt)。 | [v0.4.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.4.0) |
| 2026-12-24 | [v0.4.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.4.0) | `6e8511e` | Windows 桌面 Chrome 159，在线版和重新下载的离线版均通过 24 个教具、72 个基础步骤、四科示范课入口、步骤改编、整课导出、备份与导入复测。逐课验证公开示例和解压后的教师包，另核对 40 份旧版示例的数据导入。触控与 WebGL 上下文恢复使用浏览器模拟，未实测教室触控一体机。 | [v0.3.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.3.0) |
| 2026-12-24 | [v0.3.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.3.0) | `864a816` | Windows 桌面 Chrome 159，在线版与公开下载的离线版均通过 24 个教具、72 步演示、主题切换、滑块调参和 HTML 导出复测。公开示例与教师包解压后的 24 节单课逐一验证。未实测教室触控一体机。 | [v0.2.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.2.0) |
| 2026-12-24 | [v0.2.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.2.0) | `338c5fb` | Windows 桌面 Chrome 159，线上与重新下载的离线版均通过 8 个教具、24 步演示、明暗切换、调参和单课导出复测。未实测教室触控一体机。 | 首次公开发布，保留 `v0.1.0` 历史标签 |
