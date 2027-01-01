/* ===== 2. LEVELS: 300 stages in 30 worlds, 16 kinds of construction ===== */
const T = 40, COLS = 30, ROWS = 18, W = COLS * T, H = ROWS * T, HUD = 55;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

const WORLDS = [
  { name: 'Clover Meadow', sky: ['#7fd4ff', '#e6fbff'], tile: ['#ffb65c', '#d9803a', '#6ed35a'], amb: 'petal' },
  { name: 'Coral Lagoon', sky: ['#1f8fc4', '#7fe7dc'], tile: ['#ff9eb0', '#d9607c', '#ffe08a'], amb: 'bub' },
  { name: 'Gumdrop Hills', sky: ['#ffb3dc', '#fff2c9'], tile: ['#c58cff', '#8d53d6', '#ffffff'], amb: 'sprinkle' },
  { name: 'Maple Forest', sky: ['#ffb56b', '#ffe9b8'], tile: ['#b9774a', '#814a2b', '#ff8a3c'], amb: 'leaf' },
  { name: 'Snowcap Peaks', sky: ['#7fa9ee', '#e9f4ff'], tile: ['#8fb8f2', '#5a82c9', '#ffffff'], amb: 'snow' },
  { name: 'Golden Dunes', sky: ['#ff9d5c', '#ffe3a1'], tile: ['#f2c266', '#c28a35', '#fff0b8'], amb: 'sand' },
  { name: 'Lantern City', sky: ['#1d2a5e', '#7a4f9c'], tile: ['#4fc3d9', '#2a7f9e', '#ffe066'], amb: 'fly' },
  { name: 'Crystal Cave', sky: ['#20224f', '#45538f'], tile: ['#7ee0d0', '#3c9c9c', '#d9fff6'], amb: 'glint' },
  { name: 'Ember Mountain', sky: ['#4a1535', '#d9532f'], tile: ['#8d7485', '#574257', '#ff9b3d'], amb: 'ember' },
  { name: 'Starlight Orbit', sky: ['#120f3a', '#4b2f8f'], tile: ['#ffd24f', '#d18f1f', '#fff6c4'], amb: 'star' },
  { name: 'Bamboo Valley', sky: 0, tile: ['#9fd86a', '#5a9a3a', '#d8f08a'], amb: 'petal', like: 0, air: ['#8fdc9a', .22] },
  { name: 'Pirate Cove', sky: 0, tile: ['#c99a62', '#8a5f3a', '#ffe29a'], amb: 'sand', like: 5, air: ['#5fc8e8', .24] },
  { name: 'Toy Room', sky: 0, tile: ['#ff7a6a', '#c9433f', '#ffe14d'], amb: 'sprinkle', like: 2, air: ['#ffd8a0', .6], indoor: 1 },
  { name: 'Kitchen Kingdom', sky: 0, tile: ['#f0f0f5', '#9fb0c8', '#ff8f6a'], amb: 'fly', like: 5, air: ['#ffe8c0', .62], indoor: 1 },
  { name: 'Haunted Hollow', sky: 0, tile: ['#8a80a0', '#544a70', '#a8d870'], amb: 'fly', like: 3, air: ['#3a2a5a', .5], dark: 1 },
  { name: 'Clockwork Works', sky: 0, tile: ['#d99a50', '#94602c', '#ffe0a0'], amb: 'ember', like: 6, air: ['#8a7468', .3], indoor: 1, dark: 1 },
  { name: 'Cloud Kingdom', sky: 0, tile: ['#e8f0ff', '#a0b4e0', '#ffffff'], amb: 'glint', like: 4, air: ['#c8e8ff', .45] },
  { name: 'Jungle Ruins', sky: 0, tile: ['#a8a088', '#6a6450', '#5fc850'], amb: 'leaf', like: 0, air: ['#3fa060', .36] },
  { name: 'Music Land', sky: 0, tile: ['#5a5a90', '#34346a', '#ffffff'], amb: 'glint', like: 9, air: ['#c89aff', .42] },
  { name: 'Library Heights', sky: 0, tile: ['#b06a48', '#74402c', '#f0d090'], amb: 'fly', like: 6, air: ['#c8a080', .3], indoor: 1 },
  { name: 'Savanna Sun', sky: 0, tile: ['#e0a050', '#a0662a', '#f0e080'], amb: 'sand', like: 5, air: ['#ffc040', .36] },
  { name: 'Circus Night', sky: 0, tile: ['#f05060', '#a02848', '#ffe060'], amb: 'sprinkle', like: 6, air: ['#48206a', .5], dark: 1 },
  { name: 'Mushroom Marsh', sky: 0, tile: ['#7a9a78', '#48684c', '#c0e070'], amb: 'bub', like: 3, air: ['#4a9078', .46] },
  { name: 'Canal Town', sky: 0, tile: ['#f0a080', '#b06050', '#fff0d0'], amb: 'petal', like: 6, air: ['#ffb890', .28] },
  { name: 'Giant Garden', sky: 0, tile: ['#a07848', '#6a4c2c', '#90e050'], amb: 'petal', like: 0, air: ['#90e0a0', .3] },
  { name: 'Harvest Farm', sky: 0, tile: ['#d07050', '#8a4030', '#ffe080'], amb: 'leaf', like: 3, air: ['#ffe090', .3] },
  { name: 'Paper World', sky: 0, tile: ['#fff8e8', '#d0c0a8', '#ff90a0'], amb: 'petal', like: 9, air: ['#fff0d8', .5] },
  { name: 'Bubbling Lab', sky: 0, tile: ['#90e0d0', '#489a98', '#f0fff8'], amb: 'bub', like: 7, air: ['#286878', .6], indoor: 1, dark: 1 },
  { name: 'Neon Grid', sky: 0, tile: ['#5040c0', '#281c78', '#ff60d0'], amb: 'glint', like: 9, air: ['#200a50', .68], dark: 1 },
  { name: 'Rainbow Palace', sky: 0, tile: ['#ffc0f0', '#c880e0', '#fff8c0'], amb: 'glint', like: 7, air: ['#ffc8f0', .42] },
];

// Each design: platform ranges for the left half (columns 1-14), rows from bottom to top (rows 14, 11, 8, 5).
// A trailing 'p' plants a little pillar below a range, 'f' opens a hole in the floor.
const DESIGNS = [
  '3-8 12-14/1-5 9-14/4-10/1-4 8-14', '1-4 7-11/5-14/1-3 8-12/5-14', '4-14/1-6 10-12/5-14/8-11', '2-5 9-12/6-8 13-14/2-5 10-12/6-14',
  '1-10/5-14/1-10/5-14', '1-3 6-9 12-14/4-6 10-12/1-3 7-9 13-14/4-11', '6-14/3-7 12-14/1-4 9-14/6-10', '1-6 11-14/8-10/2-6 12-14/8-14',
  '3-5 8-10 13-14/1-7 11-14/9-12/2-7', '1-12/1-3 6-14/4-12/7-14', '5-9 13-14/2-4 8-14/5-7 11-14/1-3 9-10', '1-5p 9-14/3-7 11-14/1-4 8-12/6-14',
  '2-14/2-4 12-14/2-8 12-14/6-14', '7-14/1-5 8-10 13-14/4-7 11-14/1-3 9-14', '1-4 10-14/6-9 13-14/1-7 11-12/4-14', '4-6 9-11/1-4 7-9 12-14/4-6 10-14/1-3 7-12',
  '1-8p/10-14/3-8/10-14', '2-7 13-14/4-12/1-2 7-14/3-5 9-12', '5-14/1-9/6-14/1-9', '1-3 8-14/4-7 10-11/1-5 9-14/7-9 12-14',
  '3-12/6-14/2-4 9-11/5-14', '1-2 5-6 9-10 13-14/3-4 7-8 11-12/1-2 5-6 9-10 13-14/3-4 7-8 11-12', '4-8 11-14p/1-6 9-12/4-9 13-14/1-2 6-11', '1-6 12-14/5-8 11-14/8-12/1-5 11-14',
  '6-10/2-7 11-14/8-10/3-14', '1-11p/2-4 8-14/5-11/1-3 9-14', '9-14/5-10/1-6 12-14/5-9 13-14', '3-7 10-14/1-2 6-11/3-5 9-14/6-8 12-14',
  '1-14p f/2-6 9-12/4-9 13-14/7-12', '2-3 6-14/1-4 7-8 12-14/5-7 10-14/2-9', '5-7 11-14/1-3 7-12/5-7 11-14/1-3 7-14', '1-7 10-12/9-14/1-10/12-14',
  '3-6p 10-14/1-4 7-14/4-6 10-11/1-2 6-14', '8-11/3-9 13-14/1-4 8-12/5-14', '1-4 7-10 13-14/2-13/5-8 11-14/1-3 9-12', '4-10 13-14/1-5 8-14/3-6 10-12/8-14',
  '2-9/7-14/2-9/7-14', '1-5 8-9 12-14/5-10/1-3 8-14/4-6 10-12', '6-8 11-14/1-7 10-12/4-5 9-14/1-3 7-11', '1-14p/4-10 13-14/1-5 9-12/7-14',
  '3-4 7-8 11-14/1-3 6-14/3-10/8-14', '5-12/1-6 11-14/7-12/2-7 12-14', '1-9 13-14/3-5 9-14/1-3 7-10/5-14', '4-7 12-14/1-5 9-11/5-8 11-14/2-5 10-14',
];
const BOSS_DESIGN = ['3-7/10-14/3-7/', '1-4 9-11/5-7/1-4 10-12/', '5-9/1-3 11-14/5-9/', '2-5 11-14/7-9/2-5 11-14/', '4-10/1-3/5-9/'];

const ETYPES = ['trundle', 'hopsy', 'flit', 'rollo', 'spitz', 'drippy', 'clanky', 'wisp', 'gloop', 'fizz', 'wink', 'zazz',
  'prickle', 'lumo', 'mudge', 'wick', 'zoomlet', 'brolly', 'nipper', 'bonbo', 'tinlid', 'dangle', 'tiktok', 'slurp', 'totto', 'hummo', 'flapbook', 'tugg', 'mimi', 'glitchy'];
// Order of first appearance: three friends on stages 1-4, then a new face about every 11 stages from 5 to 295.
// Each enemy is met before the boss of its kind.
const MEET = ['trundle', 'hopsy', 'flit', 'drippy', 'gloop', 'rollo', 'zazz', 'clanky', 'wisp', 'fizz', 'wink', 'nipper', 'bonbo', 'spitz', 'dangle', 'tiktok', 'brolly', 'totto', 'hummo', 'flapbook', 'prickle', 'mimi', 'mudge', 'lumo', 'slurp', 'tugg', 'zoomlet', 'tinlid', 'glitchy', 'wick'];
const INTRO = MEET.map((t, i) => { const n = i < 3 ? [1, 2, 4][i] : Math.round(5 + (i - 3) * 290 / 26); return n % 10 ? n : n + 1; });
const newcomer = n => MEET[INTRO.indexOf(n)];
let CASTS = null;
function castFor(n) { // who appears on each stage: the newcomer first, then whoever has appeared least so far
  if (!CASTS) {
    CASTS = []; const used = {}, last = {}, r = rng(4242); let pool = 1;
    for (let k = 1; k <= 300; k++) {
      if (k % 10 === 0) { CASTS[k] = CASTS[k - 1]; continue; }
      const before = pool; if (k > 1 && INTRO.includes(k)) pool++;
      const want = k < 3 ? 1 : k < 5 ? 2 : k < 60 ? 3 : k < 140 ? 4 : 5, since = k - INTRO[pool - 1], cast = pool > before || (pool > 3 && since < 11 && since % 2 === 0) ? [MEET[pool - 1]] : [], prev = k > 5 ? CASTS[k - 1] : [];
      const rest = MEET.slice(0, pool).filter(t => !cast.includes(t)).map(t => [t, (prev.includes(t) ? 1000 : 0) + (used[t] || 0) + (k - (last[t] || 0) < 3 ? 2 : 0) + r()]).sort((a, b) => a[1] - b[1]);
      while (cast.length < want && rest.length) cast.push(rest.shift()[0]);
      if (pool > before && pool > 4) used[MEET[pool - 1]] = Math.min(...MEET.slice(0, pool - 1).map(t => used[t] || 0)); // newcomers join on equal terms
      for (const t of cast) { used[t] = (used[t] || 0) + 1; last[t] = k; } CASTS[k] = cast;
    }
  }
  return CASTS[n];
}
const ENAMES = Object.fromEntries(ETYPES.map(t => [t, t[0].toUpperCase() + t.slice(1)]));
const BOSSES = `Grand Trundle:trundle:1|Captain Downpour:drippy:2|Queen Gloop:gloop:1|Rollo Rex:rollo:3|Lady Flutterfrost:flit:0|Sultan Zazz:zazz:3|Mecha Clank:clanky:1|Old Wisp:wisp:2|Baron Fizzbang:fizz:0|Wink the Cosmic:wink:4|Master Hopsy:hopsy:1|Captain Nipper:nipper:3|Big Bonbo:bonbo:0|Chef Spitz:spitz:2|Madame Dangle:dangle:2|Grandfather Tiktok:tiktok:3|Sir Brolly:brolly:4|Idol Totto:totto:1|Maestro Hummo:hummo:0|Professor Flapbook:flapbook:2|Old Prickle:prickle:1|Ringmaster Mimi:mimi:4|Bog Mudge:mudge:1|Duke Lumo:lumo:2|Greedy Slurp:slurp:3|Farmer Tugg:tugg:1|Admiral Zoomlet:zoomlet:3|Doctor Tinlid:tinlid:0|Glitchy 3000:glitchy:4|Emperor Wick:wick:0`.split('|').map(q => { const [name, type, move] = q.split(':'); return { name, type, move: +move }; });

function parseDesign(src, flip, mirror) {
  const g = Array.from({ length: ROWS }, () => new Uint8Array(COLS)); let rows = src.split('/'), hole = / f/.test(src);
  rows = rows.map(r => r.replace(' f', '')); if (flip) rows.reverse();
  rows.forEach((r, i) => {
    const y = 14 - i * 3;
    r.trim().split(' ').forEach(p => {
      const m = /^(\d+)-(\d+)(p?)$/.exec(p); if (!m) return; const a = +m[1], b = +m[2];
      for (let c = a; c <= b; c++) { g[y][c] = 1; g[y][mirror ? 29 - c : c + 14] = 1; }
      if (m[3] && y < 17) { const c = clamp(b - 1, 2, 12), d = mirror ? 29 - c : c + 14; for (let k = 1; k < 2; k++) { g[y + k][c] = 1; g[y + k][d] = 1; } }
    });
    // no row may seal off the board completely
    let full = true; for (let c = 1; c < 29; c++) if (!g[y][c]) full = false;
    if (full) [1, 2, 27, 28].forEach(c => { g[y][c] = 0; if (y < 17) g[y + 1][c] = 0; });
  });
  for (let c = 0; c < COLS; c++) g[17][c] = 1;
  return { g, hole };
}

// Half pictures (the right edge is the centre line) used by the "picture" stages
const PICS = ['.##...#|.####.#|.######|.######|..#####|...####|....###|.....##', '......#|.....##|.######|..#####|...####|..#####|..##..#|.##....', '...####|..#####|.##.###|.##.###|.######|.##.###|..##..#|...####', '#..#..#|##.##.#|#######|#######|.######|.######', '....###|...####|..#####|.######|#######|....###|....###|....###',
  '.#.....|.##....|.######|.#..###|.######|.####.#|..#####|...####', '.....##|....#..|....#..|.....##|......#|.###..#|.#....#|..##..#|...####', '..###..|.#####.|.#####.|..###..|.....##|..###.#|.#####.|..###..', '#......|##....#|.##..##|..#####|...####|..#####|.##..##|##....#', '...####|..#...#|..#...#|.######|.###.##|.###.##|.######|.######',
  '......#|.....##|....#.#|...#..#|..#...#|.#....#|#######', '.######|.#....#|.#.##.#|.#.##.#|.#....#|.######|...##..|..###..', '....#.#|..#####|..##..#|.##...#|.##...#|..##..#|..#####|....#.#', '..#....|.###...|#####..|.###..#|..#..##|....###|....###|.....##', '#######|......#|.#####.|......#|#######|......#|.#####.'];
// Sixteen ways to construct a stage; every stage has its own recipe and seed in STAGES
function construct(style, seed) {
  const g = Array.from({ length: ROWS }, () => new Uint8Array(COLS)), r = rng(seed * 7919 + style * 104729 + 5), I = (a, b) => a + (r() * (b - a + 1) | 0), mir = r() < .6;
  const H1 = (y, a, b) => { if (y < 4 || y > 15) return; for (let c = Math.max(1, a); c <= Math.min(28, b); c++) { g[y][c] = 1; if (mir) g[y][29 - c] = 1; } }, V = (c, a, b) => { for (let y = a; y <= b; y++) H1(y, c, c); };
  switch (style) {
    case 1: { const n = I(4, 6), w = I(2, 4), dy = I(1, 2), x0 = I(2, 5); for (let i = 0; i < n + 2; i++) H1(15 - i * dy, x0 + i * w, x0 + i * w + w - 1 + I(0, 1)); if (r() < .6) for (let i = 0; i < 3; i++) H1(13 - i * 3, 24 - i * 3, 28 - i * 3); break; } // stairs
    case 2: { const s = I(2, 3), top = I(4, 6), k = I(1, 2); for (let y = top, i = 0; y < 16; y += s, i++) { const h = 2 + i * (k + 1); g[y].fill(1, Math.max(5, 15 - h), Math.min(25, 15 + h)); if (i > 1 && r() < .6) { const q = I(0, h - 2); g[y][14 - q] = g[y][15 + q] = g[y][13 - q] = g[y][16 + q] = 0; } } H1(I(6, 8), 1, 3); H1(I(10, 12), 1, 2); if (!mir) { H1(I(6, 9), 26, 28); H1(12, 27, 28); } break; } // pyramid
    case 3: { const s = I(2, 3); for (let y = 15 - I(0, 1), i = 0; y > 3; y -= s, i++) { const h = 2 + i * 2; g[y].fill(1, Math.max(1, 15 - h), Math.min(29, 15 + h)); if (h > 6) { const q = I(1, 4); g[y].fill(0, 15 - q, 15 + q); } } H1(I(8, 9), 1, 3); H1(I(11, 13), 3, 5); break; } // funnel
    case 4: { const n = mir ? I(9, 12) : I(15, 21); for (let i = 0; i < n; i++) { const c = I(1, mir ? 13 : 26), y = I(4, 15), w = I(1, 3); let ok = true; for (let q = y - 1; q <= y + 1; q++) for (let k = c - 1; k <= c + w + 1; k++) if (q > 3 && q < 17 && k > 0 && k < 29 && g[q][k]) ok = false; if (ok) H1(y, c, c + w); } break; } // islands
    case 5: { const s = I(3, 5); for (let c = I(4, 5); c < (mir ? 15 : 27); c += s) { const a = I(5, 9), z = I(a + 2, 13); V(c, a, z); for (let y = a + (c % 2); y <= z; y += 3) H1(y, c - 1, c + 1); } H1(15, 8, 11); H1(I(12, 14), 1, 2); break; } // pillars
    case 6: { const s = 3, gap = I(3, 6); for (let y = 14, i = I(0, 1); y > 3; y -= s, i++) { g[y].fill(1, i % 2 ? 1 + gap : 1, i % 2 ? 29 : 29 - gap); if (r() < .5) { const q = I(9, 18); g[y].fill(0, q, q + I(2, 3)); } } break; } // zigzag
    case 7: { const cx = mir ? 14.5 : I(11, 18), R = I(4, 6), a = R * (1.3 + r() * .7), k = r() < .5; for (let y = 4; y < 16; y++) for (let c = 1; c < 29; c++) { const d = k ? Math.abs(c - cx) / a + Math.abs(y - 9.5) / R : Math.hypot((c - cx) / a, (y - 9.5) / R); if (Math.abs(d - 1) < .15) g[y][c] = 1; } for (let c = Math.round(cx) - 2; c <= cx + 2; c++) { g[14][c] = g[15][c] = 0; } H1(I(8, 10), Math.round(cx) - 2, Math.round(cx) + 2); H1(13, 2, 5); H1(10, 1, 3); H1(7, 2, 4); if (!mir) { H1(13, 24, 27); H1(10, 26, 28); H1(7, 25, 27); } break; } // ring
    case 8: { const n = I(2, 3); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { if (r() < .15) continue; const w = I(5, 7), h = I(3, 4), x = (mir ? 2 : 2) + i * 9 + I(0, 1), y = 5 + j * 6; if (x > 23) continue; H1(y, x, x + w); H1(y + h, x, x + w); V(x, y, y + h); V(x + w, y, y + h); const d = I(x + 1, x + w - 2); for (let q = 0; q < 2; q++) { g[y + h][d + q] = 0; if (mir) g[y + h][29 - d - q] = 0; } const sd = r() < .5 ? x : x + w; for (let q = 1; q < h; q++) { if (sd < 1 || sd > 28) continue; g[y + q][sd] = 0; if (mir) g[y + q][29 - sd] = 0; } } H1(14, 9, 11); H1(8, 12, 13); break; } // rooms
    case 9: { for (let y = 14; y > 3; y -= 3) for (let c = I(1, 4); c < (mir ? 14 : 26);) { const w = I(3, 7); H1(y, c, c + w); if (r() < .75) { H1(y + 1, c, c); H1(y + 1, c + w, c + w); } c += w + I(2, 4); } break; } // arches
    case 10: { const A = 1.2 + r() * 1.4, len = 2.2 + r() * 2.6, p = r() * 6, w = I(2, 3); for (let y = 14; y > 4; y -= 4) for (let c = 1; c < 29; c += w + (r() < .25 ? 2 : 0)) H1(Math.round(y - 1 + Math.sin(c / len + p + y) * A), c, c + w - 1); break; } // waves
    case 11: { const w = I(1, 3), s = w + I(2, 3), dy = I(2, 3), o = I(0, 2); for (let y = 15 - I(0, 1), i = 0; y > 3; y -= dy, i++) for (let c = 1 + o + (i % 2 ? Math.ceil(s / 2) : 0); c < 29; c += s) if (r() < .93) H1(y, c, c + w - 1); break; } // checker
    case 12: { const P = PICS[seed % PICS.length].split('|'), y0 = 14 - P.length - I(0, 1); P.forEach((q, j) => [...q].forEach((k, i) => { if (k === '#' && y0 + j > 3) g[y0 + j][8 + i] = g[y0 + j][21 - i] = 1; })); const a = I(0, 1); for (const [y, x, w] of [[14 - a, 4, 2], [11 - a, 1, 3], [8 - a, 4, 2], [5, 1, 3]]) { const d = I(0, 1); for (let c = x + d; c <= x + w + d; c++) g[y][c] = g[y][29 - c] = 1; } if (r() < .7) for (let c = 13; c < 17; c++) g[15][c] = 1; break; } // pictures
    case 13: { for (let y = 14; y > 3; y -= 3) for (let c = 1 + I(0, 3); c < (mir ? 15 : 28);) { const w = I(1, 8); H1(y - (r() < .3 ? 1 : 0), c, c + w); c += w + I(2, 4); } break; } // broken floors
    case 14: { const n = I(2, 3); for (let i = 0; i < n; i++) for (const y of [7, 13]) { const w = I(4, 7), c = 1 + i * (mir ? 7 : 10) + I(0, 2); H1(y, c, c + w); if (r() < .85) V(c, y - I(1, 2), y); if (r() < .85 && c + w < 29) V(c + w, y - I(1, 2), y); } H1(10, 4, 6); H1(10, 12, 14); H1(4, 8, 10); if (!mir) { H1(10, 20, 23); H1(4, 18, 21); } break; } // bowls
    case 15: { const c0 = I(11, 17); for (let y = 14; y > 3; y -= 3) { for (let c = 1 + I(0, 3); c < c0 - 1;) { const w = I(2, 5); g[y].fill(1, c, Math.min(c0, c + w)); c += w + I(2, 3); } } for (let i = 0; i < 6; i++) { const c = c0 + 2 + i * 2; if (c < 28) { g[15 - i * 2 > 3 ? 15 - i * 2 : 5].fill(1, c, Math.min(29, c + I(2, 3))); } } g[6].fill(1, c0 + 2, c0 + 5); g[9].fill(1, c0 + 1, c0 + 4); break; } // split worlds
    case 16: { const d = BOSS_DESIGN[seed % 5]; parseDesign(d, r() < .5, mir).g.forEach((q, y) => { if (y < 17) g[y].set(q); }); const o = I(-1, 1); if (o) { for (let y = 5; y < 16; y++) g[y] = y - o > 3 && y - o < 16 ? g[y - o].slice() : new Uint8Array(COLS); } for (let i = 0; i < I(1, 3); i++) H1(I(6, 13), I(2, 12), I(8, 14)); break; } // boss arenas
  }
  for (let y = 15; y < 17; y++) for (const c of [1, 2, 3, 4, 25, 26, 27, 28]) g[y][c] = 0;
  for (let y = 4; y < 16; y++) { let gaps = 0; for (let c = 1; c < 29; c++) if (!g[y][c]) gaps++; if (gaps < 3) g[y].fill(0, 1, 4); }
  g[17].fill(1); let hole = false; if (style !== 16 && r() < .4) { const w = I(2, 3), c = I(7, 11); hole = true; for (let i = 0; i < w; i++) g[17][c + i] = g[17][29 - c - i] = 0; }
  for (let y = 0; y < ROWS; y++) { g[y][0] = 1; g[y][29] = 1; } return g;
}
function stageGrid(code) { // code = style * 10000 + seed, or a negative number for one of the hand-made designs
  if (code >= 0) return construct(Math.floor(code / 10000), code % 10000);
  const g = parseDesign(DESIGNS[-code - 1].replace(' f', ''), false, true).g; for (let y = 0; y < ROWS; y++) { g[y][0] = 1; g[y][29] = 1; } return g;
}
function makeLevel(n) {
  const r = rng(n * 977 + 13), world = Math.floor((n - 1) / 10) % WORLDS.length, boss = n % 10 === 0, g = stageGrid(STAGES[n - 1]);
  // enemies: see castFor for who appears where
  const list = [];
  if (!boss) {
    const kinds = castFor(n), count = Math.max(kinds.length, clamp(3 + Math.floor(n / 25) + (r() * 2 | 0), 3, 9));
    const spots = [];
    for (let y = 4; y < 13; y++) for (let c = 2; c < 28; c++) if (g[y][c] && !g[y - 1][c] && !g[y - 2][c]) spots.push([c, y]);
    for (let i = 0; i < count; i++) {
      const s = spots.splice(r() * spots.length | 0, 1)[0] || [14, 5];
      list.push({ type: kinds[i % kinds.length], x: s[0] * T + 20, y: s[1] * T });
    }
  }
  return { n, world, boss, bossDef: boss ? BOSSES[n / 10 - 1] : null, g, list, song: (n - 1) % SONGS.length, element: n > 4 && !boss ? [0, 'water', 'zap', 'fire', 0, 'zap', 'water', 0, 'fire'][n % 9] : boss ? ['zap', 'water', 'fire'][n / 10 % 3] : 0,
    drift: [600, 340, 860, 600][n % 4], hue: [0, 14, -14, 26, -24, 8, -8, 20, -18, 0][(n - 1) % 10], seed: n };
}

// Shared body physics: platforms can be jumped through from below and are solid from the sides and top.
const solid = (g, c, r) => c <= 0 || c >= 29 ? true : r < 0 || r >= ROWS ? false : g[r][c] === 1;
function boxHit(g, x, y, w, h) {
  const a = Math.floor((x - w / 2) / T), b = Math.floor((x + w / 2 - .01) / T), c = Math.floor((y - h) / T), d = Math.floor((y - .01) / T);
  for (let r = c; r <= d; r++) for (let k = a; k <= b; k++) if (k > 0 && k < 29 && solid(g, k, r)) return true; return false;
}
function moveBody(g, b, grav, drop) {
  b.wall = 0; const was = b.ground; b.ground = false;
  if (b.vx) {
    const nx = b.x + b.vx;
    if (!boxHit(g, b.x, b.y - 1, b.w, b.h - 4) && boxHit(g, nx, b.y - 1, b.w, b.h - 4)) b.wall = Math.sign(b.vx); else b.x = nx;
  }
  if (b.x < T + b.w / 2) { b.x = T + b.w / 2; b.wall = -1; } if (b.x > W - T - b.w / 2) { b.x = W - T - b.w / 2; b.wall = 1; }
  b.vy = Math.min(b.vy + grav, 8.5);
  const ny = b.y + b.vy;
  if (b.vy >= 0) {
    const r0 = Math.ceil((b.y - .01) / T), r1 = Math.floor(ny / T);
    for (let r = r0; r <= r1; r++) {
      if (drop && r < 17) continue;
      const a = Math.floor((b.x - b.w / 2 + 3) / T), c = Math.floor((b.x + b.w / 2 - 3) / T); let hit = false;
      for (let k = a; k <= c; k++) if (k > 0 && k < 29 && solid(g, k, r) && !solid(g, k, r - 1)) hit = true;
      if (hit) { b.y = r * T; b.vy = 0; b.ground = true; b.landed = !was; return; }
    }
  }
  b.y = Math.max(ny, -60); b.landed = false;
  if (b.y > H + b.h + 10) b.y = -4;
}
const PHY = { grav: .42, jump: 11.2, run: 3.7, fast: 5.1 };
