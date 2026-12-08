# Fox Shiguang — Forest Collection Room

A local-first desktop Obsidian plugin for reading and organizing RedNote collections. Recommended version: **[v0.4.0-beta.1](https://github.com/chenxilu935-art/fox-shiguang/releases/tag/v0.4.0-beta.1)** (prerelease). Plugin ID: `fox-shiguang`.

**RedLink Shiguang** is the companion adapter for collecting original Markdown, images and covers, including user-requested video retrieval. **Fox Shiguang** reads and organizes those local files: browsing, topics, reading, excerpts, freeform notes and knowledge-note publishing. Existing collections can be read offline without FoxDashboard. The optional collection button invokes an existing Obsidian command only.

![Forest Desk with fictional content](docs/images/current-editor.png)

## Install and upgrade

Requires desktop Obsidian 1.6.6 or later. Download the current ZIP from [Releases](https://github.com/chenxilu935-art/fox-shiguang/releases), place its top-level `fox-shiguang/` folder in your Vault's `.obsidian/plugins/`, and enable community plugins and this plugin. Complete the first-run folder wizard. Use Ctrl+P and the command “打开拾光室”.

For upgrades, replace only `main.js`, `manifest.json`, `styles.css`, `LICENSE` and `THIRD-PARTY-NOTICES.txt`. Keep personal `data.json` and `desk-drafts.json`. Back up these two files before uninstalling: Obsidian removes the plugin directory during uninstall.

Default directories: `小红书raw/RedNote/{Inbox,Bookmarks,Cache,Covers}`. Configure both plugins when changing the collection root. Cache and Covers may contain referenced media; they are not disposable browser caches.

The **同步收藏** button next to Inbox / Bookmarks invokes the enabled RedLink Shiguang command `redlink-shiguang:collect-new-favorites` (up to 20 attempts). RedLink handles progress, login notices, errors and task exclusion. If logged out, use its `redlink-shiguang:login` command. Keep automatic refresh on and both collection paths aligned; saved Markdown appears automatically. No scheduling or repeated batches are added.

## Workflow

- **Browse and retain:** Inbox holds unprocessed items; Bookmarks holds retained collections. Search, multiple topics and local images/audio/video are supported. Retaining moves notes without overwriting files; trash operations do not delete media.
- **Forest Desk:** Open a card's preview. Read and edit side by side, or switch tabs on narrow screens. The right side is one continuous document with rendered headings, paragraphs, lists and quotes. Long-press to reorder, hover to delete. Four optional templates insert editable content.
- **Excerpts:** Select original text and insert it at the remembered right-hand caret. The feedback offers a clickable Undo. “查看原文” locates and briefly highlights the original selection. Editing a new quote preserves its original selection snapshot.
- **Save and publish:** Wait for the saved status before exiting. For Bookmarks, preview and confirm a knowledge note, defaulting to `20-Knowledge/`. Preview creates no knowledge file. One collection corresponds to one note; repeated publication does not overwrite or create another. The ordered user document and excerpts are preserved without automatically copying the whole source or media.
- **Local sources first:** Knowledge notes prioritize the native “查看原收藏” link. “小红书原帖” is an explicit external link. Reading mode resolves local sources by stable ID; editing mode can use “从知识笔记打开原收藏”. Missing sources show feedback before offering an optional external fallback.

## Native albums and personal tags

My Albums reads RedLink’s `albums.json` without writing it. Stable post IDs join locally available Inbox/Bookmarks notes; missing or trashed members contribute only to identified counts, never fabricated cards. One note may belong to multiple albums. Album covers come from local notes; remote totals appear only when supplied.

List refresh and per-album sync use the RedLink Shiguang 1.6.0+ command/event contract, with no Fox-imposed 20-note album limit. Missing indexes remain a graceful empty shelf. Account snapshots replace one another; they are never merged. Card tag search, multi-select and creation reuse existing global topics and Markdown associations. No automatic legacy migration is performed.

## Data and limitations

Folders and Chinese topics are managed in native Obsidian settings. The original forest text, single-entry sidebar and fox artwork remain. AI is off by default; no model calls, credentials or simulated recommendations are provided. Legacy fixed-field draft migration and built-in AI features are not included in this release.

Local source lookup is limited to configured Inbox/Bookmarks. Old quotes without an original selection snapshot use fallback matching, which cannot uniquely resolve every repeated sentence. Editing complex Markdown may normalize equivalent syntax; untouched blocks retain their original strings. Media support depends on size limits and platform codecs. See [data and configuration](docs/data-and-config.md).

## Build

Requires Node.js 20+ and npm:

```sh
npm ci
npm run build
```

Output: `dist/fox-shiguang/`. Package only the five installation files inside a top-level `fox-shiguang/` folder, excluding personal settings, drafts, collections and media.

[中文说明](README.md) · [Changelog](CHANGELOG.md) · [Data and configuration](docs/data-and-config.md) · [Maintenance](docs/maintenance.md) · [Artwork rights](assets/README.md) · [License](LICENSE) · [Third-party notices](THIRD-PARTY-NOTICES.txt)
