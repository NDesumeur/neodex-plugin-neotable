// lancé à part (Worker) : l'ordinateur réfléchit sans jamais ralentir l'image
import { REGLES } from './regles/index.js';
import { pense } from './regles/cerveau.js';
import { rng } from './regles/outils.js';
import { ELO } from './regles/elo.js';
onmessage = ({ data: d }) => { let m = null; const g = REGLES[d.k]; try { m = pense(g, d.S, d.j, ELO[d.k]?.[d.niv]?.[1] ?? 1, rng(d.r)); } catch (e) { console.error(e); } if (!m) { const L = g.coups(d.S, d.j); m = L[0]; } postMessage({ id: d.id, m }); };
