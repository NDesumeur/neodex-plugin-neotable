// de quoi décrire une table : les couleurs des places, les cases, les cartes en éventail
import { suite } from '../regles/outils.js';
import { paysage, plaque, plaqueRonde, damier, caseB, creux, filet, trace, ecrit, fonce, clair, signe, R, P, arrondi } from '../decors.js';
export { suite, paysage, plaque, plaqueRonde, damier, caseB, creux, filet, trace, ecrit, fonce, clair, signe, R, P, arrondi };
export const COUL = ['#d8433a', '#3a86d6', '#3aa866', '#f08a32', '#9a5fd0', '#2fb3b0', '#e573a5', '#a5764f'], NB = ['#fff3dc', '#443a52'];
export const N = k => +k.slice(1);
export const grille = (w, h = w) => ({ x: i => i % w - (w - 1) / 2, z: i => (i / w | 0) - (h - 1) / 2 });
// un décor : le paysage, puis le plateau par-dessus
export const lieu = (nom, w, d, plateau, cle = '') => () => ({ cle: nom + w + cle, paysage: (g, R) => paysage(g, R, nom, w, d), plateau });
export const TW = 12.8, TD = 9.6;
const tapis = (c, bord, motif) => g => { plaque(g, TW - .9, TD - .9, bord, c, { r: 1.5, b: .4 }); motif?.(g); filet(g, clair(c, 26), 0, 0, TW - 1.6, TD - 1.6, .95); };
export const table = (nom, c, bord, motif) => lieu(nom, TW, TD, tapis(c, bord, motif));
const PL = { 1: [[0, 3.45]], 2: [[0, 3.45], [0, -3.7]], 3: [[0, 3.45], [-5.1, -1.6], [5.1, -1.6]], 4: [[0, 3.45], [-5.25, 0], [0, -3.7], [5.25, 0]], 5: [[0, 3.45], [-5.25, .5], [-2.7, -3.7], [2.7, -3.7], [5.25, .5]], 6: [[0, 3.45], [-5.25, .7], [-3.7, -3.7], [0, -3.7], [3.7, -3.7], [5.25, .7]], 7: [[0, 3.45], [-5.3, 1.1], [-5.3, -1.8], [-1.8, -3.7], [1.8, -3.7], [5.3, -1.8], [5.3, 1.1]], 8: [[0, 3.45], [-5.3, 1.2], [-5.3, -1.6], [-3, -3.7], [0, -3.7], [3, -3.7], [5.3, -1.6], [5.3, 1.2]] };
export const place = (S, V, j) => PL[S.n][(j - Math.max(0, V.moi) + S.n) % S.n];
export const angle = ([x, z]) => Math.abs(x) > 4.5 ? x < 0 ? Math.PI / 2 : -Math.PI / 2 : z < 0 ? Math.PI : 0;
// la main de chacun : la mienne en grand devant, face visible ; celle des autres en petit éventail, de dos
export function main(P, S, V, j, M, { s = 1.3, pas = .94, large = 9.6 } = {}) {
  const [x, z] = place(S, V, j), n = M.length; if (j === V.moi) { const joue = V.tour && M.some(c => V.vive('m' + c)), e = Math.min(pas * s, (large - .9 * s) / Math.max(1, n - 1)); M.forEach((c, i) => { const k = 'm' + c, up = V.sel.includes(k), on = V.tour && V.vive(k), d = i - (n - 1) / 2; P('c' + c, 'carte', { n: c, x: d * e, z: z - (up ? .5 : on ? .16 : 0) + d * d * .006, r: d * .008, y: up ? .25 : 0, s, k, c: joue && !on && !up ? '#cfc3c0' : undefined, retourne: 1, duree: 230, saut: .4 }); }); return; }
  const r = angle([x, z]), e = Math.min(.26, 2.2 / Math.max(1, n)); M.forEach((c, i) => { const d = i - (n - 1) / 2; P('c' + c, 'carte', { n: c, dos: 1, x: x + d * e * Math.cos(r), z: z + d * e * Math.sin(r), r: r + d * .03, s: .74, retourne: 1, duree: 260, saut: .4 }); });
}
export const mains = (P, S, V, o) => S.m.forEach((M, j) => main(P, S, V, j, M, o));
export const pli = (P, S, V, L) => L.forEach(([j, c]) => { const [x, z] = place(S, V, j); P('c' + c, 'carte', { n: c, x: x * .27, z: z * .3 - .3, r: (c % 5 - 2) * .05, s: 1.12, retourne: 1, duree: 270, saut: .8 }); });
// des dés : ils tournent quand on les lance, ceux qu'on garde montent d'un cran
export const des = (P, L, x, z, { c = 'blanc', s = 1, lance = 0, k = () => 'de', pris = () => 0, pas = 1.1, haut = 1.2 } = {}) => L.forEach((v, i) => { const g = pris(i), a = ((i * 37 + v * 11 + lance * 17) % 9 - 4) * .035; P('de' + i, 'de', { v, c: g ? 'pris' : c, x: x + (i - (L.length - 1) / 2) * pas, z: z - (g ? haut : 0), r: a, s, k: k(i), roule: lance, garde: g, duree: 480 + i * 70, saut: 1 }); });
