# 数据与配置

## 文件职责

| 位置或字段 | 用途 |
| --- | --- |
| `.obsidian/plugins/fox-shiguang/data.json` | 当前 Vault 的 v1 设置：目录、分类、排序、AI 偏好和向导完成状态 |
| `.obsidian/plugins/fox-shiguang/desk-drafts.json` | 个人自由草稿及引用来源，不能当作临时缓存删除 |
| `小红书raw/RedNote/Inbox` | 待整理收藏 Markdown |
| `小红书raw/RedNote/Bookmarks` | 已保留的原收藏 Markdown |
| `小红书raw/RedNote/Cache`、`Covers` | 本地图片、音视频和封面，可能由 `coverPath` 或 `media[].path` 引用 |
| `20-Knowledge/` | 默认的知识笔记输出目录，用户可在预览时调整 |

路径均相对于当前 Vault。标准目录从收藏根目录推导；高级配置沿用四个有效目录，拒绝绝对、隐藏、越界及重叠路径。RedLink Shiguang 与拾光室通过 Markdown 和媒体文件协作，各自维护配置，不共享登录信息或数据库。

## 设置 v1

```json
{
  "version": 1,
  "initialized": false,
  "root": "小红书raw",
  "paths": {
    "inbox": "小红书raw/RedNote/Inbox",
    "bookmarks": "小红书raw/RedNote/Bookmarks",
    "cache": "小红书raw/RedNote/Cache",
    "covers": "小红书raw/RedNote/Covers"
  },
  "autoRefresh": true,
  "defaultPage": "inbox",
  "sort": "name-asc",
  "categories": [],
  "ai": { "enabled": false, "provider": "", "model": "" }
}
```

`categories` 为有序的 `{id,name,icon,color}` 数组；改名与排序保持 ID。文章主题保存在 Markdown 的 `shiguangTopics` 列表，原帖 `tags` 保持原语义。未知关联 ID 不会因删除分类而从原笔记移除；重建同名分类会获得新 ID。AI 偏好不包含凭证，本版不调用模型。

首次设置保存前可以没有 `data.json`。向导未保存的选择不写盘，但显式创建目录会立即创建文件夹。设置损坏或版本未知时保留原文件并提示。需要迁移个人设置时，先停用插件，私下保留 `data.json` 和 `desk-drafts.json`，核对目标 Vault 的路径后再恢复；不要把个人文件提交到 Git。

## 自由草稿 v1

`desk-drafts.json` 为 `{version:1,drafts:{[sourceId]:draft}}`。稳定来源键为 `xhs:<24位原帖ID>`。每份草稿包含 `title`、有序 `blocks`、`revision`、`updatedAt`。块为 `{id,type:'text'|'quote',text,source?}`。

引用来源为 `{key,title,url,path,anchor?}`。可选 `anchor` 保存原始选区 `{text,start?,prefix?,suffix?}`，与用户之后编辑的引用文字分开。旧草稿没有 anchor 时仍可读取，降级使用现有引用文字匹配；重复句可能无法唯一定位。拖动、编辑和正式入库都保持文档顺序，不强制重新分组。

草稿保存使用临时文件原子替换、修订号与磁盘内容核对。保存失败时应保留窗口并重试；强制结束进程或磁盘故障时，尚未显示保存成功的文字无法保证恢复。历史固定字段草稿不自动迁移或覆盖。

## 知识笔记与本地来源

预览不会创建知识文件；确认后才写入。`shiguangSourceId` 保存稳定来源键，`shiguangOriginal` 是原收藏内部链接，`source` 保留外部 URL，`shiguangTopics` 和 `topics` 保存主题 ID 与名称。一篇收藏对应一篇知识笔记；重复入库返回已有结果，拒绝同名覆盖或不明确的重复身份。

新笔记主要来源入口为 Obsidian 原生「查看原收藏」，外部入口明确标注「小红书原帖」。阅读模式按稳定 ID 在配置的 Inbox/Bookmarks 中定位本地原收藏；重复 ID 拒绝打开，移出范围时提示缺失并提供可选外链。编辑模式可使用「从知识笔记打开原收藏」命令。原生链接随改名更新取决于 Obsidian 自动更新内部链接设置；插件不批量改写历史知识笔记。

## 媒体、安全与兼容

阅读器使用本地文件，通过内存字节传给隔离 iframe，不主动采集或下载媒体。笔记上限 1 MiB，单媒体上限 64 MiB、每篇总媒体上限 128 MiB，封面上限 5 MiB；超限或编码不支持时可在原笔记中查看。清理收藏只回收笔记，不删除被引用的媒体。

连续编辑器渲染常用标题、段落、列表和引用；复杂 Markdown 实际编辑后可能规范化等价写法，未编辑块保留原始字符串。跨引用整片替换会被保护，避免丢失来源。旧主题 JSON 的设置页预览只读：比对主题和文章身份，不写设置、Markdown 或旧 JSON，也不执行一次性导入。
# 原生专辑索引（只读）

默认索引为 `小红书raw/RedNote/albums.json`，按当前 Inbox 的父目录定位。契约 `schemaVersion: 1`，顶层含 `accountKey`、`updatedAt` 和 `albums`；专辑含稳定 `id`、`name`、`noteIds`、可空 `remoteTotal`、`membershipComplete` 和可空 `lastSyncAt`。RedLink 的扩展进度字段不改变基础读取契约。

Fox 不写索引。账号键变化替换快照并返回书架，不累计跨账号数据；同步请求前重新核对索引账号和专辑 ID。索引缺失、无效或不可读不会阻止 Inbox/Bookmarks。

已识别数量是索引中去重后的有效原帖 ID 数；本地数量只包含在当前 Inbox/Bookmarks 中可唯一关联的笔记。未下载、回收或重复 ID 不作为可阅读成员。不把空远端总量或未完整成员列表解释成完整进度。

刷新列表经 Obsidian 命令 `redlink-shiguang:sync-albums`；指定专辑经宿主事件 `redlink-shiguang:sync-album-request`，请求只有 `{ albumId: string }`。RedLink 负责登录、账号匹配、互斥、排除名单和进度；Fox 不读取凭证、不增加总篇数上限。

个人标签仍存于原有全局 `categories` 与笔记 `shiguangTopics`；专辑不是新的标签库或文件目录。旧主题预览继续只读，本次不自动迁移历史关联。
