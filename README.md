# 狐の林间拾光室

本地优先的 Obsidian 小红书收藏阅读与知识整理插件。当前推荐版本：**[v0.4.0-beta.1](https://github.com/chenxilu935-art/fox-shiguang/releases/tag/v0.4.0-beta.1)**（预发布），插件 ID：`fox-shiguang`。

- **RedLink Shiguang** 配套适配版负责获取收藏、原始 Markdown、图片和封面，并支持用户主动补取视频。
- **Fox Shiguang** 读取这些本地文件，负责浏览、分类、阅读、摘录、自由整理和生成知识笔记。已保存的收藏可离线浏览，不依赖 FoxDashboard；同步入口仅调用已有 Obsidian 命令。

![森林书桌，使用虚构收藏](docs/images/current-editor.png)

## 安装与升级

需要桌面版 Obsidian 1.6.6 或更新版本。从 [Releases](https://github.com/chenxilu935-art/fox-shiguang/releases) 下载当前版本 ZIP，将顶层 `fox-shiguang/` 文件夹放入 Vault 的 `.obsidian/plugins/`，启用社区插件和本插件。首次启动按向导选择收藏路径；按 **Ctrl+P → 打开拾光室** 进入。

升级时只替换安装包中的五个文件：`main.js`、`manifest.json`、`styles.css`、`LICENSE`、`THIRD-PARTY-NOTICES.txt`。保留已有 `data.json` 和 `desk-drafts.json`。卸载插件前自行备份这两个个人文件；Obsidian 卸载会移除插件目录。

默认目录为 `小红书raw/RedNote/{Inbox,Bookmarks,Cache,Covers}`。两个插件各自管理路径，更换收藏根目录后请同时核对 RedLink 输出位置。`Cache`、`Covers` 可被收藏引用，不是可随意删除的临时缓存。

## 使用

首页「待整理 / 已保留」旁的 **同步收藏** 调用已启用 RedLink Shiguang 的「获取新收藏（最多20篇）」。进度、登录与错误提示由 RedLink 提供；未登录时运行命令「RedLink（拾光室适配版）：登录小红书」。任务互斥由 RedLink 保证，不会自动循环抓取。保持自动刷新开启，并让两插件使用相同的收藏目录；新笔记保存后自动出现在待整理列表。

1. **浏览与保留**：Inbox 是待整理收藏，Bookmarks 是已决定保留的收藏。支持搜索、多主题分类、本地封面及音视频阅读。保留只移动笔记，不覆盖同名文件；清理调用 Obsidian 回收操作，不删除媒体。
2. **森林书桌**：收藏卡片点「预览」。宽屏左右对照，窄屏切换阅读与整理。右侧连续编辑标题、段落、列表和引用；长按段落移动，悬停删除。四种可选模板只插入可编辑的内容。
3. **摘录与来源**：左侧选字后点「摘录到阅读笔记」，插入右侧光标位置，底部反馈可直接撤销。引用下的「查看原文」定位左侧原始选区并短暂高亮，改写引用不会修改新摘录的原始定位记录。
4. **保存与入库**：等待「草稿已保存」后退出。Bookmarks 收藏可生成知识笔记，预览中调整标题、内容、主题和目录；只有「确认入库」才写入，默认 `20-Knowledge/`。保留自由排版，一篇收藏对应一篇知识笔记，不自动复制整篇原文或媒体，不覆盖已有笔记。
5. **返回本地收藏**：知识笔记以「查看原收藏」内部链接为主要入口，「小红书原帖」为明确的外部入口。阅读模式通过稳定 ID 解析来源；编辑模式可运行「从知识笔记打开原收藏」。原文缺失时先提示，再由用户决定是否访问外链。

## 我的专辑与个人标签

「我的专辑」只读 RedLink 写入的 `albums.json`，以原帖稳定 ID 连接本地 Inbox/Bookmarks，不复制或移动原收藏。同篇笔记可属于多个专辑；未下载或已回收的成员只计入已识别数量，不提供虚构卡片。封面取本地收藏；只有来源提供真实总数时才展示远端总量。

书架可「同步专辑列表」，详情可「同步此专辑」；操作交给已启用的 RedLink Shiguang 1.6.0+，不设置专辑20篇上限。索引未生成时显示空态，仍可使用待整理和已保留。索引按账号整体替换，不合并跨账号专辑；RedLink 遇索引账号不符会拒绝同步，按其提示处理。

卡片「+ 标签」复用现有全局主题：搜索、多选、新建后保存，跨专辑共用。新建标签只追加，不自动迁移或覆盖旧主题关联。专辑归属、个人标签与 Inbox/Bookmarks 整理状态彼此独立。

## 配置与边界

在 Obsidian 原生设置页维护路径和中文主题分类。首页保留森林文案、单入口侧栏及狐狸素材，不另设工作台入口。AI 默认关闭，当前没有模型调用、凭证输入或模拟推荐；旧固定字段草稿迁移不在此版本范围。

本地来源查找限配置的 Inbox/Bookmarks；移出范围会提示缺失。旧引用缺少原始选区记录时降级匹配，重复句不能保证唯一定位。复杂 Markdown 实际编辑后可能规范化等价写法，未编辑块保留原始文本。媒体受格式、编解码器和大小限制；详情见 [数据与配置](docs/data-and-config.md)。

## 构建与维护

需要 Node.js 20+ 和 npm：

```sh
npm ci
npm run build
```

产物位于 `dist/fox-shiguang/`。安装 ZIP 只包含上述五个文件，并保留顶层 `fox-shiguang/` 文件夹。不要打包个人配置、草稿、收藏或媒体。

[English](README.en.md) · [更新日志](CHANGELOG.md) · [数据与配置](docs/data-and-config.md) · [维护说明](docs/maintenance.md) · [素材授权](assets/README.md) · [许可证](LICENSE) · [第三方许可](THIRD-PARTY-NOTICES.txt)
