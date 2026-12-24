// la feuille des jeux de dessin : dessiner, regarder les autres dessiner en direct, deviner, écrire, puis tourner les pages des carnets
import { LA, HA, COULEURS, TAILLES, trait, remplit, pose, points, segment, image } from './regles/dessin.js';
import { creerParoles } from './paroles.js';
import { MOTS, PHRASES } from './mots.js';
const RVB = COULEURS.map(c => { const n = parseInt(c.slice(1), 16); return 0xff000000 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16; });
const NOMS = ['Gomme', 'Noir', 'Gris', 'Rouge', 'Orange', 'Jaune', 'Vert clair', 'Vert', 'Bleu clair', 'Bleu', 'Bleu nuit', 'Violet', 'Rose', 'Beige', 'Marron', 'Brun'];
export function creerAtelier({ root, h, btn, ic, I, T, EN, A, avatar, message }) {
  let el = null, cle = '', px, file = [], raf = 0, vus = 0, D0 = null, tic = 0; const O = { c: 1, z: 1, seau: false }, U = {};
  const lang = EN ? 1 : 0, mot = i => MOTS[i]?.[lang] || '', phrase = t => t[0] === '#' ? PHRASES[+t.slice(1)]?.[lang] || '…' : t || '…', reste = () => Math.max(0, (A.P?.limite || 0) - Date.now());
  const nomDe = j => A.P.M.def.s[j]?.nom || '';
  const image32 = () => { const g = U.toile.getContext('2d'), D = g.createImageData(LA, HA), a = new Uint32Array(D.data.buffer); for (let i = 0; i < a.length; i++) a[i] = RVB[px[i]]; g.putImageData(D, 0, 0); };
  const montre = () => { raf ||= requestAnimationFrame(() => { raf = 0; if (!el) return; if (file.length) { for (let n = Math.ceil(file.length / 24); n--;) file.shift()(); montre(); } image32(); }); };
  // ce qu'un autre dessine arrive par paquets : on le retrace petit à petit
  function suit(D) { if (D !== D0 || D.length < vus) { px = image(D); file = []; } else for (const e of D.slice(vus)) { if (e[0] === 'f' || e === 'x') file.push(() => pose(px, e)); else { const c = parseInt(e[1], 16), z = +e[2], P = points(e); P.forEach((p, i) => file.push(() => segment(px, c, z, P[Math.max(0, i - 1)], p))); } } D0 = D; vus = D.length; montre(); }

  /* ---------- mon dessin : tracé tout de suite ici, envoyé par paquets ---------- */
  const M = { D: [], pts: null, neuf: true, att: [], actif: false, t: 0, pas: 700 };
  const range = () => { if (M.pts?.length > (M.neuf ? 0 : 1)) { const e = trait(M.neuf, O.seau ? 1 : O.c, O.z, M.pts); M.D.push(e); M.att.push(e); M.neuf = false; M.pts = [M.pts.at(-1)]; } };
  function envoie() { clearTimeout(M.t); M.t = 0; range(); while (M.att.length) { const L = []; let n = 0; while (M.att.length && L.length < 40 && n + M.att[0].length < 6000) { n += M.att[0].length; L.push(M.att.shift()); } if (!A.joue(A.P.moi, L)) { M.att = []; message(T('La feuille est pleine : efface pour continuer.')); return; } } }
  const bientot = () => { M.t ||= setTimeout(envoie, M.pas); };
  const ajoute = e => { M.att.push(e); if (e === 'u') { while (M.D.length && M.D.pop()[0] === 's'); px = image(M.D); } else { M.D.push(e); pose(px, e); } montre(); bientot(); };
  const annule = () => { if (!M.actif) return false; range(); M.pts = null; if (M.D.length) ajoute('u'); return true; }, efface = () => { if (M.D.length && M.D.at(-1) !== 'x') ajoute('x'); };
  const ou = e => { const b = U.toile.getBoundingClientRect(); return [Math.max(0, Math.min(LA - 1, Math.floor((e.clientX - b.left) / b.width * LA))), Math.max(0, Math.min(HA - 1, Math.floor((e.clientY - b.top) / b.height * HA)))]; };
  function branche(c) {
    c.onpointerdown = e => { if (!M.actif || e.button) return; const p = ou(e); if (O.seau) return ajoute(remplit(O.c, ...p)); try { c.setPointerCapture(e.pointerId); } catch {} M.pts = [p]; M.neuf = true; segment(px, O.c, O.z, p, p); montre(); };
    c.onpointermove = e => { if (!M.actif || !M.pts) return; for (const v of [...(e.getCoalescedEvents?.() || []), e]) { const p = ou(v), d = M.pts.at(-1); if (p[0] === d[0] && p[1] === d[1]) continue; M.pts.push(p); segment(px, O.c, O.z, d, p); } montre(); bientot(); };
    c.onpointerup = c.onpointercancel = () => { if (!M.pts) return; range(); M.pts = null; bientot(); };
  }
  function outils(fini) {
    const appuie = (b, on) => { b.setAttribute('aria-pressed', on); return b; }, refait = () => { range(); U.outils.replaceWith(U.outils = outils(fini)); };
    return h('div', 'crayons', h('div', 'couleurs', COULEURS.map((c, i) => { const b = appuie(btn('', () => { O.c = i; if (!i) O.seau = false; refait(); }, i ? null : ic(I.gomme)), O.c === i); b.style.background = c; b.title = T(NOMS[i]); b.setAttribute('aria-label', b.title); return b; })),
      h('div', 'tailles', TAILLES.map((t, i) => { const p = h('i'); p.style.width = p.style.height = 4 + i * 5 + 'px'; const b = appuie(btn('', () => { O.z = i; O.seau = false; refait(); }, p), !O.seau && O.z === i); b.setAttribute('aria-label', T('Taille {n}', { n: i + 1 })); return b; }), Object.assign(appuie(btn('', () => { O.seau = !O.seau; refait(); }, ic(I.seau)), O.seau), { title: T('Remplir') })),
      h('div', 'tailles', Object.assign(btn('', annule, ic(I.annuler)), { title: T('Annuler') }), Object.assign(btn('', efface, ic(I.poubelle)), { title: T('Tout effacer') })), fini ? btn('grand', () => { envoie(); A.joue(A.P.moi, ['!Fini']); }, T('J’ai fini')) : null);
  }
  function commence(pas, D) { M.D = D.slice(); Object.assign(M, { pts: null, att: [], actif: true, pas }); px = image(M.D); file = []; montre(); }
  const lache = () => { clearTimeout(M.t); Object.assign(M, { t: 0, pts: null, att: [], actif: false }); U.inp = U.go = U.attend = null; };

  /* ---------- les écrans ---------- */
  const saisie = (txt, n, va, bouton, plus) => { const inp = Object.assign(h('input'), { maxLength: n, placeholder: txt, spellcheck: true, autocomplete: 'off' }), go = () => { const v = inp.value.trim(); if (v) { va(v); inp.value = ''; inp.oninput?.(); } }; inp.setAttribute('aria-label', txt); inp.onkeydown = e => { if (e.key !== 'Escape') e.stopPropagation(); if (e.key === 'Enter') go(); }; U.inp = inp; U.go = go; setTimeout(() => inp.isConnected && inp.focus({ preventScroll: true }), 60); return h('div', 'saisie', inp, plus, btn('grand', go, bouton)); };
  const cadre = (titre, bas, dessus) => { U.toile = Object.assign(h('canvas', 'papier'), { width: LA, height: HA }); branche(U.toile); U.titre = h('div', 'consigne', titre); U.sec = h('b'); U.barre = h('i'); U.zone = h('div', 'pupitre', h('div', 'feuillet', U.toile, dessus)); el.replaceChildren(h('header', '', U.titre, h('div', 'sablier', U.sec, h('span', '', U.barre))), U.zone, h('footer', '', bas)); el.classList.toggle('dessine', M.actif); tailleF(); };
  const grosMot = (a, b) => [a ? h('span', '', a) : null, h('b', '', b)];
  function tailleF() { if (!U.zone) return; const r = devicePixelRatio || 1, k = Math.max(1, Math.floor(Math.min((U.zone.clientWidth - 8) / LA, (U.zone.clientHeight - 8) / HA) * r)) / r; U.toile.style.width = k * LA + 'px'; U.toile.style.height = k * HA + 'px'; }
  function trous(S) { const m = mot(S.mot), L = [...m], N = L.flatMap((c, i) => /[\p{L}]/u.test(c) ? [i] : []), f = 1 - reste() / (A.P.duree || 1), v = new Set(); if (S.e === 'dessin') { if (f > .5 && N.length > 2) v.add(N[S.mot * 7 % N.length]); if (f > .75 && N.length > 5) v.add(N[(S.mot * 7 + (N.length >> 1)) % N.length]); } return L.map((c, i) => c === ' ' ? '\u2003' : N.includes(i) && !v.has(i) ? '_' : c).join('\u2009'); }
  function devine(S, moi) {
    const d = moi === S.j; lache(); if (S.e === 'dessin' && d) commence(700, S.D);
    if (S.e === 'mot') { px = image([]); return cadre(h('span', '', d ? T('Choisis ce que tu vas dessiner') : T('{nom} choisit un mot…', { nom: nomDe(S.j) })), null, d ? h('div', 'surmot', S.ch.map((m, i) => btn('grand', () => A.joue(moi, ['m' + i]), mot(m)))) : null); }
    if (S.e === 'vu') return cadre(grosMot(T('C’était'), mot(S.mot)), h('div', 'gains', S.g.map((x, j) => x ? h('span', '', nomDe(j), h('b', '', '+' + x)) : null).filter(Boolean).length ? S.g.map((x, j) => x ? h('span', '', nomDe(j), h('b', '', '+' + x)) : null) : h('span', '', T('Personne n’a trouvé'))));
    if (d) return cadre(grosMot(T('Dessine'), mot(S.mot)), U.outils = outils()); if (moi < 0) return cadre(h('b', '', trous(S)), null);
    if (S.ok.includes(moi)) return cadre(grosMot(T('Trouvé !'), mot(S.mot)), h('div', 'gains', h('span', '', T('Les autres cherchent encore'), h('b', '', '+' + S.g[moi]))));
    cadre(h('b', 'trous', trous(S)), saisie(T('Ta réponse'), 40, v => A.joue(moi, ['=' + v]), T('Deviner')));
  }
  function telephone(S, moi) {
    const R = A.P.M.g; lache(); if (S.e === 'album') { const c = S.c, k = S.k, L = S.L[c], des = R.dessin(k), a = nomDe(R.auteur(S, c, k)); U.vote = h('b'); U.coeur = btn('grand clair', () => A.joue(moi, ['♥']), ic(I.coeur), T('J’aime'), U.vote);
      return cadre([h('span', '', T('Carnet de {nom}', { nom: nomDe(c) })), h('b', '', k ? phrase(L[des ? k - 1 : k - 2]?.t || '') : '')], h('div', 'album', h('p', '', h('span', '', T(des ? '{nom} a dessiné' : k ? '{nom} a vu' : '{nom} a écrit', { nom: a })), des || !k ? null : h('b', '', phrase(L[k].t))), moi >= 0 && R.auteur(S, c, k) !== moi ? U.coeur : h('span', 'cote-coeur', ic(I.coeur), U.vote), moi === c ? btn('grand', () => A.joue(moi, ['!Suivant']), T('Page suivante')) : null), k ? null : h('div', 'ecrit', phrase(L[0].t))); }
    const fait = moi < 0 || S.f.includes(moi), c = R.carnet(S, Math.max(0, moi)), L = S.L[c]; if (fait) { px = image([]); U.attend = h('p'); return cadre(h('span', '', moi < 0 ? T('Tu regardes cette partie') : T('C’est envoyé !')), null, h('div', 'ecrit doux', U.attend)); }
    if (R.dessin(S.k)) { commence(3000, L[S.k].D); return cadre(grosMot(T('Dessine'), phrase(L[S.k - 1].t)), U.outils = outils(true)); }
    const va = v => A.joue(moi, ['=' + (idee >= 0 && v === PHRASES[idee][lang] ? '#' + idee : v)]); let idee = -1; const vue = h('div', 'ecrit'); if (S.k) return cadre(h('b', '', T('Que vois-tu sur ce dessin ?')), saisie(T('Décris le dessin'), 80, va, T('Envoyer')));
    px = image([]); cadre(h('b', '', T('Écris une phrase drôle à dessiner')), saisie(T('Ta phrase'), 80, va, T('Envoyer'), btn('grand clair', () => { idee = Math.random() * PHRASES.length | 0; U.inp.value = PHRASES[idee][lang]; U.inp.oninput(); U.inp.focus(); }, T('Une idée'))), vue); const inp = U.inp; inp.oninput = () => { vue.textContent = inp.value; };
  }
  const PA = creerParoles({ h, btn, ic, I, T, A, U, lang, cadre, grosMot, saisie, nomDe, avatar, message });
  function maj() {
    const P = A.P; if (!el || !P) return; const S = P.M.S, pa = PA[P.M.def.jeu]; if (pa) { const k = [P.M.def.g, P.moi, ...pa.cle(S, P.moi)].join(); if (k !== cle) { cle = k; lache(); suit(VIDE); pa.va(S, P.moi); montre(); } return pa.maj(S); }
    const dv = P.M.def.jeu === 'devine', moi = P.moi, k = dv ? [P.M.def.g, S.t, S.e, S.ok.includes(moi), moi].join() : [P.M.def.g, S.e, S.k, S.c, S.f.includes(moi), moi].join();
    if (k !== cle) { cle = k; D0 = null; vus = 0; (dv ? devine : telephone)(S, moi); }
    if (!M.actif) { const R = P.M.g, L = dv ? null : S.L[S.e === 'album' ? S.c : R.carnet(S, Math.max(0, moi))], n = S.k; suit(dv ? S.D : S.e === 'album' ? L[R.dessin(n) ? n : n - 1]?.D || VIDE : !S.f.includes(moi) && moi >= 0 && n && !R.dessin(n) ? L[n - 1].D : VIDE); }
    if (!dv && S.e === 'album') { const V = S.v[S.c][S.k]; U.vote.textContent = V.length || ''; U.coeur.classList.toggle('plein', V.includes(moi)); } else if (!dv && U.attend) U.attend.textContent = T('On attend : {noms}', { noms: P.M.qui().map(nomDe).join(', ') });
  }
  const VIDE = [];
  function bat() { const P = A.P; if (!el || !P) return; const r = P.M.fin ? 0 : reste(), S = P.M.S; if (!U.sec) return; U.sec.textContent = P.M.fin ? '' : Math.ceil(r / 1000); U.barre.style.width = Math.min(100, r / (P.duree || 1) * 100) + '%'; el.classList.toggle('presse', !P.M.fin && r < 10000 && S.e !== 'vu' && S.e !== 'album'); if (P.M.def.jeu === 'intrus' && r > 0 && r < 1300 && P.M.qui().includes(P.moi)) U.go?.();
    const t = el.querySelector('.trous'); if (t) { const x = trous(S); if (t.textContent !== x) t.textContent = x; } if (P.M.def.jeu === 'telephone' && S.e === 'page' && r > 0 && r < 1300 && !S.f.includes(P.moi)) { if (M.actif) envoie(); else U.go?.(); } }
  return { ouvre() { if (!el?.isConnected) { cle = ''; el = h('section', 'atelier'); root.querySelector('.ui').prepend(el); clearInterval(tic); tic = setInterval(bat, 250); } maj(); bat(); }, ferme() { lache(); clearInterval(tic); el?.remove(); el = null; cle = ''; }, maj, annule, taille: tailleF,
    // les réponses des autres, dans le panneau
    fil() { const P = A.P, S = P.M.S; if (P.M.def.jeu !== 'devine' || !S.dit.length) return null; return h('ol', 'fil', S.dit.slice(-7).map(([j, t, q]) => h('li', q === 1 ? 'juste' : q === 2 ? 'pres' : '', h('b', '', nomDe(j)), ' ', h('span', '', q === 1 ? T('a trouvé !') : q === 2 ? j === P.moi ? t + ' : ' + T('tout près !') : T('est tout près') : t)))); },
    etat(M2, moi) { const S = M2.S; if (PA[M2.def.jeu]) return PA.etat(S, M2.def.jeu, moi); if (M2.def.jeu === 'devine') return S.e === 'vu' ? T('Le mot était : {mot}', { mot: mot(S.mot) }) : S.j === moi ? T('À toi de dessiner') : S.e === 'mot' ? T('{nom} choisit un mot…', { nom: nomDe(S.j) }) : T('{nom} dessine', { nom: nomDe(S.j) }); return S.e === 'album' ? T('On ouvre les carnets') : S.f.includes(moi) ? T('Les autres finissent…') : M2.g.dessin(S.k) ? T('À toi de dessiner') : T('À toi d’écrire'); } };
}
