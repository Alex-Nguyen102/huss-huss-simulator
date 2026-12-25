/* The nine players: portrait, description and style. How they bet is in engine.js under TYPES. */
(function (root) {
'use strict';
const INK = '#1d1712';
const eyes = `<circle cx="84" cy="96" r="5" fill="${INK}"/><circle cx="116" cy="96" r="5" fill="${INK}"/>`;
const line = (d, w = 4, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const square = `<g fill="none" stroke="${INK}" stroke-width="3.5"><rect x="68" y="85" width="28" height="20" rx="3"/><rect x="104" y="85" width="28" height="20" rx="3"/><path d="M96 94h8"/></g>`;
const smile = line('M86 119q14 10 28 0'), brows = line('M75 78l15 4M125 78l-15 4', 4.5);
const curls = (pts, c) => `<g fill="${c}">${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
const grin = '<path d="M81 113h38q-2 21-19 21t-19-21z" fill="#fff"/>';

/* Kitty sits on Dustin's shoulder: a very fluffy black cat, white by the nose and on the belly */
const fluff = (x, y, rx, ry, n, tuft, c) => { // an oval with soft puffs around the edge
  const at = (i, d) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return (x + Math.cos(a) * (rx + d)).toFixed(1) + ' ' + (y + Math.sin(a) * (ry + d)).toFixed(1); };
  let d = 'M' + at(0, 0); for (let i = 0; i < n; i++) d += `C${at(i - .1, tuft)} ${at(i + 1.1, tuft)} ${at(i + 1, 0)}`;
  return `<path d="${d}z" fill="${c}"/>`;
};
const FUR = '#17151a', KITTY = `<g transform="rotate(14 183 138)">${fluff(184, 136, 6, 20, 11, 6, FUR)}</g>` + fluff(160, 149, 20, 21, 12, 8, FUR) + fluff(160, 151, 9, 12, 8, 5, '#fff')
  + `<path d="M141 104l1-25 16 13zM179 104l-1-25-16 13z" fill="${FUR}"/>` + fluff(160, 108, 18, 14, 11, 7, FUR)
  + '<g fill="#ffd21f"><circle cx="152" cy="106" r="5"/><circle cx="168" cy="106" r="5"/></g><g fill="#17151a"><ellipse cx="152" cy="106" rx="1.6" ry="4"/><ellipse cx="168" cy="106" rx="1.6" ry="4"/></g><ellipse cx="163.500" cy="116.500" rx="5" ry="4" fill="#fff"/><path d="M157.500 112.500h5l-2.500 3z" fill="#ec9a8f"/>';

/* Flat shapes only: background, skin, shirt, hair, and the one or two things that make each person recognisable. */
const P = {
  will: { bg: '#e8b94f', skin: '#f3cfa8', shirt: '#2f6f9f', face: eyes + smile,
    hair: '<path d="M65 92V66h9l-3 26zM135 92V66h-9l3 26z" fill="#7d6a5c"/><path d="M64 72C54 42 82 24 110 27c28 1 38 24 27 45-12-10-61-10-73 0z" fill="#1f1c1e"/>' },
  urim: { bg: '#8fb7c9', skin: '#f5d6b4', shirt: '#ded8cb', w: .92, wide: 1.14, face: eyes + line('M90 121h20') + square,
    hair: '<path d="M63 96C54 50 74 36 100 36s46 14 37 60c-3-20-14-36-37-49-23 13-34 29-37 49z" fill="#1f1c1e"/>' },
  alex: { bg: '#d9785b', skin: '#f0c89c', shirt: '#3f4a3a', face: eyes + line('M87 117q14 11 26-3') + square,
    hair: '<path d="M61 104C46 44 74 26 100 32c26-6 54 12 39 72-1-28-17-46-39-60-22 14-38 32-39 60z" fill="#2a1e1a"/>' },
  parth: { bg: '#5fa38f', skin: '#b87b4d', shirt: '#c8322b', face: eyes + grin + square,
    hair: curls([[69, 70, 8], [73, 59, 11], [84, 50, 12], [99, 46, 13], [114, 49, 12], [126, 58, 11], [131, 69, 8], [92, 58, 10], [108, 58, 10]], '#1a1311') },
  ben: { bg: '#7d95c9', skin: '#f7d3ba', shirt: '#23262e', face: eyes + brows + line('M87 121q14 4 26-5'),
    hair: '<path d="M66 82q-4-24 34-28 38 4 34 28l-7-14H73z" fill="#8a5c34"/>' + curls([[72, 64, 10], [80, 53, 12], [95, 47, 13], [111, 48, 12], [124, 56, 11], [129, 66, 9]], '#8a5c34') },
  eli: { bg: '#b39ad0', skin: '#f8d8c0', shirt: '#14513b', face: eyes + smile + square,
    hair: '<path d="M65 88C56 48 78 32 104 32c28 0 40 22 31 56l-6-20c-12-2-20-7-26-13-8 9-20 13-32 14z" fill="#7d4f2e"/>' },
  dustin: { bg: '#c9a27a', skin: '#f3c6a5', shirt: '#4d5a66', neck: 22, buff: true, front: KITTY, face: eyes,
    beard: '<path d="M65 92c2 34 14 55 35 55s33-21 35-55c-6 14-12 18-35 18s-29-4-35-18z" fill="#5d3a22"/>' + line('M89 122q11 6 22 0', 4, '#fff') + square,
    hair: '<path d="M65 84c-6-34 10-44 35-44s41 10 35 44l-7-18H72z" fill="#5d3a22"/>' },
  hannah: { bg: '#ec9a8f', skin: '#f8d9bb', shirt: '#f2ead8', face: eyes + smile,
    back: '<path d="M100 28C66 28 53 50 56 84 46 108 40 136 40 166h122c0-30-6-58-18-82 3-34-10-56-44-56z" fill="#1f1c1e"/>',
    over: '<path d="M56 64C46 92 34 134 37 178q12 10 25 1c-9-30-9-58 3-87zM144 64c10 28 24 70 27 116q-15 9-31 0c10-32 8-60-5-88z" fill="#1f1c1e"/>',
    hair: '<path d="M61 100C52 54 72 34 100 34s48 20 39 66c-2-18-7-28-15-35-16 6-32 6-48 0-8 7-13 17-15 35z" fill="#1f1c1e"/>' },
  suchi: { bg: '#d8a93f', skin: '#c68a5b', shirt: '#7a2d5e', face: eyes + line('M90 119q10 6 20 0'),
    back: '<path d="M101 28C72 28 52 46 57 84l-6 82h104l-12-82c4-36-12-56-43-56z" fill="#2a1815"/>',
    over: '<path d="M56 68 47 180q9 4 19 0l-1-84zM143 68l18 112q-10 4-20 0l-6-84z" fill="#2a1815"/>',
    hair: '<path d="M62 104C52 54 72 33 104 33c30 0 44 24 34 71-4-22-14-38-46-52-8 20-24 28-30 52z" fill="#2a1815"/>' }
};
const HAT = '<g class="hat"><path d="M58 56Q66 8 112 14q38 6 42 46-13-18-22-15l4 12z" fill="#d3232b"/><rect x="51" y="46" width="98" height="17" rx="8.5" fill="#fff"/><circle cx="154" cy="64" r="11" fill="#fff"/></g>';
function portrait(id, hat) {
  const p = P[id], n = p.neck || 14, w = p.w || 1;
  const b = p.wide || w, body = p.buff ? `<path d="M4 200c0-32 24-44 72-52h48c48 8 72 20 72 52z" fill="${p.skin}"/><path d="M46 200c2-20 8-36 30-50 14 14 34 14 48 0 22 14 28 30 30 50z" fill="${p.shirt}"/>`
    : `<path d="M${100 - 74 * b} 200C${100 - 72 * b} 170 58 160 86 153h28C142 160 ${100 + 72 * b} 170 ${100 + 74 * b} 200z" fill="${p.shirt}"/>`;
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${p.back || ''}${body}<g transform="translate(${100 - 100 * w} 0) scale(${w} 1)"><path d="M${100 - n} 124h${2 * n}v32q-${n} 12-${2 * n} 0z" fill="${p.skin}"/><path d="M66 86c0-56 68-56 68 0 0 34-14 56-34 56S66 120 66 86z" fill="${p.skin}"/>${p.face}${p.beard || ''}${p.over || ''}${p.hair}${hat ? HAT : ''}</g>${p.front || ''}</svg>`;
}
const LIST = [
  ['will', 'Will', 'Solid, with surprises', 'Makes good decisions and rarely gives chips away. Throws in the occasional bluff, just to stay unpredictable.', [6, 5, 4, 9]],
  ['urim', 'Urim', 'Patient, then dangerous', 'Folds, folds and folds some more, waiting for a real hand. Then, out of nowhere, he attacks.', [9, 4, 3, 6]],
  ['alex', 'Alex', 'Genius or disaster', 'Capable of a brilliant play or a terrible one. Nobody at the table knows which is coming.', [4, 7, 7, 5]],
  ['parth', 'Parth', 'Reformed maniac', 'Used to bluff at everything. He picks his spots better these days, but he still loves a good bluff.', [3, 7, 8, 5]],
  ['ben', 'Ben', 'Always attacking', 'Bets and raises instead of waiting around. Makes you pay to see every card.', [4, 9, 7, 6]],
  ['eli', 'Eli', 'Big stack, big moves', 'Plays smart, sits down with plenty of chips, and turns up the pressure once he’s ahead.', [5, 7, 6, 9]],
  ['dustin', 'Dustin + Kitty', 'Tight but aggressive', 'Doesn’t play many hands. When he does, he bets them hard. Kitty watches from his shoulder.', [8, 8, 5, 7],
    { name: 'Kitty', tag: 'Perfect poker face', text: 'Super fluffy and in charge. She’ll wait hours for the right moment, then pounce. She has no respect for pot odds.', stats: [9, 8, 10, 2] }],
  ['hannah', 'Hannah', 'Balanced', 'Calls, folds and bluffs in sensible amounts, so she’s hard to read and hard to push around.', [5, 5, 5, 7]],
  ['suchi', 'Suchi', 'Careful and patient', 'Waits for strong hands and lets the rest go. If she’s betting, believe her.', [9, 2, 1, 6]]
].map(([id, name, tag, text, stats, pet]) => ({ id, name, tag, text, stats, pet, bg: P[id].bg }));
root.Cast = { LIST, STATS: ['Tightness', 'Aggression', 'Bluffing', 'EV skill'], BY: Object.fromEntries(LIST.map(c => [c.id, c])), portrait };
})(typeof self !== 'undefined' ? self : this);
