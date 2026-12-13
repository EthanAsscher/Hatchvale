import { build } from 'esbuild';
import sharp from 'sharp';
import { readdirSync, cpSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { basename, resolve } from 'node:path';
rmSync('dist', { recursive: true, force: true });
cpSync('island-assets', 'dist', { recursive: true });
// Keep the artist originals and install icons intact. Only compress scene atlases for web delivery.
const scenery = readdirSync('dist').filter((f) => f.endsWith('.png') && !f.startsWith('hatchvale-'));
const webScenes = (source) => source.replaceAll('.png', '.webp');
for (const name of scenery) {
  const file = 'dist/' + name;
  await sharp(file).webp({ quality: 90, effort: 5, smartSubsample: true }).toFile(webScenes(file));
  rmSync(file);
}
const css = webScenes(readFileSync('dist/styles.css', 'utf8'));
writeFileSync('dist/styles.css', css);
writeFileSync('dist/account.css', webScenes(readFileSync('dist/account.css', 'utf8')));
const result = await build({
  entryPoints: ['island-assets/boot.js'],
  outdir: 'dist/bundles',
  entryNames: '[name]-[hash]',
  chunkNames: '[name]-[hash]',
  format: 'esm',
  target: 'es2022',
  bundle: true,
  minify: true,
  metafile: true,
  splitting: true,
  plugins: [
    {
      name: 'island',
      setup(api) {
        api.onLoad({ filter: /[\\/]island[\\/]app[\\/](arcadeArt|client)\.js$/ }, ({ path }) => ({
          contents: webScenes(readFileSync(path, 'utf8')),
          loader: 'js',
        }));
        api.onResolve({ filter: /^\/app\// }, (args) => ({ path: resolve('island' + args.path) }));
      },
    },
  ],
});
const files = Object.entries(result.metafile.outputs);
const main = files.find(([file, b]) => b.entryPoint === 'island-assets/boot.js')[0];
for (const input of Object.keys(result.metafile.inputs)) {
  if (
    input.includes('/server/') ||
    /\/(world|service|store|playtest|duelRooms|splashRooms|editions|betaPolicy)\.js$/.test(input)
  )
    throw Error('Unexpected client dependency ' + input);
}
const html = readFileSync('dist/index.html', 'utf8')
  .replace(/<link rel="modulepreload"[^>]*>\n/g, '')
  .replace(/cove(-tall)?\.png/g, webScenes)
  .replace('src="/boot.js"', 'src="/bundles/' + basename(main) + '"');
writeFileSync('dist/index.html', html);
rmSync('dist/boot.js');
console.log(
  'Published browser bundles',
  files.map(([f]) => f),
);

for (const [file] of files) {
  if (/\.png/.test(readFileSync(file, 'utf8')))
    throw Error('A client scene is missing its optimized URL in ' + file);
}
