// les jeux de pions : seulement les règles et la valeur d'une position. Un coup est une liste de clés : les endroits à toucher dans l'ordre
// (« c12 »), et ce qui commence par « ! » est un bouton du panneau. init(n, r, o), coups(S, j), joue(S, m, j, r), fin(S) -> points de chaque place
import { chessCore, damesCore, buStart, buMoves, buApply, buThink, buStep } from './moteurs.js';
import { suite, ent, mel, suivant, cl, tire } from './outils.js';
const C = chessCore(), D = damesCore(), N = k => +k.slice(1);
const gagne = (S, j) => suite(S.n).map(i => i === j ? 1 : 0), nul = S => suite(S.n).map(() => .5);

/* ---------- Échecs ---------- */
const PROMO = { Q: '!Dame', R: '!Tour', B: '!Fou', N: '!Cavalier' }, legal = S => S.leg ??= C.legal(S.s);
export const Echecs = {
  key: 'echecs', min: 2, max: 2, init: () => ({ n: 2, j: 0, s: C.start(), hist: [], ote: [] }),
  coups: S => C.legal(S.s).map(m => ['c' + m.f, 'c' + m.t, ...(m.p ? [PROMO[m.p.toUpperCase()]] : [])]),
  joue(S, k) { const m = C.legal(S.s).find(m => m.f === N(k[0]) && m.t === N(k[1]) && (!m.p || PROMO[m.p.toUpperCase()] === k[2])); S.hist.push(C.key(S.s)); if (m.cap !== '.') S.ote.push(m.cap); S.s = C.make(S.s, m); if (!S.s.h) S.hist = []; S.j = S.s.w ? 0 : 1; },
  fin(S) { if (!C.legal(S.s).length) return C.inCheck(S.s) ? gagne(S, 1 - S.j) : nul(S); const k = C.key(S.s), r = S.s.b.filter(x => x !== '.' && x !== 'k' && x !== 'K').join('').toLowerCase(); return S.s.h >= 100 || S.hist.filter(x => x === k).length >= 2 || r === '' || r === 'n' || r === 'b' ? nul(S) : null; },
  echec: S => C.inCheck(S.s) ? S.s.b.indexOf(S.s.w ? 'K' : 'k') : -1,
  ia(S, j, niv) { const m = C.think({ s: S.s, hist: S.hist.slice(), level: niv }); return ['c' + m.f, 'c' + m.t, ...(m.p ? [PROMO[m.p.toUpperCase()]] : [])]; },
};

/* ---------- Dames (10 × 10, règles internationales) ---------- */
export const Dames = {
  key: 'dames', min: 2, max: 2, init: () => ({ n: 2, j: 0, s: D.start(), hist: [] }), coups: S => D.moves(S.s).map(m => m.path.map(i => 'c' + i)),
  joue(S, k) { const p = k.join(), m = D.moves(S.s).find(m => m.path.map(i => 'c' + i).join() === p); S.hist.push(D.key(S.s)); if (m.caps.length) S.hist = []; S.pris = m.caps; S.s = D.make(S.s, m); S.j = S.s.w ? 0 : 1; },
  fin(S) { return !D.moves(S.s).length ? gagne(S, 1 - S.j) : S.s.k >= 50 || S.hist.filter(x => x === D.key(S.s)).length >= 2 ? nul(S) : null; },
  ia: (S, j, niv) => D.think({ s: S.s, hist: S.hist.slice(), level: niv }).path.map(i => 'c' + i),
};

/* ---------- Reversi ---------- */
const R8 = suite(64).map(i => [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].map(([a, b]) => { const L = []; for (let x = i % 8 + a, y = (i >> 3) + b; x >= 0 && y >= 0 && x < 8 && y < 8; x += a, y += b) L.push(y * 8 + x); return L; }).filter(L => L.length > 1));
const prend = (b, i, j) => { if (b[i] >= 0) return []; const T = []; for (const L of R8[i]) { let k = 0; while (k < L.length && b[L[k]] === 1 - j) k++; if (k && k < L.length && b[L[k]] === j) T.push(...L.slice(0, k)); } return T; };
const POIDS = [100, -20, 10, 5, 5, 10, -20, 100, -20, -50, -2, -2, -2, -2, -50, -20, 10, -2, 1, 1, 1, 1, -2, 10, 5, -2, 1, 0, 0, 1, -2, 5]; const PR = [...POIDS, ...[3, 2, 1, 0].flatMap(l => POIDS.slice(l * 8, l * 8 + 8))];
export const Reversi = {
  key: 'reversi', min: 2, max: 2, init() { const b = Array(64).fill(-1); b[27] = b[36] = 1; b[28] = b[35] = 0; return { n: 2, j: 0, b, p: 0, t: [] }; },
  libres: (b, j) => suite(64).filter(i => b[i] < 0 && prend(b, i, j).length),
  coups(S, j) { const L = this.libres(S.b, j); return L.length ? L.map(i => ['c' + i]) : [['!Passer']]; },
  joue(S, [k], j) { S.t = []; if (k === '!Passer') S.p++; else { S.p = 0; const i = N(k); S.t = prend(S.b, i, j); S.b[i] = j; for (const x of S.t) S.b[x] = j; } S.j = 1 - j; },
  fin(S) { if (S.p < 2 && S.b.includes(-1)) return null; const a = S.b.filter(x => x === 0).length, b = S.b.filter(x => x === 1).length; return a === b ? nul(S) : [a > b ? 1 : 0, b > a ? 1 : 0]; }, score: S => [0, 1].map(j => S.b.filter(x => x === j).length),
  val(S, j) { const l = S.b.filter(x => x < 0).length; let v = 0; for (let i = 0; i < 64; i++) if (S.b[i] >= 0) v += (S.b[i] === j ? 1 : -1) * (l < 10 ? 10 : PR[i]); return v + (this.libres(S.b, j).length - this.libres(S.b, 1 - j).length) * 6; }, prof: [1, 3, 9],
};

/* ---------- Puissance 4 ---------- */
const L4 = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) if (x + 3 * a < 7 && y + 3 * b < 6 && y + 3 * b >= 0) L4.push(suite(4).map(k => (y + k * b) * 7 + x + k * a));
export const Puissance4 = {
  key: 'puissance4', min: 2, max: 2, init: () => ({ n: 2, j: 0, b: Array(42).fill(-1), g: null }), coups: S => [3, 2, 4, 1, 5, 0, 6].filter(c => S.b[c] < 0).map(c => ['k' + c]),
  joue(S, [k], j) { let y = 5; while (S.b[y * 7 + N(k)] >= 0) y--; const i = y * 7 + N(k); S.b[i] = j; S.d = i; const l = L4.find(L => L.includes(i) && L.every(x => S.b[x] === j)); if (l) S.g = l; S.j = 1 - j; },
  fin: S => S.g ? gagne(S, S.b[S.g[0]]) : S.b.includes(-1) ? null : nul(S),
  val(S, j) { let v = 0; for (const L of L4) { let a = 0, b = 0; for (const i of L) S.b[i] === j ? a++ : S.b[i] >= 0 && b++; if (!b) v += [0, 1, 6, 30, 0][a]; if (!a) v -= [0, 1, 6, 30, 0][b]; } return v; }, prof: [2, 4, 12],
};

/* ---------- Gomoku (15 × 15, cinq à la suite) ---------- */
const G = 15, DG = [1, G, G + 1, G - 1];
const ligne = (b, i, d) => { const j = b[i], x = i % G, L = [i]; for (const s of [-1, 1]) for (let k = i + s * d, px = x; k >= 0 && k < G * G && Math.abs(k % G - px) <= 1 && b[k] === j; px = k % G, k += s * d) L.push(k); return L; };
function force(b, i, j) {  // ce que vaut poser j sur i : longueur et bouts ouverts dans les quatre sens
  let v = 0; for (const d of DG) { let n = 1, o = 0, t = 0; for (const s of [-1, 1]) { let k = i + s * d, px = i % G, trou = 0; for (;;) { if (k < 0 || k >= G * G || Math.abs(k % G - px) > 1) break; if (b[k] === j) { if (trou) t++; else n++; } else if (b[k] < 0 && !trou) { trou = 1; o++; } else break; px = k % G; k += s * d; } } n = Math.min(5, n); v += n >= 5 ? 1e5 : o ? [0, 1, 12, 130, 2200][n] * (o === 2 ? 3 : 1) + (n + t >= 4 ? 1500 : t * 14) : 0; } return v; }
const candidats = b => { const s = new Set(); for (let i = 0; i < G * G; i++) if (b[i] >= 0) for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const a = i % G + x, c = (i / G | 0) + y; if (a >= 0 && c >= 0 && a < G && c < G && b[c * G + a] < 0) s.add(c * G + a); } return s.size ? [...s] : b[112] < 0 ? [112] : []; };
export const Gomoku = {
  key: 'gomoku', min: 2, max: 2, init: () => ({ n: 2, j: 0, b: Array(G * G).fill(-1), g: null }), coups: S => suite(G * G).filter(i => S.b[i] < 0).map(i => ['c' + i]),
  joue(S, [k], j) { const i = N(k); S.b[i] = j; for (const d of DG) { const L = ligne(S.b, i, d); if (L.length >= 5) S.g = L; } S.j = 1 - j; }, fin: S => S.g ? gagne(S, S.b[S.g[0]]) : S.b.includes(-1) ? null : nul(S),
  ia(S, j, niv, r) {
    const note = (b, i, j) => force(b, i, j) * 1.1 + force(b, i, 1 - j), top = (b, j, n) => candidats(b).map(i => [note(b, i, j), i]).sort((a, b) => b[0] - a[0]).slice(0, n), L = top(S.b, j, niv ? 10 : 5).map(([v, i]) => [v * (1 + r() * .04), i]).sort((a, b) => b[0] - a[0]);  // un peu de hasard : jamais deux fois la même partie
    if (!niv) return ['c' + (L[0][0] > 6e3 ? L[0] : tire(r, L))[1]]; if (niv === 1 || L.length < 2) return ['c' + L[0][1]];
    const b = S.b.slice();
    // la suite de quatre obligés qui finit la partie : chaque quatre force une seule réponse, donc on peut la lire très loin
    let nn = 0; const fin = Date.now() + 1300, cinq = j => candidats(b).filter(i => force(b, i, j) >= 1e5), suiteGagnante = (j, p) => {
      if (cinq(j).length) return cinq(j)[0]; const D = cinq(1 - j); if (D.length > 1 || !p || nn++ > 400 || Date.now() > fin) return -1;
      for (const i of D.length ? D : candidats(b).filter(i => force(b, i, j) >= 1500)) { b[i] = j; const c = cinq(j); let ok = c.length > 1; if (c.length === 1) { b[c[0]] = 1 - j; ok = suiteGagnante(j, p - 1) >= 0; b[c[0]] = -1; } b[i] = -1; if (ok) return i; } return -1; };
    const g = suiteGagnante(j, 9); if (g >= 0) return ['c' + g];
    // sinon, parmi les bons coups qui ne perdent pas de force : celui qui gagne quoi que l'autre réponde, ou le mieux noté
    let bon = -1; for (const [, i] of L) { b[i] = j; nn = 0; if (suiteGagnante(1 - j, 6) < 0) { if (bon < 0) bon = i; if (top(b, 1 - j, 9).every(([, k]) => { b[k] = 1 - j; nn = 0; const v = suiteGagnante(j, 6) >= 0; b[k] = -1; return v; })) return ['c' + i]; } b[i] = -1; }
    return ['c' + (bon < 0 ? L[0][1] : bon)];
  },
};

/* ---------- Go (9 × 9 ou 13 × 13, compte des points à la chinoise) ---------- */
const VG = {}, vg = w => VG[w] ??= suite(w * w).map(i => { const L = []; if (i % w) L.push(i - 1); if (i % w < w - 1) L.push(i + 1); if (i >= w) L.push(i - w); if (i < w * w - w) L.push(i + w); return L; });
const groupe = (b, w, i, M) => { const c = b[i], L = [i]; let lib = 0; M.add(i); for (let k = 0; k < L.length; k++) for (const v of vg(w)[L[k]]) if (b[v] < 0) lib = 1; else if (b[v] === c && !M.has(v)) { M.add(v); L.push(v); } return [L, lib]; };
function pierre(b, w, i, j) { b[i] = j; const P = []; for (const v of vg(w)[i]) if (b[v] === 1 - j) { const [L, l] = groupe(b, w, v, new Set()); if (!l) for (const x of L) { b[x] = -1; P.push(x); } } if (!P.length && !groupe(b, w, i, new Set())[1]) { b[i] = -1; return null; } return P; }
const terr = (b, w) => { const s = [0, 0], M = new Set(), T = Array(w * w).fill(-1); for (let i = 0; i < w * w; i++) { if (b[i] >= 0) { s[b[i]]++; continue; } if (M.has(i)) continue; const L = [i], q = new Set(); M.add(i); for (let k = 0; k < L.length; k++) for (const v of vg(w)[L[k]]) if (b[v] >= 0) q.add(b[v]); else if (!M.has(v)) { M.add(v); L.push(v); } if (q.size === 1) { const c = [...q][0]; s[c] += L.length; for (const x of L) T[x] = c; } } return { s, T }; };
export const Go = {
  key: 'go', min: 2, max: 2, options: { taille: [9, 13, 19] }, init(n, r, o) { const w = o.taille || 9; return { n: 2, j: 0, w, b: Array(w * w).fill(-1), p: 0, h: [], c: [0, 0], komi: 6.5 }; },
  essai(S, i, j) { if (S.b[i] >= 0) return null; const b = S.b.slice(), P = pierre(b, S.w, i, j); return P && !S.h.includes(b.join('')) ? { b, P } : null; },
  coups(S, j) { return [...suite(S.w * S.w).filter(i => this.essai(S, i, j)).map(i => ['c' + i]), ['!Passer']]; },
  joue(S, [k], j) { if (k === '!Passer') S.p++; else { S.p = 0; const e = this.essai(S, N(k), j); S.h.push(S.b.join('')); if (S.h.length > 8) S.h.shift(); S.b = e.b; S.c[j] += e.P.length; } S.j = 1 - j; }, territoire: S => terr(S.b, S.w).T,
  score(S) { const { s } = terr(S.b, S.w); return [s[0], s[1] + S.komi]; }, fin(S) { if (S.p < 2) return null; const s = this.score(S); return gagne(S, s[0] > s[1] ? 0 : 1); },
  ia(S, j, niv, r) {
    const w = S.w, A = w * w, Vo = vg(w), sc = this.score(S), devant = sc[j] > sc[1 - j]; if (S.p === 1 && devant) return ['!Passer'];
    // des parties simulées, avec un arbre des réponses qui grandit là où ça marche ; un coup bon plus tard dans une partie compte un peu pour maintenant (RAVE)
    const b = new Int8Array(A), vu = new Int32Array(A), pile = new Int32Array(A), qui = new Int8Array(A), vide = new Int32Array(A), ou = new Int32Array(A); let t = 0, nv = 0, np = 0, lib = -1, ko = -1;
    const libres = i => { const c = b[i]; let n = 0; np = 0; lib = -1; vu[i] = ++t; pile[np++] = i; for (let k = 0; k < np; k++) for (const v of Vo[pile[k]]) if (vu[v] !== t) if (b[v] < 0) { vu[v] = t; lib = v; if (++n > 1) return 2; } else if (b[v] === c) { vu[v] = t; pile[np++] = v; } return n; };
    const oeil = (i, c) => { for (const v of Vo[i]) if (b[v] !== c) return false; return true; }, ote = i => { const d = vide[--nv], p = ou[i]; vide[p] = d; ou[d] = p; }, met = i => { ou[i] = nv; vide[nv++] = i; };
    const pose = (i, c) => { if (i === ko || b[i] >= 0) return false; b[i] = c; let pris = 0, un = -1; for (const v of Vo[i]) if (b[v] === 1 - c && !libres(v)) { for (let k = 0; k < np; k++) { b[pile[k]] = -1; met(pile[k]); } pris += np; un = v; } if (!pris && !libres(i)) { b[i] = -1; return false; } ote(i); ko = pris === 1 && libres(i) === 1 && np === 1 ? un : -1; return true; };
    const racine = () => { nv = 0; ko = -1; for (let i = 0; i < A; i++) { b[i] = S.b[i]; if (b[i] < 0) met(i); } };
    // un premier avis sur chaque coup : prendre, sauver, ne pas se mettre en prise, éviter le bord au début
    const avis = (i, c) => { let v = 0, a = 0; for (const x of Vo[i]) if (b[x] < 0) a++; else if (libres(x) === 1) v += b[x] === c ? .25 : .35; if (!a && !v) v -= .25; const x = i % w, y = i / w | 0, e = Math.min(x, y, w - 1 - x, w - 1 - y); return .5 + v + (nv > A * .6 ? e === 0 ? -.25 : e === 1 ? -.08 : .06 : 0); };
    const noeud = (i, v) => ({ i, n: 0, g: 0, an: 12, ag: 12 * Math.max(.02, Math.min(.98, v)), f: null }), ouvre = c => { const F = []; for (let k = 0; k < nv; k++) if (!oeil(vide[k], c)) F.push(noeud(vide[k], avis(vide[k], c))); return F; };
    racine(); const P = this.coups(S, j).filter(m => m[0] !== '!Passer').map(m => N(m[0])).filter(i => !oeil(i, j)); if (!P.length) return ['!Passer']; const T0 = terr(S.b, w).T; if (devant && P.every(i => T0[i] >= 0) && S.b.includes(1 - j) && S.b.includes(j)) return ['!Passer'];
    if (!niv && r() < .12) return ['c' + tire(r, P)];
    const R = { i: -1, n: 0, g: 0, f: P.map(i => noeud(i, avis(i, j) + r() * .02)) }, fin = Date.now() + [150, 700, 1700][niv], tours = [60, 1200, 1e9][niv];
    const suite2 = (c, der) => { if (der >= 0 && r() < .9) { if (b[der] === 1 - c && libres(der) === 1 && lib !== ko) return lib; for (const v of Vo[der]) if (b[v] === c && libres(v) === 1) { const l = lib; let a = 0; for (const x of Vo[l]) if (b[x] < 0) a++; if (a > 1) return l; } } return -1; };
    for (let q = 0; q < tours && ((q & 15) || Date.now() < fin); q++) {
      racine(); qui.fill(-1); let c = j, nd = R, der = -1, passe = 0; const C = [R];
      while (nd.f) { let m = null; while (nd.f.length) { let bv = -1; for (const e of nd.f) { const be = Math.sqrt(400 / (3 * e.n + 400)), v = (e.n ? (1 - be) * e.g / e.n : 0) + (e.n ? be : 1) * e.ag / e.an; if (v > bv) { bv = v; m = e; } } if (pose(m.i, c)) break; if (nd === R || m.i !== ko) nd.f.splice(nd.f.indexOf(m), 1); else { m = null; break; } m = null; } if (!m) { passe++; break; } if (qui[m.i] < 0) qui[m.i] = c; der = m.i; c = 1 - c; C.push(m); nd = m; }
      if (!nd.f && nd.n > 3) nd.f = ouvre(c);
      for (let k = 0; k < A * 3 && passe < 2; k++) { let i = suite2(c, der); if (i < 0 || oeil(i, c) || !pose(i, c)) { i = -1; const d = Math.floor(r() * nv); for (let e = 0; e < nv; e++) { const x = vide[(d + e) % nv]; if (!oeil(x, c) && pose(x, c)) { i = x; break; } } } if (i < 0) { passe++; ko = -1; der = -1; } else { passe = 0; der = i; if (qui[i] < 0) qui[i] = c; } c = 1 - c; }
      let p = 0; for (let i = 0; i < A; i++) { const x = b[i] >= 0 ? b[i] : b[Vo[i][0]]; p += x === 0 ? 1 : x === 1 ? -1 : 0; } const g0 = p > S.komi ? 1 : 0;
      for (let k = 0, x = j; k < C.length; k++, x = 1 - x) { const n = C[k], gx = x ? 1 - g0 : g0; if (k) { n.n++; n.g += 1 - gx; } if (n.f) for (const e of n.f) if (qui[e.i] === x) { e.an++; e.ag += gx; } }
    }
    const B = R.f.sort((a, b) => b.n - a.n)[0]; return !B || B.n > 30 && B.g / B.n < .03 && T0.filter(x => x < 0).length < A * .3 && S.b.filter(x => x < 0).length < A * .6 ? ['!Passer'] : ['c' + B.i];  // partie perdue d'avance : il passe au lieu de remplir le plateau
  },
};

/* ---------- Hex (11 × 11) : relier ses deux bords ---------- */
const VH = {}, vh = w => VH[w] ??= suite(w * w).map(i => { const x = i % w, y = i / w | 0; return [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < w && b < w).map(([a, b]) => b * w + a); });
const relie = (b, w, j) => { const L = suite(w).map(k => j ? k * w : k).filter(i => b[i] === j), M = new Map(L.map(i => [i, -1])); for (let k = 0; k < L.length; k++) { const i = L[k]; if (j ? i % w === w - 1 : i >= w * w - w) { const c = []; for (let q = i; q >= 0; q = M.get(q)) c.push(q); return c; } for (const v of vh(w)[i]) if (b[v] === j && !M.has(v)) { M.set(v, i); L.push(v); } } return null; };
// le plus court chemin qui reste à remplir (0 : gagné)
const dist = (b, w, j) => { const Dd = Array(w * w).fill(99), F = suite(100).map(() => []); const met = (i, d) => { if (b[i] === 1 - j) return; d += b[i] === j ? 0 : 1; if (d < Dd[i]) { Dd[i] = d; F[d].push(i); } }; for (let k = 0; k < w; k++) met(j ? k * w : k, 0); for (let d = 0; d < 99; d++) for (let q = 0; q < F[d].length; q++) { const i = F[d][q]; if (Dd[i] !== d) continue; if (j ? i % w === w - 1 : i >= w * w - w) return d; for (const v of vh(w)[i]) met(v, d); } return 99; };
export const Hex = {
  key: 'hex', min: 2, max: 2, init: () => ({ n: 2, j: 0, w: 11, b: Array(121).fill(-1), g: null }), coups: S => suite(121).filter(i => S.b[i] < 0).map(i => ['c' + i]), joue(S, [k], j) { S.b[N(k)] = j; S.g = relie(S.b, S.w, j); S.j = 1 - j; }, fin: S => S.g ? gagne(S, S.b[S.g[0]]) : null,
  ia(S, j, niv, r) {
    const w = S.w, b = S.b.slice(), V = suite(121).filter(i => b[i] < 0), T = Date.now() + [0, 450, 1500][niv]; if (V.length > 119) return ['c' + (b[60] < 0 ? 60 : 49)];
    const E = V.map(i => { b[i] = j; const a = dist(b, w, j), z = dist(b, w, 1 - j); b[i] = -1; return { i, a, v: z * 1.05 - a - (Math.abs(i % w - 5) + Math.abs((i / w | 0) - 5)) * .012 + r() * .02, n: 0, g: 0 }; }).sort((x, y) => y.v - x.v); if (E[0].a === 0 || E.some(e => e.a === 0)) return ['c' + E.find(e => e.a === 0).i]; if (!niv) return ['c' + tire(r, E.slice(0, 5)).i];
    const K = E.slice(0, 22), haut = K[0].v; let t = 0; while (Date.now() < T) { let q = K[0], m = -Infinity; for (const e of K) { const v = e.n ? e.g / e.n + (e.v - haut) * .06 + .4 * Math.sqrt(Math.log(t + 1) / e.n) : 5 + e.v; if (v > m) { m = v; q = e; } } const x = b.slice(); x[q.i] = j; const R = mel(r, V.filter(i => i !== q.i)); R.forEach((i, k) => { x[i] = k % 2 ? j : 1 - j; }); q.n++; t++; if (relie(x, w, j)) q.g++; } return ['c' + K.sort((a, b) => b.n - a.n)[0].i];
  },
};

/* ---------- Moulin (9 pions chacun) ---------- */
export const PM = [[-3, -3], [0, -3], [3, -3], [-2, -2], [0, -2], [2, -2], [-1, -1], [0, -1], [1, -1], [-3, 0], [-2, 0], [-1, 0], [1, 0], [2, 0], [3, 0], [-1, 1], [0, 1], [1, 1], [-2, 2], [0, 2], [2, 2], [-3, 3], [0, 3], [3, 3]];
export const LM = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17], [18, 19, 20], [21, 22, 23], [0, 9, 21], [3, 10, 18], [6, 11, 15], [1, 4, 7], [16, 19, 22], [8, 12, 17], [5, 13, 20], [2, 14, 23]];
const VM = PM.map((_, i) => LM.flatMap(L => { const k = L.indexOf(i); return k < 0 ? [] : k === 1 ? [L[0], L[2]] : [L[1]]; })), moulin = (b, i) => LM.some(L => L.includes(i) && L.every(x => b[x] === b[i]));
export const Moulin = {
  key: 'moulin', min: 2, max: 2, init: () => ({ n: 2, j: 0, b: Array(24).fill(-1), r: [9, 9], k: 0, h: [] }), nb: (S, j) => S.b.filter(x => x === j).length + S.r[j],
  coups(S, j) { const L = []; const fin = (de, a) => { const b = S.b.slice(); if (de >= 0) b[de] = -1; b[a] = j; const k = de >= 0 ? ['p' + de, 'p' + a] : ['p' + a]; if (!moulin(b, a)) return L.push(k); let T = suite(24).filter(i => b[i] === 1 - j && !moulin(b, i)); if (!T.length) T = suite(24).filter(i => b[i] === 1 - j); if (!T.length) return L.push(k); for (const t of T) L.push([...k, 'p' + t]); };
    if (S.r[j]) suite(24).forEach(a => S.b[a] < 0 && fin(-1, a)); else { const vol = this.nb(S, j) === 3; suite(24).forEach(d => { if (S.b[d] === j) for (const a of vol ? suite(24) : VM[d]) if (S.b[a] < 0) fin(d, a); }); } return L; },
  joue(S, m, j) { const pose = S.r[j] > 0, L = m.map(N); if (pose) S.r[j]--; else S.b[L.shift()] = -1; S.b[L[0]] = j; S.k++; if (L.length > 1) { S.b[L[1]] = -1; S.k = 0; } if (pose) S.k = 0; S.j = 1 - j; const q = S.b.join('') + S.j; if (!S.k) S.h = []; S.h.push(q); },
  fin(S) { for (const j of [0, 1]) if (this.nb(S, j) < 3) return gagne(S, 1 - j); if (S.k > 60 || S.h.filter(x => x === S.h.at(-1)).length > 2) return nul(S); return this.coups(S, S.j).length ? null : gagne(S, 1 - S.j); },
  val(S, j) { const a = this.nb(S, j), b = this.nb(S, 1 - j); let v = (a - b) * 100; for (const L of LM) { let x = 0, y = 0; for (const i of L) S.b[i] === j ? x++ : S.b[i] >= 0 && y++; if (x === 3) v += 12; if (y === 3) v -= 12; if (x === 2 && !y) v += 8; if (y === 2 && !x) v -= 8; } for (let i = 0; i < 24; i++) if (S.b[i] >= 0) { const l = VM[i].filter(q => S.b[q] < 0).length; v += (S.b[i] === j ? 1 : -1) * l * 2; } return v; }, prof: [1, 3, 7],
};

/* ---------- Awalé ---------- */
export const Awale = {
  key: 'awale', min: 2, max: 2, init: () => ({ n: 2, j: 0, b: Array(12).fill(4), g: [0, 0], c: null, k: 0 }),
  seme(S, i, j) { const b = S.b.slice(); let n = b[i], k = i; b[i] = 0; const T = []; while (n) { k = (k + 1) % 12; if (k === i) continue; b[k]++; T.push(k); n--; } const P = []; const c = b.slice(); for (let q = k; (q / 6 | 0) === 1 - j && (c[q] === 2 || c[q] === 3); q = (q + 11) % 12) { P.push(q); c[q] = 0; } const vide = c.slice((1 - j) * 6, (1 - j) * 6 + 6).every(x => !x); return P.length && !vide ? { b: c, T, P, n: P.reduce((a, q) => a + b[q], 0) } : { b, T, P: [], n: 0 }; },
  coups(S, j) { const M = suite(6).map(k => j * 6 + k).filter(i => S.b[i]), v = S.b.slice((1 - j) * 6, (1 - j) * 6 + 6).every(x => !x), L = v ? M.filter(i => this.seme(S, i, j).b.slice((1 - j) * 6, (1 - j) * 6 + 6).some(x => x)) : M; return L.map(i => ['a' + i]); },
  joue(S, [k], j) { const e = this.seme(S, N(k), j); S.b = e.b; S.g[j] += e.n; S.k = e.n ? 0 : S.k + 1; S.c = { i: N(k), T: e.T, P: e.P }; S.j = 1 - j; if (!this.coups(S, S.j).length || S.k > 50) { for (let i = 0; i < 12; i++) { S.g[i / 6 | 0] += S.b[i]; S.b[i] = 0; } S.f = 1; } },
  fin(S) { const [a, b] = S.g; return a > 24 || b > 24 || S.f ? a === b ? nul(S) : [a > b ? 1 : 0, b > a ? 1 : 0] : a === 24 && b === 24 ? nul(S) : null; }, score: S => S.g, val: (S, j) => (S.g[j] - S.g[1 - j]) * 10 + S.b.slice(j * 6, j * 6 + 6).reduce((a, x) => a + (x ? 1 : -1) + (x > 11 ? 3 : 0), 0), prof: [2, 5, 11],
};

/* ---------- Dames chinoises (2, 3, 4 ou 6 joueurs) : l'étoile, en coordonnées à trois axes ---------- */
export const TROUS = []; for (let q = -8; q <= 8; q++) for (let r = -8; r <= 8; r++) { const s = -q - r, a = [q, r, s]; if (a.every(v => v >= -4) || a.every(v => v <= 4)) if (Math.max(...a.map(Math.abs)) <= 8) TROUS.push([q, r]); }
const IT = new Map(TROUS.map(([q, r], i) => [q + ',' + r, i])), D6 = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
export const POINTE = [([q, r]) => r > 4, ([q, r]) => q < -4, ([q, r]) => q + r > 4 ? 0 : -q - r > 4 && 0, ([q, r]) => r < -4, ([q, r]) => q > 4, () => 0]; POINTE[2] = ([q, r]) => -q - r > 4; POINTE[5] = ([q, r]) => q + r > 4;  // l'ordre du tour : bas, bas gauche, haut gauche, haut, haut droite, bas droite
const BOUT = [[-4, 8], [-8, 4], [-4, -4], [4, -8], [8, -4], [4, 4]], PLACE = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 6: [0, 1, 2, 3, 4, 5] }, dH = ([a, b], [c, d]) => Math.max(Math.abs(a - c), Math.abs(b - d), Math.abs(a + b - c - d));
const DANS = POINTE.map(f => TROUS.map((t, i) => f(t) ? i : -1).filter(i => i >= 0));
export const Chinoises = {
  key: 'chinoises', min: 2, max: 6, places: [2, 3, 4, 6], init(n) { const b = Array(TROUS.length).fill(-1), P = PLACE[n]; P.forEach((p, j) => DANS[p].forEach(i => { b[i] = j; })); return { n, j: 0, b, P, k: 0 }; },
  but: (S, j) => DANS[(S.P[j] + 3) % 6], va(S, i) { const L = new Map(), F = [i]; for (const [a, c] of D6) { const k = IT.get(TROUS[i][0] + a + ',' + (TROUS[i][1] + c)); if (k != null && S.b[k] < 0) L.set(k, [i, k]); } const M = new Map([[i, [i]]]); for (let f = 0; f < F.length; f++) for (const [a, c] of D6) { const [q, r] = TROUS[F[f]], m = IT.get(q + a + ',' + (r + c)), k = IT.get(q + 2 * a + ',' + (r + 2 * c)); if (m != null && k != null && S.b[m] >= 0 && m !== i && S.b[k] < 0 && !M.has(k)) { M.set(k, [...M.get(F[f]), k]); F.push(k); } } for (const [k, c] of M) if (k !== i && !L.has(k)) L.set(k, c); return L; },
  coups(S, j) { const L = [], B = new Set(this.but(S, j)); S.b.forEach((x, i) => { if (x === j) for (const k of this.va(S, i).keys()) if (!B.has(i) || B.has(k)) L.push(['h' + i, 'h' + k]); }); return L.length ? L : [['!Passer']]; },
  joue(S, m, j) { S.c = null; if (m[0] !== '!Passer') { const [a, b] = m.map(N); S.c = this.va(S, a).get(b); S.b[a] = -1; S.b[b] = j; } S.k++; suivant(S); },
  arrive(S, j) { const B = this.but(S, j); return B.every(i => S.b[i] >= 0) && B.some(i => S.b[i] === j); }, reste(S, j) { const e = BOUT[(S.P[j] + 3) % 6]; let t = 0; S.b.forEach((x, i) => { if (x === j) t += dH(TROUS[i], e); }); return t; },
  fin(S) { const g = suite(S.n).findIndex(j => this.arrive(S, j)); return g < 0 && S.k < S.n * 200 ? null : suite(S.n).map(j => j === g ? 1 : -this.reste(S, j) / 1000); }, score(S) { return suite(S.n).map(j => S.b.filter((x, i) => x === j && this.but(S, j).includes(i)).length); },
  ia(S, j, niv, r) { const e = BOUT[(S.P[j] + 3) % 6], M = this.coups(S, j); if (M[0][0] === '!Passer') return M[0]; const note = ([a, b]) => { const p = TROUS[N(a)], q = TROUS[N(b)]; return (dH(p, e) - dH(q, e)) * 10 + dH(p, e) * .9 - (Math.abs((q[0] - e[0]) - (q[1] - e[1])) * 0) + r() * (niv ? .5 : 34); }; const L = M.map(m => [note(m), m]).sort((a, b) => b[0] - a[0]); if (niv < 2) return L[0][1];
    return L.slice(0, 14).map(([v, m]) => { const T = cl(S); this.joue(T, m, j); if (this.arrive(T, j)) return [1e6, m]; T.j = j; const w = Math.max(...this.coups(T, j).map(q => q[0] === '!Passer' ? 0 : note(q))); return [v + w * .7, m]; }).sort((a, b) => b[0] - a[0])[0][1]; },
};

/* ---------- Bousculade : les rochers à pousser dehors ---------- */
const cleB = (m, s) => m.k === 'enter' || m.k === 'pushin' ? ['res', 'c' + m.to, 'o' + m.d] : m.k === 'push' ? ['c' + m.from, 'c' + buStep(m.from, m.d)] : m.k === 'move' ? ['c' + m.from, 'c' + m.to, 'o' + m.d] : m.k === 'rot' ? ['c' + m.from, 'c' + m.from, 'o' + m.d] : ['c' + m.from, '!Sortir'];
export const Bousculade = {
  key: 'bousculade', min: 2, max: 2, init: () => ({ n: 2, j: 0, s: buStart(), k: 0 }), coups: S => buMoves(S.s).map(m => cleB(m)), joue(S, k) { const q = k.join(), m = buMoves(S.s).find(m => cleB(m).join() === q); S.s = buApply(S.s, m); S.k++; S.j = S.s.turn === 'E' ? 0 : 1; },
  fin: S => S.s.win ? gagne(S, S.s.win === 'E' ? 0 : 1) : S.k > 240 ? nul(S) : null, ia: (S, j, niv, r) => cleB(buThink(S.s, niv, r)),
};

/* ---------- Bataille navale ---------- */
export const NAV = [5, 4, 3, 3, 2], cases = ([i, h], k) => suite(NAV[k]).map(q => i + (h ? q : q * 10));
const tient = (F, k, i, h) => { if (i < 0 || (h ? i % 10 + NAV[k] > 10 : (i / 10 | 0) + NAV[k] > 10)) return false; const C = cases([i, h], k); return F.every((p, q) => q === k || !p || !cases(p, q).some(a => C.some(b => Math.abs(a % 10 - b % 10) < 2 && Math.abs((a / 10 | 0) - (b / 10 | 0)) < 2))); };
const flotteR = r => { for (;;) { const F = []; for (let k = 0; k < 5; k++) for (let e = 0; e < 200; e++) { const i = ent(r, 0, 99), h = ent(r, 0, 1); if (tient(F, k, i, h)) { F[k] = [i, h]; break; } } if (F.filter(Boolean).length === 5) return F; } };
export const Flotte = {
  key: 'flotte', secret: true, min: 2, max: 2, init: (n, r) => ({ n: 2, j: 0, f: [flotteR(r), flotteR(r)], ok: [0, 0], t: [Array(100).fill(0), Array(100).fill(0)] }),
  qui: S => S.ok[0] && S.ok[1] ? [S.j] : [0, 1].filter(j => !S.ok[j]), coule: (S, j, k) => cases(S.f[j][k], k).every(i => S.t[j][i]),
  coups(S, j) { if (S.ok[0] && S.ok[1]) return suite(100).filter(i => !S.t[1 - j][i]).map(i => ['t' + i]); const F = S.f[j], L = [['!Prêt'], ['!Au hasard']]; for (let k = 0; k < 5; k++) { if (tient(F, k, F[k][0], 1 - F[k][1])) L.push(['n' + k, 'n' + k]); for (let i = 0; i < 100; i++) if (i !== F[k][0] && tient(F, k, i, F[k][1])) L.push(['n' + k, 'm' + i]); } return L; },
  joue(S, m, j, r) { const k = m[0]; if (k === '!Prêt') S.ok[j] = 1; else if (k === '!Au hasard') S.f[j] = flotteR(r); else if (k[0] === 'n') { const q = N(k); S.f[j][q] = m[1][0] === 'n' ? [S.f[j][q][0], 1 - S.f[j][q][1]] : [N(m[1]), S.f[j][q][1]]; } else { const i = N(k), b = 1 - j; S.t[b][i] = S.f[b].some((p, q) => cases(p, q).includes(i)) ? 2 : 1; S.d = [b, i]; if (S.t[b][i] === 1) S.j = b; } },  // touché : on rejoue
  fin(S) { for (const j of [0, 1]) if (suite(5).every(k => this.coule(S, j, k))) return gagne(S, 1 - j); return null; }, score(S) { return [1, 0].map(j => suite(5).filter(k => this.coule(S, j, k)).length); },
  ia(S, j, niv, r) {
    if (!S.ok[j]) return ['!Prêt']; const b = 1 - j, T = S.t[b], X = suite(100).filter(i => !T[i]); if (!niv && r() < .45) return ['t' + tire(r, X)]; const vis = suite(5).filter(k => !this.coule(S, b, k)), mort = new Set(suite(5).filter(k => this.coule(S, b, k)).flatMap(k => cases(S.f[b][k], k))), inter = new Set([...mort].flatMap(i => [-1, 0, 1].flatMap(a => [-1, 0, 1].map(c => [i % 10 + a, (i / 10 | 0) + c]).filter(([x, y]) => x >= 0 && y >= 0 && x < 10 && y < 10).map(([x, y]) => y * 10 + x))));
    const P = Array(100).fill(0), touche = suite(100).filter(i => T[i] === 2 && !mort.has(i)); for (const k of vis) for (let i = 0; i < 100; i++) for (const h of [0, 1]) { if (h ? i % 10 + NAV[k] > 10 : (i / 10 | 0) + NAV[k] > 10) continue; const c = cases([i, h], k); if (c.some(q => T[q] === 1 || inter.has(q))) continue; const t = c.filter(q => touche.includes(q)).length; if (touche.length && !t) continue; for (const q of c) if (!T[q]) P[q] += t ? 40 ** t : 1; }
    const m = Math.max(...X.map(i => P[i])); return ['t' + tire(r, X.filter(i => P[i] >= m * (niv > 1 ? 1 : .75)))]; },
};
