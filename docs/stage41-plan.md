# Stage 4.1 实现方案与试用边界

2026-11-27 启动，2026-11-30 完成试用交付。仅独立开发版，不覆盖或发布 beta.1。

## 现状与方案

Stage 4 的草稿是 version 1 有序 text/quote 数组。引用携带稳定原帖键和来源，保存、修订冲突校验、确认入库与 Markdown 序列化均已独立实现。本轮保留这些结构与接口，只替换右侧显示/编辑和必要的摘录插入。

编辑器采用连续 contenteditable 文档，marked 呈现 Markdown、Turndown 将实际编辑内容转回 Markdown。两库均为 MIT，固定构建版本，许可证附在 THIRD-PARTY-NOTICES.txt。不安装三个参考插件，不依赖它们的私有 API。未编辑的旧块保留原始字符串，避免打开即重排旧草稿。

缓存右侧光标 Range，再到左侧选择文字；点击浮层时防止焦点被抢走。在光标处拆分前后文字、插入带原来源的轻量引用，继续插入延续当前位置。保留来源对象，不用黄色卡片或纸条飞行动画。

正常拖动选字不进入排序；长按后才激活段落浮起、插入线及边缘自动滚动。删除按钮默认隐藏，悬停或键盘聚焦时显示。结构撤销应核对后续编辑，避免恢复旧快照覆盖新字。

## 交付

开发版号 0.3.1-dev.1，输出 dist/fox-shiguang-stage41-dev，独立试用库为开发根 fox-shiguang-stage41-try/vault。插件 ID 保持 fox-shiguang。未改变正式 beta.1、原始收藏、左侧阅读器、主题或入库结构；尚未提交或发布 GitHub。

[参考源码研究](stage41-references.md) · [实际测试与限制](stage41-test-report.md)
