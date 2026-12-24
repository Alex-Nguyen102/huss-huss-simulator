/* The nine players: portrait, description and style. How they bet is in engine.js under TYPES. */
(function (root) {
'use strict';
const INK = '#1d1712';
const eyes = `<circle cx="84" cy="96" r="5" fill="${INK}"/><circle cx="116" cy="96" r="5" fill="${INK}"/>`;
const line = (d, w = 4, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const round = `<g fill="none" stroke="${INK}" stroke-width="3.5"><circle cx="83" cy="96" r="14"/><circle cx="117" cy="96" r="14"/><path d="M97 96h6"/></g>`;
const square = `<g fill="none" stroke="${INK}" stroke-width="3.5"><rect x="68" y="85" width="28" height="22" rx="5"/><rect x="104" y="85" width="28" height="22" rx="5"/><path d="M96 94h8"/></g>`;
const smile = line('M86 119q14 10 28 0'), brows = line('M75 78l15 4M125 78l-15 4', 4.5);
const curls = (pts, c) => `<g fill="${c}">${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
const grin = '<path d="M81 113h38q-2 21-19 21t-19-21z" fill="#fff"/>';

/* Flat shapes only: background, skin, shirt, hair, and the one or two things that make each person recognisable. */
const P = {
  will: { bg: '#e8b94f', skin: '#f3cfa8', shirt: '#2f6f9f', face: eyes + smile,
    hair: '<path d="M65 92V66h9l-3 26zM135 92V66h-9l3 26z" fill="#7d6a5c"/><path d="M64 72C54 42 82 24 110 27c28 1 38 24 27 45-12-10-61-10-73 0z" fill="#1f1c1e"/>' },
  urim: { bg: '#8fb7c9', skin: '#f5d6b4', shirt: '#ded8cb', w: .9, face: eyes + line('M90 121h20') + square,
    hair: '<path d="M63 96C54 50 74 36 100 36s46 14 37 60c-3-20-14-36-37-49-23 13-34 29-37 49z" fill="#1f1c1e"/>' },
  alex: { bg: '#d9785b', skin: '#f0c89c', shirt: '#3f4a3a', face: eyes + line('M87 117q14 11 26-3') + round,
    hair: '<path d="M61 104C46 44 74 26 100 32c26-6 54 12 39 72-1-28-17-46-39-60-22 14-38 32-39 60z" fill="#2a1e1a"/>' },
  parth: { bg: '#5fa38f', skin: '#b87b4d', shirt: '#c8322b', face: eyes + grin + square,
    hair: curls([[67, 72, 13], [71, 55, 15], [86, 43, 16], [104, 39, 17], [122, 47, 16], [132, 61, 14], [134, 75, 11], [97, 56, 14], [113, 58, 12], [82, 60, 11]], '#1a1311') },
  ben: { bg: '#7d95c9', skin: '#f7d3ba', shirt: '#23262e', face: eyes + brows + line('M87 121q14 4 26-5'),
    hair: '<path d="M66 82q-4-24 34-28 38 4 34 28l-7-14H73z" fill="#8a5c34"/>' + curls([[72, 64, 10], [80, 53, 12], [95, 47, 13], [111, 48, 12], [124, 56, 11], [129, 66, 9]], '#8a5c34') },
  eli: { bg: '#b39ad0', skin: '#f8d8c0', shirt: '#14513b', face: eyes + smile + round,
    back: '<path d="M59 88C50 40 78 28 102 29c30 0 48 21 39 59q3 22-5 38H64q-8-16-5-38z" fill="#7d4f2e"/>',
    hair: '<path d="M61 104C52 54 74 32 104 32c30 0 44 26 35 72-3-20-10-36-24-48-14 12-28 12-42 18-7 8-10 18-12 30z" fill="#7d4f2e"/>' },
  dustin: { bg: '#c9a27a', skin: '#f3c6a5', shirt: '#4d5a66', neck: 22, buff: true, face: eyes,
    beard: '<path d="M65 92c2 34 14 55 35 55s33-21 35-55c-6 14-12 18-35 18s-29-4-35-18z" fill="#5d3a22"/>' + line('M89 122q11 6 22 0', 4, '#fff') + square,
    hair: '<path d="M65 84c-6-34 10-44 35-44s41 10 35 44l-7-18H72z" fill="#5d3a22"/>' },
  hannah: { bg: '#ec9a8f', skin: '#f8d9bb', shirt: '#f2ead8', face: eyes + smile,
    back: '<path d="M57 92C48 42 74 28 100 28s52 14 43 64l5 72H52z" fill="#1f1c1e"/>',
    hair: '<path d="M62 96C52 52 74 36 100 36s48 16 38 60l-8-24H70z" fill="#1f1c1e"/>' },
  suchi: { bg: '#d8a93f', skin: '#c68a5b', shirt: '#7a2d5e', face: eyes + line('M90 119q10 6 20 0'),
    back: '<path d="M60 84C52 40 76 28 102 28c30 0 48 23 40 58 10 14 0 24 8 38 5 14-2 24 0 36H50c2-12-5-22 0-36 8-14 0-26 10-40z" fill="#2a1815"/>',
    hair: '<path d="M62 104C52 54 72 33 104 33c30 0 44 24 34 71-4-22-14-38-46-52-8 20-24 28-30 52z" fill="#2a1815"/>' }
};
const HAT = '<g class="hat"><path d="M58 56Q66 8 112 14q38 6 42 46-13-18-22-15l4 12z" fill="#d3232b"/><rect x="51" y="46" width="98" height="17" rx="8.5" fill="#fff"/><circle cx="154" cy="64" r="11" fill="#fff"/></g>';
function portrait(id, hat) {
  const p = P[id], n = p.neck || 14, w = p.w || 1;
  const body = p.buff ? `<path d="M4 200c0-32 24-44 72-52h48c48 8 72 20 72 52z" fill="${p.skin}"/><path d="M46 200c2-20 8-36 30-50 14 14 34 14 48 0 22 14 28 30 30 50z" fill="${p.shirt}"/>`
    : `<path d="M${100 - 74 * w} 200C${100 - 72 * w} 170 58 160 86 153h28C142 160 ${100 + 72 * w} 170 ${100 + 74 * w} 200z" fill="${p.shirt}"/>`;
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${p.back || ''}${body}<g transform="translate(${100 - 100 * w} 0) scale(${w} 1)"><path d="M${100 - n} 124h${2 * n}v32q-${n} 12-${2 * n} 0z" fill="${p.skin}"/><path d="M66 86c0-56 68-56 68 0 0 34-14 56-34 56S66 120 66 86z" fill="${p.skin}"/>${p.face}${p.beard || ''}${p.hair}${hat ? HAT : ''}</g></svg>`;
}
const LIST = [
  ['will', 'Will', 'Solid, with surprises', 'Makes good decisions and rarely gives chips away. Throws in the occasional bluff, just to stay unpredictable.', [6, 5, 4, 9]],
  ['urim', 'Urim', 'Patient, then dangerous', 'Folds, folds and folds some more, waiting for a real hand. Then, out of nowhere, he attacks.', [9, 4, 3, 6]],
  ['alex', 'Alex', 'Genius or disaster', 'Capable of a brilliant play or a terrible one. Nobody at the table knows which is coming.', [4, 7, 7, 5]],
  ['parth', 'Parth', 'Total maniac', 'Will bluff at everything. No pot is too small and no hand is too bad.', [1, 10, 10, 3]],
  ['ben', 'Ben', 'Always attacking', 'Bets and raises instead of waiting around. Makes you pay to see every card.', [4, 9, 7, 6]],
  ['eli', 'Eli', 'Big stack, big moves', 'Plays smart, sits down with plenty of chips, and turns up the pressure once he’s ahead.', [5, 7, 6, 9]],
  ['dustin', 'Dustin', 'Tight but aggressive', 'Doesn’t play many hands. When he does, he bets them hard.', [8, 8, 5, 7]],
  ['hannah', 'Hannah', 'Balanced', 'Calls, folds and bluffs in sensible amounts, so she’s hard to read and hard to push around.', [5, 5, 5, 7]],
  ['suchi', 'Suchi', 'Careful and patient', 'Waits for strong hands and lets the rest go. If she’s betting, believe her.', [9, 2, 1, 6]]
].map(([id, name, tag, text, stats]) => ({ id, name, tag, text, stats, bg: P[id].bg }));
root.Cast = { LIST, STATS: ['Tightness', 'Aggression', 'Bluffing', 'EV skill'], BY: Object.fromEntries(LIST.map(c => [c.id, c])), portrait };
})(typeof self !== 'undefined' ? self : this);
