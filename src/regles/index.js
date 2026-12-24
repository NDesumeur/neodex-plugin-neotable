import * as A from './pions.js';
import * as B from './des.js';
import * as K from './cartes.js';
import * as D from './plateaux.js';
import * as M from './bluff.js';
import * as W from './monde.js';
import { Devine, Telephone } from './dessin.js';
import { Interdit, Intrus } from './paroles.js';
export const REGLES = Object.fromEntries([...Object.values(A), ...Object.values(B), ...Object.values(K), ...Object.values(D), ...Object.values(M), ...Object.values(W), Devine, Telephone, Interdit, Intrus].filter(g => g?.key).map(g => [g.key, g]));
