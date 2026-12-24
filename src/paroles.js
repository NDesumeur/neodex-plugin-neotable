// les écrans du mot interdit et de l'intrus, posés sur la feuille de l'atelier
import { CARTES } from './cartes-mots.js';
import { REGLES } from './regles/index.js';
export function creerParoles({ h, btn, ic, I, T, A, U, lang, cadre, grosMot, saisie, nomDe, avatar, message }) {
  const mot = c => CARTES[c]?.[lang]?.[0] || '', joue = k => A.joue(A.P.moi, [k]), gains = S => S.g.some(Boolean) ? S.g.map((x, j) => x ? h('span', '', nomDe(j), h('b', '', '+' + x)) : null) : h('span', '', T('Aucun point ce tour-ci')), tete = j => avatar(j, null, A.P.M.def.s[j]);
  function interdit(S, moi) {
    const parle = moi === S.j; U.carte = U.fil = null; U.vu = -1;
    if (S.e === 'vu') return cadre(grosMot(T('Mots trouvés'), String(S.tas.filter(x => x[1] === 1).length)), h('div', 'gains', gains(S)), h('div', 'tas', S.tas.length ? S.tas.map(([c, q, j]) => h('p', ['', 'juste', 'passe', 'grille'][q], h('b', '', mot(c)), h('span', '', q === 1 ? nomDe(j) : q === 2 ? T('passé') : T('mot interdit')))) : h('p', 'passe', T('Aucun mot joué'))));
    if (S.e === 'pret') return cadre(parle ? h('b', '', T('À toi de faire deviner')) : h('span', '', T('{nom} se prépare…', { nom: nomDe(S.j) })), null, h('div', 'ecrit doux', T(parle ? 'Écris des indices, sans le mot ni les cinq mots interdits.' : 'Lis ses indices et trouve le plus de mots possible.'), parle ? btn('grand', () => joue('!Go'), T('C’est parti')) : null));
    U.fil = h('ol', 'indices'); U.carte = parle ? h('div', 'interdite') : null; U.passe = parle ? btn('grand clair', () => joue('!Passer'), '') : null;
    cadre(parle ? h('b', '', T('Fais deviner ta carte')) : h('b', '', T('{nom} fait deviner un mot', { nom: nomDe(S.j) })), moi < 0 ? null : parle ? saisie(T('Ton indice'), 60, v => joue('<' + lang + v), T('Envoyer'), U.passe) : saisie(T('Ta réponse'), 40, v => joue('=' + v), T('Deviner')), h('div', 'dire', U.carte, U.fil, U.dits = h('ol', 'fil')));
  }
  function intrus(S, moi) {
    const G = REGLES.intrus, moiX = moi === S.x, deja = moi < 0 || S.f.includes(moi), w = moi >= 0 ? G.mot(S, moi)[lang] : ''; U.attend = null;
    const titre = S.e === 'vu' ? grosMot(T('L’intrus était'), nomDe(S.x)) : S.e === 'chance' ? moiX ? h('b', '', T('Tu es l’intrus ! Quel était le mot des autres ?')) : h('b', '', T('{nom} cherche votre mot', { nom: nomDe(S.x) })) : S.e === 'vote' && !deja ? grosMot(T('Qui est l’intrus ? Ton mot :'), w) : w ? grosMot(T('Ton mot'), w) : h('span', '', T('Tu regardes cette partie'));
    const bas = S.e === 'vu' ? h('div', 'gains', h('span', '', T('Le mot'), h('b', '', G.mot(S, (S.x + 1) % S.n)[lang])), h('span', '', T('L’intrus avait'), h('b', 'rouge', G.mot(S, S.x)[lang])), S.mot ? h('span', '', T('Mot proposé'), h('b', S.ok ? '' : 'rouge', S.mot)) : null, gains(S))
      : S.e === 'chance' ? moiX ? saisie(T('Le mot des autres'), 30, v => joue('=' + v), T('Envoyer')) : null : deja ? h('div', 'gains', U.attend = h('span')) : S.e === 'vote' ? h('div', 'gains', h('span', '', T('Clique le joueur qui n’a pas le même mot'))) : saisie(T('Un indice sur ton mot, sans le dire'), 30, v => { if (!joue('=' + v)) message(T('N’écris pas ton mot.')); }, T('Envoyer'));
    const vote = S.e === 'vote' && !deja, V = j => S.e === 'vu' ? S.v.flatMap((x, i) => x === j ? [nomDe(i)] : []) : [];
    cadre(titre, bas, h('div', 'suspects n' + S.n, S.ind.map((L, j) => { const D = [h('span', 'qui', tete(j), h('b', '', nomDe(j))), h('span', 'dits', L.slice(0, S.k).map(t => h('span', t ? '' : 'rien', t || T('rien écrit')))), V(j).length ? h('i', '', T('Votes : {noms}', { noms: V(j).join(', ') })) : null], c = 'suspect' + (j === moi ? ' toi' : '') + (['vu', 'chance'].includes(S.e) && j === S.x ? ' coupable' : ''); return vote && j !== moi && !S.abs.includes(j) ? btn(c, () => joue('v' + j), ...D) : h('div', c, ...D); })));
  }
  const PA = {
    interdit: { cle: S => [S.t, S.e], va: interdit, maj(S) { if (!U.fil || S.e !== 'tour') return; const c = REGLES.interdit.carte(S), n = S.i; if (U.vu !== n) { if (U.vu >= 0 && U.inp) U.inp.value = ''; U.vu = n; U.carte?.replaceChildren(h('h2', '', mot(c)), h('ul', '', CARTES[c][lang][1].map(x => h('li', '', x)))); }
      U.dits.replaceChildren(...PA.fil(S)); U.fil.replaceChildren(...S.ind.length ? S.ind.slice(-7).map(t => h('li', '', t)) : [h('li', 'debut', T(A.P.moi === S.j ? 'Écris un premier indice' : 'Premier indice…'))]); if (U.passe) { U.passe.textContent = T('Passer') + ' (' + S.pas + ')'; U.passe.disabled = !S.pas; } } },
    intrus: { cle: (S, moi) => [S.t, S.e, S.k, S.f.includes(moi), S.abs.join('.')], va: intrus, maj() { if (U.attend) U.attend.textContent = T('On attend : {noms}', { noms: A.P.M.qui().map(nomDe).join(', ') }); } },
    fil: S => S.dit.slice(-9).map(([j, t, q, c]) => h('li', ['', 'juste', '', 'faux', 'pres'][q], h('b', '', nomDe(j)), ' ', h('span', '', q === 1 ? T('a trouvé : {mot}', { mot: mot(c) }) : q === 2 ? T('passe : {mot}', { mot: mot(c) }) : q === 3 ? T('a écrit un mot interdit : {mot}', { mot: t }) : q === 4 ? j === A.P.moi ? t + ' : ' + T('tout près !') : T('est tout près') : t))),
    etat(S, jeu, moi) { if (jeu === 'interdit') return S.e === 'vu' ? T('Fin du tour') : S.j === moi ? T('À toi de faire deviner') : T('{nom} fait deviner', { nom: nomDe(S.j) }); return S.e === 'vu' ? T('L’intrus était {nom}', { nom: nomDe(S.x) }) : S.e === 'chance' ? T('{nom} est l’intrus', { nom: nomDe(S.x) }) : S.f.includes(moi) ? T('Les autres finissent…') : S.e === 'vote' ? T('À toi de voter') : T('À toi d’écrire'); },
  };
  return PA;
}
