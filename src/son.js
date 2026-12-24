// les sons : de vrais coups de bois et de métal (CC0), et des cloches calculées pour Écho
import { pack } from './fichiers.js';
let ac, on = true, B = {}, out;
export const regle = v => { on = v; };
const pret = async () => { if (!ac) { ac = new AudioContext(); out = ac.createGain(); out.gain.value = .55; out.connect(ac.destination); } if (ac.state === 'suspended') await ac.resume().catch(() => {}); };
const LISTE = { pose: ['bois1', 'bois2', 'bois3', 'bois4'], libre: ['doux1', 'doux2'], non: ['sourd'], tour: ['doux2'], de: ['bois2', 'bois4'], faute: ['metal'], ouvre: ['coffre'], gagne: ['fin'] }; let der = '';
export async function joue(k) {
  if (!on || globalThis.CT_MUET) return; try { await pret(); const L = LISTE[k].filter(n => n !== der || LISTE[k].length < 2), n = der = L[Math.floor(Math.random() * L.length)], p = await pack('sons'), b = B[n] ??= await ac.decodeAudioData(p.oct(n).slice().buffer), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = k === 'gagne' ? 1 : .95 + Math.random() * .1; g.gain.value = { tour: .5, de: .9, pose: .8, libre: .5, non: .6, faute: .55, ouvre: .6, gagne: .8 }[k]; s.connect(g).connect(out); s.start(); if (k === 'gagne') [523, 659, 784, 1047].forEach((f, i) => cloche(f, ac.currentTime + .12 + i * .09, .13)); } catch {}
}
function cloche(f, t, v) { for (const [m, a, d] of [[1, 1, 1.3], [2.76, .35, .7], [5.4, .16, .35], [2, .3, 1]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d); } }
export async function note(f) { if (!on || globalThis.CT_MUET) return; try { await pret(); cloche(f, ac.currentTime, .3); } catch {} }
