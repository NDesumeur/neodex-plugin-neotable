// les adversaires de chaque jeu et l'Elo du joueur ; l'ordinateur « normal » vaut 1000 partout
import { ELO } from './cotes.js';
export { ELO };
export const DEPART = 800, niveaux = k => ELO[k]?.length || 3, proche = (k, e) => ELO[k] ? ELO[k].reduce((b, x, i, L) => Math.abs(x[0] - e) < Math.abs(L[b][0] - e) ? i : b, 0) : 1;
// la nouvelle cote après une partie : a, celle du joueur ; R, une ligne [cote, résultat] par adversaire ; n, les parties déjà cotées
export const cote = (a, R, n) => Math.max(100, Math.round(a + (n < 10 ? 48 : 24) * R.reduce((t, [e, r]) => t + r - 1 / (1 + 10 ** ((e - a) / 400)), 0) / R.length));
