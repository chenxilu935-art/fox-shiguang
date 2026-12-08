import { TFile, type App } from 'obsidian';
import type { Article } from './articles';
import type { FolderPaths } from './config';

export interface NativeAlbum {
  id: string; name: string; noteIds: string[]; remoteTotal: number | null;
  membershipComplete: boolean; lastSyncAt: string | null;
}
export interface AlbumIndex { schemaVersion: 1; accountKey: string; updatedAt: string; albums: NativeAlbum[] }
export type AlbumSnapshot = { status: 'ready'; index: AlbumIndex } | { status: 'missing' | 'invalid'; error: string };
export const validAlbumId = (id: unknown): id is string => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(id);

export function albumIndexPath(paths: FolderPaths): string {
  const at = paths.inbox.lastIndexOf('/');
  return (at < 0 ? '' : paths.inbox.slice(0, at + 1)) + 'albums.json';
}

export function parseAlbumIndex(text: string): AlbumIndex {
  const input = JSON.parse(text.replace(/^\uFEFF/, ''));
  if (input?.schemaVersion !== 1 || typeof input.accountKey !== 'string' || !input.accountKey.trim() || input.accountKey.length > 256 ||
      typeof input.updatedAt !== 'string' || !Array.isArray(input.albums)) throw Error('专辑索引暂时无法读取，请在 RedLink 中刷新专辑列表。');
  const seen = new Set<string>();
  const albums = input.albums.map((album: any): NativeAlbum => {
    if (!album || !validAlbumId(album.id) || seen.has(album.id) || typeof album.name !== 'string' || !album.name.trim() || album.name.length > 1000 ||
        !Array.isArray(album.noteIds) || album.noteIds.some((id: unknown) => typeof id !== 'string' || !/^[a-f\d]{24}$/i.test(id)) ||
        !(album.remoteTotal === null || Number.isSafeInteger(album.remoteTotal) && album.remoteTotal >= 0) ||
        typeof album.membershipComplete !== 'boolean' || !(album.lastSyncAt === null || typeof album.lastSyncAt === 'string')) {
      throw Error('专辑索引格式不支持，请在 RedLink 中刷新专辑列表；原文件未修改。');
    }
    seen.add(album.id);
    return { id: album.id, name: album.name, noteIds: [...new Set<string>(album.noteIds.map((id: string) => id.toLowerCase()))],
      remoteTotal: album.remoteTotal, membershipComplete: album.membershipComplete, lastSyncAt: album.lastSyncAt };
  });
  return { schemaVersion: 1, accountKey: input.accountKey, updatedAt: input.updatedAt, albums };
}

/** Read on every snapshot; never merge accounts or write the producer's index. */
export async function readAlbumIndex(app: App, paths: FolderPaths): Promise<AlbumSnapshot> {
  try {
    const file = app.vault.getAbstractFileByPath(albumIndexPath(paths));
    if (!file) return { status: 'missing', error: '还没有本地专辑索引，可以先同步专辑列表。' };
    if (!(file instanceof TFile) || file.stat.size > 32 * 1024 * 1024) throw Error('专辑索引无法读取或过大，请在 RedLink 中检查。');
    return { status: 'ready', index: parseAlbumIndex(await app.vault.read(file)) };
  } catch (error) { return { status: 'invalid', error: error instanceof Error ? error.message : '专辑索引暂时无法读取。' }; }
}

export function resolveAlbumMembers(album: NativeAlbum, notes: Article[], duplicates: Set<string>): Article[] {
  const ids = new Set(album.noteIds.map(id => 'xhs:' + id));
  return notes.filter(note => ids.has(note.key) && !duplicates.has(note.key));
}
