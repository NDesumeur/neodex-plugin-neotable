// joue le début d'une partie de chaque jeu et garde les coups : c'est ce que montre le menu. node tools/vitrines.mjs
import fs from 'fs';
import { REGLES } from '../src/regles/index.js';
import { pense } from '../src/regles/cerveau.js';
import { creerPartie } from '../src/partie.js';
import { rng } from '../src/regles/outils.js';
const N = { echecs: [2, 22], dames: [2, 24], puissance4: [2, 17], reversi: [2, 26], gomoku: [2, 25], go: [2, 38], hex: [2, 30], moulin: [2, 15], awale: [2, 9], chinoises: [6, 60], bousculade: [2, 14], flotte: [2, 50], backgammon: [2, 26], chevaux: [4, 170], echelles: [5, 26], yams: [2, 24], dixmille: [2, 7], dominos: [3, 15], paires: [2, 150], reussite: [1, 26], president: [4, 7], damepique: [4, 31], belote: [4, 16], huit: [4, 14], poker: [5, 12], couloirs: [2, 26], shogi: [2, 46], conquete: [4, 90], menteurs: [5, 5], quartier: [4, 90], menteur: [4, 9], rami: [3, 60], tarot: [4, 40] }, O = {};
for (const [k, [n, c]] of Object.entries(N)) { const r = rng(9), def = { jeu: k, g: 'vitrine' + (k === 'poker' ? 3 : 1), o: k === 'paires' ? { cartes: 24 } : {}, s: Array.from({ length: n }, () => ({})) }, M = creerPartie(def); let e = 0; while (e++ < 900 && !M.fin && (M.coups.length < c || k === 'poker' && M.S.t.length < 3)) { const j = M.qui()[0]; if (!M.joue(j, pense(M.g, structuredClone(M.S), j, 0 + (k === 'reussite' || k === 'dixmille'), r))) throw new Error(k); } O[k] = { g: def.g, n, o: def.o, c: M.coups }; }
for (const k of ['devine', 'telephone', 'interdit', 'intrus']) O[k] = { g: 'v', n: 4, o: {}, c: [] };  // leur dessin vient de src/vues/dessin.js
fs.writeFileSync(new URL('../src/vitrines.js', import.meta.url), '// écrit par tools/vitrines.mjs\nexport const VITRINES = ' + JSON.stringify(O) + ';\n'); console.log('ok', Object.keys(O).length);
