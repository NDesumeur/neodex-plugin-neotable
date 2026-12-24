// (en argument, une liste de jeux : tools/tests.sh les répartit sur quatre programmes)
// le salon à plusieurs, sans écran : 2 à 8 PC simulés, tous les jeux, l'hôte qui part en pleine partie, quelqu'un qui revient. Tout le monde doit finir avec la même table.
import { creerSeance } from '../src/seance.js';
import { REGLES } from '../src/regles/index.js';
import { pense } from '../src/regles/cerveau.js';
import { rng, tire } from '../src/regles/outils.js';
import { nombres } from '../src/partie.js';
import { ctxFaux, attend, compte } from './faux.mjs';
const T = (s, v) => { for (const k in v || {}) s = s.replace('{' + k + '}', v[k]); return s; }, r = rng(5);
function pc(nom) { const c = ctxFaux(); const A = creerSeance({ ctx: c, T, nom: () => nom, lent: .001, calcule: async (M, j) => tire(r, M.legaux(j)), H: { change() {}, coup() {}, fini() {}, message() {}, dit() {}, ouvre() {}, menu() {} } }); return Object.assign(A, { c, nomJ: nom }); }
let rates = 0; const quoi = process.argv[2]?.split(','); const T0 = Date.now();
const VRAI = process.env.SALLE, LAT = VRAI ? 200 : 8;  // par le vrai serveur : un rythme que des joueurs peuvent tenir, et le temps que les messages arrivent
for (const k of Object.keys(REGLES)) { if (quoi ? !quoi.includes(k) : REGLES[k].amis) continue; const g = REGLES[k]; for (const humains of [2, 3, 8]) { compte.octets = compte.messages = compte.plusGros = 0;
  const X = Array.from({ length: humains }, (_, i) => pc('Ami' + i)); await X[0].cree(k, { niv: 0, manches: 1, but: { damepique: 30, belote: 250, dominos: 1 }[k] }); for (const x of X.slice(1)) await x.L.rejoint('AAAA'); await attend(LAT); X[0].lanceSalon(); await attend(LAT); let tours = 0, parti = null, revenu = false, V = X.slice(), err = '';
  while (tours++ < (humains === 3 ? 260 : 110)) { for (const x of V) { const M = x.P?.M; if (!M || M.fin) continue; const j = x.moi(); if (j < 0) continue; const L = M.legaux(j).filter(m => m[0] !== '!Abandonner'), h = k === 'reussite' ? g.ia(M.S, j, 1, r) : null; if (L.length) x.joue(j, h || tire(r, L)); } await attend(VRAI ? 30 : 2);
    if (tours === 12) { parti = V[0]; await parti.L.quitte(); V = V.slice(1); } if (tours === (VRAI ? 50 : 24) && parti) { await parti.L.rejoint('AAAA').catch(e => { err = e.message; }); V.push(parti); revenu = true; } if (V.every(x => x.P?.M.fin)) break; }
  if (!V.some(x => x.P?.M.fin)) for (let e = 0; e < 60 && !V.some(x => x.L.hote); e++) await attend(2); const trace = () => new Set(V.map(x => x.P?.M.trace() + ':' + x.P?.M.coups.length)); for (const x of V) x.stop(); await attend(12); for (let e = 0; e < 40 && trace().size > 1; e++) await attend(VRAI ? 250 : 10); const Tr = trace(), hotes = V.filter(x => x.L.hote).length, nb = V[0].P?.M.coups.length; if (Tr.size !== 1 || hotes !== 1 || err || nb < 3 && !V[0].P?.M.fin || !revenu && tours > (VRAI ? 50 : 24)) { rates++; console.log('✗', k, humains, [...Tr], 'hôtes', hotes, err); }
  else if (humains === 3) console.log('✓', k.padEnd(11), 'places', V[0].P.M.n, '· coups', String(nb).padStart(4), V[0].P.M.fin ? 'finie' : 'en cours', '· message le plus gros', compte.plusGros, '·', (compte.octets / Math.max(1, nb) | 0) + ' o par coup'); for (const x of V) { x.stop(); await x.L.quitte(); } await attend(3); } }
console.log(rates ? rates + ' ratés' : 'tout est bon', ((Date.now() - T0) / 1000 | 0) + ' s'); process.exit(rates ? 1 : 0);
