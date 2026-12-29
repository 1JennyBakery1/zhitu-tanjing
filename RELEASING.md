# 知途课堂发布规范

网站继续使用原来的 `1JennyBakery1/zhitu-tanjing` 仓库和 [GitHub Pages 地址](https://1jennybakery1.github.io/zhitu-tanjing/)。Pages 自动从 `main` 根目录发布。项目名、标题和新下载文件使用「知途课堂」。保留旧网址、课件标识、存储键和历史标签。

## 发布边界

公开仓库只包含项目代码、内置 24 件教具、课堂示例、截图和说明。在**不带本机教材的干净副本**中构建。`src/seven` 和 `assets/curriculum` 已忽略，但根目录首页、示例和截图原先已被跟踪。禁止直接暂存个人项目中生成的这些文件。保留第三方作者署名与许可，在获得相应授权前不要公开分发第三方教材或其改编版本。

## 校验教材兼容性

1. 在本机完整项目执行 `npm ci` 和 `npm run verify`。校验本人有权使用的教材、朗读、截图和导出。在未加个人修改的标准版本上复核 `checks/approved-library.json` 的版本、大小、整文件和分段校验值。
2. 复核通过后，将这份只含版本、大小、位置和摘要的清单同步至 `src/approved-library.json`。公开网页的 `src/local-library.js` 在用户确认后核验整个文件，再将副本写入浏览器。每次打开会先核验所有可执行内容，每个模型或音频块在使用前另行核验。普通 HTML 单课导入仍然只提取 JSON。
3. 公开版生成后，在本机完整项目执行 `node tools/check-library.mjs "公开版首页路径" "本机完整离线文件路径"`。检查导入、取消、错误文件、刷新、跨科换课、移除和恢复。未导入教材的公开版必须能独立运行。

## 准备版本

1. 以 `package.json` 版本为准，标签加 `v` 前缀。同步锁文件、教师指南和变更记录。保留旧版标签与本地备份。修复已发布文件时递增补丁号。
2. 在干净副本中执行 `npm ci`、`npm run verify` 和 `npm run test:public`。检查 `git status --short`、暂存差异、第三方声明、示例课和截图。确认 `index.html` 与 `dist` 中本版的主 HTML 逐字节一致。
3. 编写 `docs/releases/v版本号.md`，说明下载文件、第一堂课、教学变化、旧课件兼容性和使用限制。完成验收后提交并打标签。

## 发布与验收

- 将已验收提交推送至 `main`，同步推送本版标签。Pages 会自动部署，等待构建成功后，用未登录窗口检查在线教具库及示例课。直接部署 `dist` 目录会缺少首页。
- 在 GitHub Releases 选择本版标签，先建草稿。把标签中的 `index.html` 原样复制为 `ZhituKetang-Offline.html`，保留同内容旧名 `ZhituTanjing-Offline.html` 供历史链接使用，另附 `SHA256SUMS.txt`，每行依次为小写 SHA-256、两个空格和文件名。检查两份 HTML 的哈希一致。
- 在独立浏览器环境中断网打开单文件，核对模板、步骤、读数、明暗模式和导出。试用版标为 Pre-release，正式版通过验收后设为 Latest。
- 发布后从公开下载入口重新下载，核验 SHA-256 并断网试讲。更新仓库首页的入口与发布记录。若需回退，保留原有标签，用已验证版本恢复页面，并将下载入口指向对应版本。

## 发布记录

| 日期 | 标签 | 应用提交 | 验收 | 备份 |
| --- | --- | --- | --- | --- |
| 2026-12-30 | [v0.6.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.6.0) | [276313d](https://github.com/1JennyBakery1/zhitu-tanjing/commit/276313d4571752b08e80ba3b1dea7b157654dc6c) | 已更名为知途课堂。Pages 首页与新旧离线下载内容一致，34 个链接、24 份示例和 56 份旧课件通过。正式站使用本机文件载入七科 574 件教具，验证刷新、听读、答题、整课导出、缓存移除与恢复。详见[验证记录](docs/验证记录.txt)。 | [v0.4.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.4.0) |
| 2026-12-24 | [v0.4.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.4.0) | `6e8511e` | Windows 桌面 Chrome 159，在线版和重新下载的离线版均通过 24 个教具、72 个基础步骤、四科示范课入口、步骤改编、整课导出、备份与导入复测。逐课验证公开示例和解压后的教师包，另核对 40 份旧版示例的数据导入。触控与 WebGL 上下文恢复使用浏览器模拟，未实测教室触控一体机。 | [v0.3.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.3.0) |
| 2026-12-24 | [v0.3.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.3.0) | `864a816` | Windows 桌面 Chrome 159，在线版与公开下载的离线版均通过 24 个教具、72 步演示、主题切换、滑块调参和 HTML 导出复测。公开示例与教师包解压后的 24 节单课逐一验证。未实测教室触控一体机。 | [v0.2.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.2.0) |
| 2026-12-24 | [v0.2.0](https://github.com/1JennyBakery1/zhitu-tanjing/releases/tag/v0.2.0) | `338c5fb` | Windows 桌面 Chrome 159，线上与重新下载的离线版均通过 8 个教具、24 步演示、明暗切换、调参和单课导出复测。未实测教室触控一体机。 | 首次公开发布，保留 `v0.1.0` 历史标签 |
