/* ===== 4a. PIXELS: a 480 x 310 screen, 16 px tiles, 12-bit colour (16 steps per channel) ===== */
const PX = .4, LW = 480, LH = 310, HP = 22, PH = 288, DARK = '#1a1030';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
const lo = mk(LW, LH), L = lo.getContext('2d'); L.imageSmoothingEnabled = false;
const q4 = v => Math.max(0, Math.min(15, Math.round(v / 17))) * 17, c12 = h => { const n = parseInt(hex2(h).slice(1), 16); return '#' + ((q4(n >> 16) << 16) | (q4(n >> 8 & 255) << 8) | q4(n & 255)).toString(16).padStart(6, '0'); };
const rgb = h => { const n = parseInt(hex2(h).slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };

/* ---------- sprite lighting: bright upper rims, cool shaded undersides, tinted outlines ---------- */
let NOSHADE = false;
function shadeSprite(c) {
  if (NOSHADE) return c; const w = c.width, h = c.height, x = c.getContext('2d'), im = x.getImageData(0, 0, w, h), s = im.data, d = new Uint8ClampedArray(s);
  const A = (u, v) => u < 0 || v < 0 || u >= w || v >= h ? 0 : s[(v * w + u) * 4 + 3], ink = (u, v) => { if (!A(u, v)) return true; const i = (v * w + u) * 4; return s[i] + s[i + 1] + s[i + 2] < 190; };
  for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) {
    const i = (v * w + u) * 4; if (!s[i + 3]) continue;
    if (ink(u, v)) { // outline picks up a little of the colour next to it
      if (A(u - 1, v) && A(u + 1, v) && A(u, v - 1) && A(u, v + 1)) continue; for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!ink(u + a, v + b)) { const j = ((v + b) * w + u + a) * 4; for (let k = 0; k < 3; k++) d[i + k] = q4(s[i + k] * .72 + s[j + k] * .28 * .8); break; } continue;
    }
    if (s[i] + s[i + 1] + s[i + 2] > 740) continue; // leave eyes and shines alone
    const U = ink(u, v - 1), D = ink(u, v + 1), D2 = ink(u, v + 2), L0 = ink(u - 1, v), R0 = ink(u + 1, v); if (U && D) continue;
    const k = U ? .34 : D ? -.34 : R0 && !L0 ? -.2 : L0 && !R0 ? .16 : D2 && (u + v) % 2 ? -.2 : 0; if (!k) continue; const t = k > 0 ? [255, 250, 205] : [58, 20, 100], m = Math.abs(k);
    for (let q = 0; q < 3; q++) d[i + q] = q4(s[i + q] * (1 - m) + t[q] * m);
  }
  im.data.set(d); x.putImageData(im, 0, 0); return c;
}

/* ---------- heroes, drawn pixel by pixel ---------- k outline, E eye, f foot */
const HERO_LEGS = { stand: ['....kffkkffk....', '....kkkkkkkk....'], a: ['...kffk.kffk....', '...kkk...kkkk...'], b: ['....kkffkk......', '....kffffk......'], air: ['..kffk...kffk...', '..kkk.....kkk...'] };
const HEROES = [
  { name: 'Kit', what: 'Fox cub', pal: { o: '#ff8833', O: '#cc4411', w: '#ffeecc', t: '#22bbaa', T: '#117777', f: '#884422' }, eye: ['#ffffff', DARK], px: [
    '...k........k...', '..kok......kok..', '..kook....kook..', '..koookkkkoook..', '.kooooooooooook.', '.kooooooooooook.', 'kooooooEEooEEook', 'kooooooEEooEEook', 'koooowwEEwwEEwwk', '.kooowwwwwkkwwk.', '..kkowwwwwwwwk..', '...kttttttttk...', '.kkttTtttttttk..', 'koOkttttwwttk...', 'kwoOkttttttk....'] },
  { name: 'Bolt', what: 'Pocket robot', pal: { b: '#99aadd', B: '#ccddff', y: '#ffcc22', r: '#ff3355', d: '#223355', f: '#6677aa' }, eye: ['#ffffff', '#22eeff'], px: [
    '.......yy.......', '.......kk.......', '...kkkkkkkkkk...', '..kBBBBBBBBBbk..', '.kBBbbbbbbbbbbk.', 'kkbkkkkkkkkkkkbk', 'kybkdddEEddEEdkk', 'kybkdddEEddEEdkk', 'kybkdddEEddEEdkk', 'kkbkddddddddddkk', '.kbbkkkkkkkkkbk.', '..kkkkkkkkkkkk..', '...kyyyyyyyyk...', '..kbkyyrryykbk..', '..kkkyyyyyykkk..'] },
  { name: 'Pogo', what: 'Penguin', pal: { n: '#3355bb', w: '#ffffff', r: '#ee3344', R: '#aa1133', o: '#ffaa22', f: '#ffaa22' }, eye: ['#ffffff', DARK], px: [
    '......kwwk......', '....kkkwwkkk....', '...krrrrrrrrk...', '..krrRrrRrrRrk..', '.kwwwwwwwwwwwwk.', '.knnnnnwwwwwnnk.', 'knnnnwwEEwwEEwnk', 'knnnnwwEEwwEEwnk', 'knnnnwwEEwwEEwnk', 'knnnnwwwwoowwwnk', '.knnnnwwwoowwnk.', '..knnnwwwwwwnk..', '.knnknwwwwwwnk..', '.knnknwwwwwwnk..', '..kk.knnnnnnk...'] },
  { name: 'Luna', what: 'Star cat', pal: { v: '#8855cc', p: '#ff88bb', y: '#ffdd33', w: '#eeddff', f: '#eeddff' }, eye: ['#ffff66', DARK], px: [
    '..kk........kk..', '..kvk......kvk..', '..kpvk....kvpk..', '..kvvvkkkkvvvk..', '.kvvvvvvvvvvvvk.', 'kvvvvvvvvvvvvvvk', 'kvvvvvvEEvvEEvvk', 'kvvvvvvEEvvEEvvk', 'kvvvvvvEEvvEEvvk', 'kvvvvpvvvppvvpvk', '.kvvvvvvvvvvvvk.', '..kkyyyyyyyykk..', 'k..kvvvyyvvvk...', 'vk.kvvvvwwvvk...', 'kvkkvvvvvvvk....'] },
];
const SPC = new Map(); // sprite cache
const cached = (k, f) => { let s = SPC.get(k); if (!s) { if (SPC.size > 1500) SPC.clear(); SPC.set(k, s = f()); } return s; };
function heroSpr(h, legs = 'stand', mood = 0) { // mood 0 normal, 1 blowing, 2 dizzy, 3 happy
  return cached('h' + h + legs + mood, () => {
    const H0 = HEROES[h], rows = H0.px.concat(HERO_LEGS[legs]), c = mk(20, rows.length), x = c.getContext('2d'), P = (u, v, q) => { x.fillStyle = q; x.fillRect(u, v, 1, 1); };
    rows.forEach((r, v) => [...r].forEach((q, u) => { if (q === '.') return; P(u, v, q === 'k' ? DARK : q === 'E' ? H0.eye[1] : H0.pal[q]); }));
    const face = H0.px[7][9] === 'd' ? H0.pal.d : H0.pal[H0.px[7][9]], ink = h === 1 ? H0.eye[1] : DARK;
    for (const e of [7, 11]) {
      if (mood === 2) { for (let v = 6; v < 9; v++) for (const u of [0, 1]) P(e + u, v, face); P(e - 1, 6, ink); P(e + 1, 6, ink); P(e, 7, ink); P(e - 1, 8, ink); P(e + 1, 8, ink); }
      else if (mood === 3) { for (let v = 6; v < 9; v++) for (const u of [0, 1]) P(e + u, v, face); P(e - 1, 8, ink); P(e, 7, ink); P(e + 1, 7, ink); P(e + 2, 8, ink); }
      else if (mood === 4) { for (let v = 6; v < 9; v++) for (const u of [0, 1]) P(e + u, v, v === 7 ? ink : face); }
      else { P(e, 6, H0.eye[0]); if (h === 3) { P(e, 7, H0.eye[0]); P(e, 8, H0.eye[0]); } }
    }
    if (mood === 1 || mood === 2) { P(9, 10, DARK); P(10, 10, DARK); P(11, 10, DARK); P(9, 11, DARK); P(10, 11, '#ee3355'); P(11, 11, DARK); }
    return { c: shadeSprite(c), ax: 8, ay: rows.length };
  });
}

/* ---------- turning drawn shapes into crisp pixel sprites ---------- */
let FLAT = false;
function pix(w, h, ax, ay, fn, z = 1, tint) { // every pixel takes the most common colour below it, so edges stay hard
  const S = 4, big = mk(w * S, h * S), o = X, x = big.getContext('2d', { willReadFrequently: true }); X = x; x.setTransform(S * PX * z, 0, 0, S * PX * z, ax * S, ay * S); FLAT = true; fn(); FLAT = false; X = o;
  const d = x.getImageData(0, 0, w * S, h * S).data, c = mk(w, h), y = c.getContext('2d'), im = y.createImageData(w, h);
  for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) {
    const cnt = {}; let n = 0, best = 0, bk = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = ((v * S + j) * w * S + u * S + i) * 4; if (d[q + 3] < 110) continue; n++; const k = (q4(d[q]) << 16 | q4(d[q + 1]) << 8 | q4(d[q + 2])) + 1; cnt[k] = (cnt[k] || 0) + (d[q] + d[q + 1] + d[q + 2] < 190 ? 1.25 : 1); if (cnt[k] > best) { best = cnt[k]; bk = k; } }
    if (n < 7) continue; bk--; let r = bk >> 16, g = bk >> 8 & 255, b = bk & 255; if (tint && r + g + b > 190) { r = q4(r * .5 + tint[0] * .5); g = q4(g * .5 + tint[1] * .5); b = q4(b * .5 + tint[2] * .5); }
    const q = (v * w + u) * 4; im.data[q] = r; im.data[q + 1] = g; im.data[q + 2] = b; im.data[q + 3] = 255;
  }
  y.putImageData(im, 0, 0); return { c: shadeSprite(c), ax, ay };
}
function foeSpr(type, t, o = {}) { // four animation frames
  const f = (t >> 3) & 3, z = o.z || 1, key = 'e' + type + f + (o.mood || 0) + (o.small ? 's' : '') + (o.roll ? 'r' : '') + 'A' + (o.armor || 0) + (o.air ? 'a' : '') + z;
  return cached(key, () => pix(Math.ceil(28 * z), Math.ceil(28 * z), Math.ceil(14 * z), Math.ceil(26 * z), () => drawEnemy(type, { ...o, t: f * 5.6, mood: o.mood }), 1.2 * z, o.mood === 1 && z === 1 ? [255, 51, 34] : null));
}
const itemSpr = (k, t = 0) => cached('i' + k + (k === 'bomb' || k === 'ball' || k === 'flower' ? t >> 3 & 3 : 0), () => pix(20, 20, 10, 10, () => drawItem(k, (t >> 3 & 3) * 8), 1.12));
const fxSpr = (k, w, h, fn) => cached('f' + k, () => pix(w, h, w >> 1, h >> 1, fn));
const BCOL = { a: ['#dd3377', '#ff99cc', '#ffddee'], b: ['#2266dd', '#77ccff', '#ddf6ff'], danger: ['#cc1111', '#ff6633', '#ffdd88'], water: ['#1144cc', '#44aaff', '#cceeff'], zap: ['#cc8800', '#ffdd22', '#ffffcc'], fire: ['#bb2200', '#ff8822', '#ffee88'], letter: ['#118855', '#55dd88', '#ddffdd'], mega: ['#7733cc', '#cc88ff', '#ffee88'] };
function bubSpr(kind, r, t = 0) {
  r = Math.max(2, Math.round(r)); const f = t >> 4 & 1; return cached('b' + kind + r + f, () => {
    const n = r * 2 + 2, c = mk(n, n), x = c.getContext('2d'), C = BCOL[kind], m = n / 2, P = (u, v, q, w = 1, h = 1) => { x.fillStyle = q; x.fillRect(u, v, w, h); };
    for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) { const dx = u + .5 - m, dy = v + .5 - m, d = Math.hypot(dx, dy), s = dx + dy; if (d > r + .3) continue; if (d > r - .8) P(u, v, C[0]); else if (d > r - 1.9) P(u, v, s < 0 ? C[2] : C[1]); else if (d > r - 3.1 && r > 6) { const a = (Math.atan2(dy, dx) + 3.14 + f * .5) % 6.28; if ((u + v) % 2 === 0) P(u, v, a < 1.4 ? '#ffffff' : a < 2.6 ? '#aaffee' : a < 3.9 ? '#ffaaee' : a < 5.2 ? '#ffeeaa' : C[1]); } else if (s > r * .5 && (u + v + f) % 2 === 0 && d > r * .55) P(u, v, C[1]); }
    if (r > 4) { const a = Math.round(m - r * .52), w = Math.max(2, Math.round(r * .28)); P(a, a, '#ffffff', w, Math.max(1, w >> 1)); P(a, a, '#ffffff', Math.max(1, w >> 1), w); P(Math.round(m + r * .42), Math.round(m + r * .42), C[2]); }
    return { c, ax: m, ay: m };
  });
}
function put(s, x, y, o) { // x, y in screen pixels
  x = Math.round(x); y = Math.round(y); if (!o) { L.drawImage(s.c, x - s.ax, y - s.ay); return; }
  L.save(); L.translate(x, y); if (o.r) L.rotate(Math.round(o.r / .3927) * .3927); L.scale((o.f || 1) * (o.sx || 1), o.sy || 1); L.drawImage(s.c, -s.ax, -s.ay); L.restore();
}
const bar = (x, y, w, h, c) => { L.fillStyle = c; L.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function ptext(s, x, y, c = '#ffffff', size = 8, al = 'center', out = true) {
  s = String(s).toUpperCase(); const sp = cached('t' + s + c + size + out, () => {
    const w = s.length * size + 4, h = size + 4, a = mk(w, h), q = a.getContext('2d', { willReadFrequently: true }); q.font = size + 'px "Press Start 2P", monospace'; q.textBaseline = 'top'; q.fillStyle = '#fff'; q.fillText(s, 2, 2);
    const d = q.getImageData(0, 0, w, h), on = new Uint8Array(w * h); for (let i = 0; i < on.length; i++) on[i] = d.data[i * 4 + 3] > 120 ? 1 : 0; const C = rgb(c), C2 = rgb(mix(c, '#8833aa', .3)), D = rgb(DARK);
    for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { const i = v * w + u; let p = null; if (on[i]) p = size > 8 && v > h * .55 ? C2 : C; else if (out) { for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) if (on[(v + j) * w + u + k] && v + j >= 0 && v + j < h && u + k >= 0 && u + k < w) p = D; } d.data.set(p ? [...p, 255] : [0, 0, 0, 0], i * 4); }
    q.putImageData(d, 0, 0); return { c: a, w, h };
  });
  L.drawImage(sp.c, Math.round(x - (al === 'center' ? sp.w / 2 : al === 'right' ? sp.w - 2 : 2)), Math.round(y - sp.h / 2));
}

/* ---------- backgrounds: few colours, ordered dithering ---------- */
const BAYER = (() => { const b = [0, 2, 3, 1], o = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { let v = 0; for (let k = 0; k < 3; k++) v += b[(y >> k & 1) * 2 + (x >> k & 1)] << (4 - k * 2); o.push(v); } return o; })();
function dither(ctx2, w, h, colours) {
  const im = ctx2.getImageData(0, 0, w, h), d = im.data, hist = new Map();
  for (let i = 0; i < d.length; i += 4) { const k = (d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4; hist.set(k, (hist.get(k) || 0) + 1); }
  let boxes = [[...hist].map(([k, n]) => [k >> 8, k >> 4 & 15, k & 15, n])]; // median cut
  while (boxes.length < colours) { let bi = -1, bs = 0, ba = 0; boxes.forEach((b, i) => { if (b.length < 2) return; for (let a = 0; a < 3; a++) { let lo2 = 99, hi = -1, n = 0; for (const q of b) { lo2 = Math.min(lo2, q[a]); hi = Math.max(hi, q[a]); n += q[3]; } const s = (hi - lo2) * Math.pow(n, .35); if (s > bs) { bs = s; bi = i; ba = a; } } }); if (bi < 0) break; const b = boxes[bi].sort((p, q) => p[ba] - q[ba]), tot = b.reduce((s, q) => s + q[3], 0); let n = 0, i = 0; while (i < b.length - 1 && n < tot / 2) n += b[i++][3]; boxes.splice(bi, 1, b.slice(0, Math.max(1, i)), b.slice(Math.max(1, i))); }
  const pal = boxes.filter(b => b.length).map(b => { let r = 0, g = 0, l = 0, n = 0; for (const q of b) { r += q[0] * q[3]; g += q[1] * q[3]; l += q[2] * q[3]; n += q[3]; } return [Math.round(r / n), Math.round(g / n), Math.round(l / n)]; }), lut = new Int16Array(4096).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, t = (BAYER[(y & 7) * 8 + (x & 7)] / 64 - .49) * 24, r = clamp(d[i] + t, 0, 255) >> 4, g = clamp(d[i + 1] + t, 0, 255) >> 4, b = clamp(d[i + 2] + t, 0, 255) >> 4, k = r << 8 | g << 4 | b; let m = lut[k]; if (m < 0) { let bd = 1e9; pal.forEach((p, j) => { const e = (p[0] - r) ** 2 * 2 + (p[1] - g) ** 2 * 3 + (p[2] - b) ** 2; if (e < bd) { bd = e; m = j; } }); lut[k] = m; } d[i] = pal[m][0] * 17; d[i + 1] = pal[m][1] * 17; d[i + 2] = pal[m][2] * 17; d[i + 3] = 255; }
  ctx2.putImageData(im, 0, 0);
}

/* ---------- 16 x 16 platform tiles, one material per world ---------- */
const TILE_ART = [
  (x, y) => { const u = (x + (y >> 3) * 5) % 8, v = y % 8; return u > 1 && u < 5 && v > 2 && v < 6 ? (v === 3 || u === 2 ? 0 : 2) : 1; },
  (x, y) => { const d = Math.hypot((x + (y >> 2 & 1) * 4) % 8 - 3.5, y % 4 + .5); return d > 3.4 ? 2 : d < 1.8 ? 0 : 1; },
  (x, y) => (x + y >> 2) % 3 === 0 ? 3 : (x + y >> 2) % 3 === 1 ? 1 : 0,
  (x, y) => y % 8 === 7 ? 2 : y % 8 === 0 ? 0 : (x + (y >> 3) * 9) % 16 === 0 ? 2 : (x * 3 + (y >> 1) * 7) % 23 === 0 ? 2 : 1,
  (x, y) => { const k = ((x - y) % 16 + 16) % 16; return k > 3 && k < 7 ? 3 : k === 9 ? 0 : (x + y * 3) % 29 === 0 ? 3 : 1; },
  (x, y) => y % 8 === 7 || (x + (y >> 3 & 1) * 8) % 16 === 15 ? 2 : y % 8 === 0 ? 0 : 1,
  (x, y) => { const u = x % 16, v = y % 16; return v > 6 && v < 12 && u > 1 && u < 14 ? (v > 7 && v < 11 && u % 4 !== 1 ? 4 + (x >> 2) % 3 : 2) : u === 15 ? 2 : u === 0 ? 0 : 1; },
  (x, y) => { const u = x % 16, v = 15 - y % 16, e = u < 8 ? u * 2 : (15 - u) * 2; return v > e ? 2 : u < 8 ? 0 : 1; },
  (x, y) => { const z = 8 + [0, 1, 2, 3, 2, 1, 0, -1, -2, -1, 0, 2, 3, 2, 1, 0][x % 16]; return y % 16 === z ? 4 : y % 16 === z + 1 ? 5 : (x * 5 + y * 11) % 19 === 0 ? 2 : 1; },
  (x, y) => { const u = x % 16, v = y % 16; return u === 15 || v === 15 ? 2 : (u === 3 || u === 11) && v === 8 ? 3 : u === 0 || v === 6 ? 0 : 1; },
  (x, y) => { const u = x % 8; return u === 7 ? 2 : u === 0 ? 0 : (y + (x >> 3) * 5) % 12 === 0 ? 2 : (y + (x >> 3) * 5) % 12 === 1 ? 0 : 1; },
  (x, y) => y % 6 === 5 ? 2 : (x + (y / 6 | 0) * 11) % 24 === 0 ? 2 : (x + (y / 6 | 0) * 11) % 24 === 2 && y % 6 === 2 ? 3 : y % 6 === 0 ? 0 : 1,
  (x, y) => { const u = x % 16, d = Math.hypot(u - 7.5, y % 16 - 8); return u === 15 ? 2 : u === 0 ? 0 : d < 4 ? 0 : d < 5 ? 2 : 1; },
  (x, y) => ((x >> 3) + (y >> 3)) % 2 ? 3 : 1,
  (x, y) => { const u = (x + (y >> 3) * 7) % 16, v = y % 8; return v === 7 || u === 15 ? 2 : u < 2 && v < 2 ? 0 : (x * 7 + y * 3) % 17 === 0 ? 2 : 1; },
  (x, y) => { const d = Math.hypot(x % 16 - 7.5, y % 16 - 8); return d < 2 ? 2 : d < 5 && d > 3.6 ? 0 : d > 7.5 ? 2 : 1; },
  (x, y) => { const k = (Math.sin(x * .4) * 2 + y + 8) % 8; return k < 1.5 ? 3 : k < 3 ? 0 : 1; },
  (x, y) => { const u = x % 16, v = y % 16; return u === 15 || v === 15 ? 2 : u > 3 && u < 12 && v > 5 && v < 13 && (u === 4 || u === 11 || v === 6 || v === 12) ? 2 : (x * 5 + y * 7) % 23 === 0 ? 0 : 1; },
  (x, y) => x % 8 === 0 ? 2 : x % 8 > 4 && y % 16 < 10 ? 2 : 3,
  (x, y) => { const u = x % 12; return u === 0 ? 2 : u === 1 ? 0 : y % 16 === 8 || y % 16 === 11 ? 3 : (x / 12 | 0) % 2 ? 2 : 1; },
  (x, y) => (x * 3 + y * 7 + (x >> 2) * 5) % 11 < 2 ? 2 : (x + y * 2) % 13 === 0 ? 0 : 1,
  (x, y) => { const u = Math.abs(x % 16 - 7.5) + Math.abs(y % 16 - 7.5); return u < 4 ? 3 : u < 5.5 ? 2 : 1; },
  (x, y) => { const d = Math.hypot((x + (y >> 3) * 5) % 12 - 5, y % 8 - 4); return d < 2 ? 3 : d < 3 ? 2 : 1; },
  (x, y) => { const v = y % 8; return v === 7 || (x + (y >> 3 & 1) * 6) % 12 === 11 ? 3 : v === 0 ? 0 : 1; },
  (x, y) => { const d = (x * 13 + y * 29) % 31; return d < 2 ? 0 : d < 5 ? 2 : 1; },
  (x, y) => x % 16 === 0 || y % 16 === 15 ? 2 : Math.abs(x % 16 - y % 16) < 1.2 || Math.abs(x % 16 + y % 16 - 15) < 1.2 ? 3 : 1,
  (x, y) => (x % 16) + (y % 16) < 15 ? 0 : (x % 16) + (y % 16) === 15 ? 2 : 1,
  (x, y) => { const u = x % 16, v = y % 16; return u === 0 || v === 15 ? 2 : Math.hypot(u - 5, v - 9) < 2 || Math.hypot(u - 11, v - 5) < 1.6 ? 3 : v === 12 ? 0 : 1; },
  (x, y) => y % 8 === 0 || x % 8 === 0 ? 4 : 1,
  (x, y) => (x + y >> 2) % 6 < 5 ? 4 + (x + y >> 2) % 6 : 1,
];
const TILE_EXTRA = { 28: ['#ff55cc'], 29: ['#ff99aa', '#ffdd99', '#bbffbb', '#99ddff', '#ddbbff'], 6: ['#ffdd66', '#ff77bb', '#66eeff'], 8: ['#ffcc33', '#ff5511'] };
const DECO = { // tiny things growing on platforms
  0: [['.w.', 'wyw', '.w.', '.g.', '.g.'], ['.rr.', 'rwrr', '.cc.', '.cc.'], ['g...g', '.g.g.', '.ggg.']], 1: [['o.o', '.o.', 'ooo'], ['g.g', '.g.', 'g..', '.g.'], ['.pp.', 'pwpp']], 2: [['.pp.', 'pwpp', 'pppp'], ['.bb.', 'bwbb', 'bbbb']],
  3: [['.oo.', 'owoo', '.cc.'], ['o..r.', '.ro.y']], 4: [['..ww..', '.wwww.', 'wwwwww'], ['.ww.', 'wwww']], 5: [['.p..', '.g.g', '.ggg', '.g..'], ['.cc.', 'cwcc']], 6: [['.g.g.', 'ggggg', '.rrr.'], ['yy', 'yy', '.k', '.k']],
  7: [['..b..', '.pb..', '.pb.v', '.pbvv'], ['.v.', 'vv.', 'vvb']], 8: [['..k..', '.kkk.', 'kkokk'], ['.y.', 'yoo', 'ooo']], 9: [['r', 'w', 'w', 'w'], ['.y.', 'yyy', 'y.y']],
}, DCOL = { w: '#ffffff', y: '#ffdd33', g: '#33aa55', r: '#ee3344', c: '#ddbb88', o: '#ff8833', p: '#ff77bb', b: '#55bbff', v: '#aa77ff', k: DARK };
function pixelTiles(x, lv) {
  const wd = lv.world, W0 = WORLDS[wd], g = lv.g, a = c12(hsl(W0.tile[0], lv.hue)), b = c12(hsl(W0.tile[1], lv.hue)), top = W0.tile[2] === '#ffffff' ? '#ffffff' : c12(hsl(W0.tile[2], lv.hue)), C = [c12(mix(a, '#ffffff', .4)), a, b, '#ffffff', ...(TILE_EXTRA[wd] || [])], topD = c12(mix(top, wd === 4 || wd === 16 ? '#6688cc' : b, .42)), r = rng(lv.seed * 71 + 3), f = TILE_ART[wd];
  const has = (c, y) => y >= ROWS ? g[17][c] === 1 : y < 0 ? c === 0 || c === 29 : c >= 0 && c < COLS && g[y][c] === 1, P = (u, v, c, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(u, v, w, h); }, each = q => { for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (has(c, y)) q(c, y, c * 16, y * 16); };
  each((c, y, px, py) => { P(px + 2, py + 3, '#0a062055', 16, 16); if (!has(c, y + 1)) for (let v = 0; v < 7; v++) for (let q = 0; q < 16; q++) if (BAYER[(v & 7) * 8 + (q & 7)] / 64 > v / 7) P(px + q, py + 16 + v, '#0a062060'); });
  each((c, y, px, py) => {
    const l = has(c - 1, y) || c === 0, rt = has(c + 1, y) || c === 29, u = has(c, y - 1), d = has(c, y + 1) || y === 17 && (c === 0 || c === 29);
    const deep = u && d, emblem = !u && !d && l && rt && (c * 31 + y * 17 + lv.n) % 7 === 0;
    for (let v = 0; v < 16; v++) for (let q = 0; q < 16; q++) { // body lit from above, dithered into shade
      const X0 = px + q, Y0 = py + v, t = BAYER[(Y0 & 7) * 8 + (X0 & 7)] / 64, k = deep ? (c === 0 ? q / 15 : c === 29 ? 1 - q / 15 : .45) : 1 - v / 15, base = C[f(X0, Y0)];
      P(X0, Y0, k > .62 + t * .3 ? c12(mix(base, '#fff8dd', .22)) : k < .1 + t * .36 ? c12(mix(base, '#2a1058', .3)) : base);
    }
    if (emblem) { const D = DECO[W0.like ?? wd][0]; D.forEach((row, j) => [...row].forEach((k, i) => { if (k !== '.') { P(px + 6 + i, py + 8 + j, c12(mix(b, DARK, .45))); P(px + 5 + i, py + 7 + j, c12(mix(a, '#ffffff', .55))); } })); }
    if (!d) P(px, py + 13, c12(mix(b, DARK, .3)), 16, 2); if (!l) P(px + 1, py, C[0], 1, 14); if (!rt) P(px + 14, py, b, 1, 15);
    if (!u) for (let q = 0; q < 16; q++) { const k = 3 + [0, 1, 2, 1, 0, 0, 1, 2, 3, 2, 1, 0, 0, 1, 1, 0][q]; P(px + q, py, top === '#ffffff' ? '#ffffff' : c12(mix(top, '#ffffff', .5))); P(px + q, py + 1, top, 1, k - 1); P(px + q, py + k, topD); }
    if (!u) P(px, py - 1, DARK, 16, 1); if (!d) P(px, py + 15, DARK, 16, 1); if (!l) P(px, py, DARK, 1, 16); if (!rt) P(px + 15, py, DARK, 1, 16);
  });
  const hang = { 0: ['#339944', '#77cc55'], 1: ['#228877', '#55ddaa'], 2: ['#ffffff', '#ff99cc'], 3: ['#995522', '#ee8833'], 4: ['#99ccff', '#ffffff'], 5: ['#aa7733', '#ddaa55'], 6: ['#554488', '#ffdd66'], 7: ['#66ddee', '#eeffff'], 9: ['#8877cc', '#ffee99'] }[W0.like ?? wd] || ['#442233', '#ff8833'];
  each((c, y, px, py) => { // vines, icicles, drips and chains under the platforms
    if (c < 1 || c > 28 || y < 4 || y > 15 || has(c, y + 1) || r() > .34) return; for (let i = 0; i < 2; i++) { const x0 = px + 2 + (r() * 12 | 0), len = 3 + (r() * 8 | 0), icy = [4, 7, 2].includes(W0.like ?? wd); for (let v = 0; v < len; v++) { if (icy) { const w = v < len * .4 ? 3 : v < len * .75 ? 2 : 1; P(x0, py + 16 + v, hang[0], w, 1); P(x0, py + 16 + v, hang[1]); } else { P(x0 + (v >> 1) % 2, py + 16 + v, v % 3 === 2 ? hang[1] : hang[0]); if (v % 3 === 2) P(x0 + (v >> 1) % 2 + (i ? 1 : -1), py + 16 + v, hang[1]); } } if (!icy) P(x0 - 1, py + 15 + len, hang[1], 3, 2); }
  });
  each((c, y, px, py) => { if (c < 2 || c > 27 || y < 4 || has(c, y - 1) || r() > .3) return; const D = DECO[W0.like ?? wd][r() * DECO[W0.like ?? wd].length | 0], ox = px + (r() * 9 | 0); D.forEach((row, j) => [...row].forEach((k, i) => { if (k !== '.') P(ox + i, py - 1 - D.length + j, DCOL[k]); })); });
}
function makeArt(lv) {
  const c = mk(LW, PH), x = c.getContext('2d', { willReadFrequently: true }), o = X; x.scale(PX, PX); drawBackground(x, lv); X = o; x.setTransform(1, 0, 0, 1, 0, 0); dither(x, LW, PH, 44); const q = mk(LW, PH); pixelTiles(q.getContext('2d'), lv); c.tiles = q; return c;
}
function sidePanels(lv) { // arcade cabinet border made of the same tiles, darkened
  const c = $('side'), ps = parseFloat(cv.style.width) / LW || 2, w = c.width = Math.ceil(c.clientWidth / ps) || 300, h = c.height = Math.ceil(c.clientHeight / ps) || 200, x = c.getContext('2d'), W0 = WORLDS[lv.world], a = mix(hsl(W0.tile[0], lv.hue), DARK, .72), b = mix(hsl(W0.tile[1], lv.hue), DARK, .8), t = mk(16, 16), y = t.getContext('2d'), C = [mix(a, '#ffffff', .1), a, b, mix(a, '#ffffff', .12), a, b, a, b, a];
  for (let v = 0; v < 16; v++) for (let u = 0; u < 16; u++) { y.fillStyle = C[TILE_ART[lv.world](u, v)]; y.fillRect(u, v, 1, 1); } x.fillStyle = x.createPattern(t, 'repeat'); x.fillRect(0, 0, w, h); document.body.style.background = a;
}
function renderStage() { G.art = makeArt(G.lv); G.amb = Array.from({ length: 24 }, () => ({ x: rand(0, W), y: rand(0, H), s: rand(.5, 1.3), p: rand(0, 9) })); sidePanels(G.lv); G.sky = makeSky(G.lv); }
window.renderStage = renderStage;

/* ---------- living backgrounds: drifting clouds, sunbeams, rain, lightning, stars, water glints, stepped light ---------- */
const lightSpr = (c, r) => cached('lg' + c + r, () => { const n = r * 2, k = mk(n, n), x = k.getContext('2d'), q = rgb(c), im = x.createImageData(n, n); for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) { const d = Math.hypot(u + .5 - r, v + .5 - r) / r, t = BAYER[(v & 7) * 8 + (u & 7)] / 64, a = Math.max(0, Math.floor((1 - d) * 4 + t * .9) / 4); im.data.set([q[0], q[1], q[2], a * 200], (v * n + u) * 4); } x.putImageData(im, 0, 0); return { c: k, ax: r, ay: r }; });
function light(x, y, r, c, a = .4) { L.save(); L.globalCompositeOperation = 'lighter'; L.globalAlpha = a; put(lightSpr(c, r), x, y); L.restore(); }
function makeSky(lv) {
  const W0 = WORLDS[lv.world], S = sceneLight(lv), r = rng(lv.seed * 57 + 5), inside = !!W0.indoor || lv.world === 7, sea = lv.world === 1, space = lv.world === 9, k = { clouds: [], stars: [], rain: !inside && !sea && !space && S.li === 8 && lv.world !== 4, night: S.night && !inside && !sea, beams: null, glints: [1, 11, 22, 23].includes(lv.world) ? 26 : 0, fog: lv.world === 14 || lv.world === 22, S };
  if (!inside && !sea && !space) for (let i = 0; i < 4; i++) { const w = 46 + r() * 54 | 0, h = w * .42 | 0, c = mk(w, h), x = c.getContext('2d'), col = [c12(mix(S.low, '#ffffff', .55)), c12(mix(S.mid, '#ffffff', .3)), c12(mix(S.mid, S.low, .4))], B = []; for (let j = 0; j < 6; j++) { const q = h * (.24 + r() * .2); B.push([w * (.2 + j * .12), h * .62 - (j > 0 && j < 5 ? r() * h * .22 : 0), q]); } for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { let e = 9; for (const q of B) e = Math.min(e, Math.hypot(u - q[0], (v - q[1]) * 1.25) / q[2]); if (e > 1 || v > h * .86) continue; const t = BAYER[(v & 7) * 8 + (u & 7)] / 64, m = v / h + e * .18 + t * .3; x.fillStyle = col[m < .55 ? 0 : m < .9 ? 1 : 2]; x.fillRect(u, v, 1, 1); } k.clouds.push({ c, x: r() * LW, y: 8 + r() * 66 | 0, v: .05 + i * .035 }); }
  if (k.night || space) for (let i = 0; i < 34; i++) k.stars.push([r() * LW | 0, r() * 130 | 0, r() * 200 | 0]);
  if (!S.night && !inside) { const c = mk(LW, PH), x = c.getContext('2d'); x.fillStyle = '#fff4bb'; for (let i = 0; i < 5; i++) { const u0 = (sea ? 30 : 60) + i * 92 + r() * 30, w = 14 + r() * 22; for (let v = 0; v < 250; v++) { const a = u0 - v * .42; for (let u = a | 0; u < a + w + v * .1; u++) if (BAYER[(v & 7) * 8 + (u & 7)] / 64 < .42 * (1 - v / 250)) x.fillRect(u, v, 1, 1); } } k.beams = c; }
  return k;
}
function drawSky(t) {
  const k = G.sky; if (!k) return; for (const s of k.stars) { const q = (t + s[2]) % 150; if (q < 40) spark(s[0], s[1], q > 12 && q < 28 ? 1 : 0, '#ffffff'); }
  if (k.night && t % 540 < 26) { const q = t % 540, x = 60 + (t / 540 | 0) * 137 % 340 + q * 5, y = 14 + q * 2; for (let i = 0; i < 7; i++) bar(x - i * 4, y - i * 1.6, 3 - (i >> 2), 1, i < 2 ? '#ffffff' : '#aaccff'); }
  for (const c of k.clouds) { c.x -= c.v; if (c.x < -c.c.width) c.x = LW; L.globalAlpha = .8; L.drawImage(c.c, Math.round(c.x), c.y); } L.globalAlpha = 1;
  if (k.beams) { L.globalAlpha = .34 + Math.sin(t * .012) * .14; L.drawImage(k.beams, Math.round(Math.sin(t * .004) * 10), 0); L.globalAlpha = 1; }
  for (let i = 0; i < k.glints; i++) { const q = (t + i * 37) % 120; if (q < 60) bar((i * 83 + (t >> 4)) % LW, 226 + i * 29 % 50, 4 + i % 4 * 2, 1, q < 30 ? '#ffffff' : '#aaeeff'); }
}
function drawWeather(t) { // in front of the platforms
  const k = G.sky; if (!k) return;
  if (k.rain) { for (let i = 0; i < 70; i++) { const v = (t * (5 + i % 3) + i * 61) % (PH + 20), u = (i * 47 - v * .25 + 900) % LW; bar(u, v, 1, 5, i % 3 ? '#88bbdd90' : '#cceeffb0'); } const g = G.lv.g; for (let i = 0; i < 14; i++) { const q = (t + i * 13) % 42, n = (t + i * 13) / 42 | 0, c = 1 + (i * 7 + n * 5) % 28; let y = 1; while (y < 18 && !(g[y][c] && !g[y - 1][c])) y++; if (q < 8 && y < 18) { const x = c * 16 + (i * 5 + n) % 14; bar(x - q / 3, y * 16 - 2 - q / 3, 1, 1, '#ffffff'); bar(x + q / 3, y * 16 - 2 - q / 3, 1, 1, '#ffffff'); } } if (t % 700 < 9 && t % 4 < 2) bar(0, 0, LW, PH, '#ddeeff38'); }
  if (k.fog) for (let i = 0; i < 3; i++) { L.globalAlpha = .5; L.fillStyle = dots('#ccd8ee55'); const y = 236 + i * 15 + Math.round(Math.sin(t * .01 + i * 2) * 3); L.fillRect(0, y, LW, 9); L.globalAlpha = 1; }
}

/* ---------- the play screen ---------- */
const AMB = { petal: [.5, .7, '#ffccdd'], leaf: [.8, 1, '#ff9933'], snow: [.3, .8, '#ffffff'], sand: [1.6, .1, '#ffeebb'], sprinkle: [.2, .5, 0], bub: [.1, -.7, '#bbeeff'], ember: [.3, -.9, '#ffbb44'], fly: [.2, 0, '#ffee88'], glint: [0, 0, '#ffffff'], star: [0, 0, '#ffffff'] };
const DP = {}; function dots(c) { if (DP[c]) return DP[c]; const t = mk(2, 2), x = t.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); x.fillRect(1, 1, 1, 1); return DP[c] = L.createPattern(t, 'repeat'); }
const spark = (x, y, r, c) => { x = Math.round(x); y = Math.round(y); bar(x - r, y, r * 2 + 1, 1, c); bar(x, y - r, 1, r * 2 + 1, c); };
const legs = (p, t) => !p.ground ? 'air' : Math.abs(p.vx) > .6 ? ['a', 'stand', 'b', 'stand'][t >> 2 & 3] : 'stand';
const FIXED = new Set(['rain', 'wave', 'beam', 'ember']);
const SHOT = { spine: () => poly([[0, -13], [5, 8], [0, 12], [-5, 8]], '#77dd66', 3), beam: () => { rr(-15, -5, 30, 10, 4, '#ffee55', 3); X.fillStyle = '#ffffff'; X.fillRect(-9, -2, 18, 4); }, ember: () => { path('M0,-14 Q14,2 8,11 Q0,15 -8,11 Q-14,2 0,-14 Z', '#ff7722', 3); ell(0, 6, 4); fill('#ffee66'); }, rain: () => path('M0,-12 Q11,3 0,10 Q-11,3 0,-12 Z', '#44aaff', 3), wave: () => path('M-16,14 Q-14,-16 4,-14 Q16,-10 8,-2 Q16,6 18,14 Z', '#ffffff', 3), tea: () => star(0, 0, 13, '#ffbb44', 3, 4), spark: () => star(0, 0, 13, '#ff5555', 3, 4), magic: () => oval(0, 0, 11, 11, '#cc77ff', 3) };
function drawWorld() {
  const t = G.t, enter = G.phase === 'enter', S = v => v * PX; L.globalAlpha = 1; L.setTransform(1, 0, 0, 1, 0, HP); L.save(); L.beginPath(); L.rect(0, 0, LW, PH); L.clip();
  if (G.shake > 0) L.translate(Math.round(rand(-1, 1) * Math.min(G.shake, 7) * .5), Math.round(rand(-1, 1) * Math.min(G.shake, 7) * .5));
  const k = enter ? 1 - Math.pow(1 - Math.min(G.pt / 80, 1), 3) : 1, off = Math.round((1 - k) * PH);
  const stage = (a, y, sky) => { L.drawImage(a, 0, y); if (sky) drawSky(t); if (a.tiles) L.drawImage(a.tiles, 0, y); };
  if (G.prevArt && enter) stage(G.prevArt, off - PH); stage(G.art, G.prevArt ? off : 0, !off || !G.prevArt);
  if (!enter && G.sky && (G.sky.S.night || WORLDS[G.lv.world].indoor)) for (const p of G.players) if (p.state === 'in') light(S(p.x), S(p.y) - 9, 46, '#ffcc88', .2);
  if (!enter) { const A = AMB[WORLDS[G.lv.world].amb]; for (const a of G.amb) { a.x = (a.x + (A[0] + Math.sin(t * .02 + a.p) * .5) * a.s + W) % W; a.y = (a.y + A[1] * a.s + H) % H; if (!A[0] && !A[1]) { if ((t + a.p * 20 | 0) % 90 < 24) spark(S(a.x), S(a.y), (t + a.p * 20 | 0) % 90 < 8 || (t + a.p * 20 | 0) % 90 > 16 ? 0 : 1, A[2]); } else bar(S(a.x), S(a.y), a.s > .9 ? 2 : 1, a.s > .9 ? 2 : 1, A[2] || c12(CONF[a.p % 5 | 0])); } }
  for (const it of G.items) { if (it.life < 150 && it.life % 12 < 5) continue; const x = S(it.x), y = S(it.y) - 8 + (t >> 4 & 1); if (POWERS[it.k]) light(x, y, 20, '#ffdd66', .5); put(itemSpr(it.k, t), x, y); if (POWERS[it.k]) { const q = (t >> 3) % 4; spark(x + [-9, 8, 9, -8][q], y + [-8, -6, 6, 5][q], 1 + (t >> 2 & 1), '#ffff88'); } }
  if (!enter) for (const e of G.enemies) {
    if (e.state !== 'free' || (e.fade && e.type !== 'mudge' && (e.fade > 15 && e.fade < 45 || t % 4 < 2)) || (e.drop > 40 && t % 4 < 2)) continue; const dz = e.drop > 0 ? e.drop * -3 : 0, x = S(e.x), y = S(e.y + dz);
    if (e.type === 'dangle') bar(x, 0, 1, Math.max(0, y - 13), '#e8e0ff');
    if (e.ground && !(e.fade > 15)) bar(x - 7, y - 1, 15, 2, '#0a062060'); if (e.type === 'wick') light(x, y - 16, 22, '#ff9933', .45); if (e.type === 'lumo') light(x + e.dir * 5, y - 9, e.roll ? 26 : 16, '#ffdd66', e.roll ? .7 : .4);
    put(foeSpr(e.type, G.freeze ? 0 : e.t, { mood: e.stun || e.puff || e.held ? 2 : e.angry ? 1 : 0, small: e.small, roll: !!e.roll, armor: e.armor, air: !e.ground, z: 1 + (e.puff || 0) * .24 }), x + (e.puff > 2 ? t >> 2 & 1 : 0), y, { f: e.dir });
    if (G.freeze && (G.freeze > 120 || t % 12 < 6)) { L.fillStyle = dots('#aaeeff'); L.fillRect(Math.round(x) - 9, Math.round(y) - 18, 18, 18); bar(x - 9, y - 18, 18, 1, '#ffffff'); bar(x - 9, y - 18, 1, 18, '#ffffff'); }
  }
  const b = G.boss; if (b && b.state === 'free' && !enter) { light(S(b.x), S(b.y), 60, '#ff5588', .26 + Math.sin(t * .08) * .08); for (let i = 0; i < 9; i++) bar(S(b.x) - 30 + i * 2, 270 - (i % 2), 60 - i * 4, 1, '#0a062050'); }
  if (b && b.state === 'free' && !enter && !(b.hit > 5 && t % 2)) { const x = S(b.x), y = S(b.y + b.r) + (b.ch ? 0 : t >> 4 & 1); put(foeSpr(b.type, b.t, { mood: 1, armor: 1, roll: b.type === 'rollo' && b.ch > 0, z: 3.5 }), x, y, { f: b.dir }); if (!b.ch) put(cached('crown', () => pix(40, 36, 20, 18, () => drawItem('crown'), 2.3)), x - b.dir * 3, y - (b.type === 'wink' ? 86 : 74)); }
  for (const s of G.shots) light(S(s.x), S(s.y), 14, { rain: '#3388ff', wave: '#99ccff', tea: '#ffaa44', spark: '#ff5533', magic: '#aa55ff', spine: '#55cc44', beam: '#ffee55', ember: '#ff7722' }[s.kind], .5);
  for (const s of G.shots) put(fxSpr('s' + s.kind + (FIXED.has(s.kind) ? 0 : s.t >> 2 & 1), 16, 16, () => { if (s.t >> 2 & 1 && !FIXED.has(s.kind)) X.rotate(.785); SHOT[s.kind](); }), S(s.x), S(s.y), { f: s.vx < 0 ? -1 : 1 });
  for (const p of G.players) drawPlayer(p, enter);
  for (const q of G.bubbles) { const x = S(q.x), y = S(q.y), r = S(q.r) * q.grow, own = q.own && q.own.i ? 'b' : 'a';
    if (q.enemy) { put(foeSpr(q.enemy.type, q.t * 2, { mood: 2, small: q.enemy.small, armor: 0 }), x + (q.t >> 3 & 1), y + 7, { f: q.t >> 4 & 1 ? 1 : -1 }); put(bubSpr(q.life < 130 && q.life % 16 < 8 ? 'danger' : own, r + 1, q.t), x, y); }
    else if (q.boss) { put(foeSpr(G.boss.type, q.t, { mood: 2, armor: 0, z: 3 }), x, y + 25, { f: q.t >> 4 & 1 ? 1 : -1 }); put(bubSpr('mega', r, q.t), x, y); }
    else if (q.letter !== undefined) { put(bubSpr('letter', r, q.t), x, y); ptext(WORD[q.letter], x, y + 1, '#ffdd33'); }
    else { if (q.life < 90 && t % 4 < 2) continue; put(bubSpr(q.kind || (q.mega ? 'mega' : own), r, q.t), x, y); if (q.kind) put(fxSpr('k' + q.kind, 14, 14, { water: () => path('M0,-15 Q14,4 0,14 Q-14,4 0,-15 Z', '#44aaff', 3), zap: () => poly([[4, -16], [-10, 3], [-1, 3], [-5, 16], [10, -4], [1, -4]], '#ffdd22', 3), fire: () => path('M0,15 Q-14,11 -9,-2 Q-4,2 -2,-14 Q14,-2 10,8 Q8,15 0,15 Z', '#ff7722', 3) }[q.kind]), x, y); } }
  for (const f of G.fx) { if (f.wait > 0) continue; const x = S(f.x), y = S(f.y), q = f.t >> 2 & 1; light(x, y - (f.k === 'flame' ? 8 : 0), f.k === 'strike' ? 60 : 24, { bolt: '#ffdd33', drop: '#3388ff', star: '#ffdd33', strike: '#ffee99' }[f.k] || '#ff7722', .5);
    if (f.k === 'bolt') put(fxSpr('bolt' + q, 26, 14, () => poly(q ? [[28, 0], [4, -12], [6, -3], [-26, -8], [-6, 5], [-8, 12]] : [[28, 0], [4, 12], [6, 3], [-26, 8], [-6, -5], [-8, -12]], '#ffee33', 3)), x, y, { f: Math.sign(f.vx) });
    if (f.k === 'drop') put(fxSpr('drop' + q, 14, 12, () => oval(0, 0, 13 + q * 2, 11 - q * 2, '#44aaff', 3)), x, y - 4);
    if (f.k === 'flame' || f.k === 'flame0') { if (f.t > 150 && q) continue; put(fxSpr('fl' + q, 18, 22, () => { X.scale(q ? 1 : -1, 1); path('M-15,22 Q-20,4 -6,-2 Q-6,-14 4,-22 Q4,-6 13,0 Q20,12 14,22 Z', '#ff5522', 3); path('M-7,21 Q-9,10 0,0 Q9,10 7,21 Z', '#ffdd33', 0); }), x, y - 9); }
    if (f.k === 'ball') put(fxSpr('ball' + q, 16, 14, () => { oval(0, 0, 15 - q * 2, 12, '#ff6622', 3); ell(4, 0, 6); fill('#ffee66'); }), x, y, { f: Math.sign(f.vx) }); if (f.k === 'star') put(itemSpr('ball', f.t * 2), x, y, { r: f.t * .1 });
    if (f.k === 'strike') { let px = x + 6; for (let v = -4; v < y; v += 8) { const n = x + Math.round(rand(-6, 6)); bar(Math.min(px, n) - 1, v, Math.abs(n - px) + 4, 3, '#ffaa00'); bar(n - 1, v, 5, 9, '#ffaa00'); bar(n, v, 2, 9, '#ffffff'); px = n; } } }
  for (const u of G.tumbles) put(foeSpr(u.type, 0, { mood: 2, small: u.small, armor: 0 }), S(u.x), S(u.y) + 4, { r: u.t * .3 });
  if (G.chaser) { const c = G.chaser; put(cached('ch' + (c.t >> 3 & 1), () => pix(50, 40, 25, 28, () => drawEnemy('drippy', { t: (c.t >> 3 & 1) * 8, mood: 1 }), 1.9)), S(c.x), S(c.y) + 12); if (c.t % 24 < 8) put(fxSpr('kzap', 14, 14, () => poly([[4, -16], [-10, 3], [-1, 3], [-5, 16], [10, -4], [1, -4]], '#ffdd22', 3)), S(c.x), S(c.y) + 24); }
  for (const q of G.parts) { const x = S(q.x), y = S(q.y), u = q.t / q.life; if (q.shape === 'ring') { const r = S(q.r + q.t * 1.5); for (let i = 0; i < 8; i++) bar(x + Math.cos(i * .785 + .4) * r, y + Math.sin(i * .785 + .4) * r, 2, 2, '#ffffff'); } else if (q.shape === 'star' && u < .5) spark(x, y, q.r > 3.5 ? 2 : 1, c12(q.c)); else bar(x, y, u < .6 ? 2 : 1, u < .6 ? 2 : 1, c12(q.c)); }
  if (G.flood > 0) { const y = Math.round(S(floodY())); L.fillStyle = dots('#3388ff'); L.fillRect(0, y + 4, LW, PH); L.fillStyle = '#2266dd66'; L.fillRect(0, y + 4, LW, PH); for (let x = 0; x < LW; x += 4) { const h = Math.round(Math.sin(x * .05 + t * .15) * 2.5); bar(x, y + h, 4, 2, '#ffffff'); bar(x, y + h + 2, 4, 5, '#66bbff'); } }
  for (const q of G.texts) { if (q.t > 45 && t % 4 < 2) continue; ptext(q.s, clamp(S(q.x), q.s.length * 4 + 20, LW - q.s.length * 4 - 20), Math.max(S(q.y), 8), c12(q.c), q.size >= 40 && q.s.length < 24 ? 16 : 8); }
  if (G.flash > 0 && t % 2) bar(0, 0, LW, PH, '#ffffff');
  if (enter && G.pt > 15 || (G.phase === 'play' && G.time < 50 && (G.time < 30 || t % 4 < 2))) { bar(0, 104, LW, 56, '#1a1030dd'); bar(0, 104, LW, 2, '#ffdd33'); bar(0, 158, LW, 2, '#ffdd33'); ptext(G.lv.boss ? G.lv.bossDef.name : 'Stage ' + G.lv.n, LW / 2, 122, G.lv.boss ? '#ff6677' : '#ffdd33', 16); ptext(G.lv.boss ? 'Boss stage ' + G.lv.n : SCENES[G.lv.n - 1], LW / 2, 145, '#ffffff', 8); const nw = G.lv.n > 1 && newcomer(G.lv.n); if (nw) { bar(150, 166, 180, 32, '#1a1030dd'); bar(150, 166, 180, 1, '#ff77bb'); bar(150, 197, 180, 1, '#ff77bb'); put(foeSpr(nw, t, { armor: nw === 'totto' ? 2 : 1 }), 172, 193); ptext('New enemy', 250, 176, '#ff99cc', 8); ptext(ENAMES[nw], 250, 188, '#ffffff', 8); } }
  if (G.banner && t % 16 < 12) ptext(G.banner.s, LW / 2, 124, '#ff5544', 24); if (G.phase === 'clear' && G.pt > 20) ptext('Stage clear!', LW / 2, 116, '#77ee77', 16);
  if (!enter) drawWeather(t);
  if (b && b.state === 'free' && !enter) { bar(138, 4, 204, 12, DARK); bar(140, 6, 200, 8, '#552244'); const n = Math.ceil(40 * b.hp / b.max); for (let i = 0; i < n; i++) { bar(140 + i * 5, 6, 4, 8, '#ff3355'); bar(140 + i * 5, 6, 4, 2, '#ff99aa'); } ptext(b.name, LW / 2, 24, '#ffffff', 8); }
  L.restore(); drawHud(); present();
}
function drawPlayer(p, enter) {
  if (p.state === 'out') return; const t = G.t, S = v => v * PX;
  if (enter) { const a = clamp(G.pt / 85, 0, 1), e = a * a * (3 - 2 * a), tx = p.i ? W - 120 : 120, x = S(p.fromX + (tx - p.fromX) * e), y = S(p.fromY + (17 * T - p.fromY) * e - Math.sin(e * Math.PI) * 60); put(heroSpr(p.hero, 'stand', 3), x, y, { f: p.i ? -1 : 1 }); put(bubSpr(p.i ? 'b' : 'a', 14, t), x, y - 9); return; }
  if (p.state === 'dying') { put(heroSpr(p.hero, 'air', 2), S(p.x), S(p.y) + (p.t >> 2 & 1), { f: p.t >> 3 & 1 ? 1 : -1, r: (p.t >> 3) * 1.57 }); return; }
  if (p.inv > 0 && p.inv % 10 < 4 && G.phase === 'play') return; const x = S(p.x), y = S(p.y);
  if (p.pw.heart > 0 && (p.pw.heart > 120 || t % 12 < 6)) for (let i = 0; i < 6; i++) spark(x + Math.cos(t * .12 + i * 1.047) * 14, y - 9 + Math.sin(t * .12 + i * 1.047) * 14, 2, c12(CONF[(i + (t >> 3)) % 5]));
  if (p.mega) for (let i = 0; i < 8; i++) bar(x - 1 + Math.cos(-t * .15 + i * .785) * 13, y - 10 + Math.sin(-t * .15 + i * .785) * 13, 2, 2, (i + (t >> 3)) % 2 ? '#ffee44' : '#cc88ff');
  if (G.phase === 'skip') put(cached('psol', () => pix(40, 40, 20, 20, () => drawItem('parasol'), 2)), x, y - 32);
  if (p.hose) { // striped hose with a star nozzle, and a little foot pump
    const h = p.hose, e = h.target, ox = x + h.dir * 7, oy = y - 7, ex = e ? S(e.x) - h.dir * (e === G.boss ? 26 : 6) : ox + h.dir * S(h.len), ey = e ? (e === G.boss ? S(e.y) + 8 : S(e.y) - 7) : oy, n = Math.max(2, Math.round(Math.hypot(ex - ox, ey - oy) / 2)), air = h.kick > 0 ? 1 - h.kick / 7 : -1;
    for (let i = 0; i <= n; i++) { const u = i / n, sag = Math.sin(u * 3.14) * (e ? 5 : 1), fat = air >= 0 && Math.abs(u - air) < .12 ? 1 : 0, hx = ox + (ex - ox) * u, hy = oy + (ey - oy) * u + sag; bar(hx - 1 - fat, hy - 1 - fat, 4 + fat * 2, 4 + fat * 2, DARK); bar(hx - fat, hy - fat, 2 + fat * 2, 2 + fat * 2, (i >> 1) % 2 ? '#ffffff' : '#ee4488'); }
    spark(ex, ey, 3, '#ffdd33'); bar(ex - 1, ey - 1, 3, 3, '#ffffff'); const d = h.kick > 3 ? 2 : 0, bx = x + h.dir * 9 - 4; bar(bx - 1, y - 8 + d, 10, 8 - d, DARK); bar(bx, y - 7 + d, 8, 2, '#ffdd33'); bar(bx, y - 5 + d, 8, 4 - d, '#22bbaa');
  }
  if (p.ground) bar(x - 7, y - 1, 15, 2, '#0a062060');
  const q = 1 + p.sq * .035; put(heroSpr(p.hero, legs(p, t), p.blow > 0 ? 1 : G.phase === 'clear' ? 3 : (t + p.i * 70) % 190 < 7 ? 4 : 0), x, y + (p.ground && Math.abs(p.vx) < .6 && t % 60 < 30 && !p.sq ? 0 : 0), { f: p.dir, sx: Math.abs(p.sq) > 2 ? q : 1, sy: Math.abs(p.sq) > 2 ? 2 - q : 1 });
}
function drawHud() {
  L.setTransform(1, 0, 0, 1, 0, 0); bar(0, 0, LW, HP, DARK); bar(0, HP - 2, LW, 1, '#5544aa'); 
  for (const p of G.players) {
    const r = p.i === 1, x = q => r ? LW - q : q, al = r ? 'right' : 'left', c = r ? '#77ccff' : '#ff99cc', s = heroSpr(p.hero); L.save(); L.translate(x(11), 3); L.scale(r ? -1 : 1, 1); L.drawImage(s.c, 0, 0, 16, 14, -8, 1, 16, 14); L.restore();
    if (p.state === 'out') { ptext(G.two ? 'Bubble to rejoin' : 'Out', x(24), 11, G.t % 50 < 32 ? '#ffdd33' : '#8877bb', 8, al, false); continue; }
    ptext('x' + p.lives, x(21), 12, '#ffffff', 8, al, false); ptext(String(p.score).padStart(7, '0'), x(44), 6, c, 8, al, false); [...WORD].forEach((l, i) => ptext(l, x(r ? 44 + (5 - i) * 8 : 44 + i * 8), 15, p.letters[i] ? '#ffdd33' : '#443377', 8, al, false));
    let k = 0; for (const q of ['long', 'swift', 'rapid', 'shoes', 'pepper', 'heart', 'ringRun', 'ringJump', 'ringBlow']) if (p.pw[q] && k < 6) { const q2 = cached('hi' + q, () => pix(12, 12, 6, 6, () => drawItem(q), .72)); put(q2, x(110 + k++ * 13), 11); }
  }
  ptext('Stage ' + G.lv.n, LW / 2, 6, '#ffdd33', 8, 'center', false); ptext(G.D.name, LW / 2, 15, '#9988dd', 8, 'center', false); if (!G.two) ptext('Best ' + String(Math.max(save.best[G.diff], G.players[0].score)).padStart(7, '0'), LW - 6, 11, '#9988dd', 8, 'right', false);
}
function present() { ctx.imageSmoothingEnabled = false; ctx.drawImage(lo, 0, 0, cv.width, cv.height); }

/* ---------- title screen ---------- */
const LCOL = [['#ffbbdd', '#ff66aa', '#dd2277'], ['#ffee88', '#ffbb22', '#ee7711'], ['#aaeeff', '#44bbff', '#2266dd'], ['#ccff99', '#66dd55', '#229955'], 0, ['#ddbbff', '#aa66ff', '#6633cc'], ['#ffcc99', '#ff8844', '#dd4422'], ['#aaeeff', '#44bbff', '#2266dd'], ['#ffbbdd', '#ff66aa', '#dd2277']];
function logoSpr(ch, i, back) { // chunky letters with three hard colour bands
  return cached('L' + i + back, () => { NOSHADE = true; const q = pix(52, 56, 26, 27, () => {
    X.scale(1.18, 1.18); X.lineCap = X.lineJoin = 'round'; const st = (w, c, dy = 0) => { X.save(); X.translate(-30, -40 + dy); X.lineWidth = w; X.strokeStyle = c; X.stroke(P2(GLYPH[ch])); X.restore(); };
    if (ch === 'O') { if (back) { ell(0, 6, 46); fill('#5522aa'); ell(0, 0, 46); fill(DARK); } else { ell(0, 0, 40); fill('#ffffff'); ell(0, 0, 34); fill('#66ccff'); ell(0, 0, 34); X.save(); X.clip(); ell(8, 10, 34); fill('#3399ee'); X.restore(); ell(-13, -14, 8, 6, -.6); fill('#ffffff'); } return; }
    if (back) { st(38, '#5522aa', 7); st(38, DARK); } else { st(28, '#ffffff'); const g = X.createLinearGradient(0, 0, 0, 80), c = LCOL[i]; g.addColorStop(0, c[0]); g.addColorStop(.33, c[0]); g.addColorStop(.34, c[1]); g.addColorStop(.66, c[1]); g.addColorStop(.67, c[2]); g.addColorStop(1, c[2]); st(18, g); }
  }); NOSHADE = false; return q; });
}
let titleLv = null, titleArt = null;
function drawTitle() {
  G.t++; const t = G.t, k = (t / 720 | 0) % 30; if (!titleLv || titleLv.k !== k) { titleLv = makeLevel(k * 10 + ([1, 7, 4, 4, 4, 5, 5, 3, 10, 2][k] || 1 + k * 3 % 10)); titleLv.k = k; titleLv.g = Array.from({ length: ROWS }, (_, y) => new Uint8Array(COLS).fill(y === 17 ? 1 : 0)); titleArt = makeArt(titleLv); sidePanels(titleLv); }
  L.setTransform(1, 0, 0, 1, 0, 0); L.globalAlpha = 1; L.drawImage(titleArt, 0, 0); G.sky = titleArt.sky || (titleArt.sky = makeSky(titleLv)); drawSky(t); L.drawImage(titleArt.tiles, 0, 0); for (const y of [287, 296]) L.drawImage(titleArt.tiles, 0, 272, LW, 14, 0, y, LW, 14); L.drawImage(titleArt.tiles, 0, 278, LW, 9, 0, 287, LW, 9); 
  for (let i = 0; i < 14; i++) { const y = 330 - (t * (.3 + i % 3 * .1) + i * 53) % 370, x = (i * 83 + Math.sin(t * .012 + i) * 16) % 440 + 20; if (i % 4 === 0) put(foeSpr(ETYPES[(i * 5 + k) % ETYPES.length], t, { mood: 2 }), x, y + 7); put(bubSpr(i % 2 ? 'a' : 'b', i % 4 === 0 ? 12 : 5 + i % 4 * 2, t + i * 9), x, y); }
  const P = []; [...'BUB'].forEach((c, i) => P.push([c, i, LW / 2 + (i - 1) * 46, 40])); [...'BOUNCE'].forEach((c, i) => P.push([c, i + 3, LW / 2 + (i - 2.5) * 47, 98])); P.forEach(q => q[3] += Math.round(Math.sin(t * .06 + q[1] * .8) * 2.4)); for (const b of [1, 0]) for (const q of P) put(logoSpr(q[0], q[1], b), q[2], q[3]);
  const o = P[4]; put(foeSpr('gloop', t, { mood: 3 }), o[2], o[3] + 9); for (let i = 0; i < 4; i++) { const f = (t + i * 23) % 92; if (f < 16) spark([150, 214, 330, 372][i], [84, 26, 82, 110][i], f < 5 || f > 11 ? 1 : 3, '#ffffff'); }
  bar(126, 138, 228, 16, DARK); bar(128, 137, 224, 1, '#ffdd33'); bar(128, 154, 224, 1, '#ffdd33'); ptext('Created by Jonas Lund 2027', LW / 2, 146, '#ffdd33', 8, 'center', false);
  [[0, 42], [1, 86], [2, LW - 86], [3, LW - 42]].forEach(([h, x], i) => { const b = Math.abs(Math.sin(t * .055 + i * 1.1)), y = 244 - b * 34; put(bubSpr(i < 2 ? 'a' : 'b', 13, t), x, 258 + (b < .2 ? 2 : 0)); const s = heroSpr(h, b > .3 ? 'air' : 'stand', b > .8 ? 3 : 0); L.save(); L.translate(x, Math.round(y)); L.scale(i < 2 ? 2 : -2, 2); L.drawImage(s.c, -8, -17); L.restore(); });
  present();
}
