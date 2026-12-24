// Le mot interdit, L'intrus : entre amis seulement, tout se passe à l'écrit.
import { suite, mel, ent } from './outils.js';
import { CARTES, PAIRES } from '../cartes-mots.js';
import { propre, compare, texteOk, la, absence, presence } from './dessin.js';
// un verbe en -er se reconnaît conjugué, un nom au pluriel ou allongé d'une ou deux lettres
const FIN = /^(e|er|ez|ent|ee|ant|on|a|ai|ait|aient|era|erai|erait|eront|eant|eait|eaient|eon)$/, ANG = /^(.?ing|.?ed|.?er)$/;
const long = (a, b, F) => b.length > 3 && a.startsWith(b) && F.test(a.slice(b.length)), famille = (a, b) => a === b || Math.min(a.length, b.length) > 3 && Math.abs(a.length - b.length) < 3 && (a.startsWith(b) || b.startsWith(a)) || long(a, b, ANG) || b.endsWith('er') && long(a, b.slice(0, -2), FIN), mots = t => t.split(/[^\p{L}\p{N}]+/u).map(propre).filter(Boolean);
// le premier mot de la liste écrit dans le texte, même au pluriel, conjugué ou épelé « c h a t »
export const touche = (L, t) => { const M = mots(String(t)), e = String(t).match(/(?<!\p{L})(?:\p{L}[^\p{L}]+){2,}\p{L}(?!\p{L})/gu) || []; M.push(...e.map(x => propre(x.replace(/[^\p{L}]/gu, '')))); return L.find(x => { const Q = mots(x).filter(q => q.length > 2); return Q.length && Q.every(q => M.some(m => famille(m, q))); }) || ''; };
export const manquants = S => suite(S.n).filter(j => la(S, j));

// chacun son tour fait deviner le plus de mots possible, avec des indices écrits
export const Interdit = {
  key: 'interdit', min: 3, max: 8, amis: true, places: suite(6).map(i => i + 3), options: { temps: [75, 60, 90], manches: [2, 1, 3] },
  init(n, r, o) { const S = { n, temps: o.temps || 75, tot: n * (o.manches || 2), t: -1, j: 0, e: 'pret', i: 0, pas: 3, ind: [], dit: [], tas: [], p: Array(n).fill(0), g: [], abs: [], sac: mel(r, suite(CARTES.length)), fin: 0 }; this.tour(S); return S; },
  tour(S) { do { S.t++; } while (S.t < S.tot && !la(S, S.t % S.n)); if (S.t >= S.tot) { S.fin = 1; return; } Object.assign(S, { j: S.t % S.n, e: 'pret', pas: 3, ind: [], dit: [], tas: [], g: Array(S.n).fill(0) }); },
  carte: S => S.sac[S.i % S.sac.length],
  qui: S => S.e === 'pret' ? [S.j] : S.e === 'tour' ? manquants(S) : [], coups: () => [],
  horloge: S => S.fin ? null : S.e === 'pret' ? [S.t + 'p', 15000, '!Go'] : S.e === 'tour' ? [S.t + 't', S.temps * 1000, '!Temps'] : [S.t + 'v', 9000, '!Temps'],
  permis(S, j, m) { const k = m[0]; if (typeof k !== 'string' || m.length !== 1) return false; if (presence(S, j, k)) return true; if (j === -1) return k === (S.e === 'pret' ? '!Go' : '!Temps'); if (!this.qui(S).includes(j)) return false; if (S.e === 'pret') return k === '!Go'; return j !== S.j ? texteOk(k, 40) : k === '!Passer' ? S.pas > 0 : /^<[01]/.test(k) && texteOk('=' + k.slice(2), 60); },
  // la carte est jouée : trouvée par quelqu'un (1), passée (2) ou grillée par un mot interdit (3)
  range(S, q, j, t = '') { S.tas.push([this.carte(S), q, j]); this.note(S, [j, t, q, this.carte(S)]); S.i++; S.ind = []; },
  note(S, x) { S.dit.push(x); if (S.dit.length > 30) S.dit.shift(); },
  joue(S, m, j) {
    const [k] = m; if (j === -1 && /^[-+]/.test(k)) { absence(S, k); if (S.e !== 'vu' && !la(S, S.j)) S.e === 'pret' ? this.tour(S) : this.voir(S); return; }
    if (k === '!Go') { S.e = 'tour'; return; } if (k === '!Temps') return S.e === 'vu' ? this.tour(S) : this.voir(S); if (k === '!Passer') { S.pas--; return this.range(S, 2, j); }
    const C = CARTES[this.carte(S)]; if (j === S.j) { const t = k.slice(2).trim(), x = touche([C[0][0], C[1][0], ...C[+k[1]][1]], t); if (x) { S.g[j] = Math.max(0, S.g[j] - 1); return this.range(S, 3, j, x); } S.ind.push(t); if (S.ind.length > 12) S.ind.shift(); return; }
    const t = k.slice(1).trim(), q = compare(C.map(c => c[0]), t); if (q === 1) { S.g[j]++; S.g[S.j]++; return this.range(S, 1, j); } this.note(S, [j, t, q ? 4 : 0]);
  },
  voir(S) { S.g.forEach((x, i) => { S.p[i] += x; }); S.e = 'vu'; },
  fin: S => S.fin ? S.p : null, score: S => S.e === 'tour' ? S.p.map((x, i) => x + S.g[i]) : S.p,
};

// tout le monde a le même mot, sauf un joueur ; personne ne sait qui, même pas lui
export const Intrus = {
  key: 'intrus', min: 3, max: 8, amis: true, places: suite(6).map(i => i + 3), options: { manches: [4, 2, 6], tours: [2, 1, 3], temps: [45, 30, 60] },
  init(n, r, o) { const tot = o.manches || 4, S = { n, tot, tours: o.tours || 2, temps: o.temps || 45, t: -1, tir: mel(r, suite(PAIRES.length)).slice(0, tot).map(p => [p, ent(r, 0, 1), ent(r, 0, n - 1)]), x: 0, e: 'indice', k: 0, ind: [], f: [], v: [], g: [], mot: '', ok: 0, pris: 0, p: Array(n).fill(0), abs: [], fin: 0 }; this.manche(S); return S; },
  manche(S) { if (++S.t >= S.tot) { S.t = S.tot - 1; S.fin = 1; return; } S.x = S.tir[S.t][2]; for (let i = 0; i < S.n && !la(S, S.x); i++) S.x = (S.x + 1) % S.n; Object.assign(S, { e: 'indice', k: 0, ind: suite(S.n).map(() => []), f: [], v: Array(S.n).fill(-1), g: Array(S.n).fill(0), mot: '', ok: 0, pris: 0 }); },
  // le mot d'un joueur, dans les deux langues
  mot: (S, j) => { const [p, s] = S.tir[S.t]; return PAIRES[p].map(L => L[j === S.x ? 1 - s : s]); },
  qui: S => S.e === 'chance' ? [S.x] : S.e === 'vu' ? [] : manquants(S).filter(j => !S.f.includes(j)), coups: () => [],
  horloge: S => S.fin ? null : S.e === 'indice' ? [S.t + 'i' + S.k, S.temps * 1000, '!Temps'] : S.e === 'vote' ? [S.t + 'v', 60000, '!Temps'] : S.e === 'chance' ? [S.t + 'c', 25000, '!Temps'] : [S.t + 'r', 12000, '!Temps'],
  permis(S, j, m) { const k = m[0]; if (typeof k !== 'string' || m.length !== 1) return false; if (presence(S, j, k)) return true; if (j === -1) return k === '!Temps'; if (!this.qui(S).includes(j)) return false; if (S.e === 'vote') return /^v\d$/.test(k) && +k[1] !== j && +k[1] < S.n && la(S, +k[1]); return texteOk(k, 30) && (S.e === 'chance' || !touche(this.mot(S, j), k.slice(1))); },
  joue(S, m, j) {
    const [k] = m; if (j === -1 && /^[-+]/.test(k)) { absence(S, k); if (S.e === 'vu') return; if (!la(S, S.x)) return S.e === 'chance' ? this.voir(S) : this.manche(S); return this.suite(S); }
    if (k === '!Temps') { if (S.e === 'vu') return this.manche(S); if (S.e === 'chance') return this.voir(S); S.f = suite(S.n); return this.suite(S); }
    if (S.e === 'chance') { S.mot = k.slice(1).trim(); S.ok = compare(this.mot(S, (S.x + 1) % S.n), S.mot) ? 1 : 0; return this.voir(S); }
    if (S.e === 'vote') S.v[j] = +k[1]; else S.ind[j][S.k] = k.slice(1).trim(); S.f.push(j); this.suite(S);
  },
  suite(S) {
    if (S.e === 'chance' || manquants(S).some(j => !S.f.includes(j))) return; S.f = []; if (S.e === 'indice') { S.ind.forEach(L => { for (let i = 0; i <= S.k; i++) L[i] ??= ''; }); if (++S.k >= S.tours) S.e = 'vote'; return; }
    const N = suite(S.n).map(i => S.v.filter(x => x === i).length), h = Math.max(...N); S.pris = h > 0 && N[S.x] === h && N.filter(x => x === h).length === 1 ? 1 : 0; if (S.pris) S.e = 'chance'; else this.voir(S);
  },
  voir(S) { S.v.forEach((x, j) => { if (x === S.x) S.g[j] += 2; }); S.g[S.x] = S.pris ? S.ok * 2 : 3; S.g.forEach((x, i) => { S.p[i] += x; }); S.e = 'vu'; },
  fin: S => S.fin ? S.p : null, score: S => S.p,
};
