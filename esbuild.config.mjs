import { build } from 'esbuild';
import { copyFile, mkdir, readFile } from 'node:fs/promises';

const manifest = JSON.parse(await readFile('manifest.json', 'utf8'));
const project = JSON.parse(await readFile('package.json', 'utf8'));
if (manifest.id !== project.name || manifest.version !== project.version) {
  throw new Error('manifest.json 和 package.json 的标识或版本不一致。');
}

const folder = manifest.version.includes('dev') ? 'dist/fox-shiguang-stage41-dev' : 'dist/fox-shiguang';
const rich = await build({ entryPoints: ['src/rich-runtime.ts'], bundle: true, write: false, format: 'iife', platform: 'browser', target: 'es2020' });
await build({
  plugins: [{ name: 'inline-rich-runtime', setup(builder) {
    builder.onResolve({ filter: /rich-runtime\.inline$/ }, () => ({ path: 'rich-runtime', namespace: 'inline-editor' }));
    builder.onLoad({ filter: /.*/, namespace: 'inline-editor' }, () => ({ contents: 'export default ' + JSON.stringify(rich.outputFiles[0].text), loader: 'js' }));
  } }],
  entryPoints: ['src/main.ts'],
  outfile: folder + '/main.js',
  bundle: true,
  format: 'cjs',
  target: 'es2020',
  loader: { '.jpg': 'dataurl', '.png': 'dataurl', '.html': 'text', '.css': 'text', '.js': 'text' },
  external: ['obsidian', 'fs', 'path']
});
await mkdir(folder, { recursive: true });
await Promise.all(['manifest.json', 'styles.css', 'LICENSE', 'THIRD-PARTY-NOTICES.txt'].map(file => copyFile(file, folder + '/' + file)));
