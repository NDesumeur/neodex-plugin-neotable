// Dessine et devine, Téléphone dessiné : entre amis seulement. Un dessin est une liste de traits en texte, donc il voyage et se rejoue comme n'importe quel coup.
import { suite, mel, ent } from './outils.js';
import { MOTS, PHRASES } from '../mots.js';
export const LA = 120, HA = 80, COULEURS = ['#fffaf0', '#2b2233', '#8a8496', '#d8433a', '#f08a32', '#f6cf4a', '#7cc05a', '#2f7d4f', '#7fd3e6', '#3a78d6', '#35408f', '#9a5fd0', '#f09ac0', '#f3c79b', '#a5683e', '#5e3527'], TAILLES = [1, 3, 6, 11];
const MAXI = 45000, hex = '0123456789abcdef', C0 = 161, code = v => String.fromCharCode(C0 + v), val = (s, i) => s.charCodeAt(i) - C0;
// un trait : 't' (nouveau) ou 's' (suite), la couleur, la taille, puis les points ; 'f' remplit une zone ; 'x' efface tout ; 'u' annule
export const trait = (neuf, c, z, P) => (neuf ? 't' : 's') + hex[c] + z + P.map(([x, y]) => code(x) + code(y)).join(''), remplit = (c, x, y) => 'f' + hex[c] + '0' + code(x) + code(y);
export function traitOk(e) { if (e === 'x' || e === 'u') return true; if (typeof e !== 'string' || !/^[tsf][0-9a-f][0-3]/.test(e) || e.length < 5 || e.length > 5000 || e.length % 2 === 0 || e[0] === 'f' && e.length !== 5) return false; for (let i = 3; i < e.length; i += 2) { const x = val(e, i), y = val(e, i + 1); if (!(x >= 0 && x < LA && y >= 0 && y < HA)) return false; } return true; }
const ajoute = (D, e) => { if (e !== 'u') return D.push(e); while (D.length && D.pop()[0] === 's'); };
export const points = e => { const P = []; for (let i = 3; i < e.length; i += 2) P.push([val(e, i), val(e, i + 1)]); return P; };
const rond = (px, c, z, x, y) => { const d = TAILLES[z], r = (d - 1) / 2, k = d > 3 ? r * r + r * .6 : 9; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const u = Math.round(x + a), v = Math.round(y + b); if (a * a + b * b <= k && u >= 0 && v >= 0 && u < LA && v < HA) px[v * LA + u] = c; } };
export function segment(px, c, z, [x, y], [X, Y]) { const n = Math.max(Math.abs(X - x), Math.abs(Y - y), 1); for (let i = 0; i <= n; i++) rond(px, c, z, Math.round(x + (X - x) * i / n), Math.round(y + (Y - y) * i / n)); }
export function pose(px, e) {
  if (e === 'x') return px.fill(0); const c = hex.indexOf(e[1]), z = +e[2], P = points(e); if (e[0] !== 'f') { segment(px, c, z, P[0], P[0]); for (let i = 1; i < P.length; i++) segment(px, c, z, P[i - 1], P[i]); return; }
  const a = P[0][1] * LA + P[0][0], v = px[a], F = [a]; if (v === c) return; px[a] = c; while (F.length) { const i = F.pop(), x = i % LA; for (const j of [x && i - 1, x < LA - 1 && i + 1, i - LA, i + LA]) if (j !== false && (j || i === 1 || i === LA) && px[j] === v) { px[j] = c; F.push(j); } }
}
export const image = D => { const px = new Uint8Array(LA * HA); for (const e of D) pose(px, e); return px; };

/* ---------- les mots ---------- */
export const propre = t => String(t).toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^\s*(les?|la|une?|des|the|an?)\s+|^\s*l['’]/, '').replace(/[^a-z0-9]/g, '').replace(/(.{3})[sx]$/, '$1');
const ecart = (a, b) => { if (Math.abs(a.length - b.length) > 1) return 9; let L = suite(b.length + 1); for (let i = 1; i <= a.length; i++) { const M = [i]; for (let j = 1; j <= b.length; j++) M[j] = Math.min(L[j] + 1, M[j - 1] + 1, L[j - 1] + (a[i - 1] !== b[j - 1])); L = M; } return L[b.length]; };
export const compare = (L, t) => { const p = propre(t); let k = 0; for (const x of L) { const q = propre(x); if (p && p === q) return 1; if (q.length > 3 && ecart(p, q) === 1) k = 2; } return k; }, juge = (m, t) => compare(MOTS[m], t);
export const texteOk = (m, n = 80) => typeof m === 'string' && m[0] === '=' && m.length > 1 && m.length <= n + 1 && !!m.slice(1).trim(), la = (S, j) => !S.abs.includes(j);
export const absence = (S, k) => { const j = +k.slice(1); S.abs = S.abs.filter(i => i !== j); if (k[0] === '-') S.abs.push(j); };
// un envoi de dessin : plusieurs traits d'un coup, pour ne pas inonder le serveur
const traitsOk = (m, D) => m.length <= 40 && m.every(traitOk) && taille(D) + taille(m) < MAXI;
const taille = D => D.reduce((a, e) => a + e.length, 0);
export const presence = (S, j, k) => j === -1 && /^[-+]\d$/.test(k) && +k[1] < S.n;

export const Devine = {
  key: 'devine', min: 2, max: 8, amis: true, places: suite(7).map(i => i + 2), options: { temps: [80, 60, 120], manches: [2, 1, 3] },
  init(n, r, o) { const S = { n, temps: o.temps || 80, tot: n * (o.manches || 2), t: -1, j: 0, e: 'mot', ch: [], mot: -1, D: [], ok: [], p: Array(n).fill(0), g: [], dit: [], abs: [], sac: mel(r, suite(MOTS.length)).slice(0, 3 * n * 3), fin: 0 }; this.tour(S); return S; },
  tour(S) { do { S.t++; } while (S.t < S.tot && !la(S, S.t % S.n)); if (S.t >= S.tot) { S.fin = 1; return; } S.j = S.t % S.n; Object.assign(S, { e: 'mot', ch: S.sac.slice(S.t * 3, S.t * 3 + 3), mot: -1, D: [], ok: [], g: Array(S.n).fill(0) }); },
  qui: S => S.e === 'mot' ? [S.j] : S.e === 'dessin' ? suite(S.n).filter(j => la(S, j) && !S.ok.includes(j)) : [], coups: () => [],
  // l'heure : [un nom par étape, sa durée, le coup que l'hôte joue quand elle est passée]
  horloge: S => S.fin ? null : S.e === 'mot' ? [S.t + 'm', 15000, 'm0'] : S.e === 'dessin' ? [S.t + 'd', S.temps * 1000, '!Temps'] : [S.t + 'v', 6000, '!Temps'],
  permis(S, j, m) { const k = m[0]; if (typeof k !== 'string') return false; if (S.e === 'dessin' && j === S.j) return traitsOk(m, S.D); if (m.length !== 1) return false; if (presence(S, j, k)) return true; if (j === -1) return k === (S.e === 'mot' ? 'm0' : '!Temps'); if (!this.qui(S).includes(j)) return false; if (S.e === 'mot') return /^m[0-2]$/.test(k); return texteOk(k, 40); },
  joue(S, m, j) {
    const [k] = m; if (j === -1 && /^[-+]/.test(k)) { absence(S, k); if (S.e !== 'vu' && !la(S, S.j)) return S.e === 'mot' ? this.tour(S) : this.voir(S); if (S.e === 'dessin') this.compte(S); return; }
    if (S.e === 'mot') { S.mot = S.ch[+k[1]]; S.e = 'dessin'; return; } if (k === '!Temps') return S.e === 'vu' ? this.tour(S) : this.voir(S); if (j === S.j) return m.forEach(e => ajoute(S.D, e));
    const q = juge(S.mot, k.slice(1)); S.dit.push([j, q === 1 ? '' : k.slice(1).trim(), q]); if (S.dit.length > 40) S.dit.shift(); if (q === 1) { S.g[j] = Math.max(4, 10 - 2 * S.ok.length); S.ok.push(j); this.compte(S); }
  },
  compte(S) { const A = suite(S.n).filter(j => j !== S.j && la(S, j)); if (A.every(j => S.ok.includes(j))) this.voir(S); },
  voir(S) { if (S.ok.length) S.g[S.j] = Math.min(12, 3 + 3 * S.ok.length); S.g.forEach((x, i) => { S.p[i] += x; }); S.e = 'vu'; },
  fin: S => S.fin ? S.p : null, score: S => S.p,
};

// chacun commence un carnet ; à l'étape k, le joueur j tient le carnet j - k : une phrase, un dessin, une phrase…
export const Telephone = {
  key: 'telephone', min: 3, max: 8, amis: true, places: suite(6).map(i => i + 3), options: { temps: [90, 60, 150] },
  init(n, r, o) { return { n, temps: o.temps || 90, e: 'page', k: 0, L: suite(n).map(() => [{ t: '' }]), f: [], id: suite(n).map(() => ent(r, 0, PHRASES.length - 1)), c: 0, v: suite(n).map(() => suite(n).map(() => [])), p: Array(n).fill(0), abs: [], fin: 0 }; },
  carnet: (S, j) => (j - S.k % S.n + S.n) % S.n, auteur: (S, c, k) => (c + k) % S.n, dessin: k => k % 2 === 1,
  qui: S => S.e === 'page' ? suite(S.n).filter(j => la(S, j) && !S.f.includes(j)) : suite(S.n).filter(j => la(S, j)), coups: () => [],
  horloge(S) { return S.fin ? null : S.e === 'page' ? ['p' + S.k, (this.dessin(S.k) ? S.temps : S.k ? 45 : 60) * 1000, '!Temps'] : ['a' + S.c + '.' + S.k, 25000, '!Suivant']; },
  permis(S, j, m) { const k = m[0]; if (typeof k !== 'string') return false; if (S.e === 'page' && this.dessin(S.k) && j >= 0 && k !== '!Fini') return this.qui(S).includes(j) && traitsOk(m, S.L[this.carnet(S, j)][S.k].D); if (m.length !== 1) return false; if (presence(S, j, k)) return true; if (j === -1) return k === (S.e === 'page' ? '!Temps' : '!Suivant'); if (!this.qui(S).includes(j)) return false; if (S.e === 'album') return k === '♥' ? this.auteur(S, S.c, S.k) !== j : k === '!Suivant' && j === S.c; if (!this.dessin(S.k)) return texteOk(k); return true; },
  joue(S, m, j) {
    const [k] = m; if (j === -1 && /^[-+]/.test(k)) { absence(S, k); if (S.e === 'page') this.suite(S); return; }
    if (S.e === 'album') { if (k === '♥') { const V = S.v[S.c][S.k], a = this.auteur(S, S.c, S.k), i = V.indexOf(j); if (i < 0) { V.push(j); S.p[a]++; } else { V.splice(i, 1); S.p[a]--; } return; } if (++S.k >= S.n) { S.k = 0; if (++S.c >= S.n) { S.c = S.n - 1; S.k = S.n - 1; S.fin = 1; } } return; }
    if (k === '!Temps') { S.f = suite(S.n); return this.suite(S); } const G = S.L[this.carnet(S, j)][S.k]; if (this.dessin(S.k) && k !== '!Fini') return m.forEach(e => ajoute(G.D, e)); if (k !== '!Fini') G.t = k.slice(1).trim(); S.f.push(j); this.suite(S);
  },
  suite(S) { if (this.qui(S).length) return; S.L.forEach((L, c) => { const G = L[S.k]; if (!S.k && !G.t) G.t = '#' + S.id[c]; }); S.f = []; if (++S.k >= S.n) { S.e = 'album'; S.k = 0; S.c = 0; return; } S.L.forEach(L => L.push(this.dessin(S.k) ? { D: [] } : { t: '' })); },
  fin: S => S.fin ? S.p : null, score: S => S.e === 'album' ? S.p : null,
};
