/* The nine players: portrait, description and style. How they bet is in engine.js under TYPES. */
(function (root) {
'use strict';
const INK = '#1d1712';
const eye = (x, y = 95) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="5.8" fill="${INK}"/><circle cx="${x + 1.6}" cy="${y - 2}" r="1.6" fill="#fff"/>`;
const line = (d, w = 3.5, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const round = (c = INK) => `<g fill="#ffffff2e" stroke="${c}" stroke-width="3"><circle cx="83" cy="95" r="14"/><circle cx="117" cy="95" r="14"/><path d="M97 94q3-3 6 0M69 93l-6-2M131 93l6-2" fill="none"/></g>`;
const square = (c = INK, w = 3.2) => `<g fill="#ffffff2e" stroke="${c}" stroke-width="${w}"><rect x="69" y="84" width="27" height="21" rx="6"/><rect x="104" y="84" width="27" height="21" rx="6"/><path d="M96 93q4-3 8 0M69 92l-6-1M131 92l6-1" fill="none"/></g>`;
const curls = (pts, c, hi) => `<g fill="${c}">${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>` + pts.filter((_, i) => i % 2 === 0).map(([x, y, r]) => line(`M${x - r * .5} ${y - r * .1}q${r * .3}-${r * .6} ${r * .9}-${r * .2}`, 2.4, hi)).join('');
const shirt = (c, d, extra = '') => `<path d="M26 200C28 170 58 160 86 153h28c28 7 58 17 60 47z" fill="${c}"/><path d="M114 153c28 7 58 17 60 47h-34c0-20-10-34-26-47z" fill="${d}"/>${extra}`;

/* skin, shade, body, back hair, face features, front hair, head width, neck width, background */
const P = {
  will: { bg: '#e8b94f', skin: '#f3cfa8', sh: '#dfae80', body: shirt('#2f6f9f', '#245a83', '<path d="M84 153q16 16 32 0l-3 11q-13 9-26 0z" fill="#f5f1e6"/>'),
    face: eye(84) + eye(116) + line('M76 83q8-5 15-1M109 82q8-4 15 1') + line('M87 119q14 10 27-1'),
    hair: '<path d="M65 90 66 68l10-8-3 27z" fill="#1c1a1e" opacity=".55"/><path d="M135 90l-1-22-10-8 3 27z" fill="#1c1a1e" opacity=".55"/><path d="M65 72C54 42 82 22 110 26c28 0 40 24 28 47-3-9-9-13-17-14-14 5-31-2-44 3-7 2-10 5-12 10z" fill="#1c1a1e"/>' + line('M78 46q16-14 36-11M88 53q18-11 38-5', 2.6, '#4a4650') },
  urim: { bg: '#8fb7c9', skin: '#f5d6b4', sh: '#e0b48c', w: .9, body: '<path d="M40 200c2-28 26-38 48-46h24c22 8 46 18 48 46z" fill="#ded8cb"/><path d="M112 154c22 8 46 18 48 46h-28c0-20-6-34-20-46z" fill="#c4bdac"/><path d="M86 153l14 20 14-20 6 6-20 28-20-28z" fill="#fff"/>',
    face: eye(83) + eye(117) + line('M75 80h15M110 80h15') + line('M90 121h20') + square('#2b2b31', 2.6),
    hair: '<path d="M63 96C54 50 74 36 100 36s46 14 37 60c-3-17-13-32-34-44l-3-7-3 7C76 64 66 79 63 96z" fill="#1f1b1d"/>' + line('M94 46C80 52 70 63 67 78M106 46c14 6 24 17 27 32', 2.4, '#4d464a') },
  alex: { bg: '#d9785b', skin: '#f0c89c', sh: '#d9a878', body: shirt('#3f4a3a', '#2f392c', '<path d="M84 153q16 20 32 0l6 5q-22 26-44 0z" fill="#586651"/>' + line('M90 168v16M110 168v16', 2.6, '#f0e8d4')),
    face: eye(83) + eye(117) + line('M74 78q8-7 17-3M109 80q8-1 16 2') + line('M86 118q10 11 26 1') + line('M112 119q4-2 4-5', 3) + round('#7a4a1e'),
    hair: '<path d="M61 104C46 44 74 24 100 31c26-7 54 13 39 73 0-17-7-32-19-40-10-5-17-13-20-21-3 8-10 16-20 21-12 8-19 23-19 40z" fill="#2a1e1a"/>' + line('M94 42C82 46 68 56 63 78M106 42c12 4 26 14 31 36M88 36q-16 4-23 20', 2.6, '#5e463c') },
  parth: { bg: '#5fa38f', skin: '#b87b4d', sh: '#99603a', body: shirt('#c8322b', '#9f2420', '<path d="M86 153l14 16 14-16 8 5-22 26-22-26z" fill="#f0b94a"/>'),
    face: eye(83, 94) + eye(117, 94) + line('M73 74l18 5M127 74l-18 5', 4) + `<path d="M80 113h40c-1 15-10 21-20 21s-19-6-20-21z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M81 121h38" stroke="${INK}" stroke-width="1.6"/>` + square('#17130f'),
    hair: curls([[66, 74, 12], [70, 57, 15], [84, 43, 16], [103, 38, 17], [121, 46, 16], [132, 60, 14], [135, 76, 11], [95, 56, 12], [113, 57, 12], [79, 61, 10]], '#17110f', '#4a3932') },
  ben: { bg: '#7d95c9', skin: '#f7d3ba', sh: '#e3ad8f', body: shirt('#23262e', '#15171c', '<path d="M84 153q16 14 32 0l2 7q-18 14-36 0z" fill="#e0572b"/>'),
    face: eye(84) + eye(116) + line('M74 80l17 5M126 80l-17 5', 4.2, '#5b3d22') + line('M86 120q14 6 29-6') + line('M117 110q3 3 2 7', 2.6, '#e3ad8f'),
    hair: '<path d="M65 84q-2-20 12-28h46q14 8 12 28l-6-16H71z" fill="#8a5c34"/>' + curls([[70, 66, 9], [76, 55, 11], [90, 48, 12], [106, 47, 12], [121, 53, 11], [130, 65, 9], [98, 57, 9]], '#8a5c34', '#c08a55') },
  eli: { bg: '#b39ad0', skin: '#f8d8c0', sh: '#e4b496', body: shirt('#14513b', '#0d3a2a', '<path d="M86 153l14 22 14-22 10 5-24 36-24-36z" fill="#fffdf6"/>') + '<path d="M80 158q20 34 40 0" fill="none" stroke="#e3bd61" stroke-width="3.6"/>',
    back: '<path d="M59 88C50 40 78 26 102 28c30 0 48 22 39 62 1 16 3 28 1 42-8 7-18 6-24 2H82c-6 4-16 5-24-2-2-14 0-28 1-44z" fill="#6b4226"/>',
    face: eye(83) + eye(117) + line('M74 79q8-4 17-1M109 78q8-3 17 1', 4.4, '#54331d') + line('M86 119q14 9 28-2') + line('M94 132q6 3 12 0', 2.6, '#d3a083') + round('#2d2a33'),
    hair: '<path d="M61 112C52 56 74 32 104 32c30 0 44 26 35 80-3-26-10-42-24-54-14 12-32 14-42 18-7 8-10 20-12 36z" fill="#7d4f2e"/>' + line('M112 44C98 58 80 60 70 72M120 46q14 12 17 34M102 40Q80 44 69 60', 2.6, '#a9744a'),
    front: '<g stroke="#1d1712" stroke-width="2"><path d="M150 176h34v24h-34z" fill="#c8322b"/><ellipse cx="167" cy="176" rx="17" ry="6" fill="#ef6a55"/></g><path d="M150 184h34M150 192h34" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/>' },
  dustin: { bg: '#c9a27a', skin: '#f3c6a5', sh: '#dc9f7b', neck: 21, body: '<path d="M4 200c0-32 24-44 72-52h48c48 8 72 20 72 52z" fill="#f3c6a5"/><path d="M46 200c2-20 8-36 30-50 14 14 34 14 48 0 22 14 28 30 30 50z" fill="#4d5a66"/><path d="M124 150c22 14 28 30 30 50h-24c2-20 0-36-6-50z" fill="#3b4650"/>' + line('M42 176q-6 10-6 24M158 176q6 10 6 24', 3, '#dc9f7b') + line('M80 184q10 6 20 1 10 5 20-1', 2.6, '#36414a'),
    face: eye(83) + eye(117) + line('M73 80h18M109 80h18', 4.4, '#4a2f1c'),
    beard: '<path d="M65 92c2 34 14 55 35 55s33-21 35-55c-5 10-9 16-16 17-6-4-32-4-38 0-7-1-11-7-16-17z" fill="#5d3a22"/><path d="M87 118q13 9 26 0-13-6-26 0z" fill="#fff" stroke="#3a2212" stroke-width="2.4"/>' + square('#17130f', 3.4),
    hair: '<path d="M65 86c-6-34 10-46 35-46s41 12 35 46l-6-18q-29-10-58 0z" fill="#5d3a22"/>' + line('M80 52q20-7 40 0', 2.6, '#8a6040') },
  hannah: { bg: '#ec9a8f', skin: '#f8d9bb', sh: '#e6b993', body: shirt('#f2ead8', '#dbd0b8', '<path d="M84 153q16 22 32 0l4 4q-20 30-40 0z" fill="#d5605a"/>'),
    back: '<path d="M57 92C48 42 74 26 100 26s52 16 43 66c0 34 6 56 8 78-20 8-34 4-38-4H87c-4 8-18 12-38 4 2-22 8-44 8-78z" fill="#1b181d"/>',
    face: eye(84) + eye(116) + line('M78 91l-5-3M122 91l5-3', 2.6) + line('M77 82q7-4 14-1M109 81q7-3 14 1', 2.8) + '<circle cx="74" cy="110" r="6" fill="#ee9d8d" opacity=".6"/><circle cx="126" cy="110" r="6" fill="#ee9d8d" opacity=".6"/>' + '<path d="M87 116q13 4 26 0-3 13-13 13t-13-13z" fill="#fff" stroke="#1d1712" stroke-width="2.6" stroke-linejoin="round"/>',
    hair: '<path d="M62 100C52 52 74 34 100 34s48 18 38 66c-1-16-4-24-8-30-20 6-42 5-60 0-4 6-7 14-8 30z" fill="#1b181d"/>' + line('M84 66q2-14 10-22M112 67q0-14-6-22M72 58q6-12 16-16', 2.4, '#4c4550') },
  suchi: { bg: '#d8a93f', skin: '#c68a5b', sh: '#a86e43', body: shirt('#7a2d5e', '#5e2148', '<path d="M82 154q18 26 36 0l6 3q-24 36-48 0z" fill="#e3bd61"/>'),
    back: '<path d="M60 84C52 40 76 26 102 27c30 1 48 24 40 60 10 14 0 24 8 38 6 14-4 22 2 40-18 12-34 6-38-6H86c-4 12-22 18-38 6 6-18-4-26 2-40 8-14 0-26 10-41z" fill="#241512"/>',
    face: eye(84) + eye(116) + line('M78 91l-5-3M122 91l5-3', 2.6) + line('M76 81q8-5 15 0M109 81q8-5 15 0', 3) + line('M91 119q9 6 19 0', 3.4, '#7c2f2a'),
    hair: '<path d="M62 104C52 54 72 32 104 33c30 0 44 24 34 71-4-22-14-38-46-52-8 20-24 28-30 52z" fill="#2c1a16"/>' + line('M90 48C82 62 70 70 66 86M104 44c16 6 28 18 32 38', 2.4, '#694338'),
    front: '<g fill="#e3bd61"><circle cx="62" cy="112" r="4"/><circle cx="138" cy="112" r="4"/></g>' }
};
const HAT = '<g class="hat"><path d="M58 56Q66 8 112 14q38 6 42 46-13-18-22-15l4 12z" fill="#d3232b"/><path d="M112 14q38 6 42 46-13-18-22-15-4-20-20-31z" fill="#a8161d"/><rect x="51" y="46" width="98" height="17" rx="8.5" fill="#fff"/><circle cx="154" cy="64" r="11" fill="#fff"/></g>';
function portrait(id, hat) {
  const p = P[id], n = p.neck || 14, w = p.w || 1;
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${p.body}<g transform="translate(${100 - 100 * w} 0) scale(${w} 1)">${p.back || ''}<path d="M${100 - n} 124h${2 * n}v32q-${n} 12-${2 * n} 0z" fill="${p.sh}"/><ellipse cx="65" cy="97" rx="7" ry="10" fill="${p.sh}"/><ellipse cx="135" cy="97" rx="7" ry="10" fill="${p.sh}"/><path d="M66 86c0-56 68-56 68 0 0 34-14 56-34 56S66 120 66 86z" fill="${p.skin}"/>${line('M100 100q5 7-1 8', 2.8, p.sh)}${p.face}${p.beard || ''}${p.hair}${hat ? HAT : ''}</g>${p.front || ''}</svg>`;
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
