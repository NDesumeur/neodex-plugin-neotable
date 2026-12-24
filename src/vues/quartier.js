// le plateau du Grand Quartier : où est chaque case, et ses dessins
import { RUES } from '../regles/monde.js';
export const CQ = 1.16, posQ = i => { i %= 32; const [x, z] = i < 8 ? [4 - i, 4] : i < 16 ? [-4, 12 - i] : i < 24 ? [i - 20, -4] : [4, i - 28]; return [x * CQ, z * CQ]; }, dedans = i => i % 8 === 0 ? [0, 0] : i < 8 ? [0, -1] : i < 16 ? [1, 0] : i < 24 ? [0, 1] : [-1, 0];
export const COULQ = ['#a8764f', '#6cc0d8', '#d983b4', '#ea9a4a', '#d8534a', '#e8c84a', '#58ab62', '#4a68c0'];
// le village au milieu : morceaux de la planche de paysage, puis la place en parts de la largeur
export const TUILES_Q = [[0, 200, 64, 56, .5, .2], [144, 64, 48, 48, .16, .18], [66, 194, 44, 58, .84, .2], [0, 64, 48, 48, .16, .8], [144, 192, 48, 48, .84, .8], [0, 256, 16, 16, .36, .82], [16, 256, 16, 16, .46, .82], [32, 256, 16, 16, .56, .82], [82, 256, 14, 16, .65, .82], [176, 112, 16, 16, .08, .5], [176, 112, 16, 16, .92, .46], [176, 112, 16, 16, .9, .54], [0, 288, 16, 16, .1, .6]];
export const ICONQ = {
  depart: ['....g....', '...ggg...', '..ggggg..', '.ggggggg.', '...ggg...', '...ggg...', '...ggg...', '...ggg...'], poste: ['kkkkkkkkk', 'k.k.k.k.k', 'k.k.k.k.k', 'k.k.k.k.k', 'k.k.k.k.k', 'k.k.k.k.k', 'kkkkkkkkk'], fete: ['....y....', '....y....', '...yyy...', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '.yyy.yyy.', '.yy...yy.'], taxi: ['...ooo...', '..ooooo..', '..o.k.o..', '.ooooooo.', 'ooooooooo', 'okoooooko', 'ooooooooo', '.kk...kk.'],
  surprise: ['..rrrrr..', '.rr...rr.', '......rr.', '.....rr..', '....rr...', '....rr...', '.........', '....rr...'], impot: ['..yyyyy..', '.yyoooyy.', 'yyoyyyoyy', 'yyoyyyyyy', 'yyoyyyyyy', 'yyoyyyoyy', '.yyoooyy.', '..yyyyy..'], tram: ['..bbbbb..', '.bbbbbbb.', '.b..b..b.', '.b..b..b.', '.bbbbbbb.', '.bybbbyb.', '.bbbbbbb.', '..k...k..'],
}, PALQ = { g: '#3f9a5a', k: '#4a4258', y: '#e8b83a', o: '#c8862a', r: '#cf4440', b: '#3a78c8' };
export { RUES };
