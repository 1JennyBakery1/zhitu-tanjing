# 知途探境 · 3D 互动发布规范

仓库为 `1JennyBakery1/zhitu-tanjing`。GitHub Pages 使用 `main` 分支根目录，在线入口为 [教具库](https://1jennybakery1.github.io/zhitu-tanjing/)。仓库、历史提交和网站文件均公开。提交前请排除个人课件、学生信息、账号凭据与测试记录。

## 准备版本

1. 以 `package.json` 版本为准，标签加 `v` 前缀。同步锁文件、教师指南和变更记录。保留旧版标签与本地备份。修复已发布文件时递增补丁号。
2. 在干净副本中执行 `npm ci` 和 `npm run verify`。检查 `git status --short`、暂存差异、第三方声明、示例课和截图。确认 `index.html` 与 `dist` 中本版的主 HTML 逐字节一致。
3. 编写 `docs/releases/v版本号.md`，说明下载文件、第一堂课、教学变化、旧课件兼容性和使用限制。完成验收后提交并打标签。

## 发布与验收

- 将已验收提交推送至 `main`，同步推送本版标签。Pages 会自动部署，等待构建成功后，用未登录窗口检查在线教具库及示例课。直接部署 `dist` 目录会缺少首页。
- 在 GitHub Releases 选择本版标签，先建草稿。把标签中的 `index.html` 原样复制为 `ZhituTanjing-Offline.html`，另附 `SHA256SUMS.txt`，每行依次为小写 SHA-256、两个空格和文件名。附件名跨版本保持一致。
- 在独立浏览器环境中断网打开单文件，核对模板、步骤、读数、明暗模式和导出。试用版标为 Pre-release，正式版通过验收后设为 Latest。
- 发布后从公开下载入口重新下载，核验 SHA-256 并断网试讲。更新仓库首页的入口与发布记录。若需回退，保留原有标签，用已验证版本恢复页面，并将下载入口指向对应版本。

## 发布记录

| 日期 | 标签 | 应用提交 | 验收 | 备份 |
| --- | --- | --- | --- | --- |
| 2026-12-24 | [v0.4.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.4.0) | `6e8511e` | Windows 桌面 Chrome 159，在线版和重新下载的离线版均通过 24 个教具、72 个基础步骤、四科示范课入口、步骤改编、整课导出、备份与导入复测。逐课验证公开示例和解压后的教师包，另核对 40 份旧版示例的数据导入。触控与 WebGL 上下文恢复使用浏览器模拟，未实测教室触控一体机。 | [v0.3.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.3.0) |
| 2026-12-24 | [v0.3.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.3.0) | `864a816` | Windows 桌面 Chrome 159，在线版与公开下载的离线版均通过 24 个教具、72 步演示、主题切换、滑块调参和 HTML 导出复测。公开示例与教师包解压后的 24 节单课逐一验证。未实测教室触控一体机。 | [v0.2.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.2.0) |
| 2026-12-24 | [v0.2.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.2.0) | `338c5fb` | Windows 桌面 Chrome 159，线上与重新下载的离线版均通过 8 个教具、24 步演示、明暗切换、调参和单课导出复测。未实测教室触控一体机。 | 首次公开发布，保留 `v0.1.0` 历史标签 |
