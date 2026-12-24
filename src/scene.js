// la table en pixel art : un jeu décrit les dessins qu'il veut voir (draw) ; la scène compare avec ce qui est déjà là et anime la différence.
// Tout est mesuré en cases (x vers la droite, z vers le bas), peint sur une petite toile puis agrandi K fois sans flou. Rien n'est redessiné quand rien ne bouge.
import { pack } from './fichiers.js';
import { FORMES } from './formes.js';
import { feuille, recolore, quart, toile } from './pixels.js';
const ease = k => 1 - (1 - k) ** 3, TAU = Math.PI * 2;
export async function creerTable(canvas, opts = {}) {
  const paq = await pack('images'), IMG = {}; await Promise.all(Object.keys(paq.idx).map(async k => { const i = new Image(); i.src = paq.url(k); await i.decode(); IMG[k] = i; }));
  const g = canvas.getContext('2d', { alpha: !!opts.alpha }), outils = { IMG, lettres: opts.lettres || 'VDRA' }; let E = { s: 50, ox: 0, oy: 0, az: 0, W: 1, H: 1, K: 1 }, PIECES = new Map(), ORDRE = [], bouge = new Set(), raf = 0, porteK = null, fond = null, decor = null, cleF = '';
  // chaque dessin est fait une fois à la bonne taille et dans le bon sens, avec son ombre à part
  const SPR = new Map(); function sprite(f, o, ech = 1, q = 0, p = E.s) {
    const F = FORMES[f], P = p * ech, cle = [f, F.cle(o), P.toFixed(1), F.rond ? 0 : q].join('|'); let S = SPR.get(cle); if (S) return S; const [w, h] = F.dim(o), c = quart(F.fait ? F.fait(o, P, outils) : feuille(Math.ceil((w + .12) * P / 2) * 2, Math.ceil((h + .12) * P / 2) * 2, P, (g, W, H) => { g.translate(W / 2, H / 2); g.scale(P, P); F.dessine(g, o, outils); }), F.rond ? 0 : q);
    S = { c, omb: F.plat ? null : recolore(c, () => [22, 12, 28]) }; SPR.set(cle, S); return S;
  }
  const vers = (x, z) => { const c = Math.cos(E.az), s = Math.sin(E.az); return [E.ox + (x * c - z * s) * E.s, E.oy + (x * s + z * c) * E.s]; }, dirty = () => { raf ||= requestAnimationFrame(tour); };
  function etat(p, t) {  // où est la pièce maintenant ; vrai tant qu'elle bouge
    const { de, a, o } = p, k = Math.max(0, Math.min(1, (t - p.t0) / p.d)), e = ease(k), A = p.la; A.cache = t < p.t0 && p.neuve; if (o.chemin && k < 1 && t >= p.t0) { const L = o.chemin, q = k * (L.length - 1), i = Math.min(L.length - 2, Math.floor(q)), f = q - i; A.x = L[i][0] + (L[i + 1][0] - L[i][0]) * f; A.z = L[i][1] + (L[i + 1][1] - L[i][1]) * f; A.h = Math.sin(Math.PI * f) * .35; } else { A.x = de.x + (a.x - de.x) * e; A.z = de.z + (a.z - de.z) * e; A.h = (de.y + (a.y - de.y) * e) + (o.saut && k < 1 ? Math.sin(Math.PI * k) * o.saut * .5 : 0); }
    A.r = de.r + (a.r - de.r) * e; A.s = de.s + (a.s - de.s) * e; A.op = de.op + (a.op - de.op) * e; A.k = k; A.fl = p.av && k < 1 ? Math.cos(Math.PI * k) : 1; A.rl = o.roule != null && p.roule !== undefined && k < 1 && p.lance ? k : null; return k < 1;
  }
  function peint(p) {
    const A = p.la, o = p.o; if (A.cache || A.s <= .001 || A.op <= .01) return; let f = p.f, oo = o, sx = 1; if (p.av && A.k < 1) { sx = Math.max(.03, Math.abs(A.fl)); if (A.fl > 0) { f = p.av[0]; oo = p.av[1]; } } let r = A.r; if (A.rl != null) { r += (1 - A.rl) * 9; oo = { ...o, v: 1 + (A.rl * 11 + (o.v || 0) + p.id.charCodeAt(p.id.length - 1)) % 6 | 0 }; }
    const S = sprite(f, oo, p.a.s || 1, (Math.round(r / (Math.PI / 2)) % 4 + 4) % 4), [X, Y] = vers(A.x, A.z), e = A.s / (p.a.s || 1), w = Math.max(1, Math.round(S.c.width * e * sx)), h = Math.max(1, Math.round(S.c.height * e)), up = Math.round(A.h * E.s * .55), x = Math.round(X - w / 2), y = Math.round(Y - h / 2), d = Math.max(1, Math.round(E.s * .06));
    if (S.omb && o.ombre !== false) { g.globalAlpha = A.op * .3; g.drawImage(S.omb, x + (d >> 1) + (up >> 2), y + d + (up >> 2), w, h); } g.globalAlpha = A.op; g.drawImage(S.c, x, y - up, w, h); g.globalAlpha = 1;
  }
  function tour() {
    raf = 0; const t = performance.now(); for (const p of [...bouge]) if (!etat(p, t)) { bouge.delete(p); p.av = null; p.lance = false; p.neuve = false; if (p.fin) { PIECES.delete(p.id); ORDRE = ORDRE.filter(q => q !== p); } }
    g.imageSmoothingEnabled = false; if (fond) g.drawImage(fond, 0, 0, E.W, E.H); else g.clearRect(0, 0, E.W, E.H); const haut = []; for (const p of ORDRE) { const v = !p.o.fixe && bouge.has(p) && !p.fin && t >= p.t0 && (p.o.saut || p.o.chemin); if (v || p.o.k && porteK?.includes(p.o.k)) haut.push(p); else peint(p); } for (const p of haut) peint(p); if (bouge.size) dirty();
  }
  function peintFond() {
    if (!decor) return; const { W, H, s, ox, oy, az } = E; fond = toile(W, H, g => { decor.paysage?.(g, { x0: -ox, z0: -oy, W, H, p: s, IMG }); if (!decor.plateau) return; const c = feuille(W, H, s, f => { f.translate(ox, oy); f.scale(s, s); if (decor.tourne) f.rotate(az); decor.plateau(f, null, az); }), d = Math.max(2, Math.round(s * .16)); g.globalAlpha = .34; g.drawImage(recolore(c, () => [22, 12, 28]), d >> 1, d); g.globalAlpha = 1; g.drawImage(c, 0, 0); });
  }
  // le décor : { cle, paysage(g, zone), plateau(g, zone) }, repeint seulement quand sa clé ou la taille change
  function pose(d) { if (d.cle === cleF) return; cleF = d.cle; decor = d; peintFond(); dirty(); }
  function poser(liste, { anime = true, neuf = false } = {}) {
    const now = performance.now(), vu = new Set(), N = []; porteK = null;
    for (const [id, f, o] of liste) {
      vu.add(id); let p = PIECES.get(id); const a = { x: o.x || 0, z: o.z || 0, y: o.y || 0, r: o.r || 0, s: o.s ?? 1, op: o.op ?? 1 }, cle = f + FORMES[f].cle(o), sig = [a.x, a.z, a.y, a.r, a.s, a.op, cle, o.roule].join(); if (!p || neuf) { const e = o.entre, depart = !anime || neuf ? a : { ...a, x: e?.p?.[0] ?? a.x, z: e?.p?.[1] ?? a.z, s: e ? e.s ?? a.s : a.s * .2, op: e ? a.op : 0 }; p = { id, la: { ...a, h: a.y }, de: depart, neuve: true, sig: '' }; PIECES.set(id, p); }
      p.fin = false; N.push(p); if (sig === p.sig) { p.garde = o.garde; p.o = { ...o, chemin: p.o.chemin, saut: p.o.saut }; p.f = f; continue; }
      if (p.sig) { const L = p.la; p.de = { x: L.x, z: L.z, y: L.h, r: L.r, s: L.s, op: L.op }; if (o.retourne && p.cle !== cle && anime) p.av = [p.f, p.o]; p.lance = o.roule != null && o.roule !== p.roule && anime && !p.garde; } else p.lance = o.roule != null && anime && !neuf; p.roule = o.roule; p.garde = o.garde; p.sig = sig; p.cle = cle; p.f = f; p.o = o; p.a = a; p.t0 = now + (anime ? o.attend || 0 : 0); p.d = anime ? o.duree || 240 : 1; if (anime && !neuf) bouge.add(p); else { p.t0 = now - 9; p.neuve = false; etat(p, now); bouge.delete(p); p.av = null; p.lance = false; }
    }
    for (const p of PIECES.values()) if (!vu.has(p.id)) { if (!anime || neuf) { PIECES.delete(p.id); bouge.delete(p); } else if (!p.fin) { const L = p.la; p.fin = true; p.de = { x: L.x, z: L.z, y: L.h, r: L.r, s: L.s, op: L.op }; p.a = { ...p.a, s: L.s * .4, op: 0 }; p.o = { ...p.o, chemin: null, saut: 0, k: null }; p.sig = ''; p.t0 = now + (p.o.sortie || 0); p.d = 190; p.neuve = false; bouge.add(p); N.push(p); } else N.push(p); }
    ORDRE = N; dirty();
  }
  // K : combien de points de l'écran pour un pixel du dessin, le plus gros possible ; p : les pixels par case voulus par le jeu
  function cadrer({ w = 8, d = 8, cx = 0, cz = 0, az = 0, gauche = 0, droite = 0, haut = 0, bas = 0, p: [mini, maxi] = [14, 40] } = {}) {
    const B = canvas.parentElement, D = devicePixelRatio || 1, LW = (B.clientWidth || 1) * D, LH = (B.clientHeight || 1) * D, lw = LW - (gauche + droite) * D, lh = LH - (haut + bas) * D, c = Math.min(Math.max(60, lw) / w, Math.max(60, lh) / d), K = Math.max(1, Math.floor(c / mini)), s = Math.max(6, Math.min(maxi, Math.floor(c / K / 2 + .06) * 2)), W = Math.ceil(LW / K), H = Math.ceil(LH / K), F = { W, H, K, D, s, az, ox: Math.round((gauche * D + lw / 2) / K - cx * s), oy: Math.round((haut * D + lh / 2) / K - cz * s) }; if (Object.keys(F).every(k => F[k] === E[k])) return; if (F.s !== E.s) SPR.clear();
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } canvas.style.width = W * K / D + 'px'; canvas.style.height = H * K / D + 'px'; E = F; cleF = ''; if (decor) { cleF = decor.cle; peintFond(); } dirty(); tour();
  }
  const point = e => { const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) * E.W / b.width - E.ox, y = (e.clientY - b.top) * E.H / b.height - E.oy, c = Math.cos(E.az), s = Math.sin(E.az); return [(x * c + y * s) / E.s, (-x * s + y * c) / E.s]; };
  // les clés des dessins sous la souris, de celui du dessus à celui du dessous
  const touche = e => { const [x, z] = point(e), R = []; for (let i = ORDRE.length; i--;) { const p = ORDRE[i]; if (p.fin || !p.o.k) continue; const [w, h] = FORMES[p.f].dim(p.o), r = p.a.r - E.az * (p.o.colle ? 0 : 1), dx = x - p.a.x, dz = z - p.a.z, u = (dx * Math.cos(r) + dz * Math.sin(r)) / p.a.s, v = (-dx * Math.sin(r) + dz * Math.cos(r)) / p.a.s; if (FORMES[p.f].rond ? Math.hypot(u, v) < w / 2 : Math.abs(u) < w / 2 && Math.abs(v) < h / 2) R.push(p.o.k); } return R; };
  const ecran = (x, z) => { const b = canvas.getBoundingClientRect(), [X, Y] = vers(x, z); return [b.left + X * b.width / E.W, b.top + Y * b.height / E.H]; };
  function porte(K, dx, dz) { porteK = K; for (const p of ORDRE) if (!p.fin && p.o.k && K.includes(p.o.k)) { bouge.delete(p); Object.assign(p.la, { x: p.a.x + dx, z: p.a.z + dz, h: .5, r: p.a.r, s: p.a.s, op: 1, k: 1, cache: false }); p.sig = 'x'; } dirty(); }
  function fete() { const now = performance.now(); for (const p of ORDRE) if (!p.fin && FORMES[p.f].fete && p.la.op > .5) { p.de = { ...p.a }; p.o = { ...p.o, chemin: null, saut: 1 }; p.t0 = now + Math.hypot(p.a.x, p.a.z) * 60; p.d = 430; p.neuve = false; bouge.add(p); } dirty(); }
  return { pose, poser, porte, fete, cadrer, point, touche, ecran, dirty, IMG, sprite, get calme() { return !bouge.size; }, get s() { return E.s; }, maintenant() { for (const p of bouge) { p.t0 = -1e9; } tour(); }, fermer() { cancelAnimationFrame(raf); SPR.clear(); } };
}
