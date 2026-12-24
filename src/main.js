import css from './style.css';
import police from './fonts/jersey10.woff2';
import ordi from 'ordi';  // le réfléchisseur, assemblé à part puis lancé dans un Worker
import { JEUX, JEU, FAMILLES } from './jeux.js';
import { VITRINES } from './vitrines.js';
import { setFiles } from './fichiers.js';
import { creerTable } from './scene.js';
import { bete } from './formes.js';
import { toile } from './pixels.js';
import { embleme } from './emblemes.js';
import { creerPartie, nombres } from './partie.js';
import { creerSeance, reglage, BOTS, perso, rivaux } from './seance.js';
import { ELO, DEPART, cote, niveaux } from './regles/elo.js';
import { YAMS } from './regles/des.js';
import { INFOS, UNITE, rougeSY } from './infos.js';
import { COUL } from './vues/outils.js';
import { SUCCES } from './succes.js';
import * as son from './son.js';
import { creerAtelier } from './atelier.js';

const h = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.flat(2).filter(k => k != null && k !== false)); return e; };
// un petit animal pour chaque place, sur un carré de sa couleur
const AV = ['lion', 'elephant', 'frog', 'squirrel', 'polar', 'parrot', 'gorilla', 'horse'], BETES_BOTS = ['chick', 'rabbit', 'sheep', 'turtle', 'raccoon', 'owl', 'tiger', 'dragon'];
const tete = n => toile(16, 16, g => g.drawImage(bete({ IMG: table.IMG }, n), 0, 0)), avatar = (j, n, s) => h('span', 'jeton', tete(n || s?.ia != null && BETES_BOTS[BOTS.indexOf(s.nom)] || AV[j % 8]));
const met = (e, ...k) => e.replaceChildren(...k.flat(2).filter(x => x != null && x !== false && x !== 0));
const btn = (cls, on, ...kids) => { const b = h('button', cls, ...kids); b.type = 'button'; b.onclick = on; return b; };
// les icônes : 11 pixels de haut, un carré par point
const SVG = 'http://www.w3.org/2000/svg', ic = T => { const L = T.split('/'), s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path'); s.setAttribute('viewBox', '0 0 11 11'); s.setAttribute('class', 'ic'); s.setAttribute('shape-rendering', 'crispEdges'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', L.flatMap((l, y) => [...l.matchAll(/#+/g)].map(m => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)).join('')); s.append(p); return s; };
const I = { gomme: '......###/.....#...#/....#.....#/...#.....##/..#.....#.#/.###...#.#/#...###.#/#....#.#/.#...##/..####', seau: '...##/..#..#/..#.###/..##..##/.##....##/##......##/#########.#/.#######..#/..#####...#/...###....#', poubelle: '....###/.#########//..#######/..#.#.#.#/..#.#.#.#/..#.#.#.#/..#.#.#.#/..#######', coeur: '.###.###./#########/#########/#########/.#######./..#####../...###.../....#....', retour: '/....##/...##/..##/.##########/.##########/..##/...##/....##', annuler: '/...#/..##/.#######/..##...##/...#....##/.........##/........##/....#####/....###', refaire: '/...#####.#/..##...###/.##....###/.##/.##/.##.....##/..##...##/...#####', son: '....#...#/...##....#/.####.#..#/#####..#.#/#####..#.#/#####..#.#/.####.#..#/...##....#/....#...#', muet: '....#/...##/.####.#...#/#####..#.#/#####...#/#####..#.#/.####.#...#/...##/....#', coupe: '..#######/###########/#.#######.#/#.#######.#/##.#####.##/...#####/....###/.....#/....###/...#####', copie: '.######/.#....#/.#.######/.#.#....#/.#.#.##.#/.#.#.##.#/.###.##.#/...#....#/...######', ordi: '###########/#.........#/#.##...##.#/#.##...##.#/#.........#/#...###...#/#.........#/###########/....###/..#######', melange: '/.......##/###...#####/..##.##.##/...###/...###/..##.##.##/###...#####/.......##', porte: '#######/#.....#/#.....#..#/#.....#..##/#...#######/#...#######/#.....#..##/#.....#..#/#.....#/#######', amis: '...##...##/..####..##/..####.####/...##..####/.######.##/########.##/########.##/########' };
const VITESSES = ['Lent', 'Normal', 'Rapide'], OPT = { taille: ['Taille', v => v + ' × ' + v], but: ['But', v => v === 1 ? T('Une manche') : String(v)], cartes: ['Cartes', String], pioche: ['Pioche', v => T(v === 1 ? 'Une carte' : 'Trois cartes')], manches: ['Manches', String], des: ['Dés', String], tours: ['Tours', String], temps: ['Temps', v => v + ' s'] }, MOTS = ['Bien joué !', 'Oups…', 'À toi !', 'Merci', 'Bonne chance'];
let ctx, T, EN, root, canvas, table, save, vue = 'menu', sel, A, L, atelier;
// l'état de la main du joueur : les clés déjà touchées, celle sous la souris, le rideau quand on se passe la souris
const G = { sel: [], sur: '', rideau: false, demande: null, qui: -1, der: [], ids: new Map(), uid: 0, neuf: false, aide: false };

/* ---------- la sauvegarde ---------- */
let ecrit, sale; function garde() { sale = true; ecrit ??= (async () => { try { while (sale) { sale = false; await ctx.folder.write('neotable', save); } } catch (e) { console.error(e); ctx.host.toast(T('La partie n’a pas pu être enregistrée.'), true); } finally { ecrit = null; } })(); }
const DEF_N = { menteurs: 4, menteur: 4, rami: 3, tarot: 4, quartier: 3, conquete: 4, president: 4, huit: 4, poker: 5, yams: 2, paires: 2, damepique: 4, chevaux: 4, echelles: 3 };
const regle = k => { const o = reglage(k, save.o[k]); o.n ??= DEF_N[k] ?? nombres(JEU[k].r)[0]; return o; }, change = (k, n, v) => { save.o[k] = { ...regle(k), [n]: v }; garde(); };
const monNom = () => ctx.host.pref?.('amiNom') || T('Moi');
let pt = 0; function retient() { const P = A.P; if (!P || P.mode === 'salon') return; if (P.M.fin || !P.M.coups.length) delete save.c[P.M.def.jeu]; else save.c[P.M.def.jeu] = { def: P.M.def, coups: P.M.coups, mode: P.mode }; clearTimeout(pt); pt = setTimeout(garde, 2500); }

/* ---------- la table ---------- */
// pour chaque dessin : qui joue, ce qui est vivant, et des noms stables pour que chaque pièce glisse au lieu de disparaître
function vueDe(M, o) {
  const V = { moi: 0, sel: [], sur: '', suite: new Set(), tour: false, neuf: false, pli: false, fini: !!M.fin, regles: M.g, lance: M.coups.filter(c => /^!(Lanc|Relanc)/.test(c[1][0])).length, ...o }; const D = JEU[M.def.jeu].v; V.tete = !!D.tourne && V.moi === 1; V.peut = V.tour; V.vive = k => V.suite.has(k); return V;
}
function pieces(M, V, ids) {
  const D = JEU[M.def.jeu].v, faire = () => { const R = [], vu = new Set(); D.draw(M.S, (id, f, o = {}) => { if (!vu.has(id)) { vu.add(id); R.push([id, f, o]); } }, V); return R; }, dem = new Map(); V.id = (p, i, t, q = 0) => { const k = p + t + '|' + i + '|' + q; dem.set(k, p + t); return k; }; let R = faire();
  if (dem.size) { const neuf = new Map(), reste = {}; for (const [k, [id, t]] of ids.m) if (!dem.has(k)) (reste[t] ??= []).push(id); for (const [k, t] of dem) neuf.set(k, ids.m.has(k) ? ids.m.get(k) : [reste[t]?.shift() ?? '~' + ids.n++, t]); ids.m = neuf; V.id = (p, i, t, q = 0) => neuf.get(p + t + '|' + i + '|' + q)[0]; R = faire(); }
  const ou = k => k[0] === '!' ? null : D.ou?.(M.S, k, V), jeu = M.def.jeu;
  if (V.tour && D.pastille !== false && jeu !== 'puissance4') for (const k of V.points) { const p = ou(k); if (p && k[0] !== 'o' && !(jeu === 'couloirs' && k[0] !== 'c')) R.push(['.' + k, jeu === 'awale' || D.anneau ? 'anneau' : jeu === 'echecs' && M.S.s.b[+k.slice(1)] !== '.' || jeu === 'shogi' && M.S.b[+k.slice(1)] ? 'coins' : 'point', { ...(jeu === 'awale' || D.anneau ? { a: D.anneau || .46, c: '#ffffff' } : {}), x: p[0], z: p[1], s: jeu === 'awale' ? (p[3] || .42) * 2 : 1, k, duree: 130, ombre: false }]); }
  if (V.der && !['awale', 'puissance4', 'chevaux', 'hex', 'moulin', 'chinoises', 'conquete', 'couloirs', 'quartier'].includes(jeu)) for (const k of V.der) if (/^[ct]\d/.test(k)) { const p = ou(k); if (p) R.unshift([',' + k, jeu === 'go' || jeu === 'gomoku' ? 'anneau' : 'marque', { a: .48, c: '#ffffff', x: p[0], z: p[1], colle: 1, duree: 120 }]); }
  if (V.tour && ['echecs', 'dames', 'bousculade', 'shogi'].includes(jeu) && /^c\d/.test(V.sel[0] || '')) { const p = ou(V.sel[0]); if (p) R.unshift(['choisie', 'choisie', { x: p[0], z: p[1], duree: 1 }]); }
  const e = D.alerte?.(M.S, M.g), pe = e && ou(e); if (pe) R.unshift(['alerte', 'marque', { c: '#ff3b30', x: pe[0], z: pe[1], colle: 1, s: 1.04, duree: 120 }]); return R;
}
const jMoi = () => { const P = A.P; if (!P || P.M.fin || G.rideau) return -1; if (P.mode !== 'local') return P.moi >= 0 && P.M.qui().includes(P.moi) ? P.moi : -1; return P.M.qui()[0] ?? -1; };
// les jeux où l'on choisit plusieurs cartes : chaque carte se coche, puis un geste emporte les cartes cochées
const multi = () => { const M = A.P.M, j = jMoi(); return M.g.multi && j >= 0 && M.g.libres(M.S, j).length ? M.g.libres(M.S, j) : null; };
const legaux = () => { const j = jMoi(); if (j < 0 || A.P.pli) return []; const L2 = multi(); return L2 ? [...L2.map(k => [k]), ...A.P.M.g.choix(A.P.M.S, j, G.choix = G.choix.filter(k => L2.includes(k))).map(k => [k]), ...(G.choix.length ? [] : A.P.M.legaux(j).filter(m => m.length === 1 && m[0] === '!Menteur'))] : A.P.M.legaux(j); }, prefixe = L => L.filter(m => G.sel.every((k, i) => m[i] === k) && m.length > G.sel.length), premiers = L => new Set(L.map(m => m[0]));
function vuePartie() {
  const P = A.P, L = legaux(), R = prefixe(L), suite = new Set(R.map(m => m[G.sel.length])), F = premiers(L), j = jMoi(), D = JEU[P.M.def.jeu]; const V = vueDe(P.M, { moi: P.mode === 'local' ? D.r.secret || D.key === 'dominos' ? G.rideau ? -1 : j >= 0 ? j : Math.max(0, G.qui) : 0 : P.moi, sel: G.sel, sur: G.sur, choix: multi() ? G.choix : [], nc: P.M.coups.length, der0: P.M.S.der0, suite, tour: j >= 0 && !P.pli, neuf: G.neuf, pli: P.pli, der: G.der });
  V.vive = k => suite.has(k) || F.has(k); V.points = G.sel.length ? suite : new Set(L.filter(m => m.length === 1).map(m => m[0])); return V;
}
function dessine(o) { const P = A.P; if (!table || !P) return; const V = vuePartie(); table.pose(JEU[P.M.def.jeu].v.decor(P.M.S, V)); table.poser(P.M.g.amis ? [] : pieces(P.M, V, G.ids), o); if (P.M.g.amis) atelier.maj(); G.V = V; noms(); }
const VIT = {}, vitr = g => VIT[g.key] ??= (() => { const v = VITRINES[g.key], s = Array.from({ length: v.n }, (_, i) => ({ nom: '', id: 'v' + i })); return creerPartie({ jeu: g.key, g: v.g, o: reglage(g.key, v.o), s }, v.c); })();
function cadre() {
  if (!table) return; const W = root.clientWidth, H = root.clientHeight, P = vue === 'jeu' ? A.P : null, g = P ? JEU[P.M.def.jeu] : sel, S = P ? P.M.S : vitr(g).S, m = P ? G.V?.moi ?? P.moi : 0, t = { cx: 0, cz: 0, ...g.v.taille(S, { moi: m }) }, az = g.v.angle ? g.v.angle(S, m) : g.v.tourne && m === 1 ? Math.PI : 0;
  if (P) table.cadrer({ ...t, az, gauche: 0, droite: root.querySelector('.cote')?.offsetWidth || 0, haut: 6, bas: 6 });
  else { const F = root.querySelector('.fiche')?.getBoundingClientRect(), c = root.querySelector('.fiche .carton')?.getBoundingClientRect(), b = root.getBoundingClientRect(), haut = (root.querySelector('.fiche h1')?.getBoundingClientRect().bottom || b.top) - b.top + 12, bas = c ? b.bottom - c.top + 10 : 10; table.cadrer({ ...t, ...(H - haut - bas < 100 ? { cz: 60 } : {}), az: 0, gauche: F ? F.left - b.left + 14 : W * .5, droite: 14, haut, bas }); }  // trop peu de place (un salon plein dans une petite fenêtre) : pas de table
  noms();
}
// les noms autour du tapis, pour les jeux de cartes
function noms() {
  atelier?.taille();
  const B = root.querySelector('.noms'); if (!B) return; const P = A.P, g = P && JEU[P.M.def.jeu]; if (!P || !g.v.places) return met(B); const { S, def, n } = P.M, V = G.V, q = P.M.qui(), pl = g.v.places(S, V), sc = g.r.score?.(S), R = root.getBoundingClientRect();
  met(B, def.s.map((s, j) => { if (j === V.moi) return null; const [x, z] = pl[j], c = Math.abs(x) > 4.5, [a, b] = table.ecran(x, c ? z - 1.5 : z - .78), e = h('div', 'etiq' + (q.includes(j) ? ' joue' : ''), h('b', '', s.nom), sc ? h('span', '', String(sc[j])) : null); e.style.left = a - R.left + 'px'; e.style.top = Math.max(18, b - R.top) + 'px'; e.style.setProperty('--c', couleur(P.M, j)); return e; }));
}
const couleur = (M, j) => { const g = JEU[M.def.jeu]; if (g.v.coul) return g.v.coul(M.S, j); if (g.r.equipes) return ['#e2725b', '#5b9be0'][j % 2]; if (['echecs', 'dames', 'reversi', 'backgammon', 'moulin'].includes(g.key)) return ['#f4ecdc', '#5a639a'][j]; if (['go', 'gomoku'].includes(g.key)) return ['#5a5070', '#f4ecdc'][j]; if (g.key === 'bousculade') return ['#4a7ad8', '#d8463a'][j]; if (g.key === 'puissance4') return [COUL[0], COUL[3]][j]; return COUL[j]; };

/* ---------- le menu : le meuble à jeux à gauche, la table et ses réglages à droite ---------- */
const onglets = (cls, L2, v, on) => h('div', cls, L2.map(([k, t]) => { const b = btn('', () => { son.joue('libre'); on(k); }, t); b.setAttribute('aria-pressed', k === v); return b; }));
function meuble() {
  const s = save.j, v = JEUX.reduce((a, g) => a + (s[g.key]?.[1] || 0), 0), L2 = visibles(), n = Math.max(0, 42 - L2.length);
  return h('nav', 'meuble', h('header', '', h('div', 'marque', 'NeoTable'), h('div', 'chiffres', ic(I.coupe), h('b', '', String(v)), h('span', '', T(v > 1 ? 'victoires' : 'victoire'))), boutonSon()),
    onglets('familles', [['', T('Tous')], ...FAMILLES.map(([f, t]) => [f, T(t)])], save.fam || '', f => { save.fam = f; garde(); root.querySelector('.meuble').replaceWith(meuble()); }),
    h('div', 'cases', L2.map(boite), Array.from({ length: n }, () => h('div', 'case vide'))));
}
const visibles = () => JEUX.filter(g => !save.fam || g.fam === save.fam);
const boutonSon = () => { const b = btn('rond', () => { save.muet = !save.muet; son.regle(!save.muet); garde(); b.replaceWith(boutonSon()); }, ic(save.muet ? I.muet : I.son)); b.title = T(save.muet ? 'Remettre les sons' : 'Couper les sons'); b.setAttribute('aria-label', b.title); return b; };
function menu(k) {
  const etait = vue; vue = 'menu'; atelier?.ferme(); if (A.P) { retient(); A.quitte(); } if (L.e) k = L.e.k; if (k) sel = JEU[k]; sel ||= JEU[save.sel] || JEUX[0]; save.sel = sel.key; root.className = 'pl menu' + (L.code ? ' salon' : ''); root.style.setProperty('--ac', sel.ac); garde();
  if (save.fam && sel.fam !== save.fam) save.fam = ''; root.querySelector('.ui').replaceChildren(meuble(), h('section', 'fiche')); fiche(); cadre(); montre(etait !== 'menu');
}
function boite(g) { const b = btn('case boite' + (T(g.nom).length > 15 ? ' long tres' : T(g.nom).length > 12 ? ' long' : ''), () => choisit(g), embleme(g.key, table), h('b', '', g.nom)); b.dataset.k = g.key; b.style.setProperty('--b', g.ac); b.setAttribute('aria-pressed', sel === g); b.ondblclick = () => { if (!L.code && !g.r.amis) jouer(); }; return b; }
function entreAmis() {
  const inp = Object.assign(h('input'), { placeholder: T('Code'), maxLength: 8, spellcheck: false, autocomplete: 'off' }), va = () => inp.value.trim() && rejoint(inp.value.trim().toUpperCase()); inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') va(); }; inp.setAttribute('aria-label', T('Code du salon'));
  return h('div', 'amis', h('p', 'but', T('Un salon, tous les jeux, jusqu’à 8. Ouvre le tien, ou tape le code d’un ami.')), h('div', 'actes', btn('grand plein', cree, ic(I.amis), T('Ouvrir un salon')), h('div', 'code', inp, btn('grand clair petit', va, T('Rejoindre')))));
}
let occupe = false; const reseau = async f => { if (occupe) return; occupe = true; root.classList.add('attend'); try { if (!ctx.room) throw new Error(T('Mets NeoDex à jour pour jouer entre amis.')); await f(); } catch (e) { ctx.host.toast(e?.message || T('Le salon ne répond pas.'), true); } finally { occupe = false; root.classList.remove('attend'); if (vue === 'menu') menu(); } };
const cree = () => reseau(() => A.cree(sel.key, regle(sel.key))), rejoint = c => reseau(async () => { if (vue === 'jeu') menu(); await L.rejoint(c); });
function choisit(g) { if (L.code) { son.joue('libre'); if (L.hote) return A.choisit(g.key, regle(g.key)); if (L.e?.k !== g.key) { A.choisit(g.key); ctx.host.toast(T('Tu proposes : {jeu}', { jeu: T(g.nom) })); } return; } if (sel === g) return; son.joue('libre'); pose(g); }
function pose(g) { sel = g; save.sel = g.key; root.style.setProperty('--ac', g.ac); for (const b of root.querySelectorAll('.boite')) b.setAttribute('aria-pressed', b.dataset.k === g.key); fiche(); cadre(); montre(true); garde(); }
function montre(neuf) { if (!table || vue !== 'menu') return; const M = vitr(sel), V = vueDe(M, { moi: 0 }); table.pose(sel.v.decor(M.S, V)); table.poser(pieces(M, V, { m: new Map(), n: 0 }), { neuf, anime: false }); }
// une ligne de choix : Joueurs 2 3 4…
const choix = (nom, L2, v, on, fmt = String, off) => h('div', 'choix', h('span', '', nom), h('div', '', L2.map(x => { const b = btn('', () => { son.joue('libre'); on(x); }, fmt(x)); b.setAttribute('aria-pressed', x === v); b.disabled = !!off; return b; })));
function reglages(g, o, on, off, bots = true) {
  const N = nombres(g.r), salon = !!L.code; return [h('div', 'reglages', N.length > 1 && !g.r.amis ? choix(T('Joueurs'), N, salon ? A.places().n : o.n, v => on('n', v), String, off) : null, Object.entries(g.r.options || {}).map(([k, V]) => choix(T(OPT[k][0]), V.slice().sort((a, b) => a - b), o[k], v => on(k, v), OPT[k][1], off)), bots && g.key === 'reussite' && (salon || o.n > 1) ? choix(T('Ordinateur'), [0, 1, 2], o.niv, v => on('niv', v), v => T(VITESSES[v]), off) : null), bots && ELO[g.key] ? adversaires(g, o.niv, v => on('niv', v), off, salon) : null];
}
// les adversaires du plus faible au plus fort, chacun avec sa tête et son Elo
function adversaires(g, niv, on, off, salon) {
  const p = BOTS[perso(g.key, niv)]; return h('div', 'rivaux', h('p', '', h('span', '', T(salon ? 'Places libres' : 'Adversaire')), h('b', '', p), salon ? null : h('em', '', T('Ton Elo'), h('b', '', String(monElo(g.key))))),
    h('div', 'rangee', ELO[g.key].map(([e], i) => { const b = btn('rival', () => { son.joue('libre'); on(i); }, tete(BETES_BOTS[perso(g.key, i)]), h('b', '', String(e))); b.setAttribute('aria-pressed', i === niv); b.setAttribute('aria-label', BOTS[perso(g.key, i)] + ', Elo ' + e); b.disabled = !!off; return b; })));
}
const monElo = k => save.el[k]?.[0] ?? DEPART;
function fiche() {
  const F = root.querySelector('.fiche'); if (!F) return; const g = sel; if (L.code) return salon(F); const o = regle(g.key), c = save.c[g.key], local = nombres(g.r).some(n => n > 1) && g.key !== 'reussite', mode = g.r.amis ? 'amis' : save.mode === 'local' && !local ? 'ordi' : save.mode || 'ordi', on = (k, v) => { change(g.key, k, v); fiche(); cadre(); }, C = c && c.mode === mode ? c : null;
  met(F, h('h1', '', g.nom), h('div', 'carton', g.r.amis ? null : onglets('modes', [['ordi', T('Contre l’ordinateur')], ...(local ? [['local', T('Sur ce PC')]] : []), ['amis', T('Entre amis')]], mode, m => { save.mode = m; garde(); fiche(); cadre(); }),
    mode === 'amis' ? [g.r.amis ? h('p', 'but', T(g.but) + ' ' + T('De {a} à {b} joueurs, chacun sur son PC.', { a: g.r.min, b: g.r.max })) : null, entreAmis()] : [h('p', 'but', g.but), reglages(g, o, on, false, mode === 'ordi'), h('div', 'actes', C ? btn('grand', () => A.reprend(C.def, C.coups, C.mode) || (delete save.c[g.key], fiche()), T('Reprendre')) : null, btn('grand' + (C ? ' clair' : ''), jouer, T(C ? 'Nouvelle partie' : 'Jouer')))]));
}
const jouer = () => lance(save.mode === 'local' && sel.key !== 'reussite' ? 'local' : 'ordi'); function lance(mode) { const k = sel.key; save.t = (save.t || 0) + 1; A.lance(k, regle(k), mode, mode === 'local' ? 0 : save.t); }

/* ---------- le salon ---------- */
function salon(F) {
  const e = L.e, g = sel, ho = L.hote; if (!e) return met(F, h('h1', '', T('Salon')), h('p', 'but', T('Connexion au salon…')), btn('grand clair', () => { L.quitte(); menu(); }, T('Quitter'))); const { n, humains } = A.places(), ordre = (e.f?.length ? [...e.f, ...L.J.map(j => j.id)] : L.J.map(j => j.id)).filter((x, i, a) => a.indexOf(x) === i).map(i => L.J.find(j => j.id === i)).filter(Boolean);
  const chaise = (j, i) => { const sc = j && e.sc?.[j.nom], c = h('li', j ? i < humains ? '' : 'regarde' : 'vide', j ? avatar(i) : h('span', 'jeton', ic(I.ordi)), h('b', '', j ? j.nom : T(g.r.amis ? 'Place libre' : 'Ordinateur')), h('i', '', j?.veut && JEU[j.veut] ? T('veut : {jeu}', { jeu: T(JEU[j.veut].nom) }) : j && i >= humains ? T('regarde, joue ensuite') : j?.hote ? T('hôte') : ''), sc ? h('em', '', ic(I.coupe), sc[0] + ' / ' + sc[1]) : null); c.style.setProperty('--c', g.r.equipes ? ['#e2725b', '#5b9be0'][i % 2] : COUL[i % 8]); return c; };
  const copie = btn('codeG', async () => { try { await navigator.clipboard.writeText(L.code); ctx.host.toast(T('Code copié')); } catch { ctx.host.toast(L.code); } }, L.code, ic(I.copie)); copie.title = T('Copier le code');
  met(F, h('div', 'enseigne', h('h1', '', g.nom), copie), h('div', 'carton', h('p', 'but', ho ? T('Donne ce code à tes amis, ou invite-les depuis la page Amis.') : T('{nom} choisit le jeu. Clique une boîte pour en proposer un.', { nom: L.hoteJ()?.nom || '' })),
    h('ol', 'chaises' + (Math.max(n, ordre.length) > 4 ? ' serre' : ''), Array.from({ length: Math.max(n, ordre.length) }, (_, i) => chaise(ordre[i], i))), reglages(g, { ...e.o, n }, (k, v) => { change(g.key, k, v); A.choisit(g.key, regle(g.key)); }, !ho, n > humains),
    h('div', 'actes', ho && A.manque() ? h('p', 'patiente', T('Il faut être au moins {n} pour ce jeu.', { n: g.r.min })) : ho ? btn('grand', () => A.lanceSalon(), T('Lancer la partie')) : h('p', 'patiente', T('En attente de {nom}…', { nom: L.hoteJ()?.nom || '' })), ho && L.J.length > 1 ? btn('grand clair', () => A.melange(), ic(I.melange), T('Changer les places')) : null, btn('grand clair fin', () => { L.quitte(); menu(); }, ic(I.porte), T('Quitter')))));
}

/* ---------- une partie ---------- */
function ouvreJeu(suite) {
  const P = A.P, g = JEU[P.M.def.jeu]; vue = 'jeu'; sel = g; save.sel = g.key; Object.assign(G, { sel: [], choix: [], sur: '', rideau: false, demande: null, qui: -1, der: P.M.coups.at(-1)?.[1] || [], neuf: false }); if (!suite) { G.ids = { m: new Map(), n: 0 }; G.dit = null; G.aide = !g.r.amis && !save.vus.includes(g.key); if (G.aide) save.vus.push(g.key); }
  root.className = 'pl jeu' + (g.v.feuille ? ' large' : ''); root.style.setProperty('--ac', g.ac); if (!suite || !root.querySelector('.cote')) root.querySelector('.ui').replaceChildren(h('div', 'noms'), h('div', 'bulles'), h('aside', 'cote')); if (g.r.amis) atelier.ouvre(); else atelier.ferme(); rideau(); G.V = vuePartie(); panneau(); cadre(); dessine({ neuf: !suite, anime: !!suite }); if (!suite) son.joue('ouvre');
}
// à plusieurs sur le même PC, quand les mains sont cachées : on demande qui est devant l'écran
function rideau() {
  const P = A.P, g = P.M.g; root.querySelector('.rideau')?.remove(); if (P.mode !== 'local' || P.M.fin) { G.rideau = false; return; } const j = P.M.qui()[0]; if (!g.secret || j === G.qui || j == null || P.M.S.att) { G.rideau = false; if (j != null && !g.secret) G.qui = j; return; }
  G.rideau = true; root.querySelector('.ui').append(h('div', 'rideau', h('p', '', T('C’est à {nom}', { nom: P.M.def.s[j].nom })), btn('grand', () => { G.qui = j; rideau(); suis(); }, T('Je suis là'))));
}
function suis() { if (vue !== 'jeu' || !A.P) return; dessine(); panneau(); }
function apresCoup(j, m) {
  if (A.P.M.g.amis) { const { S } = A.P.M, a = S.dit?.at(-1); atelier.maj(); if (/^[tsfxu]/.test(m[0])) return; panneau(); return m[0][0] === '=' && a ? son.joue(a[2] === 1 ? 'tour' : a[2] && j === A.P.moi ? 'pose' : 'libre') : son.joue(j === -1 ? 'tour' : 'libre'); }
  const P = A.P, k = m[0], g = JEU[P.M.def.jeu]; G.sel = []; if (j === P.moi || P.mode === 'local') G.choix = []; G.der = m; if (/^d\d/.test(k)) son.joue('libre'); else if (/^!(Lanc|Relancer( les autres)?$)/.test(k) && g.fam === 'des') son.joue('de'); else if (k[0] !== '!') son.joue('pose'); G.dit = k[0] === '!' && !/^!(Lancer|Relancer$|Relancer les autres|Retourner|Manche|Main|Annuler|Finir|Continuer|Donne|Attaquer|Tout au)/.test(k) ? [j, k.slice(1), P.M.coups.length] : G.dit && P.M.coups.length - G.dit[2] < P.M.n - 1 ? G.dit : null;
  rideau(); G.neuf = true; dessine(); G.neuf = false; panneau(); retient(); if (!P.M.fin && P.mode !== 'local' && P.moi >= 0 && j !== P.moi && P.M.qui().includes(P.moi) && P.M.n > 1) son.joue('tour');
}
const primaire = L => L.map(m => m[G.sel.length]).find(k => k?.[0] === '!' && !/^!(Passer$|Se coucher|Abandonner|Annuler|Au hasard|Sortir)/.test(k));
function agit(k) {  // une clé touchée : un endroit de la table ou un bouton
  const L2 = legaux(), j = jMoi(); if (j < 0) return; const R = prefixe(L2).filter(m => m[G.sel.length] === k); if (R.length) { G.sel = [...G.sel, k]; const c = R.find(m => m.length === G.sel.length); if (c && R.length === 1) return joue(j, c); if (R.length === 1 && A.P.M.def.jeu === 'dominos') return joue(j, R[0]); son.joue('libre'); return suis(); }
  const de = G.sel.at(-1) === k; G.sel = []; if (!de && premiers(L2).has(k)) return agit(k); suis();
}
function joue(j, m) { G.sel = []; if (multi()) { if (multi().includes(m[0])) { G.choix = G.choix.includes(m[0]) ? G.choix.filter(k => k !== m[0]) : [...G.choix, m[0]]; son.joue('libre'); return suis(); } if (G.choix.length) m = [m[0], ...G.choix]; } if (!A.joue(j, m)) son.joue('non'); else if (A.P?.mode === 'salon' && !L.hote) suis(); }
function panneau() {
  const C = root.querySelector('.cote'), P = A.P; if (!C || !P) return; const { M } = P, { S, def } = M, g = JEU[def.jeu], q = M.qui(), sc = g.r.score?.(S), L2 = legaux(), R = prefixe(L2), but = [...new Set(R.map(m => m[G.sel.length]).filter(k => k[0] === '!'))], pr = primaire(R), un = UNITE[g.key] || 'points', moi = jMoi();
  const joueur = (s, j) => { const e = h('li', ((['devine', 'interdit'].includes(g.key) ? S.j === j && !M.fin : q.includes(j)) ? 'joue' : '') + (s.parti ? ' parti' : '') + (M.fin && P.votes.includes(s.id) || !M.fin && S.ok?.includes?.(j) && g.key === 'devine' ? ' pret' : ''), avatar(j, g.key === 'bousculade' && ['elephant', 'rhino'][j], s), h('b', '', s.nom), M.fin && P.mode === 'salon' && s.ia == null && !s.parti ? h('i', '', T(P.votes.includes(s.id) ? 'veut sa revanche' : 'pas encore prêt')) : G.dit?.[0] === j ? h('i', '', T(G.dit[1])) : s.parti ? h('i', '', T('absent')) : s.ia != null && ELO[g.key]?.[s.ia] ? h('i', '', 'Elo ' + ELO[g.key][s.ia][0]) : null, sc ? h('em', '', String(sc[j]), h('small', '', T(un))) : null); e.style.setProperty('--c', couleur(M, j)); return e; };
  const etat = M.fin ? null : g.r.amis && P.moi >= 0 ? atelier.etat(M, P.moi) : P.moi < 0 && P.mode === 'salon' ? T('Tu regardes cette partie') : moi >= 0 ? P.mode === 'local' ? T('À {nom} de jouer', { nom: def.s[moi].nom }) : T('À toi de jouer') : G.rideau ? '' : T('{nom} réfléchit…', { nom: def.s[q[0]]?.nom || '' }), inf = (INFOS[g.key]?.(S, G.V?.moi ?? P.moi, def.s) || []);
  const y = C.querySelector('.corps')?.scrollTop, outil = (i, t, on) => btn('outil', on, ic(i), h('span', '', t));
  met(C, h('div', 'tete', Object.assign(btn('rond', retourMenu, ic(I.retour)), { title: T('Retour') }), h('h1', '', g.nom)),
    M.fin ? null : question(P), h('div', 'corps', M.fin ? bilan() : h('p', 'etat' + (moi >= 0 ? ' moi' : ''), etat), g.v.feuille ? feuille(M, moi) : h('ol', 'joueurs' + (M.n > 5 ? ' serre' : ''), def.s.map(joueur)), prises(S, M), g.r.amis ? atelier.fil() : null, inf.length ? h('dl', '', inf.map(([a, b]) => h('div', '', h('dt', '', T(a)), h('dd', rougeSY(b) ? 'coeur' : '', typeof b === 'string' && b ? T(b) : String(b))))) : null,
      G.sel.length > 1 && !but.length && g.key === 'bousculade' ? h('p', 'but', T('Choisis où il regarde.')) : null),
    but.length ? h('div', 'gestes', but.map(k => btn('geste' + (k === pr ? ' un' : ''), () => agit(k), T(k.slice(1))))) : null,
    h('div', 'outils', P.mode === 'salon' && !g.r.amis ? h('div', 'mots', MOTS.map((t, i) => btn('mot', () => parle(i), T(t)))) : null, annulable() ? outil(I.annuler, T('Annuler'), () => A.annule() || son.joue('non')) : null, !M.fin && M.coups.length && (P.mode !== 'salon' || P.moi >= 0 && !P.votes.length) ? outil(I.refaire, T('Recommencer'), recommence) : null, h('div', 'deux', boutonSon(), btn('outil court' + (G.aide ? ' on' : ''), () => { G.aide = !G.aide; panneau(); }, T('Comment jouer'))), G.aide && !(P.votes.length || G.demande) ? h('p', 'aide', T(g.but), ' ', T(g.aide)) : null));
  if (y) C.querySelector('.corps').scrollTop = y;
}
// Échecs : les pièces prises, sous les joueurs
const prises = (S, M) => M.def.jeu !== 'echecs' || !S.ote.length ? null : h('div', 'prises', [1, 0].map(b => h('div', '', S.ote.filter(x => (x !== x.toLowerCase()) === !!b).sort().map(x => { const c = table.sprite('echec', { n: x.toLowerCase(), c: b ? '#f4ecdc' : '#4a5280' }, 1, 0, 17).c; return toile(17, 17, g => g.drawImage(c, 0, 0)); }))));
const annulable = () => { const P = A.P, g = JEU[P.M.def.jeu]; return P.mode !== 'salon' && !P.M.fin && g.fam === 'pions' && !['flotte', 'conquete'].includes(g.key) && P.M.coups.length > (P.mode === 'ordi' && P.moi ? 1 : 0); };
const refait = () => { const P = A.P, d = P.M.def; delete save.c[d.jeu]; A.lance(d.jeu, { ...d.o, n: d.s.length, niv: d.s.find(s => s.ia != null)?.ia ?? 1 }, P.mode, P.mode === 'local' ? 0 : save.t = (save.t || 0) + 1); };
// Recommencer : seul, on confirme ; entre amis, chacun doit être d'accord
const autres = P => P.M.def.s.filter(s => s.ia == null && !s.parti && s.id !== L.id).length, demande = (t, oui, f) => { G.demande = [t, oui, f]; panneau(); };
const recommence = () => { const P = A.P; if (P.mode === 'salon' && autres(P)) return A.vote(true); demande(T('Recommencer la partie depuis le début ?'), T('Recommencer'), P.mode === 'salon' ? () => A.vote(true) : refait); };
const carte = (t, ...B) => h('div', 'question', h('p', '', t), h('div', 'deux', B));
function question(P) {
  const V = P.M.fin ? [] : P.votes; if (V.length) { const t = P.M.def.s.filter(s => s.ia == null && !s.parti).length; return V.includes(L.id) || P.moi < 0 ? carte(T('Recommencer : {n} sur {t} d’accord', { n: V.length, t }), P.moi < 0 ? null : btn('geste', () => A.vote(false), T('Annuler la demande'))) : carte(T('{nom} veut recommencer la partie', { nom: P.M.def.s.find(s => s.id === V[0])?.nom || '' }), btn('geste un', () => A.vote(true), T('D’accord')), btn('geste', () => A.vote(false), T('Non'))); }
  const D = G.demande; return D && carte(D[0], btn('geste un', () => { G.demande = null; D[2](); }, D[1]), btn('geste', () => { G.demande = null; panneau(); }, T('Non')));
}
const retourMenu = () => { son.joue('libre'); if (!L.code) return menu(); const P = A.P, seul = !P || P.M.fin || !autres(P), va = () => { if (L.hote) return A.auSalon(); L.quitte(); menu(); }; if (L.hote ? seul : P && P.moi < 0) return va(); demande(T(L.hote ? 'Arrêter la partie pour tout le monde ?' : 'Quitter le salon ?'), T(L.hote ? 'Arrêter' : 'Quitter'), va); };
function parle(i) { if (Date.now() - (parle.t || 0) < 900) return; parle.t = Date.now(); A.dit('m' + i); }
function bulle(nom, k) { const t = MOTS[+String(k).slice(1)], B = root.querySelector('.bulles'); if (!t) return; if (!B) return ctx.host.toast(nom + ' : ' + T(t)); const e = h('p', '', h('b', '', nom), ' ', h('span', '', T(t))); B.append(e); while (B.children.length > 4) B.firstChild.remove(); son.joue('libre'); setTimeout(() => e.remove(), 4500); }
function bilan() {
  const P = A.P, { M } = P, w = A.gagnants(M), nul = w.length === M.n && M.n > 1, gagne = w.includes(P.moi), seul = M.n === 1, sc = M.g.score?.(M.S);
  const titre = nul ? T('Égalité') : P.mode === 'local' && !seul || M.g.amis && !gagne ? T('{nom} gagne !', { nom: w.map(j => M.def.s[j].nom).join(' + ') }) : P.moi < 0 && P.mode !== 'local' ? T('{nom} gagne !', { nom: M.def.s[w[0]].nom }) : def1(M) ? T('Bloqué') : gagne ? T(seul ? 'Terminé !' : 'Gagné !') : T('Perdu');
  return h('div', 'bilan', h('h2', '', titre), !gagne && !nul && !M.g.amis && P.moi >= 0 && P.mode !== 'local' && !def1(M) ? h('p', 'but', T('{nom} gagne.', { nom: w.map(j => M.def.s[j].nom).join(' + ') })) : null, P.cote ? h('p', 'cote-elo', T('Ton Elo'), h('b', '', String(P.cote[1])), h('i', P.cote[1] < P.cote[0] ? 'moins' : '', (P.cote[1] < P.cote[0] ? '−' : '+') + Math.abs(P.cote[1] - P.cote[0]))) : M.def.r && ELO[M.def.jeu] ? h('p', 'but', T('Un coup annulé : ton Elo ne bouge pas.')) : null, P.mode === 'salon' ? [revanche(P), L.hote ? btn('grand clair', () => A.auSalon(), T('Changer de jeu')) : null, G.demande ? question(P) : null] : [btn('grand', refait, T('Rejouer')), btn('grand clair', () => menu(), T('Autre jeu'))]);
}
// la revanche : chacun appuie quand il est prêt, et on voit qui manque
function revanche(P) {
  const V = P.votes, t = P.M.def.s.filter(s => s.ia == null && !s.parti).length; return P.moi < 0 ? h('p', 'but', T('{nom} choisit la suite…', { nom: L.hoteJ()?.nom || '' })) : V.includes(L.id) ? h('p', 'but', T('Tu es prêt. On attend les autres : {n} sur {t}.', { n: V.length, t })) : btn('grand', () => A.vote(true), T('Revanche'), V.length ? h('span', '', V.length + ' / ' + t) : null);
}
const def1 = M => M.def.jeu === 'reussite' && M.n === 1 && M.S.g == null;
// la feuille du Yams : on clique la ligne où marquer
function feuille(M, moi) {
  const S = M.S, Y = M.g, q = S.j, peut = moi === q && S.l > 0, tr = (t, F, cls) => h('tr', cls, h('th', '', t), M.def.s.map((_, j) => F(j))); const li = i => tr(T(YAMS[i][0]), j => { const v = S.f[j][i], td = h('td', (j === q ? 'ici' : '') + (S.der?.[0] === j && S.der[1] === i ? ' der' : '')); if (v >= 0) td.append(String(v)); else if (peut && j === q) td.append(btn('note', () => agit('f' + i), String(YAMS[i][1](S.d)))); return td; });
  const H = j => Y.haut(S.f[j]); return h('table', 'feuille' + (M.n > 4 ? ' serre' : ''), h('thead', '', h('tr', '', h('th', ''), M.def.s.map((s, j) => { const e = h('th', j === q && !M.fin ? 'ici' : '', M.n > 3 ? s.nom.slice(0, 3) : s.nom); e.title = s.nom; e.style.setProperty('--c', COUL[j]); return e; }))), h('tbody', '', [0, 1, 2, 3, 4, 5].map(li), tr(T('Bonus'), j => h('td', 'doux', H(j) >= 63 ? '+35' : H(j) + '/63')), [6, 7, 8, 9, 10, 11, 12].map(li), tr(T('Total'), j => h('td', '', String(Y.total(S.f[j]))), 'total')));
}
function finie() {  // le compte des victoires, une fois par partie
  const P = A.P, { M } = P, k = M.def.jeu, w = A.gagnants(M), nul = w.length === M.n && M.n > 1, g = P.mode !== 'local' && w.includes(P.moi) && !nul && !def1(M), amis = P.mode === 'salon' ? M.def.s.filter(s => s.ia == null).length : 0; if (P.mode !== 'salon' || P.moi >= 0) {
    const J = save.j[k] ||= [0, 0, 0]; J[0]++; if (g) { J[1]++; if (M.def.s.some(s => s.ia === niveaux(k) - 1)) J[2]++; } if (P.mode === 'ordi' && P.moi >= 0 && ELO[k] && !M.def.r) { const a = monElo(k), n = save.el[k]?.[1] || 0, b = cote(a, M.def.s.flatMap((s, j) => s.ia == null || M.g.equipes && j % 2 === P.moi % 2 ? [] : [[ELO[k][s.ia][0], M.fin[P.moi] > M.fin[j] ? 1 : M.fin[P.moi] === M.fin[j] ? .5 : 0]]), n); save.el[k] = [b, n + 1]; P.cote = [a, b]; } if (P.moi >= 0 && k === 'yams') save.r.yams = Math.max(save.r.yams || 0, M.g.score(M.S)[P.moi]); if (amis > 1) { save.a++; if (g) save.ag++; save.t2 = Math.max(save.t2 || 0, amis); save.ja[k] = 1; }
    if (ctx.games) { const s = { ...save, t: save.t2 || 0 }; for (const [id, , , f] of SUCCES) if (!save.su.includes(id) && f(s)) { save.su.push(id); ctx.games.unlock(id).catch(() => {}); } ctx.games.record('victoires', JEUX.reduce((a, x) => a + (save.j[x.key]?.[1] || 0), 0)).catch(() => {}); if (save.ag) ctx.games.record('amis', save.ag).catch(() => {}); } }
  delete save.c[k]; garde(); setTimeout(() => { if (A.P === P) { panneau(); if (g || P.mode === 'local') { table.fete(); son.joue('gagne'); } else son.joue(nul ? 'libre' : 'faute'); } }, 700);
}

/* ---------- la souris et le clavier ---------- */
function vise(e) {  // la clé jouable sous la souris : la première pièce touchée, sinon l'endroit le plus proche
  const Z = legaux(); if (!Z.length) return ''; const S1 = new Set(prefixe(Z).map(m => m[G.sel.length])), F = premiers(Z), K = table.touche(e); for (const k of K) if (S1.has(k) || F.has(k)) return k; const V = G.V, D = JEU[A.P.M.def.jeu].v; if (K.includes('de')) { const p = primaire(prefixe(Z)); if (p) return p; }
  let b = '', d = 1e9; if (D.ou) for (const k of new Set([...S1, ...F])) { if (k[0] === '!') continue; const o = D.ou(A.P.M.S, k, V); if (!o) continue; const q = table.point(e), x = Math.hypot(q[0] - o[0], q[1] - o[1]); if (Math.abs(q[0] - o[0]) < (o[3] || .5) && Math.abs(q[1] - o[1]) < (o[4] / 2 || o[3] || .5) && x < d) { d = x; b = k; } } return b;
}
function gestes() {
  let bas = null, raf = 0; const libre = () => { if (bas?.tire) { bas = null; suis(); } bas = null; };
  canvas.addEventListener('contextmenu', e => { e.preventDefault(); if (G.sel.length) { G.sel = []; suis(); } });
  canvas.addEventListener('pointerdown', e => { if (vue !== 'jeu' || e.button || !A.P) return; const k = vise(e); if (!k) { if (G.sel.length) { G.sel = []; suis(); } return; } const Z = legaux(), S1 = new Set(prefixe(Z).map(m => m[G.sel.length])), neuf = k[0] !== '!' && (!G.sel.length || !S1.has(k)) && G.sel.at(-1) !== k && Z.some(m => m[0] === k && m.length > 1), D = JEU[A.P.M.def.jeu].v; if (neuf) { G.sel = [k]; son.joue('libre'); suis(); } bas = { k, neuf, x: e.clientX, y: e.clientY, p: table.point(e), tient: multi()?.includes(k) || G.sel.length === 1 && G.sel[0] === k ? D.avec?.(A.P.M.S, k, G.V) || [k] : null }; try { canvas.setPointerCapture(e.pointerId); } catch {} });
  canvas.addEventListener('pointermove', e => { if (vue !== 'jeu' || !A.P) return; if (bas) { if (bas.tient && !G.sel.length && !multi()) bas.tient = null; if (bas.tient && (bas.tire || Math.hypot(e.clientX - bas.x, e.clientY - bas.y) > 7)) { bas.tire = true; canvas.style.cursor = 'grabbing'; const p = table.point(e); if (p && bas.p) table.porte(bas.tient, p[0] - bas.p[0], p[1] - bas.p[1]); } return; }
    cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (vue !== 'jeu' || !A.P || bas) return; const k = vise(e); canvas.style.cursor = k ? 'pointer' : 'default'; if (k !== G.sur) { G.sur = k; if (['go', 'gomoku', 'hex', 'puissance4', 'couloirs', 'quartier'].includes(A.P.M.def.jeu)) dessine(); } }); });
  canvas.addEventListener('pointerup', e => { const b = bas; bas = null; if (!b || vue !== 'jeu' || !A.P) return; canvas.style.cursor = 'default'; if (b.tire) { if (multi() && !G.choix.includes(b.k)) G.choix = [...G.choix, b.k]; const Z = prefixe(legaux()), S1 = new Set(Z.map(m => m[G.sel.length])); let k = table.touche(e).find(k => S1.has(k)); if (!k) { const v = vise(e); k = S1.has(v) ? v : ''; } if (k && k !== b.k) return agit(k); if (k !== b.k) G.sel = []; return suis(); } if (!b.neuf) agit(b.k); });
  canvas.addEventListener('pointercancel', libre);
  canvas.addEventListener('dblclick', () => { if (vue !== 'jeu' || A.P?.M.def.jeu !== 'reussite') return; const Z = legaux(), k = G.der2 || G.sel[0], m = k && Z.find(m => m[0] === k && m[1]?.[0] === 'f'); if (m) joue(jMoi(), m); });
  ctx.view.ownerDocument.addEventListener('keydown', e => {
    if (!root.isConnected || e.altKey || e.metaKey || e.target.tagName === 'INPUT') return; if (e.key === 'Escape') { if (vue === 'jeu') { e.preventDefault(); if (G.demande) { G.demande = null; panneau(); } else if (G.sel.length) { G.sel = []; suis(); } else retourMenu(); } return; } if (e.ctrlKey) { if (/^z$/i.test(e.key) && vue === 'jeu' && A.P?.M.g.amis) { if (atelier.annule()) e.preventDefault(); return; } if (/^z$/i.test(e.key) && vue === 'jeu' && annulable()) { e.preventDefault(); A.annule(); } return; }
    if (vue === 'menu') { const d = { ArrowUp: -6, ArrowDown: 6, ArrowLeft: -1, ArrowRight: 1 }[e.key], V = visibles(), i = V.indexOf(sel) + d; if (d && !L.code) { e.preventDefault(); if (V[i]) choisit(V[i]); root.querySelector('.boite[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' }); } return; }
    if ((e.key === ' ' || e.key === 'Enter') && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (A.P.M.fin) return root.querySelector('.bilan .grand')?.click(); const k = primaire(prefixe(legaux())); if (k) agit(k); }
  });
}

/* ---------- le départ ---------- */
export default async function start(c) {
  ctx = c; T = (s, v) => ctx.t(s, v); EN = document.documentElement.lang === 'en'; setFiles(ctx.files); ctx.host.addStyle(`@font-face{font-family:'ct-texte';src:url(${police}) format('woff2');font-weight:100 900}` + css);
  canvas = h('canvas', 'table'); canvas.tabIndex = -1; root = h('div', 'pl menu', canvas, h('div', 'ui', h('p', 'attente', T('La table se prépare…')))); ctx.view.replaceChildren(root);
  const s = await ctx.folder.read('neotable').catch(() => null); save = { v: 1, j: {}, o: {}, c: {}, vus: [], su: [], r: {}, a: 0, ag: 0, t2: 0, ja: {}, el: {}, t: 0, sel: '', fam: '', mode: 'ordi', muet: false, ...(s && typeof s === 'object' ? s : {}) }; son.regle(!save.muet);
  const W = new Worker(URL.createObjectURL(new Blob([ordi], { type: 'text/javascript' }))), att = new Map(); let id = 0; W.onmessage = ({ data: d }) => { att.get(d.id)?.(d.m); att.delete(d.id); };
  const calcule = (M, j, niv) => new Promise(ok => { att.set(++id, ok); W.postMessage({ id, k: M.def.jeu, S: M.S, j, niv, r: Math.random() * 2 ** 32 >>> 0 }); });
  A = creerSeance({ ctx, T, nom: monNom, calcule, H: { change(neuf) { if (neuf) son.joue('tour'); if (vue === 'menu') { if (L.e && sel.key !== L.e.k) return pose(JEU[L.e.k]); fiche(); cadre(); } else suis(); }, coup: apresCoup, ouvre: ouvreJeu, fini: finie, menu: () => menu(), message: t => ctx.host.toast(t), dit: bulle } }); L = A.L;
  try { await document.fonts.load('40px ct-texte', '0A').catch(() => {}); table = await creerTable(canvas, { lettres: EN ? 'JQKA' : 'VDRA' }); }
  catch (e) { console.error(e); root.querySelector('.ui').replaceChildren(h('p', 'attente', T('Les dessins n’ont pas pu être chargés.'))); return; }
  atelier = creerAtelier({ root, h, btn, ic, I, T, EN, A, avatar, message: t => ctx.host.toast(t) }); gestes(); menu(); let q = 0; new ResizeObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(cadre); }).observe(root);
  // invité depuis la page Amis : on entre tout de suite
  const invite = async () => { const c = await ctx.room?.invitation?.(); if (c) rejoint(c); }; invite(); ctx.onOpen?.(invite);
  const fin = setInterval(() => { if (root.isConnected) return; clearInterval(fin); atelier.ferme(); retient(); garde(); A.stop(); if (L.code) L.quitte(); W.terminate(); table.fermer(); }, 1000);
  root.__pl = { A, L, G, get table() { return table; }, get vue() { return vue; }, save: () => save, menu, pose: k => pose(JEU[k]), lance: (k, o, mode = 'ordi') => { sel = JEU[k]; save.o[k] = { ...regle(k), ...o }; lance(mode); }, JEUX, agit, legaux, suis, panneau, pieces, vueDe, vitr, cree, rejoint, creerTable, rivaux, ELO };
}
