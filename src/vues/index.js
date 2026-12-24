import * as A from './pions.js';
import * as B from './des.js';
import * as K from './cartes.js';
import * as W from './nouveaux.js';
import { devine, telephone, interdit, intrus } from './dessin.js';
export const VUES = { ...A, ...B, ...K, ...W, devine, telephone, interdit, intrus };
