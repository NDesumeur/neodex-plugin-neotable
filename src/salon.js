// le salon entre amis, le même pour tous les jeux. L'hôte tient la liste des places et numérote les coups ; chacun garde la partie entière,
// donc si l'hôte s'en va le suivant continue, et quelqu'un qui revient reçoit la graine et tous les coups.
import { REGLES } from './regles/index.js';
export const VERSION = 1;
export function creerSalon(ctx, H) {  // H : { nom(), change(), depart(def, coups), coup(n, j, m, h), partie(), dit(nom, k), message(texte), absent(id), retour(id, nom), versSalon(), T }
  const L = { code: '', id: '', hote: false, J: [], e: null, prets: {} }, T = H.T, room = ctx.room; let ecoute = false;
  const envoie = (d, a) => { if (L.code) room.send(d, a).catch(() => {}); }, hote = () => L.J.find(j => j.hote);
  const partage = () => { if (L.hote) envoie({ t: 'salon', e: L.e }); H.change(); };
  function entre(r) { Object.assign(L, { code: r.code, id: r.id, hote: r.host, e: null, J: [...r.joueurs.map(j => ({ id: j.id, nom: j.name, hote: j.host })), { id: r.id, nom: H.nom(), hote: r.host }] }); if (!ecoute) { ecoute = true; room.on(recoit); } envoie({ t: 'salut', v: VERSION }); H.change(); }
  function ferme(txt) { const c = L.code; Object.assign(L, { code: '', id: '', hote: false, J: [], e: null, prets: {} }); if (txt) H.message(txt); if (c) H.ferme(); H.change(); }
  function recoit(ev) {  // les messages viennent d'un autre PC : rien n'est cru sur parole
    if (!L.code) return; const de = ev.from && L.J.find(j => j.id === ev.from), d = ev.data;
    if (ev.t === 'fin') return ferme(T('La connexion avec le salon est coupée.'));
    if (ev.t === 'arrive') { if (!L.J.some(j => j.id === ev.id)) L.J.push({ id: ev.id, nom: ev.name, hote: false }); H.message(T('{nom} rejoint le salon', { nom: ev.name })); if (L.hote) { H.retour(ev.id, ev.name); envoie({ t: 'salon', e: L.e }, ev.id); const P = H.partie(); if (P) envoiePartie(P, ev.id); } return H.change(); }
    if (ev.t === 'part') { const p = L.J.find(j => j.id === ev.id); L.J = L.J.filter(j => j.id !== ev.id); if (ev.hote) L.J.forEach(j => { j.hote = j.id === ev.hote; }); const moi = ev.hote === L.id && !L.hote; if (moi) { L.hote = true; L.e ??= null; } if (p) H.message(T('{nom} quitte le salon', { nom: p.nom })); if (L.hote) H.absent(ev.id); return partage(); }
    if (ev.t !== 'msg' || !d || typeof d !== 'object' || !de) return;
    if (d.t === 'salut' && d.v !== VERSION) return H.message(T('{nom} n’a pas la même version de NeoTable : mettez-la à jour tous les deux.', { nom: de.nom }));
    if (d.t === 'dit') return H.dit(de.nom, String(d.k).slice(0, 12), de.id);
    if (d.t === 'propose') { de.veut = String(d.k).slice(0, 20); return H.change(); }
    if (d.t === 'vote' && L.hote) return H.vote(de.id, d.v === true);
    if (d.t === 'joue' && L.hote) return H.demande(de.id, d.j | 0, d.m, d.n | 0);
    if (d.t === 'quoi' && L.hote) { const P = H.partie(); return P && envoiePartie(P, de.id); }
    if (!de.hote) return;  // le reste ne vient que de l'hôte
    if (d.t === 'salon') { if (!d.e || !Object.hasOwn(REGLES, d.e.k)) return; L.e = { k: d.e.k, o: d.e.o || {}, sc: d.e.sc || {}, f: Array.isArray(d.e.f) ? d.e.f : [] }; L.file = L.e.f.slice(); return H.change(); }
    if (d.t === 'depart') { if (d.k === 0) L.tas = []; if (!Array.isArray(d.c) || !L.tas) return; L.tas.push(...d.c); if (d.f) { const c = L.tas; L.tas = null; H.depart(d.def, c); } return; }
    if (d.t === 'coup') return H.coup(d.n | 0, d.j | 0, d.m, d.h);
    if (d.t === 'votes') return H.votes(d.p, d.non);
    if (d.t === 'places') return H.places(d.s);
    if (d.t === 'retour') return H.versSalon();
  }
  // la partie entière, par morceaux (un message fait 16 Ko au plus, et un dessin pèse bien plus qu'un coup)
  function envoiePartie(P, a) { const B = [[]]; let t = 0; for (const c of P.coups) { const n = JSON.stringify(c).length + 1; if (t + n > 9000 && B.at(-1).length) { B.push([]); t = 0; } B.at(-1).push(c); t += n; } B.forEach((c, k) => envoie({ t: 'depart', k, f: k === B.length - 1, def: P.def, c }, a)); }
  return Object.assign(L, { envoie, partage, envoiePartie, hoteJ: hote,
    async cree() { if (L.code) return; entre(await room.create(H.nom())); }, async rejoint(c) { if (L.code) this.quitte(); const r = await room.join(c, H.nom()); if (!r.joueurs.length) { await room.leave().catch(() => {}); throw new Error(T('Aucun salon avec ce code.')); } entre(r); }, quitte() { const c = L.code; ferme(); if (c) room.leave().catch(() => {}); } });
}
