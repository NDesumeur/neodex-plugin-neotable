// les règles et la réflexion des anciens Échecs, Dames et Bousculade de NeoDex, reprises telles quelles (niveaux raccourcis)
export function chessCore() {
  const VAL = {p: 100, n: 320, b: 330, r: 500, q: 900, k: 0};
  const PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    e: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50],
  };
  const isW = x => x >= 'A' && x <= 'Z', isB = x => x >= 'a' && x <= 'z';
  const ND = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]], BD = [[-1, -1], [-1, 1], [1, -1], [1, 1]], RD = [[-1, 0], [1, 0], [0, -1], [0, 1]], KD = BD.concat(RD);
  const start = () => ({b: [...'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR'], w: true, c: 'KQkq', ep: -1, h: 0});
  function attacked(b, sq, byW) {
    const r = sq >> 3, c = sq & 7, [P, N, B, R, Q, K] = byW ? 'PNBRQK' : 'pnbrqk', pr = byW ? r + 1 : r - 1;
    if (pr >= 0 && pr < 8 && ((c > 0 && b[pr * 8 + c - 1] === P) || (c < 7 && b[pr * 8 + c + 1] === P))) return true;
    for (const [dr, dc] of ND) { const y = r + dr, x = c + dc; if (y >= 0 && y < 8 && x >= 0 && x < 8 && b[y * 8 + x] === N) return true; }
    for (const [dr, dc] of KD) { const y = r + dr, x = c + dc; if (y >= 0 && y < 8 && x >= 0 && x < 8 && b[y * 8 + x] === K) return true; }
    for (const [dirs, S] of [[BD, B], [RD, R]]) for (const [dr, dc] of dirs) for (let y = r + dr, x = c + dc; y >= 0 && y < 8 && x >= 0 && x < 8; y += dr, x += dc) {
      const v = b[y * 8 + x]; if (v === '.') continue; if (v === S || v === Q) return true; break;
    }
    return false;
  }
  function gen(s, capsOnly) {  // pseudo-legal moves {f, t, cap, p (promotion), ep, dbl}
    const b = s.b, w = s.w, out = [], mine = w ? isW : isB, theirs = w ? isB : isW;
    for (let sq = 0; sq < 64; sq++) {
      const pc = b[sq]; if (!mine(pc)) continue;
      const t = pc.toLowerCase(), r = sq >> 3, c = sq & 7;
      if (t === 'p') {
        const d = w ? -1 : 1, r1 = r + d, last = r1 === (w ? 0 : 7);
        const add = (to, cap, ep) => { if (last) for (const p of 'qnrb') out.push({f: sq, t: to, cap, p: w ? p.toUpperCase() : p}); else out.push({f: sq, t: to, cap, ep}); };
        if (b[r1 * 8 + c] === '.' && (!capsOnly || last)) { add(r1 * 8 + c, '.'); if (!capsOnly && r === (w ? 6 : 1) && b[(r + 2 * d) * 8 + c] === '.') out.push({f: sq, t: (r + 2 * d) * 8 + c, cap: '.', dbl: true}); }
        for (const dc of [-1, 1]) { const x = c + dc; if (x < 0 || x > 7) continue; const to = r1 * 8 + x; if (theirs(b[to])) add(to, b[to]); else if (to === s.ep) add(to, w ? 'p' : 'P', true); }
        continue;
      }
      const dirs = t === 'n' ? ND : t === 'b' ? BD : t === 'r' ? RD : KD, slide = t === 'b' || t === 'r' || t === 'q';
      for (const [dr, dc] of dirs) for (let y = r + dr, x = c + dc; y >= 0 && y < 8 && x >= 0 && x < 8; y += dr, x += dc) {
        const to = y * 8 + x, v = b[to];
        if (mine(v)) break;
        if (v !== '.') { out.push({f: sq, t: to, cap: v}); break; }
        if (!capsOnly) out.push({f: sq, t: to, cap: '.'});
        if (!slide) break;
      }
      if (t === 'k' && !capsOnly && sq === (w ? 60 : 4)) {
        const [K, Q, R] = w ? 'KQR' : 'kqr', e = !w;
        if (s.c.includes(K) && b[sq + 1] === '.' && b[sq + 2] === '.' && b[sq + 3] === R && !attacked(b, sq, e) && !attacked(b, sq + 1, e) && !attacked(b, sq + 2, e)) out.push({f: sq, t: sq + 2, cap: '.'});
        if (s.c.includes(Q) && b[sq - 1] === '.' && b[sq - 2] === '.' && b[sq - 3] === '.' && b[sq - 4] === R && !attacked(b, sq, e) && !attacked(b, sq - 1, e) && !attacked(b, sq - 2, e)) out.push({f: sq, t: sq - 2, cap: '.'});
      }
    }
    return out;
  }
  function make(s, m) {
    const b = s.b.slice(), pc = b[m.f];
    b[m.t] = m.p || pc; b[m.f] = '.';
    if (m.ep) b[m.t + (s.w ? 8 : -8)] = '.';
    if ((pc === 'K' || pc === 'k') && Math.abs(m.t - m.f) === 2) { if (m.t > m.f) { b[m.f + 1] = b[m.f + 3]; b[m.f + 3] = '.'; } else { b[m.f - 1] = b[m.f - 4]; b[m.f - 4] = '.'; } }
    let c = s.c;
    if (c) {
      if (pc === 'K') c = c.replace(/[KQ]/g, ''); if (pc === 'k') c = c.replace(/[kq]/g, '');
      for (const q of [m.f, m.t]) c = c.replace({63: 'K', 56: 'Q', 7: 'k', 0: 'q'}[q] || '#', '');
    }
    return {b, w: !s.w, c, ep: m.dbl ? (m.f + m.t) / 2 : -1, h: pc === 'P' || pc === 'p' || m.cap !== '.' ? 0 : s.h + 1};
  }
  const kingOf = (b, w) => b.indexOf(w ? 'K' : 'k');
  const inCheck = s => attacked(s.b, kingOf(s.b, s.w), !s.w);
  const ok = (s, n) => !attacked(n.b, kingOf(n.b, s.w), !s.w);  // the side that moved is not left in check
  const legal = s => gen(s).filter(m => ok(s, make(s, m)));
  const key = s => s.b.join('') + (s.w ? 'w' : 'b') + s.c + s.ep;
  function evaluate(s) {
    let v = 0, mat = 0;
    for (const x of s.b) if (x !== '.' && x !== 'p' && x !== 'P') mat += VAL[x.toLowerCase()];
    const end = mat <= 2600;  // both sides: about a rook and a minor piece each, or less
    for (let i = 0; i < 64; i++) {
      const x = s.b[i]; if (x === '.') continue;
      const t = x.toLowerCase(), tab = t === 'k' && end ? PST.e : PST[t];
      if (isW(x)) v += VAL[t] + tab[i]; else v -= VAL[t] + tab[i ^ 56];
    }
    return s.w ? v : -v;
  }
  const MATE = 100000;
  let nodes = 0, deadline = 0, stop = false;
  const order = (s, ms) => ms.map(m => [m, (m.cap !== '.' ? 10 * VAL[m.cap.toLowerCase()] - VAL[s.b[m.f].toLowerCase()] + 1000 : 0) + (m.p ? VAL[m.p.toLowerCase()] : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  function qs(s, alpha, beta, ply) {
    const stand = evaluate(s);
    if (stand >= beta || ply > 30) return stand;
    if (stand > alpha) alpha = stand;
    for (const m of order(s, gen(s, true))) {
      const n = make(s, m); if (!ok(s, n)) continue;
      const v = -qs(n, -beta, -alpha, ply + 1);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  function search(s, depth, alpha, beta, ply, hist) {
    if ((++nodes & 1023) === 0 && Date.now() > deadline) stop = true;
    if (stop) return 0;
    if (s.h >= 100 || hist.includes(key(s))) return 0;  // fifty moves, or a position already seen: a draw
    if (depth <= 0) return qs(s, alpha, beta, ply);
    let any = false, bestV = -Infinity;
    hist.push(key(s));
    for (const m of order(s, gen(s))) {
      const n = make(s, m); if (!ok(s, n)) continue;
      any = true;
      const ext = ply < 8 && attacked(n.b, kingOf(n.b, n.w), s.w) ? 1 : 0;  // a check is searched one move deeper
      const v = -search(n, depth - 1 + ext, -beta, -alpha, ply + 1, hist);
      if (v > bestV) bestV = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    hist.pop();
    if (!any) return inCheck(s) ? -MATE + ply : 0;
    return bestV;
  }
  const LEVELS = [{d: 1, noise: 220, ms: 900}, {d: 2, noise: 30, ms: 900}, {d: 30, noise: 0, ms: 1600}];
  function think({s, hist, level}) {  // best move for the side to move
    const lv = LEVELS[level], root = order(s, legal(s));
    if (!root.length) return null;
    nodes = 0; stop = false; deadline = Date.now() + lv.ms;
    let best = root[0];
    for (let d = 1; d <= lv.d; d++) {
      let alpha = -Infinity, cur = null;
      for (const m of [best, ...root.filter(x => x !== best)]) {
        let v = -search(make(s, m), d - 1, -Infinity, lv.noise ? Infinity : -alpha, 1, hist.slice());
        if (stop) break;
        v += (Math.random() * 2 - 1) * lv.noise;
        if (v > alpha) { alpha = v; cur = m; }
      }
      if (stop) break;
      best = cur;
      if (alpha > MATE - 100) break;  // a forced mate found
    }
    return {f: best.f, t: best.t, p: best.p || ''};
  }
  return {start, legal, make, inCheck, key, think, isW};
}


export function damesCore() {
  const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]], on = (r, c) => r >= 0 && r < 10 && c >= 0 && c < 10;
  const mine = (x, w) => w ? x === 'w' || x === 'W' : x === 'b' || x === 'B';
  const start = () => ({b: Array.from({length: 100}, (_, i) => { const r = Math.floor(i / 10), c = i % 10; return (r + c) % 2 ? r < 4 ? 'b' : r > 5 ? 'w' : '.' : '.'; }), w: true, k: 0});
  function moves(s) {  // legal moves {path: [from, ...landings], caps: [...]}: capturing is compulsory, and the longest capture must be played
    const b = s.b, w = s.w, caps = [];
    for (let sq = 0; sq < 100; sq++) {
      if (!mine(b[sq], w)) continue;
      const king = b[sq] === 'W' || b[sq] === 'B', free = i => b[i] === '.' || i === sq;  // the moving piece has left its square
      const dfs = (pos, path, taken) => {
        let more = false; const r = Math.floor(pos / 10), c = pos % 10;
        for (const [dr, dc] of DIRS) {
          let y = r + dr, x = c + dc;
          if (king) while (on(y, x) && free(y * 10 + x)) { y += dr; x += dc; }
          if (!on(y, x)) continue;
          const mid = y * 10 + x;
          if (!mine(b[mid], !w) || taken.includes(mid)) continue;  // pieces already jumped stay on the board until the end and cannot be jumped twice
          for (let ly = y + dr, lx = x + dc; on(ly, lx) && free(ly * 10 + lx); ly += dr, lx += dc) {
            more = true; dfs(ly * 10 + lx, [...path, ly * 10 + lx], [...taken, mid]);
            if (!king) break;
          }
        }
        if (!more && taken.length) caps.push({path, caps: taken});
      };
      dfs(sq, [sq], []);
    }
    if (caps.length) { const mx = Math.max(...caps.map(m => m.caps.length)); return caps.filter(m => m.caps.length === mx); }
    const out = [];
    for (let sq = 0; sq < 100; sq++) {
      if (!mine(b[sq], w)) continue;
      const king = b[sq] === 'W' || b[sq] === 'B', r = Math.floor(sq / 10), c = sq % 10;
      for (const [dr, dc] of DIRS) {
        if (!king && dr !== (w ? -1 : 1)) continue;
        for (let y = r + dr, x = c + dc; on(y, x) && b[y * 10 + x] === '.'; y += dr, x += dc) { out.push({path: [sq, y * 10 + x], caps: []}); if (!king) break; }
      }
    }
    return out;
  }
  function make(s, m) {
    const b = s.b.slice(), from = m.path[0], to = m.path.at(-1), pc = b[from];
    b[from] = '.'; for (const c of m.caps) b[c] = '.';
    const row = Math.floor(to / 10);
    b[to] = pc === 'w' && row === 0 ? 'W' : pc === 'b' && row === 9 ? 'B' : pc;  // a man becomes a king when its move ends on the far row
    return {b, w: !s.w, k: (pc === 'W' || pc === 'B') && !m.caps.length ? s.k + 1 : 0};
  }
  const key = s => s.b.join('') + (s.w ? 'w' : 'b');
  function evaluate(s) {
    let v = 0;
    for (let i = 0; i < 100; i++) {
      const x = s.b[i]; if (x === '.') continue;
      const r = Math.floor(i / 10), c = i % 10, centre = c >= 3 && c <= 6 ? 4 : 0;
      if (x === 'w') v += 100 + (9 - r) * 3 + centre + (r === 9 ? 6 : 0);
      else if (x === 'b') v -= 100 + r * 3 + centre + (r === 0 ? 6 : 0);
      else if (x === 'W') v += 330; else v -= 330;
    }
    return s.w ? v : -v;
  }
  let nodes = 0, deadline = 0, stop = false;
  function search(s, depth, alpha, beta, ply, hist) {
    if ((++nodes & 1023) === 0 && Date.now() > deadline) stop = true;
    if (stop) return 0;
    if (s.k >= 50 || hist.includes(key(s))) return 0;
    const ms = moves(s);
    if (!ms.length) return -100000 + ply;
    if (depth <= 0 && (!ms[0].caps.length || ply > 24)) return evaluate(s);  // keep going while captures are forced
    let bestV = -Infinity;
    hist.push(key(s));
    for (const m of ms.sort((a, b) => b.caps.length - a.caps.length)) {
      const v = -search(make(s, m), depth - 1, -beta, -alpha, ply + 1, hist);
      if (v > bestV) bestV = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    hist.pop();
    return bestV;
  }
  const LEVELS = [{d: 1, noise: 70, ms: 900}, {d: 3, noise: 12, ms: 900}, {d: 40, noise: 0, ms: 1600}];
  function think({s, hist, level}) {
    const lv = LEVELS[level], root = moves(s);
    if (!root.length) return null;
    nodes = 0; stop = false; deadline = Date.now() + lv.ms;
    let best = root[0];
    if (root.length === 1) return best;
    for (let d = 1; d <= lv.d; d++) {
      let alpha = -Infinity, cur = null;
      for (const m of [best, ...root.filter(x => x !== best)]) {
        let v = -search(make(s, m), d - 1, -Infinity, lv.noise ? Infinity : -alpha, 1, hist.slice());
        if (stop) break;
        v += (Math.random() * 2 - 1) * lv.noise;
        if (v > alpha) { alpha = v; cur = m; }
      }
      if (stop) break;
      best = cur;
      if (alpha > 99000) break;
    }
    return best;
  }
  return {start, moves, make, key, think};
}


const BU_D = [[-1, 0], [0, 1], [1, 0], [0, -1]];
/* les règles (sans dessin : l'ordinateur s'en sert aussi). Le plateau : 25 cases, null ou {t: 'E' | 'R' | 'O' (rocher), d: 0 à 3} */
const buStart = () => ({b: Array.from({length: 25}, (_, i) => i >= 11 && i <= 13 ? {t: 'O', d: 0} : null), res: {E: 5, R: 5}, turn: 'E', win: null, n: 0, last: null});
const buStep = (i, d) => { const r = Math.floor(i / 5) + BU_D[d][0], c = i % 5 + BU_D[d][1]; return r < 0 || r > 4 || c < 0 || c > 4 ? -1 : r * 5 + c; };
const buOut = i => { const r = Math.floor(i / 5), c = i % 5, o = []; if (r === 0) o.push(0); if (c === 4) o.push(1); if (r === 4) o.push(2); if (c === 0) o.push(3); return o; };  // les côtés par où la case touche le bord
// une poussée qui commence sur la case i (occupée), dans le sens d, par un animal qui arrive derrière : la file à pousser et si la force suffit
function buForce(s, i, d) {
  let f = 1, rocks = 0, plus = 1, minus = 0; const line = [];
  for (let j = i; j >= 0 && s.b[j]; j = buStep(j, d)) { const p = s.b[j]; line.push(j); if (p.t === 'O') rocks++; else if (p.d === d) { f++; plus++; } else if (p.d === (d + 2) % 4) { f--; minus++; } }
  return {ok: line.length > 0 && f > 0 && f >= rocks, line, f, rocks, plus, minus};
}
function buMoves(s) {
  if (s.win) return [];
  const me = s.turn, out = [];
  for (let i = 0; i < 25; i++) {
    const p = s.b[i];
    if (p && p.t === me) {
      const j = buStep(i, p.d); if (j >= 0 && s.b[j] && buForce(s, j, p.d).ok) out.push({k: 'push', from: i, d: p.d});
      for (let dd = 0; dd < 4; dd++) { const t = buStep(i, dd); if (t >= 0 && !s.b[t]) for (let d = 0; d < 4; d++) out.push({k: 'move', from: i, to: t, d}); }
      for (let d = 0; d < 4; d++) if (d !== p.d) out.push({k: 'rot', from: i, d});
      if (buOut(i).length) out.push({k: 'exit', from: i});
    }
    if (s.res[me] && buOut(i).length) {
      if (!s.b[i]) { for (let d = 0; d < 4; d++) out.push({k: 'enter', to: i, d}); }
      else for (const od of buOut(i)) { const d = (od + 2) % 4; if (buForce(s, i, d).ok) out.push({k: 'pushin', to: i, d}); }
    }
  }
  return out;
}
function buApply(s, m) {
  const me = s.turn, t = {b: s.b.slice(), res: {...s.res}, turn: me === 'E' ? 'R' : 'E', win: null, n: s.n + 1, last: m, fell: null};
  if (m.k === 'enter') { t.b[m.to] = {t: me, d: m.d}; t.res[me]--; }
  else if (m.k === 'move') { t.b[m.to] = {t: me, d: m.d}; t.b[m.from] = null; }
  else if (m.k === 'rot') t.b[m.from] = {t: me, d: m.d};
  else if (m.k === 'exit') { t.b[m.from] = null; t.res[me]++; }
  else {  // push / pushin : toute la file avance d'une case, la dernière pièce peut tomber du plateau
    const start = m.k === 'push' ? buStep(m.from, m.d) : m.to, {line} = buForce(s, start, m.d), pusher = m.k === 'push' ? s.b[m.from] : {t: me, d: m.d};
    for (let j = line.length - 1; j >= 0; j--) {
      const from = line[j], nx = buStep(from, m.d), p = s.b[from]; t.b[from] = null;
      if (nx >= 0) { t.b[nx] = p; continue; }
      t.fell = {p, at: from};
      if (p.t !== 'O') t.res[p.t]++;
      else {  // le rocher est sorti : gagne l'animal le plus proche derrière lui qui regarde dans le sens de la poussée
        const behind = [...line.slice(0, j).reverse().map(k => s.b[k]), pusher];
        t.win = behind.find(q => q.t !== 'O' && q.d === m.d).t;
      }
    }
    if (m.k === 'push') t.b[m.from] = null; else t.res[me]--;
    t.b[start] = pusher;
  }
  return t;
}
/* l'ordinateur : recherche alpha-bêta sur 1, 2 ou 3 coups, avec une évaluation des rochers (qui pourrait les sortir, et de combien ils sont loin du bord) */
function buEval(s, me) {
  if (s.win) return s.win === me ? 1e5 - s.n : -1e5 + s.n;
  let v = 0;
  for (let i = 0; i < 25; i++) {
    const p = s.b[i]; if (!p || p.t === 'O') continue;
    const sg = p.t === me ? 1 : -1; v += sg * 2;
    let a = 0, j = i;  // le premier rocher droit devant
    while ((j = buStep(j, p.d)) >= 0) { a++; if (s.b[j]?.t === 'O') break; }
    if (j < 0) continue;
    const r = Math.floor(j / 5), c = j % 5, e = [r, 4 - c, 4 - r, c][p.d];  // cases entre ce rocher et le bord
    v += sg * (5 - e) * 6 / a;
    if (a === 1 || buForce(s, buStep(i, p.d), p.d).ok) v += sg * (5 - e) * 3;  // il peut pousser tout de suite
  }
  return v;
}
const buOrder = m => m.k === 'push' || m.k === 'pushin' ? 0 : m.k === 'enter' ? 2 : 1;
function buSearch(s, depth, a, b, me, budget) {
  if (s.win || depth === 0 || budget.n <= 0) { budget.n--; return buEval(s, me); }
  const ms = buMoves(s).sort((x, y) => buOrder(x) - buOrder(y)), max = s.turn === me;
  let best = max ? -Infinity : Infinity;
  for (const m of ms) {
    const v = buSearch(buApply(s, m), depth - 1, a, b, me, budget);
    if (max) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); b = Math.min(b, v); }
    if (b <= a) break;
  }
  return best;
}
function buThink(s, level, rnd = Math.random) {
  const me = s.turn, depth = [1, 2, 3][level], budget = {n: [5e3, 6e4, 2.5e5][level]}, scored = [];
  for (const m of buMoves(s).sort((x, y) => buOrder(x) - buOrder(y))) scored.push([buSearch(buApply(s, m), depth - 1, -Infinity, Infinity, me, budget) + (level === 0 ? rnd() * 14 : rnd() * .5), m]);
  scored.sort((x, y) => y[0] - x[0]);
  if (level === 0 && scored[0][0] < 5e4 && rnd() < .3) return scored[Math.floor(rnd() * Math.min(4, scored.length))][1];  // en facile, il lui arrive de jouer moins bien
  return scored[0][1];
}

export { buStart, buMoves, buApply, buThink, buStep, buOut };
