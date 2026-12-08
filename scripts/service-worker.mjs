import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const root = new URL('../docs/', import.meta.url);
const assets = (await readdir(new URL('assets/', root))).sort().map(file => './assets/' + file);
const shell = ['./', './styles.css', './app.js', './core.js', './storage.js', './guide.js', './visual-guide.js',
  './catalog.js', './cookbook.js', './portions.js', './ninja-metric.js', './recipe-illustrations.js', './manifest.webmanifest', ...assets];
const template = await readFile(new URL('./sw.template.js', import.meta.url), 'utf8');
const digest = createHash('sha256').update(template);
for (const path of shell) {
  const source = path === './' ? './index.html' : path;
  digest.update(path).update(await readFile(new URL(source, root)));
}
const output = template.replace('__VERSION__', digest.digest('hex').slice(0, 16))
  .replace('__ASSETS__', JSON.stringify(shell, null, 2));
const target = new URL('sw.js', root);
if (process.argv.includes('--check')) {
  if (output !== await readFile(target, 'utf8')) throw new Error('Ejecuta npm run preparar antes de publicar.');
} else await writeFile(target, output);
