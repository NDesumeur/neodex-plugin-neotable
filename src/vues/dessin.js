// les jeux de dessin : dans le menu, une feuille posée sur la table ; pendant la partie, c'est l'atelier (src/atelier.js) qui prend la place
import { lieu, plaque } from './outils.js';
const vue = (n, bois) => ({ taille: () => ({ w: 9, h: 6.5, p: [15, 24] }), decor: (S, V) => lieu('atelier', 9, 6.2, g => V.points || plaque(g, 138 / g.p, 98 / g.p, bois, '#c9a57c', { r: .3, b: .3 }), n + (V.points ? 'jeu' : ''))(), draw(S, P) { P('f', 'papier', { n, x: 0, z: 0 }); if (n < 2) P('c', 'crayon', { x: 2.2, z: 1.5, s: 1 }); }, ou: () => null, pastille: false });
export const devine = vue(0, '#7a5138'), telephone = vue(1, '#4f5f86'), interdit = vue(2, '#8a3f3a'), intrus = vue(3, '#3f6f5a');
