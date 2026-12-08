import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { build, transform } from 'esbuild';

const { outputFiles } = await build({ entryPoints: ['src/sync.ts'], bundle: true, write: false, format: 'esm' });
const { requestCollectionSync, COLLECT_COMMAND } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
function host(loaded = true, command = true) {
  const calls = [];
  return { calls, app: {
    plugins: { getPlugin(id) { assert.equal(id, 'redlink-shiguang'); return loaded ? new Proxy({}, { get() { throw Error('No RedLink private state access'); } }) : null; } },
    commands: { findCommand(id) { assert.equal(id, COLLECT_COMMAND); return command ? {} : null; },
      executeCommandById(id) { calls.push(id); return true; } },
  } };
}
test('sync dispatches only the existing RedLink command without reading private task or login state', () => {
  const { app, calls } = host();
  assert.equal(requestCollectionSync(app), undefined);
  assert.deepEqual(calls, ['redlink-shiguang:collect-new-favorites']);
  // Repeated requests still go through RedLink's command-owned exclusion, never a private grab call.
  assert.equal(requestCollectionSync(app), undefined);
  assert.equal(calls.length, 2);
});
test('missing plugin or missing/rejected command yields feedback without dispatching unrelated commands', () => {
  const absent = host(false); assert.equal(requestCollectionSync(absent.app), '需要启用 RedLink Shiguang 才能同步小红书收藏。');
  assert.deepEqual(absent.calls, []);
  const outdated = host(true, false); assert.match(requestCollectionSync(outdated.app), /更新适配版/); assert.deepEqual(outdated.calls, []);
  const rejected = host(); rejected.app.commands.executeCommandById = () => false;
  assert.match(requestCollectionSync(rejected.app), /从命令面板重试/);
  rejected.app.commands.executeCommandById = () => { throw Error('dispatch unavailable'); };
  assert.match(requestCollectionSync(rejected.app), /从命令面板重试/);
});

async function methodClass(file, from, to, globals) {
  const source = await readFile(file, 'utf8');
  const method = source.slice(source.indexOf(from), source.indexOf(to));
  const { code } = await transform('class Harness {' + method + '} globalThis.Harness=Harness;', { loader: 'ts', target: 'es2022' });
  const context = vm.createContext(globals); vm.runInContext(code, context); return context.Harness;
}
test('iframe host accepts sync only after the existing window and token checks', async () => {
  const { app, calls } = host(); const messages = [];
  const Harness = await methodClass('src/view.ts', '  private async receive(', '  private async editTopics(', { requestCollectionSync });
  const view = new Harness(); const source = {};
  Object.assign(view, { app, token: 'expected', closed: false, frame: { contentWindow: source }, post: (type, data) => messages.push({ type, ...data }) });
  const data = { type: 'fox-shiguang-sync-collection', token: 'expected' };
  await view.receive({ source: {}, data }); await view.receive({ source, data: { ...data, token: 'wrong' } });
  assert.equal(calls.length, 0);
  await view.receive({ source, data }); assert.deepEqual(calls, [COLLECT_COMMAND]); assert.equal(messages.length, 0);
  view.app = host(false).app; await view.receive({ source, data });
  assert.equal(messages[0].type, 'fox-shiguang-sync-result'); assert.match(messages[0].error, /需要启用/);
});
test('downloaded images do not schedule full scans; final Markdown and Markdown rename still refresh', async () => {
  class TFile { constructor(path) { this.path = path; this.extension = path.split('.').at(-1); } }
  const scheduled = [];
  const Harness = await methodClass('src/main.ts', '  private sourceChanged(', '  openLegacyPreview()', {
    TFile, albumIndexPath: () => 'Collection/albums.json', window: { clearTimeout() {}, setTimeout(callback, delay) { scheduled.push({ callback, delay }); return scheduled.length; } },
  });
  const plugin = new Harness();
  Object.assign(plugin, { active: true, config: { autoRefresh: true, paths: { inbox: 'Collection/Inbox', cache: 'Collection/Cache' } } });
  for (let n = 0; n < 20; n++) plugin.sourceChanged(new TFile('Collection/Cache/image-' + n + '.png'));
  assert.equal(scheduled.length, 0);
  plugin.sourceChanged(new TFile('Collection/Inbox/new.md'));
  assert.equal(scheduled.length, 1); assert.equal(scheduled[0].delay, 150);
  plugin.sourceChanged(new TFile('Collection/Inbox/renamed.txt'), 'Collection/Inbox/old.md'); assert.equal(scheduled.length, 2);
  plugin.sourceChanged(new TFile('Elsewhere/unrelated.md')); assert.equal(scheduled.length, 2);
  plugin.sourceChanged(new TFile('Collection/albums.json')); assert.equal(scheduled.length, 3);
  plugin.sourceChanged(new TFile('Collection/albums.json'), 'Collection/albums.tmp'); assert.equal(scheduled.length, 4);
  plugin.sourceChanged(new TFile('Collection/elsewhere.json')); assert.equal(scheduled.length, 4);
});
