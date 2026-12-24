// les jeux de dés et de parcours, les dominos et les paires (mêmes fonctions que pions.js)
import { suite, ent, mel, de, suivant, cl, tire, rng, graine } from './outils.js';
const N = k => +k.slice(1), gagne = (S, j) => suite(S.n).map(i => i === j ? 1 : 0);

/* ---------- Backgammon : la place 0 descend de 23 à 0, la place 1 monte ; 24 pions en tout vus de chacun ---------- */
const pos = (j, i) => j ? 23 - i : i;  // la case i vue de la place j : il faut toujours descendre vers 0 (la maison : 0 à 5)
export const Backgammon = {
  key: 'backgammon', min: 2, max: 2, init(n, r) { const p = Array(24).fill(0); for (const [i, k] of [[23, 2], [12, 5], [7, 3], [5, 5]]) { p[i] += k; p[23 - i] -= k; } let a, b; do { a = de(r); b = de(r); } while (a === b); return { n: 2, j: a > b ? 0 : 1, p, bar: [0, 0], off: [0, 0], d: [a, b], v: [a, b], l: 1 }; },
  nb: (S, j, i) => { const v = S.p[pos(j, i)] * (j ? -1 : 1); return v; }, met(S, j, i, k) { S.p[pos(j, i)] += j ? -k : k; },
  un(S, j, d) { const L = []; if (S.bar[j]) { if (this.nb(S, j, 24 - d) >= -1) L.push(['bar', 24 - d]); return L; } let haut = -1; for (let i = 23; i >= 0; i--) if (this.nb(S, j, i) > 0) { if (haut < 0) haut = i; const a = i - d; if (a >= 0) { if (this.nb(S, j, a) >= -1) L.push([i, a]); } else if (haut < 6 && (a === -1 || i === haut)) L.push([i, 'off']); } return L; },
  fait(S, j, [a, b]) { if (a === 'bar') S.bar[j]--; else this.met(S, j, a, -1); if (b === 'off') S.off[j]++; else { if (this.nb(S, j, b) === -1) { S.p[pos(j, b)] = 0; S.bar[1 - j]++; } this.met(S, j, b, 1); } },
  loin(S, j, D) { let m = 0; if (!D.length) return 0; for (const d of new Set(D)) for (const u of this.un(S, j, d)) { const T = { ...S, p: S.p.slice(), bar: S.bar.slice(), off: S.off.slice() }; this.fait(T, j, u); const R = D.slice(); R.splice(R.indexOf(d), 1); m = Math.max(m, 1 + this.loin(T, j, R)); if (m === D.length) return m; } return m; },
  legaux(S, j) { const m = this.loin(S, j, S.d), L = []; if (!m) return L; for (const d of new Set(S.d)) for (const u of this.un(S, j, d)) { const T = { ...S, p: S.p.slice(), bar: S.bar.slice(), off: S.off.slice() }; this.fait(T, j, u); const R = S.d.slice(); R.splice(R.indexOf(d), 1); if (1 + this.loin(T, j, R) === m) L.push({ d, u }); } if (m === 1 && new Set(L.map(x => x.d)).size > 1) { const g = Math.max(...L.map(x => x.d)); return L.filter(x => x.d === g); } return L; },
  cle: (j, u) => u.map(x => x === 'bar' || x === 'off' ? x : 'p' + pos(j, x)), coups(S, j) { if (!S.l) return [['!Lancer les dés']]; const L = this.legaux(S, j), vu = new Set(); return L.length ? L.map(x => this.cle(j, x.u)).filter(k => !vu.has(k.join()) && vu.add(k.join())) : [['!Passer']]; },
  joue(S, m, j, r) { if (m[0] === '!Lancer les dés') { const a = de(r), b = de(r); S.v = [a, b]; S.d = a === b ? [a, a, a, a] : [a, b]; S.l = 1; return; } if (m[0] !== '!Passer') { const k = m.join(), x = this.legaux(S, j).filter(x => this.cle(j, x.u).join() === k).sort((a, b) => a.d - b.d)[0]; this.fait(S, j, x.u); S.d.splice(S.d.indexOf(x.d), 1); if (S.d.length && this.legaux(S, j).length) return; } S.d = []; S.l = 0; S.j = 1 - j; },
  fin: S => S.off[0] === 15 ? [1, 0] : S.off[1] === 15 ? [0, 1] : null, score: S => S.off,
  pips(S, j) { let t = S.bar[j] * 25; for (let i = 0; i < 24; i++) t += Math.max(0, this.nb(S, j, i)) * (i + 1); return t; },
  val(S, j) { const o = 1 - j; let v = (this.pips(S, o) - this.pips(S, j)) * 1 + S.bar[o] * 14 - S.bar[j] * 14 + S.off[j] * 6; let suiteP = 0; for (let i = 0; i < 24; i++) { const a = this.nb(S, j, i); if (a >= 2) { suiteP++; v += (i < 7 ? 5 : 2.5) + suiteP * 1.5; } else suiteP = 0; if (a === 1) { let c = 0; for (let k = 1; k < 12; k++) if (i - k >= 0 && this.nb(S, j, i - k) < 0) c += k < 7 ? 1.5 : .5; if (S.bar[o]) c += 1.5; v -= c * (24 - i) * .32; } } return v; },
  ia(S, j, niv, r) {
    if (!S.l) return ['!Lancer les dés']; const L = this.legaux(S, j); if (!L.length) return ['!Passer']; if (!niv && r() < .5) return this.cle(j, tire(r, L).u);
    // toutes les façons de jouer les dés qui restent ; on garde le premier pas de la meilleure
    const vu = new Set(); let best = null, m = -Infinity, nn = 0; const va = (T, p) => { const M = T.d.length ? this.legaux(T, j) : []; if (!M.length) { const v = this.val(T, j) + r() * (niv > 1 ? .01 : 8); if (v > m) { m = v; best = p; } return; } for (const x of M) { if (nn++ > 1500) return; const U = { ...T, p: T.p.slice(), bar: T.bar.slice(), off: T.off.slice(), d: T.d.slice() }; this.fait(U, j, x.u); U.d.splice(U.d.indexOf(x.d), 1); const k = U.p.join() + U.bar + U.off + U.d; if (vu.has(k)) continue; vu.add(k); va(U, p || x); } };
    va(S, null); return this.cle(j, (best || L[0]).u);
  },
};

/* ---------- Petits chevaux : 56 cases, 4 écuries, un escalier de 6 marches ---------- */
export const Chevaux = {
  key: 'chevaux', min: 2, max: 4, init: n => ({ n, j: 0, c: n === 2 ? [0, 2] : [0, 1, 2, 3].slice(0, n), h: suite(n).map(() => [-1, -1, -1, -1]), d: 0, g: null, lance: 0 }),
  abs: (S, j, p) => (S.c[j] * 14 + p) % 56,  // p : -1 à l'écurie, 0 à 55 sur le tour, 56 à 61 l'escalier (61 : arrivé)
  va(S, j, k) { const p = S.h[j][k], d = S.d; if (p < 0) return d === 6 && !S.h[j].includes(0) ? 0 : null; const a = p + d; if (a > 61) return null; for (let q = p + 1; q <= Math.min(a, 55); q++) if (S.h[j].includes(q)) return null; if (a > 55 && a < 61 && S.h[j].includes(a)) return null; return a; },
  coups(S, j) { if (!S.d) return [['!Lancer le dé']]; const L = suite(4).filter(k => this.va(S, j, k) != null).map(k => ['h' + j + '' + k]); return L.length ? L : [['!Passer']]; },
  joue(S, [m], j, r) { S.pris = null; if (m === '!Lancer le dé') { S.d = de(r); S.v = S.d; S.lance++; return; } if (m !== '!Passer') { const k = +m[2], a = this.va(S, j, k); S.der = [j, k, S.h[j][k], a]; S.h[j][k] = a; if (a < 56) S.h.forEach((H, o) => { if (o !== j) H.forEach((p, q) => { if (p >= 0 && p < 56 && this.abs(S, o, p) === this.abs(S, j, a)) { H[q] = -1; S.pris = [o, q]; } }); }); if (S.h[j].every(p => p === 61)) S.g = j; } const six = S.d === 6; S.d = 0; if (!six) suivant(S); },
  fin: S => S.g == null ? null : suite(S.n).map(j => j === S.g ? 1 : S.h[j].filter(p => p === 61).length / 10), score: S => S.h.map(H => H.filter(p => p === 61).length),
  ia(S, j, niv, r) { const L = this.coups(S, j); if (L.length < 2 || !niv && r() < .6) return tire(r, L); const note = ([m]) => { const k = +m[2], p = S.h[j][k], a = this.va(S, j, k), risque = q => q < 0 || q > 55 ? 0 : S.h.reduce((t, H, o) => t + (o === j ? 0 : H.filter(x => x >= 0 && x < 56 && (d => d > 0 && d < 7)((this.abs(S, j, q) - this.abs(S, o, x) + 56) % 56)).length), 0); let v = a * .3; if (p < 0) v += 25; if (a === 61) v += 45; else if (a > 55) v += 22; S.h.forEach((H, o) => { if (o !== j) H.forEach(x => { if (a < 56 && x >= 0 && x < 56 && this.abs(S, o, x) === this.abs(S, j, a)) v += 30 + x * .8; }); }); return niv > 1 ? v + (risque(p) - risque(a)) * (8 + p * .5) : v; }; return L.sort((a, b) => note(b) - note(a))[0]; },
};

/* ---------- Serpents et échelles ---------- */
export const PASSAGES = { 3: 22, 8: 30, 19: 41, 28: 77, 36: 57, 51: 73, 62: 81, 71: 91, 17: 4, 47: 26, 54: 34, 64: 43, 87: 24, 93: 68, 95: 75, 98: 39 };
export const Echelles = {
  key: 'echelles', min: 2, max: 8, init: n => ({ n, j: 0, p: Array(n).fill(0), v: 0, g: null }), coups: () => [['!Lancer le dé']],
  joue(S, m, j, r) { const d = S.v = de(r), a = S.p[j]; let b = a + d; if (b > 100) b = 200 - b; S.der = [j, a, b, PASSAGES[b] || b]; S.p[j] = PASSAGES[b] || b; if (S.p[j] === 100) S.g = j; else if (d !== 6) suivant(S); }, fin: S => S.g == null ? null : suite(S.n).map(j => j === S.g ? 1 : S.p[j] / 1000), score: S => S.p, ia: () => ['!Lancer le dé'],
};

/* ---------- Yams ---------- */
const som = D => D.reduce((a, b) => a + b, 0), cpt = D => [1, 2, 3, 4, 5, 6].map(v => D.filter(x => x === v).length), aS = (D, n) => { let k = 0, m = 0; for (let v = 1; v < 7; v++) { k = D.includes(v) ? k + 1 : 0; m = Math.max(m, k); } return m >= n; };
export const YAMS = [...[1, 2, 3, 4, 5, 6].map(v => ['Les ' + v, D => D.filter(x => x === v).length * v]), ['Brelan', D => Math.max(...cpt(D)) >= 3 ? som(D) : 0], ['Carré', D => Math.max(...cpt(D)) >= 4 ? som(D) : 0], ['Full', D => { const c = cpt(D); return c.includes(3) && c.includes(2) || c.includes(5) ? 25 : 0; }], ['Petite suite', D => aS(D, 4) ? 30 : 0], ['Grande suite', D => aS(D, 5) ? 40 : 0], ['Yams', D => cpt(D).includes(5) ? 50 : 0], ['Chance', som]];
export const Yams = {
  key: 'yams', min: 1, max: 8, init: n => ({ n, j: 0, d: [1, 2, 3, 4, 5], g: [0, 0, 0, 0, 0], l: 0, f: suite(n).map(() => Array(13).fill(-1)), t: 0 }),
  coups(S, j) { const L = []; if (S.l) for (let i = 0; i < 13; i++) if (S.f[j][i] < 0) L.push(['f' + i]); if (S.l < 3 && !(S.l && S.g.every(x => x))) L.unshift([S.l ? '!Relancer' : '!Lancer les dés']); if (S.l && S.l < 3) for (let i = 0; i < 5; i++) L.push(['d' + i]); return L; },
  joue(S, [m], j, r) { if (m[0] === '!') { S.d = S.d.map((x, i) => S.g[i] && S.l ? x : de(r)); S.l++; S.t++; if (S.l === 3) S.g = [0, 0, 0, 0, 0]; } else if (m[0] === 'd') S.g[N(m)] ^= 1; else { S.f[j][N(m)] = YAMS[N(m)][1](S.d); S.der = [j, N(m)]; S.l = 0; S.g = [0, 0, 0, 0, 0]; suivant(S); } },
  haut: F => F.slice(0, 6).reduce((a, x) => a + Math.max(0, x), 0), total(F) { const h = this.haut(F); return F.reduce((a, x) => a + Math.max(0, x), 0) + (h >= 63 ? 35 : 0); }, score(S) { return S.f.map(F => this.total(F)); }, fin(S) { return S.f.every(F => F.every(x => x >= 0)) ? this.score(S) : null; },
  ia(S, j, niv, r) {
    if (!S.l) return ['!Lancer les dés']; const F = S.f[j], val = D => { let m = -99, q = 0; for (let i = 0; i < 13; i++) if (F[i] < 0) { const p = YAMS[i][1](D), v = i < 6 ? p - (i + 1) * 2.1 + (p >= (i + 1) * 3 ? 6 : 0) : p - [18, 14, 9, 13, 11, 8, 22][i - 6] * (p ? .8 : .55); if (v > m) { m = v; q = i; } } return [m, q]; };
    if (S.l === 3) return ['f' + val(S.d)[1]];
    r = rng(graine(S.d.join('') + S.t + niv)); /* le même plan à chaque dé gardé */ let best = 31, m = -Infinity; const T = [2, 40, 200][niv]; for (let k = 0; k < 32; k++) { let t = 0; const e = k === 31 ? 1 : T; for (let q = 0; q < e; q++) { let D = S.d.map((x, i) => k >> i & 1 ? x : de(r)); if (S.l === 1 && k < 31 && niv > 1) { const c = cpt(D), g = c.indexOf(Math.max(...c)) + 1; if (val(D)[0] < 8) D = D.map(x => x === g ? x : de(r)); } t += val(D)[0]; } if (t / e > m) { m = t / e; best = k; } }
    const k = best; if (k === 31) return ['f' + val(S.d)[1]]; for (let i = 0; i < 5; i++) if ((k >> i & 1) !== S.g[i]) return ['d' + i]; return ['!Relancer'];
  },
};

/* ---------- Dix mille : 6 dés, on met de côté ce qui rapporte, on s'arrête quand on veut ---------- */
export function points10(D) {  // la valeur d'un groupe de dés entièrement utile, sinon 0
  if (!D.length) return 0; const c = cpt(D); if (c.every(x => x === 1)) return 1500; if (D.length === 6 && c.filter(x => x === 2).length === 3) return 1000; let t = 0; for (let v = 1; v < 7; v++) { const k = c[v - 1]; if (k >= 3) t += (v === 1 ? 1000 : v * 100) * 2 ** (k - 3); else if (k) { if (v === 1) t += 100 * k; else if (v === 5) t += 50 * k; else return 0; } } return t; }
const mieux10 = D => { let m = 0, q = []; for (let k = 1; k < 1 << D.length; k++) { const I = suite(D.length).filter(i => k >> i & 1), p = points10(I.map(i => D[i])); if (p > m) { m = p; q = I; } } return [m, q]; };
export const DixMille = {
  key: 'dixmille', min: 2, max: 8, options: { but: [5000, 10000] }, init: (n, r, o) => ({ n, j: 0, but: o.but || 5000, s: Array(n).fill(0), d: [1, 2, 3, 4, 5, 6], c: Array(6).fill(0), g: Array(6).fill(0), p: 0, l: 0, t: 0 }),  // c : dés déjà mis de côté, g : ceux qu'on choisit maintenant
  coups(S) { if (!S.l) return [['!Lancer les dés']]; if (S.rate) return [['!Passer le tour']]; const L = [], q = this.choix(S); if (q) { L.push(['!Relancer les autres']); if (S.s[S.j] || S.p + q >= 500) L.push(['!Garder les points']); } S.d.forEach((v, i) => { if (!S.c[i]) L.push(['d' + i]); }); return L; },
  choix: S => points10(S.d.filter((_, i) => S.g[i])),
  joue(S, [m], j, r) { if (m[0] === 'd') { S.g[N(m)] ^= 1; return; } if (m === '!Passer le tour') { S.p = 0; return this.passe(S); } const q = S.l ? this.choix(S) : 0; S.p += q; S.g.forEach((g, i) => { if (g) S.c[i] = 1; }); S.g = Array(6).fill(0); if (m === '!Garder les points') { S.s[j] += S.p; S.p = 0; return this.passe(S); } if (S.c.every(x => x)) S.c = Array(6).fill(0); S.d = S.d.map((v, i) => S.c[i] ? v : de(r)); S.l++; S.t++; S.rate = !mieux10(S.d.filter((_, i) => !S.c[i]))[0]; },
  passe(S) { S.l = 0; S.rate = false; S.c = Array(6).fill(0); S.g = Array(6).fill(0); suivant(S); }, fin: S => S.j === 0 && !S.l && S.s.some(x => x >= S.but) ? S.s.slice() : null, score: S => S.s,
  ia(S, j, niv, r) { if (!S.l) return ['!Lancer les dés']; if (S.rate) return ['!Passer le tour']; const L = suite(6).filter(i => !S.c[i]), D = L.map(i => S.d[i]), [m, q] = mieux10(D), V = new Set(q.map(i => L[i])); for (let i = 0; i < 6; i++) if (!!S.g[i] !== V.has(i)) return ['d' + i]; const p = S.p + this.choix(S), reste = L.length - V.size || 6, assez = S.s[j] || p >= 500, seuil = !niv ? 1500 + r() * 3000 : [0, 150, 250, 350, 500, 900, 2500][reste] * (Math.max(...S.s) >= S.but ? 9 : 1) * (niv > 1 ? 1 : .15 + 2.5 * rng(S.p * 7 + S.s[j] + S.d[0])()); return [assez && (p >= seuil || S.s[j] + p >= S.but && S.s[j] + p > Math.max(...S.s)) ? '!Garder les points' : '!Relancer les autres']; },
};

/* ---------- Dominos ---------- */
export const TUILES = []; for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++) TUILES.push([a, b]);
export const Dominos = {
  key: 'dominos', secret: true, min: 2, max: 4, options: { but: [50, 100, 1] }, init(n, r, o) { const S = { n, j: 0, s: Array(n).fill(0), but: o.but || 50, k: 0 }; this.donne(S, r); return S; },
  donne(S, r) { const T = mel(r, suite(28)), m = S.n === 2 ? 7 : 6; S.m = suite(S.n).map(j => T.slice(j * m, j * m + m)); S.t = T.slice(S.n * m); S.c = []; S.p = 0; S.k++; let q = -1, w = 0; S.m.forEach((M, j) => M.forEach(t => { const [a, b] = TUILES[t], v = (a === b ? 100 : 0) + a + b; if (v > q) { q = v; w = j; } })); S.j = w; S.pre = 1; },  // c : la chaîne [tuile, retournée]
  bouts: S => S.c.length ? [TUILES[S.c[0][0]][S.c[0][1] ? 1 : 0], TUILES[S.c.at(-1)[0]][S.c.at(-1)[1] ? 0 : 1]] : null,
  coups(S, j) { if (S.att) return [['!Manche suivante']]; const B = this.bouts(S); if (!B) return S.m[j].map(t => ['t' + t, 'bd']); const L = []; for (const t of S.m[j]) { const T = TUILES[t]; if (T.includes(B[0])) L.push(['t' + t, 'bg']); if (T.includes(B[1])) L.push(['t' + t, 'bd']); } return L.length ? L : S.t.length ? [['pioche']] : [['!Passer']]; },
  joue(S, m, j, r) { if (S.att) { S.att = 0; this.donne(S, r); return; } if (m[0] === 'pioche') { S.m[j].push(S.t.pop()); return; } if (m[0] === '!Passer') S.p++; else { S.p = 0; const t = N(m[0]), [a] = TUILES[t], B = this.bouts(S); S.m[j].splice(S.m[j].indexOf(t), 1); if (!B) S.c.push([t, 0]); else if (m[1] === 'bg') S.c.unshift([t, a === B[0] ? 1 : 0]); else S.c.push([t, a === B[1] ? 0 : 1]); if (!S.m[j].length) return this.manche(S, j); } if (S.p >= S.n) { const v = S.m.map(M => this.poids(M)), k = Math.min(...v); return this.manche(S, v.indexOf(k)); } suivant(S); },
  poids: M => M.reduce((a, t) => a + TUILES[t][0] + TUILES[t][1], 0), manche(S, j) { const g = S.m.reduce((a, M, i) => a + (i === j ? 0 : this.poids(M)), 0) - 0; S.s[j] += g; S.gm = [j, g]; S.vu = 1; if (S.but === 1 || S.s[j] >= S.but) S.f = 1; else S.att = 1; S.j = j; }, fin: S => S.f ? S.s.slice() : null, score: S => S.s,
  ia(S, j, niv, r) { const L = this.coups(S, j); if (L.length < 2 || !niv) return tire(r, L); const note = m => { const t = N(m[0]), [a, b] = TUILES[t], B = this.bouts(S), M = S.m[j].filter(x => x !== t), k = B && (m[1] === 'bg' ? B[0] : B[1]), l = k == null ? a : a === k ? b : a, autre = B ? m[1] === 'bg' ? B[1] : B[0] : b; return a + b + (a === b ? 5 : 0) + (niv > 1 ? M.filter(x => TUILES[x].includes(l) || TUILES[x].includes(autre)).length * 3 : 0); }; return L.sort((x, y) => note(y) - note(x))[0]; },
};

/* ---------- Paires ---------- */
export const Paires = {
  key: 'paires', min: 1, max: 8, options: { cartes: [24, 36, 48] }, init(n, r, o) { const N2 = (o.cartes || 36) / 2, F = mel(r, suite(24)).slice(0, N2); return { n, j: 0, t: mel(r, [...F, ...F]), ok: Array(N2 * 2).fill(-1), v: [], s: Array(n).fill(0), e: 0, vu: {} }; },
  coups: S => S.v.length === 2 ? [['!Retourner']] : suite(S.t.length).filter(i => S.ok[i] < 0 && !S.v.includes(i)).map(i => ['c' + i]), auto: S => S.v.length === 2 ? ['!Retourner', 1100] : null,
  joue(S, [m], j) { if (m === '!Retourner') { S.v = []; suivant(S); return; } const i = N(m); S.v.push(i); S.vu[i] = S.e; if (S.v.length === 2) { S.e++; const [a, b] = S.v; if (S.t[a] === S.t[b]) { S.ok[a] = S.ok[b] = j; S.s[j]++; S.v = []; } } }, fin: S => S.ok.every(x => x >= 0) ? S.n > 1 ? S.s.slice() : [1] : null, score: S => S.s,
  ia(S, j, niv, r) { const M = [2, 5, 14][niv], libre = suite(S.t.length).filter(i => S.ok[i] < 0 && !S.v.includes(i)), sait = libre.filter(i => S.vu[i] != null && S.e - S.vu[i] < M), neuf = libre.filter(i => S.vu[i] == null); if (S.v.length === 1) { const q = sait.find(i => S.t[i] === S.t[S.v[0]]); return ['c' + (q ?? tire(r, neuf.length ? neuf : libre))]; } for (const a of sait) if (sait.some(b => b !== a && S.t[a] === S.t[b])) return ['c' + a]; return ['c' + tire(r, neuf.length ? neuf : libre)]; },
};
