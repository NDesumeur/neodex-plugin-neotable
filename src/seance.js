// une soirée : la partie en cours, l'ordinateur qui remplit les places vides, et le salon entre amis. Aucune image ici, donc tout se teste sans écran.
import { creerPartie, nombres, convient } from './partie.js';
import { creerSalon } from './salon.js';
import { REGLES } from './regles/index.js';
import { niveaux, proche, DEPART } from './regles/elo.js';
export const BOTS = ['Marius', 'Colette', 'Achille', 'Suzanne', 'Gaston', 'Odette', 'Lucien', 'Yvonne'];
// les adversaires pour un niveau : le premier a la tête du niveau, du plus faible (Marius) au plus fort (Yvonne), les suivants ont le même Elo
export const perso = (k, niv) => Math.round(niv * (BOTS.length - 1) / (niveaux(k) - 1)), rivaux = (k, niv, n) => Array.from({ length: n }, (_, i) => ({ nom: BOTS[(perso(k, niv) + i) % BOTS.length], ia: niv }));
const texte = (x, n) => String(x ?? '').slice(0, n), hasard = () => Math.random().toString(36).slice(2, 12);
export function reglage(k, o = {}) {  // des réglages toujours valables, d'où qu'ils viennent
  const g = REGLES[k], N = nombres(g), R = {}; for (const [n, L] of Object.entries(g.options || {})) R[n] = L.includes(o[n]) ? o[n] : L[0]; return { ...R, n: N.includes(o.n) ? o.n : null, niv: Number.isInteger(o.niv) && o.niv >= 0 && o.niv < niveaux(k) ? o.niv : proche(k, DEPART) };
}
export function creerSeance({ ctx, T, nom, calcule, H, lent = 1 }) {
  const A = { P: null }, tim = new Map(); let gen = 0, attente = 0;
  const L = A.L = creerSalon(ctx, { T, nom, change: () => H.change(), message: H.message, dit: H.dit, partie: () => A.P?.mode === 'salon' ? A.P.M : null, ferme() { if (A.P?.mode === 'salon') { stop(); A.P = null; H.menu(); } },
    depart(def, coups) { if (!valide(def)) return; const P = A.P; if (P?.mode === 'salon' && P.M.def.g === def.g && P.M.coups.length === coups.length && P.M.trace() === creerPartie(def, coups).trace()) { P.M.def.s = def.s; return H.change(); } const suite = P?.mode === 'salon' && P.M.def.g === def.g; ouvre(def, coups, 'salon', suite); },
    demande(id, j, m) { const M = A.P?.M; if (A.P?.mode === 'salon' && M.def.s[j]?.id === id && !M.def.s[j].parti && M.permis(j, m)) applique(j, m); else if (M) L.envoiePartie(M, id); },
    coup(n, j, m, t) { const P = A.P; if (P?.mode !== 'salon') return demandeTout(); const M = P.M; if (n < M.coups.length) return; if (n > M.coups.length || !applique(j, m) || t !== M.trace()) demandeTout(); },
    places(s) { if (A.P?.mode === 'salon' && Array.isArray(s) && s.length === A.P.M.n) { A.P.M.def.s = s.map(place); H.change(); } }, versSalon() { if (A.P?.mode === 'salon') { stop(); A.P = null; } H.menu(); },
    absent(id) { const M = A.P?.M; if (A.P?.mode !== 'salon') return; let q = 0; const J = []; M.def.s.forEach((s, j) => { if (s.id === id) { s.parti = 1; q = 1; J.push(j); } }); if (q) L.envoie({ t: 'places', s: M.def.s }); L.envoiePartie(M); J.forEach(j => present(j, '-')); programme(); H.change(); recompte(); },
    vote: (id, v) => compte(id, v), votes(p, non) { if (A.P?.mode !== 'salon' || !Array.isArray(p)) return; A.P.votes = p.slice(0, 8).map(x => texte(x, 40)); if (non) H.message(T('{nom} préfère continuer', { nom: texte(non, 24) })); H.change(p.length === 1); },
    retour(id, n) { if (A.P?.mode !== 'salon') return; const s = A.P.M.def.s.find(s => s.parti && s.nom === n); if (!s) return; s.id = id; delete s.parti; L.envoie({ t: 'places', s: A.P.M.def.s }); oublie(); present(A.P.M.def.s.indexOf(s), '+'); H.change(); } });
  const place = s => ({ nom: texte(s?.nom, 24), id: texte(s?.id, 40), ...(Number.isInteger(s?.ia) ? { ia: Math.min(9, Math.max(0, s.ia)) } : {}), ...(s?.parti ? { parti: 1 } : {}) });
  function valide(d) { const g = d && Object.hasOwn(REGLES, d.jeu) && REGLES[d.jeu]; if (!g || !Array.isArray(d.s) || !nombres(g).includes(d.s.length)) return false; d.s = d.s.map(place); d.g = texte(d.g, 40); d.o = reglage(d.jeu, d.o || {}); return true; }
  function demandeTout() { if (L.hote || Date.now() - attente < 400) return; attente = Date.now(); const h = L.hoteJ(); if (h) L.envoie({ t: 'quoi' }, h.id); }
  // recommencer ou prendre sa revanche : chacun dit oui, et la partie repart quand tout le monde est d'accord ; un non annule la demande
  const votants = () => A.P.M.def.s.filter(s => s.ia == null && !s.parti).map(s => s.id), recompte = () => { const V = votants(); A.P.votes = A.P.votes.filter(i => V.includes(i)); if (V.length && A.P.votes.length === V.length) { if (A.manque()) { H.message(T('Il faut être au moins {n} pour ce jeu.', { n: REGLES[L.e.k].min })); A.auSalon(); } else A.lanceSalon(); } else L.envoie({ t: 'votes', p: A.P.votes }); };
  function compte(id, v) { const P = A.P; if (P?.mode !== 'salon' || !votants().includes(id)) return; if (v) { if (P.votes.includes(id)) return; P.votes.push(id); } else { const n = P.votes.length && !P.votes.includes(id) && P.M.def.s.find(s => s.id === id)?.nom; P.votes = n ? [] : P.votes.filter(i => i !== id); if (n) { L.envoie({ t: 'votes', p: [], non: n }); H.message(T('{nom} préfère continuer', { nom: n })); return H.change(); } } recompte(); if (A.P === P) H.change(v && P.votes.length === 1); }
  // les jeux à l'heure (dessin) : chacun compte de son côté pour l'afficher, mais seul l'hôte fait avancer la partie
  function heure() { const P = A.P, h = P?.M.g.horloge?.(P.M.S), id = h && P.M.fin == null ? h[0] : ''; if (!P || P.hid === id && (!id || P.th)) return; clearTimeout(P.th); P.th = 0; if (!id) { P.hid = ''; return; } if (P.hid !== id) { P.hid = id; P.duree = h[1] * lent; P.limite = Date.now() + P.duree; } const sonne = () => { P.th = 0; if (A.P === P && P.hid === id && (P.mode !== 'salon' || L.hote)) applique(-1, [h[2]]); }; P.th = setTimeout(sonne, Math.max(0, P.limite - Date.now())); }
  const present = (j, s) => { if (A.P?.M.g.horloge) applique(-1, [s + j]); };
  const oublie = () => { for (const t of tim.values()) clearTimeout(t.t); tim.clear(); }, stop = () => { gen++; oublie(); clearTimeout(A.P?.tp); clearTimeout(A.P?.th); };
  const moi = () => { const P = A.P; if (!P) return -1; return P.mode === 'local' ? -1 : P.M.def.s.findIndex(s => s.id === (P.mode === 'salon' ? L.id : 'moi') && !s.parti); };
  function ouvre(def, coups, mode, suite) { stop(); const { hid, limite, duree } = suite && A.P || {}; A.P = { M: creerPartie(def, coups), mode, moi: 0, pli: false, compte: false, votes: [], hid, limite, duree }; A.P.moi = moi(); A.P.compte = !!A.P.M.fin; H.ouvre(!!suite); programme(); }
  // un coup accepté : chacun l'applique, l'hôte le numérote pour les autres
  function applique(j, m) {
    const P = A.P, M = P.M; if (!M.joue(j, m)) return false; const S = M.S; clearTimeout(P.tp); P.pli = !!(S.vieux && !S.pli?.length && m[0][0] === 'm' || M.def.jeu === 'president' && S.vieux && m[0][0] === 'm');
    if (P.pli) P.tp = setTimeout(() => { if (A.P === P) { P.pli = false; H.change(); } }, 1500 * lent); if (P.mode === 'salon' && L.hote) L.envoie({ t: 'coup', n: M.coups.length - 1, j, m, h: M.trace() }); if (tim.size && M.qui().length < 2) oublie(); H.coup(j, m);
    if (M.fin && !P.compte) { P.compte = true; P.votes = []; if (P.mode === 'salon' && L.hote && L.e) { const w = gagnants(M); L.e.sc ??= {}; for (const s of M.def.s) if (s.ia == null) { const x = L.e.sc[s.nom] ??= [0, 0]; x[1]++; } if (w.length < M.n) w.forEach(k => { const s = M.def.s[k]; if (s.ia == null) L.e.sc[s.nom][0]++; }); L.partage(); } H.fini(); }
    programme(); return true;
  }
  const gagnants = M => { const h = Math.max(...M.fin); return M.fin.flatMap((x, i) => x === h ? [i] : []); };
  // ce qui avance tout seul : l'ordinateur, un joueur parti, les cartes qu'on retourne, la manche suivante quand personne ne clique
  function programme() {
    heure(); const P = A.P; if (!P || P.M.g.horloge || P.M.fin || P.mode === 'salon' && !L.hote) return; const M = P.M, S = M.S, g = M.g, au = g.auto?.(S), n = M.coups.length;
    for (const j of M.qui()) { const s = M.def.s[j], bot = s.ia != null || s.parti; if (!au && !bot && !(S.att && P.mode === 'salon')) continue; const cle = j + (g.qui ? '' : ':' + n); if (tim.has(cle)) continue;
      const m0 = M.legaux(j)[0]?.[0] || '', d = au ? au[1] : S.att ? bot ? 5000 : 12000 : delai(M, m0, s) + (P.pli ? 1300 : 0), e = { t: 0 }; tim.set(cle, e); const G = gen;
      e.t = setTimeout(async () => { const lib = () => { if (tim.get(cle) === e) tim.delete(cle); }; let m; if (au) m = [au[0]]; else if (S.att) m = M.legaux(j)[0]; else { const T0 = M.coups.length; try { m = await calcule(M, j, s.ia); } catch (x) { console.error(x); m = M.legaux(j)[0]; } if (G !== gen || A.P !== P) return; if (M.coups.length !== T0 && !g.qui) return lib(); } if (G !== gen || A.P !== P || tim.get(cle) !== e) return; lib(); if (!m || !M.permis(j, m) || !applique(j, m)) programme(); if (au) return; }, d * lent); if (au) break; }
  }
  const delai = (M, m0, s) => M.def.jeu === 'reussite' ? [3400, 2300, 1500][s.ia ?? 1] : M.S.don ? 350 : m0.startsWith('!Lancer') ? 800 : /^d\d/.test(M.coups.at(-1)?.[1][0]) ? 380 : { des: 900, chevaux: 900, yams: 900, dixmille: 900, backgammon: 750, poker: 1100, paires: 850, conquete: 330, menteurs: 1300, menteur: 1100, quartier: 850 }[M.def.jeu] || 700;
  Object.assign(A, { applique, ouvre, gagnants, programme, moi, valide,
    joue(j, m) { const P = A.P; if (!P || !P.M.permis(j, m)) return false; if (P.mode === 'salon' && !L.hote) { const h = L.hoteJ(); if (!h) return false; L.envoie({ t: 'joue', n: P.M.coups.length, j, m }, h.id); const n = P.M.coups.length; setTimeout(() => { if (A.P === P && P.M.coups.length === n) demandeTout(); }, 4000); return true; } return applique(j, m); },
    // une partie sur ce PC : contre l'ordinateur, ou à plusieurs devant le même écran
    lance(k, o, mode, tour = 0) { o = { ...reglage(k, o), n: o.n }; const g = REGLES[k], R = rivaux(k, o.niv, 8), n = nombres(g).includes(o.n) ? o.n : nombres(g)[0], s = Array.from({ length: n }, (_, i) => mode === 'local' ? { nom: T('Joueur {n}', { n: i + 1 }), id: 'l' + i } : i ? { ...R[i - 1], id: 'b' + i } : { nom: nom(), id: 'moi' }); for (let i = tour % n; i--;) s.push(s.shift()); ouvre({ jeu: k, g: hasard(), o: reglage(k, o), s }, [], mode); },
    reprend(def, coups, mode) { if (!valide(def)) return false; ouvre(def, coups, mode); return true; },
    async cree(k, o) { await L.cree(); L.e = { k, o: reglage(k, o), sc: {} }; L.file = L.J.map(j => j.id); L.partage(); },
    choisit(k, o) { if (!L.hote) return L.envoie({ t: 'propose', k }); L.e = { ...L.e, k, o: reglage(k, o) }; for (const j of L.J) delete j.veut; L.partage(); },
    // l'ordre des places : ceux qui n'ont pas joué la dernière fois passent devant
    ordre() { const V = new Set(L.J.map(j => j.id)); L.file = [...(L.file || []).filter(i => V.has(i)), ...L.J.map(j => j.id).filter(i => !(L.file || []).includes(i))]; return L.file; },
    melange() { A.ordre(); L.file.push(L.file.shift()); L.e.f = L.file; L.partage(); },
    places() { const g = REGLES[L.e.k], N = nombres(g), h = Math.min(g.max, L.J.length), v = g.amis ? 0 : L.e.o.n, n = Math.max(convient(g, h), v && N.includes(v) ? v : 0); return { n, humains: Math.min(h, n) }; },
    manque: () => { const g = REGLES[L.e.k]; return g.amis ? Math.max(0, g.min - L.J.length) : 0; },
    lanceSalon() { if (!L.hote || !L.e || A.manque()) return; const R = rivaux(L.e.k, L.e.o.niv, 8), { n, humains } = A.places(), F = A.ordre(), ids = F.slice(0, humains), s = ids.map(i => ({ nom: L.J.find(j => j.id === i).nom, id: i })); for (let i = humains; i < n; i++) s.push({ ...R[i - humains], id: 'b' + i }); L.file = [...F.slice(humains), ...ids.slice(1), ids[0]]; L.e.f = L.file; const def = { jeu: L.e.k, g: hasard(), o: L.e.o, s }; ouvre(def, [], 'salon'); L.partage(); L.envoiePartie(A.P.M); },
    auSalon() { if (L.hote) L.envoie({ t: 'retour' }); stop(); A.P = null; H.menu(); }, quitte() { stop(); A.P = null; }, dit(k) { L.envoie({ t: 'dit', k }); H.dit(nom(), k, L.id); },
    vote(v) { if (A.P?.mode !== 'salon') return; if (L.hote) return compte(L.id, v); const h = L.hoteJ(); if (h) L.envoie({ t: 'vote', v }, h.id); },
    annule() { const P = A.P, M = P.M; let k = M.coups.length - 1; if (P.mode === 'ordi') while (k >= 0 && M.coups[k][0] !== P.moi) k--; if (k < 0) return false; M.def.r = 1; ouvre(M.def, M.coups.slice(0, k), P.mode, true); return true; }, stop });
  return A;
}
