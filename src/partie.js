// une partie : la graine, les places et la liste des coups. Tout le monde calcule la même chose à partir de ça.
import { REGLES } from './regles/index.js';
import { rng, graine, cl } from './regles/outils.js';
import { permisMulti } from './regles/bluff.js';
export function creerPartie(def, coups = []) {  // def : { jeu, g (graine), o (options), s: [{ nom, id, ia }] }
  const g = REGLES[def.jeu], n = def.s.length, M = { def, g, n, S: g.init(n, rng(graine(def.g)), def.o || {}), coups: [], fin: null };
  M.qui = () => M.fin ? [] : g.qui ? g.qui(M.S) : [M.S.j]; M.legaux = j => M.fin || !M.qui().includes(j) ? [] : g.coups(M.S, j);
  M.permis = (j, m) => { const k = Array.isArray(m) && m.join(); if (k && g.permis) return !M.fin && g.permis(M.S, j, m); if (k && g.multi && M.legaux(j).length) return m.every(x => typeof x === 'string') && permisMulti(g, M.S, j, m); return !!k && M.legaux(j).some(x => x.join() === k); };
  M.joue = (j, m) => { if (!M.permis(j, m)) return false; g.joue(M.S, m, j, rng(graine(def.g + ':' + M.coups.length))); M.coups.push([j, m]); M.fin = g.fin(M.S); return true; };
  M.trace = () => graine(JSON.stringify(cl(M.S)));
  for (const [j, m] of coups) if (!M.joue(j, m)) break; return M;
}
// les places à remplir : combien de joueurs ce jeu accepte
export const nombres = g => g.places || Array.from({ length: g.max - g.min + 1 }, (_, i) => g.min + i);
export const convient = (g, n) => nombres(g).find(x => x >= n) ?? g.max;
