// le hasard à graine : chaque coup a le sien, tiré de la graine de la partie, donc tous les PC calculent la même chose
export const graine = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const ent = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const mel = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const suite = n => Array.from({ length: n }, (_, i) => i);
export const de = r => 1 + Math.floor(r() * 6);
export const cl = v => Array.isArray(v) ? v.map(cl) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'object' ? cl(x) : x])) : v;
export const suivant = S => { S.j = (S.j + 1) % S.n; };
export const max = L => L.reduce((a, b) => b > a ? b : a, -Infinity);
export const tire = (r, L) => L[Math.floor(r() * L.length)];
