// les fichiers du plugin : un paquet = 4 octets (longueur de l'index), l'index {nom: [début, taille]}, puis les fichiers bout à bout
let files; const memo = new Map();
export const setFiles = f => { files = f; };
const once = (k, f) => { if (!memo.has(k)) memo.set(k, f().catch(e => { memo.delete(k); throw e; })); return memo.get(k); };
export const json = n => once('j' + n, async () => JSON.parse(new TextDecoder().decode(await files.read('data/' + n + '.json'))));
export const pack = n => once('p' + n, async () => {
  const b = await files.read('packs/' + n + '.pack'), l = new DataView(b.buffer, b.byteOffset).getUint32(0, true), idx = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + l))), urls = {};
  const oct = k => { const e = idx[k]; return e && b.subarray(4 + l + e[0], 4 + l + e[0] + e[1]); };
  return { idx, oct, url: (k, type = 'image/webp') => oct(k) ? urls[k] ??= URL.createObjectURL(new Blob([oct(k)], { type })) : '' };
});
