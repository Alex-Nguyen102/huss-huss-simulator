/* Poker EV engine: hand evaluator, ranges, opponent model, spot generator.
   Cards are integers: rank*4+suit, rank 0..12 = 2..A, suit 0..3 = s h d c.
   All money is in big blinds. Every EV is relative to folding now (fold = 0). */
(function (root) {
'use strict';
const R = '23456789TJQKA', POS = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB'];
const CAT = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'];

/* ---------- evaluator ---------- */
const N = 8192, HI = new Int8Array(N), CNT = new Int8Array(N), STR = new Int8Array(N), TOP5 = new Uint16Array(N), TOP3 = new Uint16Array(N);
for (let m = 0; m < N; m++) {
  let n = 0, hi = -1, t5 = 0, t3 = 0;
  for (let r = 12; r >= 0; r--) if (m >> r & 1) { if (hi < 0) hi = r; if (n < 5) t5 |= 1 << r; if (n < 3) t3 |= 1 << r; n++; }
  HI[m] = hi; CNT[m] = n; TOP5[m] = t5; TOP3[m] = t3; STR[m] = -1;
  for (let h = 12; h >= 4; h--) if ((m >> (h - 4) & 31) === 31) { STR[m] = h; break; }
  if (STR[m] < 0 && (m & 0x100F) === 0x100F) STR[m] = 3; // wheel
}
const S = (cat, a, b, mask) => cat * 2097152 + (a << 17) + (b << 13) + mask;
function evalMasks(a, b, c, d) {
  const all = a | b | c | d;
  const f = CNT[a] > 4 ? a : CNT[b] > 4 ? b : CNT[c] > 4 ? c : CNT[d] > 4 ? d : 0;
  if (f && STR[f] >= 0) return S(8, STR[f], 0, 0);
  const four = a & b & c & d;
  if (four) { const q = HI[four]; return S(7, q, HI[all & ~(1 << q)], 0); }
  const two = (a & b) | (a & c) | (a & d) | (b & c) | (b & d) | (c & d);
  const three = (a & b & c) | (a & b & d) | (a & c & d) | (b & c & d);
  if (three) { const t = HI[three], p = two & ~(1 << t); if (p) return S(6, t, HI[p], 0); }
  if (f) return S(5, 0, 0, TOP5[f]);
  if (STR[all] >= 0) return S(4, STR[all], 0, 0);
  if (three) { const t = HI[three]; let k = all & ~(1 << t), h = 1 << HI[k]; h |= 1 << HI[k & ~h]; return S(3, t, 0, h); }
  if (two) {
    const p = HI[two], q = two & ~(1 << p);
    if (q) { const l = HI[q]; return S(2, p, l, 1 << HI[all & ~(1 << p) & ~(1 << l)]); }
    return S(1, p, 0, TOP3[all & ~(1 << p)]);
  }
  return S(0, 0, 0, TOP5[all]);
}
const masks = cs => { const m = [0, 0, 0, 0]; for (const c of cs) m[c & 3] |= 1 << (c >> 2); return m; };
function evalPlus(m, x, y) {
  let a = m[0], b = m[1], c = m[2], d = m[3];
  let s = x & 3, t = 1 << (x >> 2); if (s === 0) a |= t; else if (s === 1) b |= t; else if (s === 2) c |= t; else d |= t;
  s = y & 3; t = 1 << (y >> 2); if (s === 0) a |= t; else if (s === 1) b |= t; else if (s === 2) c |= t; else d |= t;
  return evalMasks(a, b, c, d);
}
const score = cs => evalMasks(...masks(cs));
const catName = cs => CAT[Math.floor(score(cs) / 2097152)];

/* ---------- random ---------- */
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pick = (r, a) => a[Math.floor(r() * a.length)];

/* ---------- ranges ---------- */
const className = (a, b) => { let x = a >> 2, y = b >> 2; if (x < y) [x, y] = [y, x]; return R[x] + R[y] + (x === y ? '' : (a & 3) === (b & 3) ? 's' : 'o'); };
const COMBOS = {};
for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) (COMBOS[className(a, b)] ||= []).push([a, b]);
function parse(str) {
  const out = new Set();
  for (const tk of str.split(',')) {
    const m = tk.trim().match(/^(.)(.)([so]?)(\+|-(.)(.)[so]?)?$/); if (!m) throw Error('range ' + tk);
    const h = R.indexOf(m[1]), l = R.indexOf(m[2]), sf = m[3];
    if (h === l) { const top = m[4] === '+' ? 12 : h, bot = m[5] ? R.indexOf(m[5]) : h; for (let i = bot; i <= top; i++) out.add(R[i] + R[i]); }
    else { const top = m[4] === '+' ? h - 1 : l, bot = m[6] ? R.indexOf(m[6]) : l; for (let i = bot; i <= top; i++) out.add(R[h] + R[i] + sf); }
  }
  return [...out];
}
const OPEN = {
  UTG: '22+,A2s+,KTs+,QTs+,JTs,T9s,98s,87s,76s,AJo+,KQo',
  HJ: '22+,A2s+,K9s+,Q9s+,J9s+,T9s,98s,87s,76s,65s,ATo+,KJo+',
  CO: '22+,A2s+,K6s+,Q8s+,J8s+,T8s+,97s+,86s+,75s+,65s,54s,A9o+,KTo+,QTo+,JTo',
  BTN: '22+,A2s+,K2s+,Q4s+,J6s+,T6s+,96s+,85s+,75s+,64s+,53s+,43s,A2o+,K8o+,Q9o+,J9o+,T8o+,98o',
  SB: '22+,A2s+,K3s+,Q5s+,J7s+,T7s+,96s+,86s+,75s+,64s+,54s,A4o+,K9o+,Q9o+,J9o+,T9o'
};
const BBCALL = {
  UTG: 'JJ-22,AQs-A2s,KQs-K9s,QJs-Q9s,JTs-J9s,T9s-T8s,98s-97s,87s-86s,76s-75s,65s,54s,AQo-AJo,KQo',
  HJ: 'JJ-22,AQs-A2s,KQs-K8s,QJs-Q9s,JTs-J8s,T9s-T8s,98s-97s,87s-86s,76s-75s,65s-64s,54s,AQo-ATo,KQo-KJo,QJo',
  CO: 'TT-22,AJs-A2s,KJs-K5s,QJs-Q7s,JTs-J7s,T9s-T7s,98s-96s,87s-85s,76s-75s,65s-64s,54s-53s,AJo-A9o,KQo-KTo,QJo-QTo,JTo,T9o',
  BTN: '99-22,ATs-A2s,KTs-K2s,QTs-Q4s,J9s-J6s,T9s-T6s,98s-95s,87s-85s,76s-74s,65s-63s,54s-53s,43s,ATo-A2o,KJo-K8o,QJo-Q8o,JTo-J8o,T9o-T8o,98o-97o,87o',
  SB: '99-22,ATs-A2s,KJs-K2s,QJs-Q3s,JTs-J5s,T9s-T6s,98s-95s,87s-85s,76s-74s,65s-63s,54s-53s,AJo-A2o,KJo-K7o,QJo-Q8o,JTo-J8o,T9o-T8o,98o-97o,87o'
};
const BTNCALL = {
  UTG: 'JJ-55,AQs-ATs,KQs-KJs,QJs,JTs,T9s,98s,87s,AQo',
  HJ: 'JJ-44,AQs-ATs,KQs-KTs,QJs-QTs,JTs,T9s,98s,87s,76s,AQo',
  CO: 'TT-22,AJs-A8s,KQs-KTs,QJs-QTs,JTs-J9s,T9s,98s,87s,76s,65s,AQo-AJo,KQo'
};
const TBET = 'TT+,AQs+,A5s-A2s,KQs,K9s,Q9s,76s,65s,AQo+,KQo', TCALL = 'QQ-66,AQs-A9s,KQs-KTs,QJs-QTs,JTs,T9s,98s,87s,AKo,AQo';
/* ORDER: 169 hands, strongest first, by all-in equity against a 30% range (computed with this evaluator) */
const ORDER = 'AA KK QQ JJ AKs TT AKo AQs 99 AQo AJs ATs AJo 88 ATo 77 A9s KQs 66 A8s A9o 55 KJs KQo A7s A8o 44 KTs KJo A6s A5s A4s 33 QJs A3s A7o A2s KTo 22 K9s QTs A5o A6o A4o QJo A3o JTs A2o K8s K7s Q9s QTo K9o K6s J9s T9s K5s K4s Q8s JTo K3s J8s K2s 98s K8o T8s 87s Q7s K7o Q9o Q6s 76s Q5s K6o T7s 97s 86s 65s Q4s J9o J7s Q3s 54s T9o K5o 96s Q2s 75s K4o Q8o 64s T6s J6s K3o 85s J5s 98o 53s J4s J8o T8o K2o J3s 95s 74s Q7o 87o 43s T4s T5s 63s 76o J2s 84s Q6o 97o Q5o 65o T3s Q4o T7o 52s 94s 73s 86o J7o 42s 54o 93s T2s Q3o 75o 62s 32s 83s 92s 96o 64o Q2o 82s T6o J5o J6o 85o 72s J4o 53o 74o 95o 43o J3o T4o 63o T5o 84o J2o T3o 73o 94o 52o 93o T2o 42o 62o 92o 32o 83o 82o 72o'.split(' ');
function topPct(p, from) { // hands from the top of ORDER until p of all 1326 combos (or of the given list)
  const list = from ? ORDER.filter(h => from.includes(h)) : ORDER;
  const tot = list.reduce((t, h) => t + COMBOS[h].length, 0), out = []; let n = 0;
  for (const h of list) { if (n >= p * tot) break; out.push(h); n += COMBOS[h].length; }
  return out;
}
const expand = (names, dead) => { const o = []; for (const n of names) for (const [a, b] of COMBOS[n]) if (!dead.has(a) && !dead.has(b)) o.push({ a, b, n, w: 1 }); return o; };

/* ---------- opponents ---------- */
const TYPES = {
  nit: { name: 'Nit', call: .72, bluff: .35, jam: .7, note: 'Folds too much and rarely bluffs' },
  reg: { name: 'Regular', call: 1, bluff: 1, jam: 1, note: 'Calls and bluffs in balanced amounts' },
  station: { name: 'Calling station', call: 1.35, bluff: .5, jam: 1.4, note: 'Calls far too much and seldom bluffs' },
  maniac: { name: 'Maniac', call: 1.1, bluff: 2.2, jam: 1.55, note: 'Bluffs twice as often as is balanced' },
  /* The cast. A trailing 2 is the same person in their other mood. */
  will: { name: 'Will', call: .98, bluff: 1.15, jam: 1, note: 'Close to balanced, with a few extra bluffs' },
  urim: { name: 'Urim', call: .74, bluff: .4, jam: .72, mood: 'Waiting for a hand', note: 'Folds too much and rarely bluffs' },
  urim2: { name: 'Urim', call: .95, bluff: 1.7, jam: 1.2, mood: 'On the attack', note: 'Bluffing far more than usual' },
  alex: { name: 'Alex', call: 1, bluff: 1, jam: 1, mood: 'Genius mode', note: 'Calls and bluffs in balanced amounts' },
  alex2: { name: 'Alex', call: 1.4, bluff: 2, jam: 1.6, mood: 'Disaster mode', note: 'Calls far too much and bluffs wildly' },
  parth: { name: 'Parth', call: 1.1, bluff: 2.6, jam: 1.7, note: 'Bluffs at almost everything' }, // kept so that older saved hands replay the same
  parth2: { name: 'Parth', call: 1.05, bluff: 1.8, jam: 1.4, note: 'Bluffs more than is balanced, but picks his spots' },
  ben: { name: 'Ben', call: 1.05, bluff: 1.6, jam: 1.3, note: 'Bluffs more than is balanced and doesn’t like folding' },
  eli: { name: 'Eli', call: 1, bluff: 1.15, jam: 1.05, mood: 'Playing it smart', note: 'Close to balanced, with a few extra bluffs' },
  eli2: { name: 'Eli', call: 1.1, bluff: 1.6, jam: 1.35, mood: 'Up big', note: 'Calls and bluffs more because he’s ahead' },
  dustin: { name: 'Dustin + Kitty', call: .8, bluff: 1.3, jam: .8, note: 'Folds a bit too much, but bluffs more than is balanced' },
  hannah: { name: 'Hannah', call: 1, bluff: 1, jam: 1, note: 'Calls and bluffs in balanced amounts' },
  suchi: { name: 'Suchi', call: .7, bluff: .35, jam: .7, note: 'Folds too much and rarely bluffs' }
};
const PEOPLE = ['will', 'urim', 'alex', 'parth', 'ben', 'eli', 'dustin', 'hannah', 'suchi'], MOOD = { urim: .25, alex: .5, eli: .4 };
/* Who sits where. 'cast:<you>' seats the others at random; 'cast:<you>:<them>' puts that person in the hand; a fourth part is the version of the cast. Uses its own random stream. */
function seating(seed, type) {
  if (!type.startsWith('cast:')) return { at: () => type, seat: () => null };
  const [, me, foe, ver] = type.split(':'), r = rng(seed ^ 0x5EA7CA5), o = PEOPLE.filter(p => p !== me);
  for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  const mood = {}; for (const p of PEOPLE) mood[p] = r() < (MOOD[p] || 0) ? p + '2' : p;
  if (ver) mood.parth = 'parth2'; // version 2: Parth has calmed down
  let map = null;
  return { at: p => mood[map[p]], seat: v => { // v is the seat in the hand; a chosen opponent swaps into it
    const s = o.slice(), i = POS.indexOf(v), k = s.indexOf(foe); if (k >= 0) [s[i], s[k]] = [s[k], s[i]];
    map = Object.fromEntries(POS.map((p, n) => [p, s[n]])); return Object.fromEntries(POS.map(p => [p, mood[map[p]]])); } };
}
const sum = a => a.reduce((t, x) => t + x, 0), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* Strength of each combo in `range` against `opp` on this board, plus credit for straight and flush draws. */
function rate(range, opp, board) {
  const m = masks(board), os = opp.map(c => evalPlus(m, c.a, c.b)).sort((x, y) => x - y), left = 5 - board.length;
  const lower = v => { let l = 0, h = os.length; while (l < h) { const k = l + h >> 1; if (os[k] < v) l = k + 1; else h = k; } return l; };
  const deck = []; for (let c = 0; c < 52; c++) if (!board.includes(c)) deck.push(c);
  const next = left ? deck.map(c => { const q = m.slice(); q[c & 3] |= 1 << (c >> 2); return q; }) : [];
  return range.map(c => {
    const v = evalPlus(m, c.a, c.b), made = (lower(v) + lower(v + 1)) / 2 / (os.length || 1); let draw = 0;
    if (left && v < 4 * 2097152) {
      let outs = 0; for (let i = 0; i < deck.length; i++) if (deck[i] !== c.a && deck[i] !== c.b && evalPlus(next[i], c.a, c.b) >= 4 * 2097152) outs++;
      draw = Math.min(.6, outs * .021 * left);
    }
    return { ...c, made, draw, s: made + (1 - made) * draw };
  });
}
/* Fraction of each combo that continues when the player defends the top `frac` of the range. */
function defend(range, frac) {
  const idx = range.map((_, i) => i).sort((i, j) => range[j].s - range[i].s), out = new Float64Array(range.length);
  let need = frac * sum(range.map(c => c.w));
  for (const i of idx) { if (need <= 0) break; const t = Math.min(range[i].w, need); out[i] = t / range[i].w; need -= t; }
  return out;
}
const defendFrac = (pot, risk, T) => clamp(pot / (pot + risk) * T.call, .04, .97);
/* Betting range: strongest hands for value, plus bluffs in proportion to the bet size. */
function betting(range, size, T, left) {
  const W = sum(range.map(c => c.w)), v = defend(range, size < .5 ? .45 : size < 1.1 ? .32 : .18);
  const share = clamp(size / (1 + 2 * size) * (left ? 1.25 : 1) * T.bluff, 0, .65);
  let need = sum(range.map((c, i) => c.w * v[i])) * share / (1 - share);
  const w = range.map((c, i) => c.w * v[i]);
  const idx = range.map((_, i) => i).filter(i => v[i] === 0 && range[i].made < .55).sort((i, j) => left ? range[j].draw - range[i].draw || range[i].s - range[j].s : range[i].s - range[j].s);
  for (const i of idx) { if (need <= 0) break; const t = Math.min(range[i].w, need); w[i] = t; need -= t; }
  const out = range.map((c, i) => ({ ...c, w: w[i] })).filter(c => c.w > 1e-9 && W);
  out.value = sum(range.map((c, i) => c.w * v[i])); out.bluff = sum(w) - out.value; return out;
}

/* Exact hero equity against each combo, over every runout. */
function equities(hand, board, range) {
  const dead = new Set([...hand, ...board]), deck = []; for (let c = 0; c < 52; c++) if (!dead.has(c)) deck.push(c);
  const win = new Float64Array(range.length), n = new Uint32Array(range.length), bm = masks(board), left = 5 - board.length;
  const run = (m, x, y) => {
    const h = evalPlus(m, hand[0], hand[1]);
    for (let i = 0; i < range.length; i++) {
      const c = range[i]; if (c.a === x || c.a === y || c.b === x || c.b === y) continue;
      const v = evalPlus(m, c.a, c.b); n[i]++; if (h > v) win[i]++; else if (h === v) win[i] += .5;
    }
  };
  const add = (m, c) => { const q = m.slice(); q[c & 3] |= 1 << (c >> 2); return q; };
  if (left === 0) run(bm, -1, -1);
  else if (left === 1) for (const c of deck) run(add(bm, c), c, -1);
  else for (let i = 0; i < deck.length; i++) { const m1 = add(bm, deck[i]); for (let j = i + 1; j < deck.length; j++) run(add(m1, deck[j]), deck[i], deck[j]); }
  return win.map((w, i) => n[i] ? w / n[i] : 0);
}
/* Preflop all-in equity by simulation. */
const kindOf = n => n[0] === n[1] ? 'Pairs' : n[0] === 'A' ? 'Ace-high' : n[2] === 's' ? 'Other suited' : 'Other offsuit';
/* `acc`, if given, collects [name, share of range, equity] rows. */
function simulate(hand, range, r, trials, acc) {
  const by = {};
  let w = 0; const d = new Set(hand);
  for (let t = 0; t < trials; t++) {
    const c = range[Math.floor(r() * range.length)], used = [c.a, c.b], m = [0, 0, 0, 0];
    for (let k = 0; k < 5;) { const x = Math.floor(r() * 52); if (d.has(x) || used.includes(x)) continue; used.push(x); m[x & 3] |= 1 << (x >> 2); k++; }
    const h = evalPlus(m, hand[0], hand[1]), v = evalPlus(m, c.a, c.b); const x = h > v ? 1 : h === v ? .5 : 0; w += x;
    if (acc) { const q = by[kindOf(c.n)] ||= [0, 0]; q[0]++; q[1] += x; }
  }
  if (acc) for (const k in by) acc.push([k, by[k][0] / trials, by[k][1] / by[k][0]]);
  return w / trials;
}

/* ---------- options ---------- */
/* F: chance everyone folds. P: pot won then. eq: share of the final pot when it goes on. fin: final pot. risk: new money in. */
function option(id, label, F, P, eq, fin, risk, grid) { return { id, label, F, P, eq, fin, risk, grid, ev: F * P + (1 - F) * (eq * fin - risk) }; }
const FOLD = () => ({ id: 'fold', label: 'Fold', F: 0, P: 0, eq: 0, fin: 0, risk: 0, ev: 0, grid: null });
function gridOf(range, cont) { const g = {}; range.forEach((c, i) => { const q = g[c.n] ||= [0, 0]; const k = cont ? cont[i] : 1; q[0] += c.w * k; q[1] += c.w * (1 - k); }); return g; }
const half = x => Math.max(1, Math.round(x * 2) / 2), one = x => Math.round(x * 10) / 10;

/* ---------- preflop: short stacks, big blind ante of 1 ---------- */
/* The cards revealed after a decision come from their own random stream (rv), so they never change the spot or its EV. */
const drawFrom = (range, rv) => { let u = rv() * sum(range.map(c => c.w)); for (let i = 0; i < range.length; i++) if ((u -= range[i].w) < 0) return i; return range.length - 1; };
function preflop(r, W, rv) {
  const kind = pick(r, ['jam', 'jam', 'reshove', 'calljam']), deck = () => { const a = Math.floor(r() * 52); let b; do b = Math.floor(r() * 52); while (b === a); return [a, b]; };
  const seats = {}, blind = p => p === 'SB' ? .5 : p === 'BB' ? 1 : 0;
  const sp = { street: 'Preflop', kind, board: [], seats, hist: [], sim: true };
  const rank = h => ORDER.indexOf(className(...h)) / 169, trials = 120000;
  if (kind === 'jam') {
    const hero = pick(r, ['UTG', 'HJ', 'CO', 'BTN', 'BTN', 'SB']), St = 6 + Math.floor(r() * 10), hi = POS.indexOf(hero);
    sp.cast = W.seat('BB'); let hand; do hand = deck(); while (rank(hand) > .75 || rank(hand) < .05);
    const dead = new Set(hand), behind = POS.slice(hi + 1), base = { UTG: .12, HJ: .14, CO: .17, BTN: .22, SB: .34 }[hero] * Math.pow(10 / St, .6);
    let all = 1, p = 0, a = 0, f = 0, grid; const callers = [], calls = {};
    for (const q of behind) {
      const names = topPct(clamp(base * TYPES[W.at(q)].jam * (q === 'BB' ? 1.25 : 1), .03, .8)), rg = expand(names, dead), c = rg.length / 1225, e = simulate(hand, rg, r, trials / 2);
      const fin = 2 * St + 1 + (hero === 'SB' || q === 'SB' ? 0 : .5) + (q === 'BB' ? 0 : 1), pi = all * c;
      calls[q] = names; callers.push([q, c, pi, e, fin]); p += pi; a += pi * e * fin; f += pi * fin; all *= 1 - c;
      if (q === 'BB') { grid = {}; for (const n in COMBOS) { const k = COMBOS[n].filter(([x, y]) => !dead.has(x) && !dead.has(y)).length; grid[n] = names.includes(n) ? [k, 0] : [0, k]; } }
    }
    POS.forEach((q, i) => seats[q] = { st: i < hi ? 'fold' : i === hi ? 'hero' : 'in', bet: blind(q), stack: St - blind(q) });
    Object.assign(sp, { hero, hand, pot: 2.5, stack: St - blind(hero), vill: 'BB', opts: [FOLD(), option('jam', 'All-in', all, 2.5, a / f, f / p, St - blind(hero), grid)] }); sp.opts[1].callers = callers;
    const used = new Set(hand); sp.show = behind.map(p => { // everyone behind you holds two random cards
      const h = []; while (h.length < 2) { const x = Math.floor(rv() * 52); if (!used.has(x)) { used.add(x); h.push(x); } }
      return { p, h, stay: calls[p].includes(className(...h)), eq: simulate(hand, [{ a: h[0], b: h[1] }], rv, 12000) }; });
    sp.hist.push(['Preflop', (hi ? 'Everyone folds to you' : 'You are first to act') + ` with ${St} bb.`]);
    sp.rangeNote = 'Big blind’s response to your all-in'; sp.typeWho = behind.length > 1 ? 'Everyone behind you' : 'Big blind';
  } else if (kind === 'reshove') {
    const v = pick(r, ['HJ', 'CO', 'BTN', 'BTN', 'SB']), hero = v === 'SB' ? 'BB' : v === 'BTN' ? pick(r, ['SB', 'BB']) : pick(r, ['BTN', 'SB', 'BB']);
    const St = 13 + Math.floor(r() * 11), op = 2.2; sp.cast = W.seat(v); const T = TYPES[W.at(v)]; let hand; do hand = deck(); while (rank(hand) > .6 || rank(hand) < .04);
    const dead = new Set(hand), names = parse(OPEN[v]), rg = expand(names, dead);
    const cs = new Set(topPct(clamp((v === 'BTN' || v === 'SB' ? .34 : .42) * Math.pow(18 / St, .4) * T.jam, .08, .9), names)), cont = rg.map(c => cs.has(c.n) ? 1 : 0), cr = rg.filter(c => cs.has(c.n));
    const F = 1 - cr.length / rg.length, pot = one(1 + op + (v === 'SB' ? 1 : 1.5));
    const fin = 2 * St + 1 + (hero === 'SB' || v === 'SB' ? 0 : .5) + (hero === 'BB' ? 0 : 1);
    POS.forEach(q => seats[q] = { st: q === hero ? 'hero' : q === v ? 'in' : 'fold', bet: q === v ? op : blind(q), stack: one(St - (q === v ? op : blind(q))) });
    const groups = [];
    Object.assign(sp, { hero, hand, pot, stack: St - blind(hero), vill: v, opts: [FOLD(), option('jam', 'All-in', F, pot, simulate(hand, cr, r, trials, groups), fin, St - blind(hero), gridOf(rg, cont))] });
    Object.assign(sp.opts[1], { groups, cont: cr.length, tot: rg.length });
    const c = rg[drawFrom(rg, rv)]; sp.show = [{ p: v, h: [c.a, c.b], stay: cs.has(c.n), eq: simulate(hand, [c], rv, 12000) }];
    sp.hist.push(['Preflop', `${v} raises to ${op}. You have ${St} bb. ${hero === 'BB' ? 'Everyone else folded.' : 'Assume the players behind you fold.'}`]);
    sp.rangeNote = `${v}’s response to your all-in`; sp.typeWho = v;
  } else {
    const v = pick(r, ['UTG', 'HJ', 'CO', 'BTN', 'BTN', 'SB', 'SB']), hero = 'BB', St = 7 + Math.floor(r() * 12); sp.cast = W.seat(v); const T = TYPES[W.at(v)]; let hand; do hand = deck(); while (rank(hand) > .7 || rank(hand) < .04);
    const names = topPct(clamp({ UTG: .16, HJ: .2, CO: .27, BTN: .37, SB: .5 }[v] * Math.pow(10 / St, .5) * T.jam, .05, .9)), rg = expand(names, new Set(hand));
    const pot = 1 + St + (v === 'SB' ? 1 : 1.5), risk = St - 1;
    POS.forEach(q => seats[q] = { st: q === hero ? 'hero' : q === v ? 'in' : 'fold', bet: q === v ? St : blind(q), stack: q === v ? 0 : St - blind(q) });
    const groups = [];
    Object.assign(sp, { hero, hand, pot, stack: risk, vill: v, opts: [FOLD(), option('call', `Call ${risk}`, 0, pot, simulate(hand, rg, r, trials, groups), pot + risk, risk, gridOf(rg))] });
    Object.assign(sp.opts[1], { groups, cont: rg.length, tot: rg.length });
    const c = rg[drawFrom(rg, rv)]; sp.show = [{ p: v, h: [c.a, c.b], eq: simulate(hand, [c], rv, 12000) }];
    sp.hist.push(['Preflop', `${v} moves all-in for ${St} bb. Everyone else folds.`]);
    sp.rangeNote = `${v}’s all-in range`; sp.typeWho = v;
  }
  sp.type = W.at(sp.vill); return sp;
}

/* ---------- postflop: 100 bb cash game ---------- */
function scenario(r) {
  const k = pick(r, ['openerIP', 'openerIP', 'bb', 'bb', 'btnCall', 'openerOOP', 'sb', 'bbVsSb', '3bet', '3betCall']), o = pick(r, ['UTG', 'HJ', 'CO', 'BTN']), e = pick(r, ['UTG', 'HJ', 'CO']);
  const x = (hero, vill, hr, vr, ip, pfr, pot, inv, text) => ({ hero, vill, hr, vr, ip, pfr, pot, stack: 100 - inv, text });
  switch (k) {
    case 'openerIP': return x(o, 'BB', OPEN[o], BBCALL[o], true, true, 5.5, 2.5, 'You raise to 2.5, BB calls.');
    case 'bb': return x('BB', o, BBCALL[o], OPEN[o], false, false, 5.5, 2.5, `${o} raises to 2.5, you call.`);
    case 'btnCall': return x('BTN', e, BTNCALL[e], OPEN[e], true, false, 6.5, 2.5, `${e} raises to 2.5, you call, blinds fold.`);
    case 'openerOOP': return x(e, 'BTN', OPEN[e], BTNCALL[e], false, true, 6.5, 2.5, 'You raise to 2.5, BTN calls, blinds fold.');
    case 'sb': return x('SB', 'BB', OPEN.SB, BBCALL.SB, false, true, 6, 3, 'You raise to 3, BB calls.');
    case 'bbVsSb': return x('BB', 'SB', BBCALL.SB, OPEN.SB, true, false, 6, 3, 'SB raises to 3, you call.');
    case '3bet': return x('BTN', 'CO', TBET, TCALL, true, true, 16.5, 7.5, 'CO raises to 2.5, you re-raise to 7.5, CO calls.');
    default: return x('CO', 'BTN', TCALL, TBET, false, false, 16.5, 7.5, 'You raise to 2.5, BTN re-raises to 7.5, you call.');
  }
}
function postflop(r, table, street, rv) {
  const n = { Flop: 3, Turn: 4, River: 5 }[street];
  for (let guard = 0; guard < 400; guard++) {
    const sc = scenario(r), cast = table.seat(sc.vill), tkey = table.at(sc.vill), T = TYPES[tkey], facing = !sc.ip || (r() < .5 && !(sc.pfr && n === 3));
    const hc = COMBOS[pick(r, parse(sc.hr))], hand = pick(r, hc), used = new Set(hand), board = [];
    while (board.length < n) { const c = Math.floor(r() * 52); if (!used.has(c)) { used.add(c); board.push(c); } }
    let vr = expand(parse(sc.vr), used), hr = expand(parse(sc.hr), new Set(board)), pot = sc.pot, stack = sc.stack, ok = true; const hist = [['Preflop', sc.text]];
    for (let k = 3; k < n && ok; k++) {
      const b = board.slice(0, k), name = k === 3 ? 'Flop' : 'Turn', action = r() < (sc.pfr && sc.ip && facing && k === 3 ? 0 : .62);
      const vs = rate(vr, hr, b), bet = half(pot * .5);
      if (!action) { hist.push([name, 'Checked through.']); continue; }
      if (facing) {
        vr = betting(vs, .5, T, 5 - k); hist.push([name, `${sc.ip ? '' : 'You check, '}${sc.vill} bets ${bet}, you call.`]);
        if (rate([{ a: hand[0], b: hand[1], n: '', w: 1 }], vr, b)[0].s < .38) ok = false;
      } else {
        const d = defend(vs, defendFrac(pot, bet, T)); vr = vs.map((c, i) => ({ ...c, w: c.w * d[i] })).filter(c => c.w > 0); hist.push([name, `${sc.vill} checks, you bet ${bet}, ${sc.vill} calls.`]);
      }
      pot += 2 * bet; stack -= bet;
    }
    if (!ok || stack < 8 || vr.length < 12) continue;
    let rated = rate(vr, hr, board), opts, vbet = 0, mix = null;
    if (facing) {
      const size = pick(r, [.33, .5, .75, .75, 1, 1.5]); vbet = Math.min(half(pot * size), stack); rated = betting(rated, vbet / pot, T, 5 - n); mix = [rated.value, rated.bluff];
    }
    if (rated.length < 6) continue;
    const eqs = equities(hand, board, rated), W = sum(rated.map(c => c.w)), avg = c => { let a = 0, b = 0; rated.forEach((q, i) => { const w = q.w * (c ? c[i] : 1); a += w * eqs[i]; b += w; }); return [b ? a / b : 0, b / W]; };
    const eq = avg()[0], P = pot + vbet, bm = masks(board);
    const kinds = rated.map(c => { const k = Math.floor(evalPlus(bm, c.a, c.b) / 2097152); return k ? CAT[k] : c.draw > .15 ? 'No pair, strong draw' : 'No pair'; });
    const detail = (o, c, more) => { // the working behind an option: what they continue with, and equity against each kind of hand
      const by = {}; let cw = 0; rated.forEach((q, i) => { const w = q.w * (c ? c[i] : 1); if (w <= 0) return; const g = by[kinds[i]] ||= [0, 0]; g[0] += w; g[1] += w * eqs[i]; cw += w; });
      return Object.assign(o, { groups: Object.keys(by).map(k => [k, by[k][0] / cw, by[k][1] / by[k][0]]), cont: cw, tot: W, d: c }, more);
    };
    const push = (id, label, risk) => { // hero puts in `risk`; opponent folds or matches it
      const street = facing ? [1, 1.25, 1.4][5 - n] : 1, frac = clamp(defendFrac(P, risk, T) * street, .04, .97), d = defend(rated, frac) /* draws make folding to a raise costlier */, [e, c] = avg(d); opts.push(detail(option(id, label, 1 - c, P, e, P + 2 * risk - vbet, risk, gridOf(rated, d)), d, { base: P / (P + risk), typeX: T.call, streetX: street, frac }));
    };
    if (facing) {
      opts = [FOLD(), detail(option('call', `Call ${vbet}`, 0, P, eq, P + vbet, vbet, gridOf(rated)))];
      const r3 = half(vbet * 3); if (r3 < stack * .75) push('raise', `Raise to ${r3}`, r3);
      if (stack > vbet && stack < P * 3) push('allin', `All-in ${one(stack)}`, stack);
    } else {
      opts = [detail(option('check', 'Check', 0, P, eq, P, 0, gridOf(rated)))];
      for (const [f, l] of [[.33, 'b33'], [.75, 'b75'], [1.5, 'b150']]) { const b = half(pot * f); if (b < stack * .85) push(l, `Bet ${b}`, b); }
      if (stack < pot * 2) push('allin', `All-in ${one(stack)}`, stack);
    }
    const evs = opts.map(o => o.ev).sort((a, b) => b - a);
    if (evs[0] - evs[1] > .35 * P && r() < .75) continue;       // skip most of the obvious ones
    if (facing && eq < .12 && r() < .8) continue;
    const vi = drawFrom(rated, rv), u = rv(), show = [{ p: sc.vill, h: [rated[vi].a, rated[vi].b], eq: eqs[vi] }];
    for (const o of opts) { if (o.d) o.stay = u < o.d[vi]; delete o.d; } // would this hand continue against that bet?
    const seats = {}; POS.forEach(q => seats[q] = { st: q === sc.hero ? 'hero' : q === sc.vill ? 'in' : 'fold', bet: q === sc.vill ? vbet : 0, stack: q === sc.vill ? one(stack - vbet) : q === sc.hero ? one(stack) : 100 });
    hist.push([street, facing ? `${sc.ip ? '' : 'You check, '}${sc.vill} bets ${vbet}${vbet === stack ? ', all-in' : ''}.` : `${sc.vill} checks to you.`]);
    return { street, kind: facing ? 'facing' : 'checked', board, hand, hero: sc.hero, vill: sc.vill, type: tkey, cast, show, seats, hist, pot: P, stack, vbet, mix, ip: sc.ip, opts, base: eq, rangeNote: `${sc.vill}’s range here`, typeWho: sc.vill, made: catName([...hand, ...board]) };
  }
  throw Error('no spot');
}

/* Same seed and filters always give the same spot. */
function makeSpot(seed, street, type) {
  const r = rng(seed), st = street && street !== 'Any' ? street : pick(r, ['Preflop', 'Flop', 'Turn', 'Turn', 'River', 'River']);
  const tk = type && type !== 'any' ? type : pick(r, ['nit', 'reg', 'reg', 'station', 'maniac']);
  const W = seating(seed, tk), rv = rng(seed ^ 0x51C4AD), sp = st === 'Preflop' ? preflop(r, W, rv) : postflop(r, W, st, rv);
  sp.seed = seed; sp.best = sp.opts.reduce((a, b) => b.ev > a.ev + 1e-9 ? b : a); return sp;
}
const api = { R, POS, TYPES, COMBOS, parse, className, score, catName, evalPlus, masks, equities, simulate, expand, rng, makeSpot, option, OPEN, BBCALL, ORDER };
if (typeof module !== 'undefined') module.exports = api; else root.Poker = api;
})(typeof self !== 'undefined' ? self : this);
