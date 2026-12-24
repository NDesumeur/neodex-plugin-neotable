// joue des parties entières entre ordinateurs, dans tous les jeux et à tous les nombres de joueurs : node tools/test-regles.mjs [jeu] [niveau]
import { Worker, isMainThread, workerData, parentPort } from 'worker_threads'; import os from 'os';
import { REGLES } from '../src/regles/index.js'; import { pense } from '../src/regles/cerveau.js'; import { rng, graine, cl } from '../src/regles/outils.js'; import { permisMulti } from '../src/regles/bluff.js';
if (isMainThread) {
  const [,, k, niv = 0] = process.argv, L = k ? [k] : Object.keys(REGLES).filter(k => !REGLES[k].amis); let mal = 0; const va = () => { const q = L.shift(); return q && new Promise(ok => { const w = new Worker(new URL(import.meta.url), { workerData: [q, +niv] }), t = setTimeout(() => { console.log('✗', q, 'trop long'); mal = 1; w.terminate(); }, 70000); w.on('message', m => { console.log(m); if (m.includes('✗')) mal = 1; }); w.on('error', e => { console.log('✗', q, e.stack.slice(0, 700)); mal = 1; }); w.on('exit', () => { clearTimeout(t); ok(); }); }).then(va); };
  await Promise.all(Array.from({ length: Math.max(2, os.cpus().length >> 1) }, va)); console.log(mal ? 'DES ERREURS' : 'tout est bon'); process.exitCode = mal;
} else {
  const [k, niv] = workerData, g = REGLES[k], P = g.places || Array.from({ length: g.max - g.min + 1 }, (_, i) => g.min + i), out = []; let lent = 0;
  for (const n of P) for (let e = 0; e < (P.length > 3 ? 2 : 3); e++) {
    const s = k + n + e, S = g.init(n, rng(graine(s)), {}), T = cl(S); let c = 0; const fin0 = Date.now() + 16000 / P.length;
    while (!g.fin(S) && Date.now() < fin0) { const qui = g.qui ? g.qui(S) : [S.j], j = qui[c % qui.length], r = rng(graine(s + ':' + c)), t = Date.now(), m = pense(g, cl(S), j, niv, rng(c * 7 + e)); lent = Math.max(lent, Date.now() - t); const L = g.coups(S, j); if (g.multi ? !permisMulti(g, S, j, m) : !L.some(x => x.join() === m?.join())) throw new Error(k + ' n=' + n + ' coup ' + c + ' refusé : ' + m + ' parmi ' + L.slice(0, 6).join(' | ')); const J = JSON.stringify(S); g.fin(S); g.score?.(S); if (JSON.stringify(S) !== J) throw new Error(k + ' : regarder change la partie'); g.joue(S, m, j, r); g.joue(T, m, j, rng(graine(s + ':' + c))); if (++c > 6000) throw new Error(k + ' : partie sans fin'); }
    if (JSON.stringify(cl(S)) !== JSON.stringify(cl(T))) throw new Error(k + ' : deux PC ne voient pas la même partie'); const f = g.fin(S); if (f && (f.length !== n || f.some(x => typeof x !== 'number' || isNaN(x)))) throw new Error(k + ' : fin ' + f); out.push(n + 'j:' + c + (f ? '' : '…'));
  }
  parentPort.postMessage('✓ ' + k.padEnd(12) + out.join(' ') + '  · le plus long ' + lent + ' ms');
}
