import type { App } from 'obsidian';

export const COLLECT_COMMAND = 'redlink-shiguang:collect-new-favorites';

/** Obsidian's command dispatcher acknowledges dispatch, not the RedLink task lifetime. */
export function requestCollectionSync(app: App): string | undefined {
  const host = app as unknown as {
    plugins?: { getPlugin?: (id: string) => unknown };
    commands?: { findCommand?: (id: string) => unknown; executeCommandById?: (id: string) => boolean };
  };
  try {
    if (!host.plugins?.getPlugin?.('redlink-shiguang')) {
      return '需要启用 RedLink Shiguang 才能同步小红书收藏。';
    }
    if (!host.commands?.findCommand?.(COLLECT_COMMAND) || !host.commands.executeCommandById) {
      return '当前 RedLink Shiguang 没有获取新收藏命令，请更新适配版后重试。';
    }
    if (!host.commands.executeCommandById(COLLECT_COMMAND)) {
      return '暂时无法调用 RedLink 同步命令，请从命令面板重试。';
    }
    // RedLink owns duplicate-task exclusion, login prompts, progress and completion notices.
  } catch {
    return '暂时无法调用 RedLink 同步命令，请从命令面板重试。';
  }
}
