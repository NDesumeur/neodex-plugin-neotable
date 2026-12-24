// le choix d'un coup par l'ordinateur : la réflexion propre au jeu (ia), sinon une recherche à l'avance avec val et prof
import { cl, tire, rng, graine } from './outils.js';
// f, la force : 0 facile, 1 normal, 2 difficile ; entre deux, tantôt l'un tantôt l'autre ; sous 0, il lui arrive de jouer au hasard
export function pense(g, S, j, f, r) {
  if (g.auto?.(S)) return [g.auto(S)[0]];
  const b = Math.floor(f), niv = b + ((g.key === 'yams' || g.key === 'dixmille' ? rng(graine(S.d.join('') + S.l + S.s))() : r()) < f - b ? 1 : 0); if (niv < 0) return tire(r, g.coups(S, j));  // aux dés, le même niveau à chaque dé touché
  if (g.ia) return g.ia(S, j, niv, r);
  const L = g.coups(S, j); if (L.length < 2) return L[0]; const T = Date.now() + [500, 700, 1500][niv]; let stop = false, nn = 0;
  const va = (S, p, a, b, e) => { if ((++nn & 255) === 0 && Date.now() > T) stop = true; if (stop) return 0; const f = g.fin(S), m = S.j; if (f) return f[m] === f[1 - m] ? 0 : f[m] > f[1 - m] ? 1e6 - e : -1e6 + e; if (p <= 0) return g.val(S, m); let v = -Infinity; for (const k of g.coups(S, m)) { const X = cl(S); g.joue(X, k, m, r); const w = X.j === m ? va(X, p - 1, a, b, e + 1) : -va(X, p - 1, -b, -a, e + 1); if (w > v) v = w; if (v > a) a = v; if (a >= b) break; } return v; };
  let best = L[0]; const N = L.map(m => { const X = cl(S); g.joue(X, m, j, r); return { m, X, v: 0 }; });
  for (let p = 1; p <= g.prof[niv]; p++) { let a = -Infinity; const R = []; for (const e of N) { let v = e.X.j === j ? va(e.X, p - 1, a, Infinity, 1) : -va(e.X, p - 1, -Infinity, -a, 1); if (stop) break; if (!niv) v += (r() - .5) * 60; R.push([v, e]); if (v > a) { a = v; } } if (stop) break; R.forEach(([v, e]) => { e.v = v; }); N.sort((x, y) => y.v - x.v); best = N[0].m; if (a > 9e5) break; }
  return best;
}
