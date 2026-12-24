// les six captures 1280×720 de la boutique, sans fenêtre visible : (tools/essai.cjs lancé sur 8782, plateau-sources/pub/parties.mjs déjà joué) electron tools/captures.cjs
const { app, BrowserWindow } = require('electron'), fs = require('fs'), path = require('path'), out = path.join(__dirname, '..', 'screenshots'), sleep = ms => new Promise(r => setTimeout(r, ms));
app.commandLine.appendSwitch('mute-audio'); process.on('unhandledRejection', e => { console.log('ERREUR', e); app.exit(1); });
app.whenReady().then(async () => {
  const w = new BrowserWindow({ width: 1280, height: 720, useContentSize: true, frame: false, show: false, webPreferences: { offscreen: true, partition: 'pl-captures', backgroundThrottling: false } }); w.setContentSize(1280, 720);
  const js = c => w.webContents.executeJavaScript(c); await w.loadURL('http://127.0.0.1:8782/?nom=L%C3%A9o'); await sleep(3000); fs.mkdirSync(out, { recursive: true });
  const shot = async (n, c) => { await js(`(async () => { ${c} })()`); await sleep(1500); const im = await w.webContents.capturePage(); fs.writeFileSync(path.join(out, n + '.jpg'), im.toJPEG(92)); console.log(n, JSON.stringify(im.getSize())); };
  const partie = (n, k, reste) => { const p = JSON.parse(fs.readFileSync(path.join(__dirname, '../../plateau-sources/pub/partie-' + k + '.json'), 'utf8')); return shot(n, `pl.A.ouvre({ ...${JSON.stringify({ jeu: k, g: p.g, o: p.o })}, s: [{ nom: 'Léo', id: 'moi' }, ...pl.rivaux('${k}', Math.min(3, (pl.ELO.${k}?.length || 4) - 1), ${p.n - 1}).map((s, i) => ({ ...s, id: 'b' + (i + 1) }))] }, ${JSON.stringify(p.c.slice(0, -reste))}, 'ordi')`); };
  await js(`(() => { const s = pl.save(); pl.JEUX.forEach((g, i) => { s.vus.push(g.key); s.j[g.key] = [9 + i % 7, 2 + i * 5 % 13, 1]; s.el[g.key] = [870 + i * 37 % 260, 12]; pl.ELO[g.key] && (s.o[g.key] = { niv: Math.min(3, pl.ELO[g.key].length - 1) }); }); })()`);
  await shot(1, `pl.menu(); pl.pose('chinoises')`); await partie(2, 'bousculade', 2); await partie(3, 'conquete', 165);
  const u = f => 'file://' + path.join(__dirname, '../src', f).replace(/\\/g, '/'), { FEUILLES } = await import(u('feuilles.js')), { MOTS } = await import(u('mots.js')), bus = MOTS.findIndex(m => m[0] === 'bus');
  await shot(4, `const A = pl.A; A.ouvre({ jeu: 'devine', g: 'capture', o: {}, s: [['Zoé', 'z'], ['Léo', 'moi'], ['Karim', 'k'], ['Lucas', 'l']].map(([nom, id]) => ({ nom, id })) }, [], 'ordi'); A.P.M.S.ch = [${bus}, 0, 1]; A.applique(0, ['m0']); A.applique(0, ${JSON.stringify(FEUILLES[1])}.slice(0, 40)); A.applique(2, ['=Voiture']); A.applique(3, ['=Train']); A.applique(2, ['=Bus']); await new Promise(r => setTimeout(r, 2500)); document.querySelector('.saisie input').value = 'Bu'`);
  await partie(5, 'poker', 1);
  await shot(6, `pl.A.quitte(); pl.menu(); pl.pose('belote'); await pl.cree(); for (const n of ['Karim', 'Zoé', 'Lucas']) await fetch('/salon/rejoint', { method: 'POST', body: JSON.stringify({ c: pl.L.code, n }) })`); app.quit();
});
