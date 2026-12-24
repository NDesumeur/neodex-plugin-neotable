// Couloirs et Shogi
import { suite, suivant, tire } from './outils.js';
const N = k => +k.slice(1), gagne = (S, j) => suite(S.n).map(i => i === j ? 1 : 0), nul = S => suite(S.n).map(() => .5);

/* ---------- Couloirs : avancer son pion ou poser un mur ; il doit toujours rester un chemin à chacun ---------- */
// murs : h[i] sous les cases (r, c) et (r, c + 1), v[i] à droite des cases (r, c) et (r + 1, c), avec i = r * 8 + c. co : le côté de départ de chacun (0 bas, 1 gauche, 2 haut, 3 droite)
const DEP = [76, 36, 4, 44], PAS = [-9, 1, 9, -1], arrive = (c, i) => c === 0 ? i < 9 : c === 1 ? i % 9 === 8 : c === 2 ? i > 71 : i % 9 === 0;
const passe = (S, i, d) => { const c = i % 9, r = i / 9 | 0; if (d === 0) return r > 0 && !(c < 8 && S.h[(r - 1) * 8 + c]) && !(c > 0 && S.h[(r - 1) * 8 + c - 1]); if (d === 2) return r < 8 && !(c < 8 && S.h[r * 8 + c]) && !(c > 0 && S.h[r * 8 + c - 1]); if (d === 1) return c < 8 && !(r < 8 && S.v[r * 8 + c]) && !(r > 0 && S.v[(r - 1) * 8 + c]); return c > 0 && !(r < 8 && S.v[r * 8 + c - 1]) && !(r > 0 && S.v[(r - 1) * 8 + c - 1]); };
function chemin(S, j) {  // le plus court chemin vers l'arrivée, sans compter les pions : la liste des cases, ou null
  const de = Array(81).fill(-2), F = [S.p[j]]; de[F[0]] = -1; for (let k = 0; k < F.length; k++) { const i = F[k]; if (arrive(S.co[j], i)) { const L = [i]; for (let x = i; de[x] >= 0;) L.unshift(x = de[x]); return L; } for (let d = 0; d < 4; d++) if (passe(S, i, d) && de[i + PAS[d]] === -2) { de[i + PAS[d]] = i; F.push(i + PAS[d]); } } return null;
}
const VU = new Int32Array(81), FI = new Int32Array(81), DI2 = new Int32Array(81); let tour = 0;
function dist(S, j) {  // la longueur du plus court chemin seulement, bien plus vite : -1 si tout est fermé
  const co = S.co[j]; tour++; let a = 0, z = 1; FI[0] = S.p[j]; DI2[0] = 0; VU[S.p[j]] = tour; while (a < z) { const i = FI[a], e = DI2[a++]; if (arrive(co, i)) return e; for (let d = 0; d < 4; d++) { const b = i + PAS[d]; if (passe(S, i, d) && VU[b] !== tour) { VU[b] = tour; FI[z] = b; DI2[z++] = e + 1; } } } return -1;
}
export const Couloirs = {
  key: 'couloirs', min: 2, max: 4, places: [2, 4], init: n => ({ n, j: 0, co: n === 2 ? [0, 2] : [0, 1, 2, 3], p: n === 2 ? [76, 4] : DEP.slice(), m: Array(n).fill(20 / n), h: Array(64).fill(0), v: Array(64).fill(0), g: null, k: 0 }),
  pas(S, j) { const a = S.p[j], L = []; for (let d = 0; d < 4; d++) { if (!passe(S, a, d)) continue; const b = a + PAS[d]; if (!S.p.includes(b)) { L.push(b); continue; } if (passe(S, b, d) && !S.p.includes(b + PAS[d])) { L.push(b + PAS[d]); continue; } for (const e of [(d + 1) % 4, (d + 3) % 4]) if (passe(S, b, e) && !S.p.includes(b + PAS[e])) L.push(b + PAS[e]); } return [...new Set(L)]; },
  murOk(S, t, i) { const c = i % 8; if (S.h[i] || S.v[i]) return false; if (t === 'h' ? c && S.h[i - 1] || c < 7 && S.h[i + 1] : S.v[i - 8] || S.v[i + 8]) return false; S[t][i] = 1; const ok = S.p.every((_, j) => dist(S, j) >= 0); S[t][i] = 0; return ok; },
  coups(S, j) { const X = { ...S, h: S.h.slice(), v: S.v.slice() }, L = this.pas(S, j).map(i => ['c' + i]); if (S.m[j]) for (const t of ['h', 'v']) for (let i = 0; i < 64; i++) if (this.murOk(X, t, i)) L.push([t + i]); return L.length ? L : [['!Passer']]; },
  joue(S, [k], j) { S.k++; if (k[0] === 'c') { S.p[j] = N(k); if (arrive(S.co[j], S.p[j])) S.g = j; } else if (k[0] !== '!') { S[k[0]][N(k)] = 1; S.m[j]--; } suivant(S); },
  fin: S => S.g != null ? gagne(S, S.g) : S.k > 500 ? nul(S) : null, score: S => S.m,
  ia(S, j, niv, r) {
    const X = { ...S, p: S.p.slice(), m: S.m.slice(), h: S.h.slice(), v: S.v.slice() }, T = Date.now() + 1300, d = q => dist(X, q); let stop = false;
    const murs = q => { const L = new Set(); if (X.m[q]) for (let o = 0; o < S.n; o++) { if (o === q) continue; const C = chemin(X, o); for (let i = 0; i < Math.min(C.length - 1, niv > 1 ? 5 : 7); i++) { const a = Math.min(C[i], C[i + 1]), R = a / 9 | 0, c = a % 9; if (Math.abs(C[i] - C[i + 1]) === 9) { if (c < 8) L.add('h' + (R * 8 + c)); if (c) L.add('h' + (R * 8 + c - 1)); } else { if (R < 8) L.add('v' + (R * 8 + c)); if (R) L.add('v' + ((R - 1) * 8 + c)); } } } return [...L].filter(k => this.murOk(X, k[0], N(k))); };
    const val = q => { let o = 99; for (let i = 0; i < S.n; i++) if (i !== q) o = Math.min(o, d(i)); return (o - d(q)) * 10 - d(q) * .4 + (X.m[q] - Math.max(...X.m.filter((_, i) => i !== q))) * 1.8; };
    const fait = (k, q, f) => { if (k[0] === 'c') { const a = X.p[q]; X.p[q] = N(k); const v = arrive(S.co[q], X.p[q]) ? 1e4 : f(); X.p[q] = a; return v; } X[k[0]][N(k)] = 1; X.m[q]--; const v = f(); X[k[0]][N(k)] = 0; X.m[q]++; return v; };
    const va = (q, p, a, b) => { if (Date.now() > T) stop = true; if (stop) return 0; if (!p) return val(q) + 5; let m = -1e9; for (const k of [...this.pas(X, q).map(i => 'c' + i), ...murs(q)]) { const v = fait(k, q, () => -va((q + 1) % S.n, p - 1, -b, -a)); if (v > m) m = v; if (m > a) a = m; if (a >= b) break; } return m === -1e9 ? val(q) : m; };
    const P = this.pas(S, j).map(i => 'c' + i), L = [...P, ...murs(j)]; if (!L.length) return tire(r, this.coups(S, j)); if (!niv && r() < .15) return [tire(r, L)];
    let N0 = L.map(k => [fait(k, j, () => val(j)) + r() * (niv ? 1.5 : 34) - (k[0] === 'c' ? 0 : niv ? 0 : 6), k]).sort((a, b) => b[0] - a[0]); if (niv < 2 || S.n > 2) return [N0[0][1]];
    for (let p = 1; p <= 6; p++) { let a = -1e9; const R = []; for (const [, k] of N0) { const v = fait(k, j, () => -va(1 - j, p, -1e9, -a)); if (stop) break; R.push([v, k]); a = Math.max(a, v); } if (stop) break; N0 = R.sort((x, y) => y[0] - x[0]); if (a > 9e3) break; } return [N0[0][1]];
  },
};

/* ---------- Shogi : les pièces prises changent de camp et se reposent ---------- */
// une pièce : 1 pion, 2 lance, 3 cavalier, 4 argent, 5 or, 6 fou, 7 tour, 8 roi, + 8 une fois promue ; positive pour le joueur du bas, négative pour celui du haut
const OR = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0]], DI = [[-1, -1], [-1, 1], [1, -1], [1, 1]], DR = [[-1, 0], [1, 0], [0, -1], [0, 1]];
export const PASSH = { 1: [[-1, 0]], 3: [[-2, -1], [-2, 1]], 4: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 1]], 5: OR, 8: [...DI, ...DR], 9: OR, 10: OR, 11: OR, 12: OR, 14: DR, 15: DI }, LONSH = { 2: [[-1, 0]], 6: DI, 7: DR, 14: DI, 15: DR };
const VSH = [0, 100, 300, 320, 500, 550, 850, 1050, 0, 560, 540, 545, 560, 0, 1150, 1350], base = t => t > 8 ? t - 8 : t;
const rois = (b, s) => b.indexOf(8 * s);
function menace(b, i, s) {  // la case i est-elle attaquée par le camp s ? on part de la case et on remonte vers les pièces
  const r = i / 9 | 0, c = i % 9; for (let a = -1; a < 2; a++) for (let d = -1; d < 2; d++) { if (!a && !d) continue; for (let k = 1; k < 9; k++) { const y = r + a * k, x = c + d * k; if (y < 0 || x < 0 || y > 8 || x > 8) break; const q = b[y * 9 + x] * s; if (!b[y * 9 + x]) continue; if (q < 0) break; const da = -a * s, dd = -d * s; if (k === 1 && PASSH[q]?.some(m => m[0] === da && m[1] === dd) || LONSH[q]?.some(m => m[0] === da && m[1] === dd)) return true; break; } }
  for (const d of [-1, 1]) { const y = r + 2 * s, x = c + d; if (y >= 0 && y < 9 && x >= 0 && x < 9 && b[y * 9 + x] === 3 * s) return true; } return false;
}
const mort = (t, i, s) => { const r = s > 0 ? i / 9 | 0 : 8 - (i / 9 | 0); return (t === 1 || t === 2) && r < 1 || t === 3 && r < 2; };
function coupsSh(b, m, s, prises) {  // tous les coups, sans vérifier l'échec : [de, vers, promu] ou [-pièce, vers, 0] pour une pièce reposée
  const L = [], camp = i => s > 0 ? i < 27 : i > 53; for (let i = 0; i < 81; i++) { const t = b[i] * s; if (t <= 0) continue; const r = i / 9 | 0, c = i % 9, va = j => { if (b[j] * s > 0 || prises && !b[j]) return false; if (t < 8 && t !== 5 && (camp(i) || camp(j))) L.push([i, j, 1]); if (!mort(t, j, s) && !(prises && t < 8 && t !== 5 && t !== 4 && camp(j))) L.push([i, j, 0]); return true; };
    for (const [a, d] of PASSH[t] || []) { const y = r + a * s, x = c + d * s; if (y >= 0 && x >= 0 && y < 9 && x < 9) va(y * 9 + x); } for (const [a, d] of LONSH[t] || []) for (let k = 1; k < 9; k++) { const y = r + a * k * s, x = c + d * k * s; if (y < 0 || x < 0 || y > 8 || x > 8) break; const j = y * 9 + x; va(j); if (b[j]) break; } }
  if (!prises) { const col = new Set(); for (let i = 0; i < 81; i++) if (b[i] === s) col.add(i % 9); for (let t = 1; t < 8; t++) if (m[t]) for (let i = 0; i < 81; i++) if (!b[i] && !mort(t, i, s) && !(t === 1 && col.has(i % 9))) L.push([-t, i, 0]); } return L;
}
const faitSh = (b, M, s, [a, z, p]) => { const pris = b[z], m = M[s > 0 ? 0 : 1]; if (a < 0) { b[z] = -a * s; m[-a]--; } else { if (pris) m[base(Math.abs(pris))]++; b[z] = b[a] + (p ? 8 * s : 0); b[a] = 0; } return pris; }, defaitSh = (b, M, s, [a, z, p], pris) => { const m = M[s > 0 ? 0 : 1]; if (a < 0) { b[z] = 0; m[-a]++; } else { b[a] = b[z] - (p ? 8 * s : 0); b[z] = pris; if (pris) m[base(Math.abs(pris))]--; } };
function legauxSh(b, M, s, mat = true) { return coupsSh(b, M[s > 0 ? 0 : 1], s).filter(m => { const x = faitSh(b, M, s, m); let ok = !menace(b, rois(b, s), -s); if (ok && mat && m[0] === -1 && menace(b, rois(b, -s), s)) ok = legauxSh(b, M, -s, false).length > 0; defaitSh(b, M, s, m, x); return ok; }); }  // un pion reposé ne peut pas donner le mat
const cleSh = ([a, z, p]) => a < 0 ? ['r' + -a, 'c' + z] : ['c' + a, 'c' + z];
export const Shogi = {
  key: 'shogi', min: 2, max: 2, init: () => { const f = [2, 3, 4, 5, 8, 5, 4, 3, 2], b = Array(81).fill(0); f.forEach((t, i) => { b[72 + i] = t; b[8 - i] = -t; b[54 + i] = 1; b[18 + i] = -1; }); b[64] = 6; b[70] = 7; b[16] = -6; b[10] = -7; return { n: 2, j: 0, b, m: [Array(8).fill(0), Array(8).fill(0)], h: [], der: null }; },
  leg(S) { return legauxSh(S.b.slice(), S.m.map(x => x.slice()), S.j ? -1 : 1); }, tous(S) { const L = this.leg(S); return L.map(m => [m, m[0] >= 0 && L.some(q => q[0] === m[0] && q[1] === m[1] && q[2] !== m[2]) ? [...cleSh(m), m[2] ? '!Promouvoir' : '!Ne pas promouvoir'] : cleSh(m)]); },
  coups(S) { return this.tous(S).map(x => x[1]); }, joue(S, k, j) { const m = this.tous(S).find(x => x[1].join() === k.join())[0]; S.h.push(S.b.join('') + S.m.join(';')); faitSh(S.b, S.m, j ? -1 : 1, m); S.der = m; S.j = 1 - j; },
  echec(S) { const s = S.j ? -1 : 1, i = rois(S.b, s); return menace(S.b, i, -s) ? i : -1; },
  fin(S) { if (!this.leg(S).length) return gagne(S, 1 - S.j); const c = S.b.join('') + S.m.join(';'); return S.h.filter(x => x === c).length >= 3 || S.h.length > 500 ? nul(S) : null; },
  ia(S, j, niv, r) {
    const b = S.b.slice(), M = S.m.map(x => x.slice()), T = Date.now() + 1500; let stop = false, nn = 0;
    const val = s => { let v = 0; const k = [rois(b, 1), rois(b, -1)]; for (let i = 0; i < 81; i++) { const p = b[i]; if (!p) continue; const q = p > 0 ? 1 : -1, t = p * q, R = i / 9 | 0, av = q > 0 ? 8 - R : R; let x = VSH[t]; if (t !== 8) { const e = k[q > 0 ? 1 : 0], me = k[q > 0 ? 0 : 1], de = Math.max(Math.abs((e / 9 | 0) - R), Math.abs(e % 9 - i % 9)), dm = Math.max(Math.abs((me / 9 | 0) - R), Math.abs(me % 9 - i % 9)); if (t > 3) { x += Math.max(0, 4 - de) * 14; if (t < 6) x += Math.max(0, 3 - dm) * 13; } if (t < 5) x += av * 3; } else x += av > 1 ? -av * 25 : Math.abs(i % 9 - 4) * 12; v += q * x; } for (let t = 1; t < 8; t++) v += (M[0][t] - M[1][t]) * VSH[t] * 1.12; return v * s; };
    const ordre = L => L.map(m => [m, (b[m[1]] ? VSH[Math.abs(b[m[1]])] * 10 - (m[0] >= 0 ? VSH[Math.abs(b[m[0]])] : 0) + 5000 : 0) + m[2] * 900 + (m[0] < 0 ? -50 : 0)]).sort((x, y) => y[1] - x[1]).map(x => x[0]);
    const qs = (s, a, z, p) => { if ((++nn & 255) === 0 && Date.now() > T) stop = true; const v0 = val(s); if (stop || v0 >= z || p < 1) return v0; if (v0 > a) a = v0; for (const m of ordre(coupsSh(b, M[s > 0 ? 0 : 1], s, true))) { if (Math.abs(b[m[1]]) === 8) return 9e4; const x = faitSh(b, M, s, m), v = -qs(-s, -z, -a, p - 1); defaitSh(b, M, s, m, x); if (v >= z) return v; if (v > a) a = v; } return a; };
    const va = (s, p, a, z, e) => { if (p <= 0) return qs(s, a, z, 5); if ((++nn & 127) === 0 && Date.now() > T) stop = true; if (stop) return 0; let m = -1e6; for (const k of ordre(coupsSh(b, M[s > 0 ? 0 : 1], s))) { if (Math.abs(b[k[1]]) === 8) return 1e5 - e; const x = faitSh(b, M, s, k), v = menace(b, rois(b, s), -s) ? -1e6 : -va(-s, p - 1, -z, -a, e + 1); defaitSh(b, M, s, k, x); if (stop) return 0; if (v > m) m = v; if (m > a) a = m; if (a >= z) break; } return m <= -1e6 ? -1e5 + e : m; };
    const s = j ? -1 : 1, br = [240, 35, 0][niv]; let L = ordre(legauxSh(b, M, s)), bon = L[0]; for (let p = 1; p <= [1, 2, 9][niv]; p++) { let a = -1e9, c = null; const R = []; for (const m of L) { const x = faitSh(b, M, s, m), v = -va(-s, p - 1, -1e9, br ? 1e9 : -a, 1) + (r() - .5) * 2 * br; defaitSh(b, M, s, m, x); if (stop) break; R.push([v, m]); if (v > a) { a = v; c = m; } } if (stop) break; bon = c; L = R.sort((x, y) => y[0] - x[0]).map(x => x[1]); if (a > 9e4) break; }
    return this.tous(S).find(x => x[0].join() === bon.join())[1];
  },
};
// pour vérifier les règles : le nombre de positions après p coups (30, 900, 25470)
export const compteSh = (S, p) => { const va = (b, M, s, p) => { const L = legauxSh(b, M, s); return p < 2 ? L.length : L.reduce((a, m) => { const x = faitSh(b, M, s, m), n = va(b, M, -s, p - 1); defaitSh(b, M, s, m, x); return a + n; }, 0); }; return va(S.b, S.m, 1, p); };
