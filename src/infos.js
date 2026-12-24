// ce que le panneau dit de la partie : [étiquette, valeur], et le mot qui va avec les points de chacun
import { coul, main5 } from './regles/cartes.js';
import { RUES, SURPRISES, CONT, achetable } from './regles/monde.js';
import { ENCH } from './regles/bluff.js';
import { REGLES } from './regles/index.js';
const SY = ['♠', '♥', '♦', '♣'];
export const UNITE = { reversi: 'pions', go: 'points', awale: 'graines', flotte: 'coulés', backgammon: 'sortis', chevaux: 'arrivés', echelles: 'case', huit: 'cartes', paires: 'paires', poker: 'jetons', reussite: 'rangées', chinoises: 'arrivées', couloirs: 'murs', conquete: 'territoires', menteurs: 'dés', quartier: 'pièces', menteur: 'cartes', telephone: 'j’aime' };
export const INFOS = {
  interdit: S => [['Tour de parole', Math.min(S.t + 1, S.tot) + ' / ' + S.tot], ['Mots trouvés', S.tas.filter(x => x[1] === 1).length]], intrus: S => [['Manche', S.t + 1 + ' / ' + S.tot], ...(S.e === 'indice' ? [['Indice', S.k + 1 + ' / ' + S.tours]] : [])],
  devine: S => [['Dessin', Math.min(S.t + 1, S.tot) + ' / ' + S.tot]], telephone: S => S.e === 'page' ? [['Étape', S.k + 1 + ' / ' + S.n]] : [['Carnet', S.c + 1 + ' / ' + S.n], ['Page', S.k + 1 + ' / ' + S.n]],
  echecs: S => [['Tour de jeu', (S.hist.length >> 1) + 1]], go: S => [['Pierres prises', S.c.join(' – ')]], moulin: S => S.r[0] + S.r[1] ? [['Pions à poser', S.r.join(' – ')]] : [],
  flotte: S => S.ok[0] && S.ok[1] ? [] : [['Navires', 'à placer']], backgammon: S => [['Points à parcourir', [0, 1].map(j => REGLES.backgammon.pips(S, j)).join(' – ')], ...(S.l && S.d.length ? [['Dés à jouer', S.d.join(' · ')]] : [])],
  yams: S => [['Lancers', S.l + ' / 3']], dixmille: S => [['Points du tour', S.p + (S.l && !S.rate ? REGLES.dixmille.choix(S) : 0)], ['But', S.but]], dominos: S => [['Pioche', S.t.length], ...(S.but > 1 ? [['But', S.but]] : [])],
  reussite: (S, j) => [['Coups', S.J[Math.max(0, j)].k]], president: S => [['Manche', S.k + ' / ' + S.tot]], damepique: S => [['Manche', S.k], ['Fin à', S.but]],
  belote: (S, j, s) => [...(S.at < 0 ? [['Atout', '?']] : [['Atout', SY[S.at]], ['A pris', s[S.pr].nom], ['Points du tour', S.g.join(' – ')]]), ['But', S.but]], huit: S => [['Couleur demandée', SY[S.c]], ...(S.plus ? [['À piocher', S.plus]] : [])],
  conquete: (S, j) => [['Tour de jeu', S.t + ' / ' + S.max], ...(S.e ? [] : [['Armées à poser', S.r]]), ...(j >= 0 ? [['Continents', REGLES.conquete.cont(S, j).length + ' / ' + CONT.length], ['Renforts', '+' + REGLES.conquete.renfort(S, j)]] : [])],
  menteurs: (S, j, s) => S.fin ? [['Annonce', S.e[0] + ' × ' + S.e[1]], ['En vrai', S.fin[0]], [S.fin[1] < 0 ? 'Gagne un dé' : 'Perd un dé', s[S.fin[1] < 0 ? S.fin[2] : S.fin[1]].nom]] : [['Dés sur la table', S.nb.reduce((a, b) => a + b, 0)], ...(S.e ? [['Annonce de', s[S.e[2]].nom]] : [])],
  menteur: (S, j, s) => S.vu ? [[S.vu[0] ? 'C’était un mensonge' : 'C’était vrai', ''], ['Ramasse le tas', s[S.vu[1]].nom]] : [['Dans le tas', S.t.length], ...(S.der ? [['Vient de poser', s[S.der[0]].nom + ' (' + S.der[1] + ')']] : [])],
  rami: S => [['Pioche', S.p.length], ...(S.but > 1 ? [['Fin à', S.but]] : [])],
  tarot: (S, j, s) => [['Donne', S.k + ' / ' + S.tot], ...(S.pr >= 0 ? [['Preneur', s[S.pr].nom], ['Contrat', ENCH[S.enc].slice(1)]] : []), ...(S.der && (S.att || S.fini) ? [['Points du preneur', S.der.p + ' / ' + S.der.but], ['Résultat', S.der.ok ? 'Contrat réussi' : 'Contrat perdu']] : []), ...(S.e === 2 && S.pr === j ? [['À écarter', S.ch0]] : [])],
  quartier(S, j, s) { const i = S.p[S.j], K = RUES[i], q = S.q[i], Q = REGLES.quartier, M = S.mot, L = [['Tour de jeu', Math.min(S.t, S.max) + ' / ' + S.max]]; if (j >= 0) L.push(['Ta fortune', Q.riche(S, j)]); if (M?.[0] === 'surprise') L.push(['Surprise', SURPRISES[M[1]][0]]); if (M?.[0] === 'loyer') L.push(['Loyer payé', M[1]]); if (M?.[0] === 'impot') L.push(['Impôt payé', M[1]]); if (achetable(i)) { L.push(['Case', K[2]]); if (S.e === 'achat') L.push(['Prix', K[1]]); if (S.e === 'bati') L.push(['Travaux', Q.etage(i)]); if (S.e === 'rachat') L.push(['À racheter à', s[q].nom], ['Prix', Q.rachat(S, i)]); } if (S.e === 'fete') L.push(['La fête', 'Choisis une de tes rues : son loyer double']); if (S.e === 'taxi') L.push(['Taxi', 'Choisis où aller']); if (S.e === 'dette') L.push(['Il te manque', -S.a[S.j]], ['À vendre', 'Clique une de tes rues']); return L; },
  poker: (S, j) => [['Pot', S.gains && S.att ? S.gains.reduce((a, b) => a + b, 0) : REGLES.poker.pot(S)], ['Mises de départ', S.bl + ' / ' + S.bl * 2], ...(j >= 0 && S.m[j].length && S.t.length ? [['Ta main', main5([...S.m[j], ...S.t])[1]]] : [])],
};
export const rougeSY = v => v === '♥' || v === '♦';
