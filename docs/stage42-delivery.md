# Stage 4.2 开发交付

2026-12-01。本地版本 `0.3.1-dev.2`，等待用户实际验收；不合并到 main，不发布 Release。

## GitHub 基线整合

- [PR #1](https://github.com/chenxilu935-art/fox-shiguang/pull/1) 已合并。
- main 合并提交：[f92c282](https://github.com/chenxilu935-art/fox-shiguang/commit/f92c282bfb6baef66ba1f6ba308ad3edc5ebeb10)。版本为 `0.3.0-beta.1` 预发布基线。
- 已重新 fetch 核实原 main 为 `ccf8c2d`、原开发分支及 Stage 4 标签对应 `b5cb817`。原开发分支保留，无强推。
- 独立整合工作区 `stage4-main-merge`；合并保留双方历史。没有文本冲突，人工清理了自动合并后 README 遗留的 Stage 3.1 旧说明及重复段落，保留 RedLink 职责、Stage 4 功能和权限说明。
- main 的源代码、测试、素材、版本与 Stage 4 标签一致，只有 README 的当前说明修正；没有 Stage 4.1/4.2 代码，没有文件删除。
- TypeScript、27 项测试、生产构建及差异检查通过。未包含个人收藏、私有草稿、机器个人路径或敏感配置；拒绝绝对路径的虚构测试输入保留。

## 开发成果保护

Stage 4.1 保存在本地 `stage41-preserved-0.3.1-dev.1` 分支，提交 `fa65c65`。现有 dev.1 安装包、构建目录和试用 Vault 保留。本轮开发分支为 `stage42-source-interactions-0.3.1-dev.2`，基于这份已试用源码继续修复。

Stage 4.2 只输出到 `dist/fox-shiguang-stage42-dev/`。源码位置仍为当前仓库；测试和试用使用开发根下新建的 `stage42-qa` 与 `fox-shiguang-stage42-try/vault`。不在正式 OB 或旧测试 Vault 执行测试。

## 参考项目复核

在 Stage 4.1 源码研究基础上刷新 GitHub：以下为 2026-12-01 查询快照，提交时间不是 `pushed_at`（公开 REST 此项限流）。没有安装参考插件或复制代码，也没有新增 UI 依赖。

| 项目 | Stars / 最新提交 UTC | 许可与适配取舍 |
| --- | --- | --- |
| [Sidecar Notes](https://github.com/Rosemary1812/Sidecar-Notes) | 13 / 2026-05-16 03:37 | MIT；TS、无运行依赖、Obsidian ≥1.7.2 桌面。可独立安装，卡片和原文回写不符合本项目；导航首次匹配不能解决重复句，直接嵌入成本高。 |
| [Power Editor](https://github.com/obsidian-power-plugins/obsidian-power-editor) | 9 / 2026-11-03 17:23 | MIT；TS、Obsidian ≥1.8.7，含 Anthropic、nspell 等依赖。私有编辑器 API 带兼容风险，不嵌入。 |
| [Reader Highlighter Tags](https://github.com/DuckTapeKiller/obsidian-reader-highlighter-tags) | 48 / 2026-11-23 20:48 | MIT；TS、无核心运行依赖、Obsidian ≥1.7.2。选区快照和防抢焦点思路最适合；不采用写回原文高亮的路径。 |

本轮采用小范围增量修复：可选原始选区锚点、DOM 内定位和短暂高亮、本地来源解析、现有反馈中的撤销按钮及轻量模板菜单。仍使用 version 1 草稿，不要求迁移旧草稿；旧引用缺少原始快照时降级匹配并在失败时提示。

## 验收与使用

见 [实际测试、已知限制和手动步骤](stage42-test-report.md)。安装 ZIP 保留顶层 `fox-shiguang/`，包含 5 个安装文件和第三方许可。试用后再决定后续发布，不覆盖已发布的 beta.1。

## 修改文件

- `src/desk.ts`：可选选区锚点校验、本地原收藏身份解析和来源链接文案。
- `src/main.ts`：知识笔记来源点击和原生命令、本地缺失反馈与显式外链备用。
- `src/ui/desk.js`、`ui.js`、`shell.html`、`forest.css`：摘录定位、高亮淡出、可点击撤销、浮层几何和模板菜单。
- `tests/desk.test.mjs`、`tests/source-anchor.test.mjs`：原始锚点、重复身份、改名移动、序列化及重复句匹配。
- `manifest.json`、`package.json`、`package-lock.json`、`esbuild.config.mjs`：开发版号与独立构建输出。没有新增依赖。
- `README.md`、`README.en.md`、`CHANGELOG.md`：当前版本与配套媒体职责，历史已发布记录保持。
- `docs/stage42-delivery.md`、`docs/stage42-test-report.md` 和 `docs/images/stage42-*`：交付、实测及界面截图。

`src/rich-runtime.ts`、正式入库队列、草稿原子保存和首页结构继续沿用 Stage 4.1；没有改造 RedLink。
