// à coller dans la page d'essai : joue chaque jeu avec de vrais clics et dit lesquels ne répondent pas
window.essaiSouris = async (cles, tours = 12) => {
  const R = [], cv = document.querySelector('canvas.table'), att = t => new Promise(r => setTimeout(r, t)), ev = (t, x, y) => cv.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, button: 0, pointerId: 1, bubbles: true })), clic = (x, y) => { ev('pointerdown', x, y); ev('pointerup', x, y); };
  for (const k of cles) { pl.lance(k, { niv: 0 }); await att(80); let n = 0, rate = [];
    for (let i = 0; i < 900 && n < tours && pl.A.P && !pl.A.P.M.fin; i++) { const P = pl.A.P, Z = pl.legaux(); if (!Z.length) { await att(25); continue; } await att(30); const m = Z[Math.random() * Z.length | 0], L0 = P.M.coups.length, D = pl.JEUX.find(g => g.key === k).v;
      for (const c of m) { if (P.M.coups.length > L0) break; if (c[0] === '!' || k === 'yams' && c[0] === 'f') { pl.agit(c); await att(10); continue; } await att(430); pl.table.maintenant?.(); const p = pl.pieces(P.M, pl.G.V, pl.G.ids).filter(q => q[2].k === c).at(-1)?.[2], o = D.ou?.(P.M.S, c, pl.G.V) || (p && [p.x, p.z]); if (!o) { rate.push(c + ' sans endroit'); pl.agit(c); continue; } const t = p && k !== 'reussite' && !/^[po]/.test(c) ? [p.x, p.z] : o, s = pl.table.ecran(t[0], t[1]), B = cv.getBoundingClientRect(); if (s[0] < 0 || s[1] < 0 || s[0] > B.width || s[1] > B.height) rate.push(c + ' hors écran'); clic(s[0] + B.left, s[1] + B.top); await att(15); }
      if (P.M.coups.length === L0) { rate.push(m.join('+') + ' refusé'); pl.agit('?'); pl.A.joue(P.moi < 0 ? 0 : P.moi, m); } else if (P.M.coups[L0]?.[1].join('+') !== m.join('+')) rate.push(m.join('+') + ' → ' + P.M.coups[L0]?.[1].join('+')); n++; await att(60); }
    R.push(k + ' ' + n + ' coups' + (rate.length ? ' ✗ ' + rate.length + ' : ' + rate.slice(0, 5).join(' ; ') : ' ok')); }
  return R.join('\n');
};
