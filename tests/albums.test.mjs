import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build, transform } from 'esbuild';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const { outputFiles } = await build({
  stdin: { contents: "export * from './src/albums';export * from './src/sync';export {TFile} from 'obsidian';", resolveDir: process.cwd() },
  bundle: true, write: false, format: 'esm', plugins: [{ name: 'mock', setup(b) {
    b.onResolve({ filter: /^obsidian$/ }, () => ({ path: 'obsidian', namespace: 'mock' }));
    b.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({ contents: 'export class TFile {}' }));
  } }],
});
const { parseAlbumIndex, readAlbumIndex, albumIndexPath, resolveAlbumMembers, requestCollectionSync, requestAlbumSync, TFile, ALBUMS_COMMAND } =
  await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
const a = 'a'.repeat(24), b = 'b'.repeat(24), c = 'c'.repeat(24);
const paths = { inbox: 'Collection/Inbox', bookmarks: 'Collection/Bookmarks', cache: 'Collection/Cache', covers: 'Collection/Covers' };
const index = (accountKey = 'account-one') => ({ schemaVersion: 1, accountKey, updatedAt: '2026-12-08T00:00:00Z', albums: [
  { id: 'album-1', name: '旅行', noteIds: [a, a.toUpperCase(), b, c], remoteTotal: null, membershipComplete: false, lastSyncAt: null },
  { id: 'album-2', name: '摄影', noteIds: [a], remoteTotal: 20, membershipComplete: false, lastSyncAt: null },
] });

test('album contract is read-only, opaque-account scoped and distinguishes identified from local members', async () => {
  const parsed = parseAlbumIndex(JSON.stringify({ ...index(), syncState: 'producer-owned' }));
  assert.equal(parsed.albums[0].noteIds.length, 3);
  assert.equal(parsed.albums[0].remoteTotal, null);
  const notes = [{ key: 'xhs:' + a, path: 'Collection/Inbox/a.md' }, { key: 'xhs:' + b, path: 'Collection/Bookmarks/b.md' }];
  assert.deepEqual(resolveAlbumMembers(parsed.albums[0], notes, new Set()).map(x => x.key), ['xhs:' + a, 'xhs:' + b]);
  assert.deepEqual(resolveAlbumMembers(parsed.albums[1], notes, new Set()).map(x => x.key), ['xhs:' + a]);
  notes[0].path = 'Collection/Bookmarks/renamed.md';
  assert.equal(resolveAlbumMembers(parsed.albums[1], notes, new Set())[0].path, notes[0].path);
  assert.equal(resolveAlbumMembers(parsed.albums[0], notes.slice(1), new Set()).length, 1);
  assert.equal(resolveAlbumMembers(parsed.albums[1], notes, new Set(['xhs:' + a])).length, 0);
  const file = Object.assign(new TFile(), { stat: { size: 800 } }); let reads = 0;
  const app = { vault: { getAbstractFileByPath(p) { assert.equal(p, 'Collection/albums.json'); return file; }, read() { reads++; return JSON.stringify(index(reads === 1 ? 'one' : 'two')); } } };
  assert.equal((await readAlbumIndex(app, paths)).index.accountKey, 'one');
  assert.equal((await readAlbumIndex(app, paths)).index.accountKey, 'two');
  assert.equal(albumIndexPath({ ...paths, inbox: 'Renamed/Inbox' }), 'Renamed/albums.json');
});
test('missing, malformed and newer album indexes fail independently without writes or fake totals', async () => {
  assert.equal((await readAlbumIndex({ vault: { getAbstractFileByPath: () => null } }, paths)).status, 'missing');
  const file = Object.assign(new TFile(), { stat: { size: 20 } });
  assert.equal((await readAlbumIndex({ vault: { getAbstractFileByPath: () => file, read: async () => '{broken' } }, paths)).status, 'invalid');
  for (const data of [{ ...index(), schemaVersion: 2 }, { ...index(), accountKey: '' }, { ...index(), albums: [...index().albums, index().albums[0]] }]) {
    assert.throws(() => parseAlbumIndex(JSON.stringify(data)));
  }
  for (const bad of [{ noteIds: ['invalid-note'] }, { remoteTotal: -1 }, { id: '../bad' }, { membershipComplete: 'yes' }]) {
    const data = index(); Object.assign(data.albums[0], bad); assert.throws(() => parseAlbumIndex(JSON.stringify(data)));
  }
});
test('album sync uses only the declared command/event and explicitly reports missing capability', () => {
  const calls = [], events = []; const app = { plugins: { getPlugin: () => ({}) }, commands: { findCommand: id => id === ALBUMS_COMMAND, executeCommandById: id => { calls.push(id); return true; } }, workspace: { trigger: (...args) => events.push(args) } };
  assert.equal(requestCollectionSync(app, ALBUMS_COMMAND), undefined);
  assert.deepEqual(calls, [ALBUMS_COMMAND]);
  assert.equal(requestAlbumSync(app, 'album-1'), undefined);
  assert.deepEqual(events, [['redlink-shiguang:sync-album-request', { albumId: 'album-1' }]]);
  assert.match(requestAlbumSync(app, '../bad'), /无效/);
  app.commands.findCommand = () => false; assert.match(requestAlbumSync(app, 'album-1'), /尚未提供/);
  app.plugins.getPlugin = () => null; assert.match(requestAlbumSync(app, 'album-1'), /需要启用/);
  assert.equal(events.length, 1);
});
test('host album selection rejects stale accounts and removed albums before an event is emitted', async () => {
  const source = await readFile('src/view.ts', 'utf8');
  const method = source.slice(source.indexOf('  private async checkAlbum('), source.indexOf('  private async coverData('));
  const { code } = await transform('class Harness {' + method + '} globalThis.Harness=Harness;', { loader: 'ts' });
  let snapshot = { status: 'ready', index: parseAlbumIndex(JSON.stringify(index())) };
  const context = vm.createContext({ readAlbumIndex: async () => snapshot, validAlbumId: id => /^[a-zA-Z0-9_-]{1,128}$/.test(id) }); vm.runInContext(code, context);
  const view = new context.Harness(); view.app = {}; view.plugin = { config: { paths } };
  assert.equal(await view.checkAlbum('album-1', 'account-one'), 'album-1');
  await assert.rejects(view.checkAlbum('album-1', 'different-account'), /账号已变化/);
  await assert.rejects(view.checkAlbum('removed-album', 'account-one'), /不在本地索引/);
  snapshot = { status: 'missing', error: 'missing' }; await assert.rejects(view.checkAlbum('album-1', 'account-one'), /missing/);
});
