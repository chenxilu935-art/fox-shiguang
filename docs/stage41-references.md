# Stage 4.1：参考源码与实现取舍

2026-11-27，通过各项目官方 GitHub REST API、当前默认分支源码、LICENSE、package.json 和 manifest.json 核对。没有安装三个插件，没有复制它们的代码。Stars 是本次查询快照，更新时间采用 `pushed_at`。

| 项目 | Stars / 最近代码推送 UTC | 许可证 | 依赖与兼容性 | 直接使用与本轮取舍 |
| --- | --- | --- | --- | --- |
| [Sidecar Notes](https://github.com/Rosemary1812/Sidecar-Notes) | 13 / 2026-05-16 03:38 | MIT | TypeScript；无声明的运行依赖；最低 Obsidian 1.7.2，仅桌面 | 安装复杂度低，可直接提供伴读窗口和摘录卡片；当前卡片编辑模型与本轮连续编辑器不符。复用需中高成本改造，主要借鉴选区捕获、稳定来源和延迟保存。 |
| [Power Editor](https://github.com/obsidian-power-plugins/obsidian-power-editor) | 9 / 2026-11-03 17:24 | MIT | TypeScript、CodeMirror 6 与 Obsidian 编辑器；运行依赖含 Anthropic SDK、nspell、dictionary-en；最低 Obsidian 1.8.7，非桌面限定 | 安装复杂度低，完整嵌入成本高。其原生编辑器嵌入涉及私有 API，在当前隔离 iframe 内不能直接照搬；借鉴显示与 Markdown 存储分离、格式标记隐藏、块边界与插入线。 |
| [Reader Highlighter Tags](https://github.com/DuckTapeKiller/obsidian-reader-highlighter-tags) | 48 / 2026-11-23 20:57 | MIT | 主代码 TypeScript，另有构建 JavaScript；无核心运行依赖，optionalDependencies 为 Darwin esbuild 包；最低 Obsidian 1.7.2，非桌面限定 | 安装复杂度低，可直接提供阅读态高亮和注释，但不是连续笔记编辑器；只借鉴选区快照、浮层防抢焦点、来源定位与条件撤销。其原文回写不适用于本项目。 |

## 实际源码发现

### Sidecar Notes

- [`DualLinkManager.ts`](https://github.com/Rosemary1812/Sidecar-Notes/blob/main/DualLinkManager.ts)：通过源编辑器的 `getSelection()` 与 mouseup/keyup 捕获；将引用加入 workbench 的 entries，记录 sourceQuote、源位置等。300 ms 延迟保存自身数据，另用 500 ms 延迟同步伴读 Markdown。
- 同文件 `syncSelection()` 会调用 `leftEditor.replaceSelection()` 为源选区添加格式。本项目要求左侧只读，不能采用这一回写路径。
- [`SidecarView.ts`](https://github.com/Rosemary1812/Sidecar-Notes/blob/main/SidecarView.ts)：引用和注释卡片使用 textarea 编辑，退出编辑时用 `MarkdownRenderer.render` 展示。它不是连续所见即所得方案，只借鉴工作流。

### Power Editor

- [`src/main.ts`](https://github.com/obsidian-power-plugins/obsidian-power-editor/blob/main/src/main.ts) 的 `wysiwygDecorations()` 使用 CodeMirror `ViewPlugin`、`Decoration.replace`、`atomicRanges` 隐藏格式包装，直接装饰内部文字；光标进入时不应重新暴露这些包装。
- [`src/paneeditor.ts`](https://github.com/obsidian-power-plugins/obsidian-power-editor/blob/main/src/paneeditor.ts) 通过 `embedRegistry.embedByExtension.md`、`showEditor()` 和 editMode 原型解析 Obsidian 的内部编辑器类。原源码明确标注这是私有 API，并在不兼容时回退 textarea。当前项目是 opaque sandbox iframe，无法直接沿用宿主编辑器实例；也不应为了编辑体验引入它的 AI/拼写运行依赖。
- [`src/blocks.ts`](https://github.com/obsidian-power-plugins/obsidian-power-editor/blob/main/src/blocks.ts) 按 Markdown 行结构识别段落、标题、引用、列表、围栏和表格的完整范围；引用和围栏整体移动，列表项带所属缩进子项，避免按视觉行割裂内容。
- main.ts 使用悬停定位的拖动柄和 pointer 事件，单独显示目标插入线。这是可参考的拖放反馈，但用户要求长按正文，因此只借鉴范围、插入线和选中边界，不照搬常驻柄。

### Reader Highlighter Tags

- [`src/ui/FloatingManager.ts`](https://github.com/DuckTapeKiller/obsidian-reader-highlighter-tags/blob/main/src/ui/FloatingManager.ts)：浮层出现时缓存 `SelectionSnapshot`。按钮在 mousedown/touchstart 防止默认行为，避免点击时选区或焦点丢失；选区未稳定时延迟浮层显示。
- [`src/core/SelectionLogic.ts`](https://github.com/DuckTapeKiller/obsidian-reader-highlighter-tags/blob/main/src/core/SelectionLogic.ts)：将可见文本映射回 Markdown，处理标记差异、多段选择和重复出现位置。当前拾光室不改原文，无需搬入整套原文定位/回写引擎，但要保留原帖稳定键、来源路径与文字快照。
- [`src/main.ts`](https://github.com/DuckTapeKiller/obsidian-reader-highlighter-tags/blob/main/src/main.ts)：撤销记录保存 original/after；如果文件已被后续修改，就拒绝覆盖式撤销，防止丢失新工作。本轮删除/摘录撤销也应保留后续修改，不能粗暴恢复旧文档。

## 当前项目的最小改造边界

保留 Stage 4 的 `DeskBlock`、稳定来源信息、修订号和草稿文件格式，继续由现有保存和知识序列化代码负责落盘。只替换右侧展示与编辑层，保持标题、段落、引用和列表连续呈现；选区操作同时保存左侧摘录快照及右侧光标位置。长按开始拖动前不阻止常规选字，移动超过阈值或有有效文字选区则取消长按意图。

既有草稿兼容不能只靠视觉：载入后未编辑的 Markdown 与来源必须原样保留；真正编辑后才序列化，并对段落顺序、空行、标题、强调、列表、引用来源、撤销和重启进行测试。本轮不改变首页、左侧阅读、收藏流程、主题结构或正式入库契约。

API 元数据来源：[Sidecar](https://api.github.com/repos/Rosemary1812/Sidecar-Notes)、[Power Editor](https://api.github.com/repos/obsidian-power-plugins/obsidian-power-editor)、[Reader Highlighter Tags](https://api.github.com/repos/DuckTapeKiller/obsidian-reader-highlighter-tags)。三个 LICENSE 正文均为 MIT；任何未来代码复用仍应保留相应版权和许可声明。本轮只研究思路。
