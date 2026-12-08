import type { App } from 'obsidian';

export const COLLECT_COMMAND = 'redlink-shiguang:collect-new-favorites';
export const ALBUMS_COMMAND = 'redlink-shiguang:sync-albums';

/** Obsidian's command dispatcher acknowledges dispatch, not the RedLink task lifetime. */
export function requestCollectionSync(app: App, command = COLLECT_COMMAND): string | undefined {
  const host = app as unknown as {
    plugins?: { getPlugin?: (id: string) => unknown };
    commands?: { findCommand?: (id: string) => unknown; executeCommandById?: (id: string) => boolean };
  };
  try {
    if (!host.plugins?.getPlugin?.('redlink-shiguang')) {
      return '需要启用 RedLink Shiguang 才能同步小红书收藏。';
    }
    if (!host.commands?.findCommand?.(command) || !host.commands.executeCommandById) {
      return '当前 RedLink Shiguang 没有对应同步命令，请更新适配版后重试。';
    }
    if (!host.commands.executeCommandById(command)) {
      return '暂时无法调用 RedLink 同步命令，请从命令面板重试。';
    }
    // RedLink owns duplicate-task exclusion, login prompts, progress and completion notices.
  } catch {
    return '暂时无法调用 RedLink 同步命令，请从命令面板重试。';
  }
}

export function requestAlbumSync(app: App, albumId: string): string | undefined {
  const host = app as unknown as { plugins?: { getPlugin?: (id: string) => unknown }; commands?: { findCommand?: (id: string) => unknown } };
  if (!host.plugins?.getPlugin?.('redlink-shiguang')) return '需要启用 RedLink Shiguang 才能同步小红书收藏。';
  if (!host.commands?.findCommand?.(ALBUMS_COMMAND)) return '当前 RedLink Shiguang 尚未提供专辑同步，请更新适配版后重试。';
  // Album membership/account checks happen against a fresh read in the iframe host.
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(albumId)) return '专辑标识无效，请刷新专辑列表。';
  try { (app.workspace as unknown as { trigger(name: string, request: { albumId: string }): void }).trigger('redlink-shiguang:sync-album-request', { albumId }); }
  catch { return '无法请求专辑同步，请检查 RedLink 是否已启用。'; }
}
