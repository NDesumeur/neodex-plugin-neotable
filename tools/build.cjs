// assemble src/ en un seul index.js, celui que NeoDex charge : node tools/build.cjs
const fs = require('fs'), path = require('path'), voisin = path.join(__dirname, '../../neodex-plugin-rupture/node_modules'), ici = path.join(__dirname, '../node_modules'), mod = fs.existsSync(ici) ? ici : voisin, es = require(mod + '/esbuild'), src = f => path.join(__dirname, '../src', f);
(async () => {
  const o = await es.build({ entryPoints: [src('ordi.js')], bundle: true, minify: true, format: 'iife', target: 'chrome120', write: false, charset: 'utf8' }), code = o.outputFiles[0].text;
  await es.build({ entryPoints: [src('main.js')], bundle: true, minify: true, format: 'esm', target: 'chrome120', outfile: path.join(__dirname, '../index.js'), charset: 'utf8', logLevel: 'info', nodePaths: [mod], loader: { '.css': 'text', '.woff2': 'dataurl' }, plugins: [{ name: 'ordi', setup(b) { b.onResolve({ filter: /^ordi$/ }, () => ({ path: 'ordi', namespace: 'ordi' })); b.onLoad({ filter: /.*/, namespace: 'ordi' }, () => ({ contents: code, loader: 'text' })); } }],
    banner: { js: '// NeoTable : 37 jeux de société en pixel art pour NeoDex. Fichier assemblé par tools/build.cjs depuis src/ : ne pas le modifier à la main.' } });
})().catch(e => { console.error(e.message); process.exitCode = 1; });
