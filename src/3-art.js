/* ===== 3. ART: everything is drawn in code, no image files ===== */
const INK = '#2c2350', TAU = Math.PI * 2;
let X; // current 2D context
function hsl(hex, dh, dl = 0) { // shift hue / lightness of a hex colour
  let r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
  const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let h = 0, l = (M + m) / 2, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  if (d) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const H2 = ((h * 60 + dh) % 360 + 360) % 360, L = clamp(l * 100 + dl, 0, 100) / 100, A = s * Math.min(L, 1 - L), f = n => { const k = (n + H2 / 30) % 12; return Math.round(255 * (L - A * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
  return '#' + f(0) + f(8) + f(4);
}
const fill = (c) => { X.fillStyle = c; X.fill(); };
const line = (w = 3, c = INK) => { X.lineWidth = w; X.strokeStyle = c; X.stroke(); };
const ell = (x, y, a, b = a, r = 0) => { X.beginPath(); X.ellipse(x, y, Math.abs(a), Math.abs(b), r, 0, TAU); };
// Every shape gets soft light from the upper left and a darker outline in its own colour
const GRC = new Map(), edge = c => FLAT ? DARK : isHex(c) ? mix(c, INK, .76) : INK;
function vol(c, x, y, w, h, round) {
  if (FLAT || !isHex(c) || c === INK || c === '#1b1246' || Math.max(w, h) < 7) return c; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const k = c + x + ',' + y + ',' + w + ',' + h + round; let g = GRC.get(k); if (g) return g;
  if (round) { g = X.createRadialGradient(x + w * .34, y + h * .24, 0, x + w * .5, y + h * .48, Math.max(w, h) * .72); g.addColorStop(0, mix(c, '#ffffff', .55)); g.addColorStop(.34, mix(c, '#ffffff', .12)); g.addColorStop(.66, c); g.addColorStop(1, mix(c, '#3a1560', .36)); }
  else { g = X.createLinearGradient(x + w * .3, y, x + w * .7, y + h); g.addColorStop(0, mix(c, '#ffffff', .42)); g.addColorStop(.4, c); g.addColorStop(1, mix(c, '#3a1560', .36)); }
  if (GRC.size > 5000) GRC.clear(); GRC.set(k, g); return g;
}
const BOX = {}; function box(d) { if (BOX[d]) return BOX[d]; const n = (d.replace(/A[^A-Z]*?(-?[\d.]+),(-?[\d.]+)(?= Z| [A-Z]|$)/g, 'L$1,$2').match(/-?[\d.]+/g) || []).map(Number); let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (let i = 0; i + 1 < n.length; i += 2) { a = Math.min(a, n[i]); c = Math.max(c, n[i]); b = Math.min(b, n[i + 1]); e = Math.max(e, n[i + 1]); } return BOX[d] = [a, b, c - a, e - b]; }
const oval = (x, y, a, b, c, w = 3, r = 0) => { ell(x, y, a, b, r); fill(vol(c, x - a, y - b, a * 2, b * 2, 1)); if (w) line(w, edge(c)); };
const poly = (p, c, w = 3) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; X.beginPath(); p.forEach((q, i) => { i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1]); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); X.closePath(); X.lineJoin = 'round'; if (c) fill(vol(c, x0, y0, x1 - x0, y1 - y0, 0)); if (w) line(w, edge(c)); };
const path = (d, c, w = 3) => { const p = P2(d); X.lineJoin = X.lineCap = 'round'; if (c) { X.fillStyle = vol(c, ...box(d), 1); X.fill(p); } if (w) { X.lineWidth = w; X.strokeStyle = edge(c); X.stroke(p); } };
const P2C = {}; const P2 = d => P2C[d] || (P2C[d] = new Path2D(d));
const rr = (x, y, w, h, r, c, lw = 3) => { X.beginPath(); X.roundRect(x, y, w, h, r); fill(vol(c, x, y, w, h, 0)); if (lw) line(lw, edge(c)); };
const shine = (x, y, a, b, r = -.5, al = .55) => { ell(x, y, a, b, r); fill(`rgba(255,255,255,${al})`); };
const at = (x, y, sx, sy, rot, f) => { X.save(); X.translate(x, y); if (rot) X.rotate(rot); X.scale(sx, sy); f(); X.restore(); };
function eyes(x, y, gap, s, mood, look = 1) { // friendly eyes; mood: 0 normal, 1 angry, 2 dizzy, 3 happy
  for (const k of [-1, 1]) {
    const ex = x + k * gap;
    if (mood === 2) { X.beginPath(); X.moveTo(ex - s * .6, y - s * .6); X.lineTo(ex + s * .6, y + s * .6); X.moveTo(ex + s * .6, y - s * .6); X.lineTo(ex - s * .6, y + s * .6); line(2.6); continue; }
    if (mood === 3) { X.beginPath(); X.arc(ex, y + s * .3, s * .7, Math.PI, TAU); X.lineCap = 'round'; line(2.8); continue; }
    if (FLAT) { ell(ex, y, s * .95, s * 1.1); fill('#ffffff'); ell(ex + look * s * .35, y + s * .15, s * .55, s * .75); fill(DARK); if (mood === 1) { X.beginPath(); X.moveTo(ex + k * s * 1.1, y - s * 1.5); X.lineTo(ex - k * s * .9, y - s * .5); X.lineCap = 'butt'; line(4, DARK); } continue; }
    oval(ex, y, s * .82, s, '#fff', 2.2); ell(ex + look * s * .2, y + s * .08, s * .6, s * .76); fill(mood === 1 ? '#7a1f3a' : '#33248a'); ell(ex + look * s * .2, y + s * .42, s * .42, s * .34); fill(mood === 1 ? '#ff6a5a' : '#6f8fff'); ell(ex + look * s * .22, y + s * .05, s * .32, s * .44); fill('#150d38'); shine(ex + look * s * .02, y - s * .3, s * .26, s * .28, 0, 1); shine(ex + look * s * .42, y + s * .36, s * .13, s * .13, 0, .95);
    if (mood === 1) { X.beginPath(); X.moveTo(ex - k * s * -1, y - s * 1.35); X.lineTo(ex + k * s * -.9, y - s * .55); X.lineCap = 'round'; line(3.4); }
  }
}
const text = (s, x, y, size, c = '#fff', al = 'center', ow = size * .22) => { X.font = `700 ${size}px Fredoka, "Arial Rounded MT Bold", sans-serif`; X.textAlign = al; X.textBaseline = 'middle'; X.lineJoin = 'round'; if (ow) { X.lineWidth = ow; X.strokeStyle = INK; X.strokeText(s, x, y); } X.fillStyle = c; X.fillText(s, x, y); };

/* ---- Enemies ---- (origin at the feet, ~38 px) */
function drawEnemy(type, o) { // o: {t, mood, small}
  const t = o.t, w = Math.sin(t * .28), m = o.mood || 0;
  const feet = (c, d = 8) => { oval(-d + w * 4, -3 - Math.max(0, w) * 3, 6, 4, c, 2.6); oval(d - w * 4, -3 - Math.max(0, -w) * 3, 6, 4, c, 2.6); };
  switch (type) {
    case 'trundle': // acorn stroller
      feet('#7a4a2a'); at(0, -4, 1, 1, w * .07, () => { path('M-15,-14 Q-16,1 0,3 Q16,1 15,-14 Z', '#f0b46a'); path('M-19,-14 Q-19,-33 0,-34 Q19,-33 19,-14 Q0,-8 -19,-14 Z', '#a4633a'); path('M-2,-33 Q-2,-40 5,-41', 0, 4); shine(-8, -26, 6, 3); eyes(2, -11, 6, 5, m); }); break;
    case 'hopsy': // spring mushroom
      { const q = o.air ? 1.2 : 1 + Math.sin(t * .2) * .06; at(0, 0, 2 - q, q, 0, () => { X.beginPath(); for (let i = 0; i < 4; i++) { X.moveTo(-8, -2 - i * 4); X.lineTo(8, -4 - i * 4); } X.lineCap = 'round'; line(4, '#8b93b8'); rr(-10, -27, 20, 15, 7, '#fff1da'); path('M-20,-24 Q-20,-43 0,-43 Q20,-43 20,-24 Q0,-18 -20,-24 Z', '#4cc38a'); for (const d of [[-10, -32, 4], [3, -36, 5], [13, -28, 3]]) { ell(...d); fill('#eafff3'); } eyes(2, -19, 5, 4.6, m); }); } break;
    case 'flit': // moth
      { const f = Math.sin(t * .6) * .6; for (const k of [-1, 1]) at(k * 7, -22, k * (1 - Math.abs(f) * .5), 1, 0, () => { path('M0,0 Q10,-22 24,-12 Q26,2 0,4 Z', '#c79bff'); path('M0,3 Q20,2 17,15 Q6,18 0,6 Z', '#8f6be8'); ell(14, -8, 4); fill('#ffe27a'); }); oval(0, -20, 10, 14, '#ffe2a8'); X.beginPath(); X.moveTo(-3, -32); X.quadraticCurveTo(-8, -42, -12, -40); X.moveTo(3, -32); X.quadraticCurveTo(8, -42, 12, -40); line(2.6); eyes(1, -23, 4.6, 4.6, m); } break;
    case 'rollo': // curl-up roller
      if (o.roll) at(0, -17, 1, 1, t * .35, () => { oval(0, 0, 17, 17, '#3fa7c9'); for (let i = 0; i < 3; i++) { X.beginPath(); X.arc(0, 0, 11, i * 2.1, i * 2.1 + 1.2); line(4, '#bff1ff'); } });
      else { feet('#e88f5a', 9); path('M-19,-5 Q-20,-34 2,-34 Q20,-32 19,-5 Z', '#3fa7c9'); for (const x of [-10, -1, 8]) { X.beginPath(); X.moveTo(x - 2, -32 + Math.abs(x) * .3); X.quadraticCurveTo(x - 6, -18, x - 2, -6); line(2.4, '#23779a'); } oval(12, -13, 10, 9, '#ffc79c'); eyes(14, -15, 4, 4, m); } break;
    case 'spitz': // teapot
      feet('#c2405f'); path('M-16,-8 Q-28,-10 -25,-22 Q-20,-29 -14,-22', 0, 5); path('M12,-12 Q22,-12 24,-26 L30,-27 Q29,-6 12,-5 Z', '#ff7d92'); oval(0, -17, 18, 14, '#ff7d92'); path('M-12,-28 Q0,-36 12,-28 Z', '#ffe08a'); oval(0, -35, 4, 4, '#ffe08a'); shine(-9, -22, 4, 3); eyes(3, -17, 5.5, 5, m); break;
    case 'drippy': // rain cloud
      { const y = -18 + Math.sin(t * .1) * 2; X.beginPath(); X.arc(-12, y, 11, 1.4, 4.4); X.arc(-3, y - 10, 13, 3.3, 5.6); X.arc(12, y - 4, 12, 4.6, 1.5); X.closePath(); fill(m === 1 ? '#8d90c9' : '#dfe9ff'); line(); ell(0, y + 5, 15, 4); fill('rgba(110,130,210,.25)'); eyes(1, y - 2, 6, 5, m); for (let i = 0; i < 3; i++) { const q = (t * .03 + i / 3) % 1; ell(-9 + i * 9, y + 13 + q * 9, 2, 3.4); fill(`rgba(70,160,255,${1 - q})`); } } break;
    case 'clanky': // tin toy, needs two bubbles
      feet('#5b6384'); rr(-15, -25, 30, 21, 6, o.armor === 0 ? '#ffc38a' : '#a9b6d6'); rr(-12, -40, 24, 17, 6, o.armor === 0 ? '#ffd9ae' : '#c9d4ec'); at(-17, -16, 1, 1, t * .12, () => { rr(-8, -2, 8, 4, 2, '#ffd24f', 2.2); rr(-11, -5, 5, 10, 2, '#ffd24f', 2.2); }); X.beginPath(); X.moveTo(0, -40); X.lineTo(0, -46); line(2.6); oval(0, -48, 3.4, 3.4, '#ff5d6c', 2.2); eyes(2, -31, 5.5, 4.8, m); for (const x of [-7, 0, 7]) { ell(x, -14, 2); fill(INK); } break;
    case 'wisp': // blanket spirit
      { X.globalAlpha *= .88; const k = t * .18; X.beginPath(); X.moveTo(-16, -6); X.quadraticCurveTo(-19, -38, 0, -39); X.quadraticCurveTo(19, -38, 16, -6); for (let i = 0; i < 4; i++) X.quadraticCurveTo(12 - i * 8, (i % 2 ? -12 : 2) + Math.sin(k + i) * 3, 8 - i * 8, -5); X.closePath(); fill('#b8fff0'); line(3, '#2f6f86'); shine(-7, -30, 4, 6, .3); eyes(2, -24, 6, 5.4, m); oval(2, -13, 3, 3.6, '#2f6f86', 0); } break;
    case 'gloop': // jelly that splits
      { const q = 1 + Math.sin(t * .18) * .1, s = o.small ? .68 : 1; at(0, 0, s * q, s * (2 - q), 0, () => { path('M-20,0 Q-22,-31 0,-31 Q22,-31 20,0 Q0,3 -20,0 Z', '#ff9a4d'); shine(-9, -22, 5, 4); ell(9, -6, 3); fill('#ffc48f'); ell(-11, -7, 2); fill('#ffc48f'); eyes(2, -16, 6.5, 5.6, m); X.beginPath(); X.arc(2, -8, 4, .2, 2.9); line(2.4); }); } break;
    case 'fizz': // firecracker
      feet('#3c4a8f'); rr(-12, -35, 24, 31, 7, '#ff5a5f'); X.save(); X.beginPath(); X.roundRect(-12, -35, 24, 31, 7); X.clip(); X.fillStyle = '#fff3d0'; X.fillRect(-14, -14, 30, 6); X.restore(); rr(-12, -35, 24, 31, 7, 'rgba(0,0,0,0)'); path('M0,-35 Q2,-43 8,-43', 0, 3); at(9, -44, 1, 1, t * .3, () => poly([[0, -6], [2, -2], [6, 0], [2, 2], [0, 6], [-2, 2], [-6, 0], [-2, -2]], '#ffe14d', 1.6)); eyes(1, -24, 5.5, 5.2, m); break;
    case 'wink': // tiny star-hat conjurer
      path('M-15,0 Q-13,-24 0,-25 Q13,-24 15,0 Z', '#7b54d9'); oval(0, -21, 12, 10, '#ffd9b8'); path('M-18,-26 Q0,-20 18,-26 Q8,-31 9,-35 Q8,-50 -4,-52 Q-8,-38 -9,-31 Z', '#5a36b8'); at(1, -36, .5, .5, t * .05, () => star(0, 0, 10, '#ffe14d', 2)); eyes(2, -20, 4.8, 4.6, m); path('M-5,-13 Q0,-4 6,-13 Z', '#fff', 2); break;
    case 'zazz': // stripy bumble-diver
      { const f = Math.sin(t * .9) * .5; for (const k of [-1, 1]) oval(-3 + k * 4, -33, 6, 11, 'rgba(225,248,255,.85)', 2, k * .6 + f * .3); poly([[-17, -19], [-27, -16], [-17, -12]], INK, 2); oval(0, -17, 18, 13, '#ffd23e'); X.save(); ell(0, -17, 18, 13); X.clip(); X.fillStyle = INK; X.fillRect(-11, -32, 6, 30); X.fillRect(-1, -32, 5, 30); X.restore(); ell(0, -17, 18, 13); line(); eyes(10, -19, 4.4, 4.8, m); } break;
    case 'prickle': // potted cactus, throws spines
      path('M-9,-22 Q-20,-20 -18,-31', 0, 9); path('M-9,-22 Q-20,-20 -18,-31', 0, 4); X.strokeStyle = '#55bb66'; X.lineWidth = 5; X.stroke(P2('M-8,-21 Q-18,-19 -17,-30 M8,-25 Q19,-24 17,-36')); rr(-11, -42, 22, 32, 11, '#55bb66'); X.fillStyle = '#99ee88'; for (const q of [[-5, -38], [4, -16], [-7, -18]]) X.fillRect(q[0], q[1], 2.6, 4); poly([[-14, -13], [14, -13], [10, 0], [-10, 0]], '#dd7744'); oval(0, -43, 6, 4.5, '#ff77aa', 2.4); eyes(2, -28, 5, 5, m); break;
    case 'lumo': // desk lamp, charges a beam
      oval(-3, -3, 14, 4.5, '#cc4455'); X.beginPath(); X.moveTo(-3, -5); X.lineTo(-11, -18); X.lineTo(-2, -29); line(5, '#886644'); poly([[-9, -42], [5, -44], [20, -26], [-4, -19]], '#ee5566'); oval(8, -23, 11, 5, o.roll ? '#ffffff' : '#ffdd55', 2.6, .3); eyes(3, -34, 4.6, 4.4, m); if (o.roll) star(18, -18, 8, '#ffff88', 0, 4); break;
    case 'mudge': // mole, tunnels under the platform
      if (o.roll) { path('M-19,0 Q-15,-13 0,-13 Q15,-13 19,0 Z', '#aa7744'); oval(-9 + w * 3, -12, 4, 4, '#cc9966', 2); oval(8 - w * 3, -14, 4, 4, '#cc9966', 2); } else { feet('#ffaaaa', 9); path('M-17,-4 Q-20,-34 0,-35 Q20,-34 17,-4 Z', '#775588'); path('M-15,-26 Q-13,-40 0,-40 Q13,-40 15,-26 Z', '#ffcc33'); oval(0, -37, 4, 4, '#ffffff', 2.2); oval(15, -14, 7, 5, '#ffaaaa', 2.6); oval(-14, -12, 6, 5, '#ffaaaa', 2.6); eyes(3, -20, 5, 4, m); oval(7, -13, 4.5, 3.6, '#ff6688', 2); } break;
    case 'wick': // candle, leaves embers behind
      rr(-11, -31, 22, 29, 4, '#ffeecc'); path('M-11,-29 Q-9,-17 -6,-29 Q-1,-20 3,-29 Q8,-23 11,-29 Z', '#ffffff', 2); oval(0, -1, 15, 4, '#9966cc'); at(0, -32, 1, 1, w * .15, () => { path('M-7,0 Q-9,-9 0,-19 Q9,-9 7,0 Z', '#ff8822'); path('M-3,0 Q-4,-5 0,-10 Q4,-5 3,0 Z', '#ffee66', 0); }); eyes(1, -15, 5, 5, m); break;
    case 'zoomlet': // little rocket, lines up and zooms
      at(0, -18, 1, 1, 0, () => { if (o.roll || Math.floor(t / 5) % 2) poly([[-17, -7], [-31 - (o.roll ? 6 : 0), 0], [-17, 7]], '#ffaa22', 2.4); poly([[-16, -7], [-23, -17], [-3, -10]], '#3377cc'); poly([[-16, 7], [-23, 17], [-3, 10]], '#3377cc'); path('M-18,-9 Q8,-16 25,0 Q8,16 -18,9 Z', '#eeeeff'); path('M11,-10 Q20,-6 25,0 Q20,6 11,10 Z', '#ee4455'); eyes(1, -1, 5.5, 5, m); }); break;
    case 'brolly': // umbrella glider
      { const y = o.roll ? -4 : 0; X.beginPath(); X.moveTo(0, -12 + y); X.lineTo(0, -40 + y); line(3.4, DARK); if (o.roll) { path('M-23,-31 Q-20,-52 0,-52 Q20,-52 23,-31 Q15,-37 8,-31 Q0,-37 -8,-31 Q-15,-37 -23,-31 Z', '#3399dd'); path('M-8,-31 Q-7,-48 0,-52 Q7,-48 8,-31 Q0,-37 -8,-31 Z', '#ffffff', 2); } else path('M-6,-22 L0,-50 L6,-22 Z', '#3399dd'); feet('#885533', 6); oval(0, -13, 12, 11, '#ffdd99'); eyes(2, -14, 4.6, 4.6, m); } break;
    case 'nipper': // crab, sprints when it sees you
      X.beginPath(); for (const k of [-1, 1]) { X.moveTo(k * 11, -8); X.lineTo(k * (19 + w * 2), 0); X.moveTo(k * 6, -6); X.lineTo(k * (9 - w * 2), 0); X.moveTo(k * 15, -14); X.lineTo(k * 21, -22); } X.lineCap = 'round'; line(4, '#bb3322'); for (const k of [-1, 1]) at(k * 22, -27, k, 1, w * .2, () => path('M-6,4 Q-9,-9 1,-10 L2,-3 L8,-8 Q10,5 0,8 Z', '#ff6644', 2.6)); oval(0, -13, 17, 10, '#ff6644'); X.beginPath(); X.moveTo(-5, -21); X.lineTo(-6, -28); X.moveTo(6, -21); X.lineTo(7, -28); line(3, '#bb3322'); eyes(1, -30, 6.4, 5, m); break;
    case 'bonbo': // wrapped sweet that never stops bouncing
      { const q = o.air ? 1.08 : .85; at(0, -16, 2 - q, q, 0, () => { for (const k of [-1, 1]) poly([[k * 12, 0], [k * 25, -11], [k * 22, 0], [k * 25, 11]], '#ffee66'); oval(0, 0, 15, 15, '#ff66aa'); X.save(); ell(0, 0, 13.5); X.clip(); X.fillStyle = '#ffffff'; for (const x of [-15, -3, 9]) { X.beginPath(); X.moveTo(x, 15); X.lineTo(x + 9, -15); X.lineTo(x + 14, -15); X.lineTo(x + 5, 15); X.fill(); } X.restore(); ell(0, 0, 15); line(3, DARK); eyes(2, -1, 5.6, 5.4, m); }); } break;
    case 'tinlid': // cook with a pot lid, blocks bubbles from the front
      feet('#885533'); oval(-2, -14, 13, 12, '#ffcc99'); rr(-16, -38, 27, 19, 4, '#8899bb'); rr(-20, -25, 35, 5, 2, '#aabbdd', 2.2); eyes(1, -15, 4.6, 4.4, m); oval(16, -16, 6, 16, '#ffcc33'); oval(19, -16, 3, 4, '#dd3344', 2); break;
    case 'dangle': // spider on a thread
      X.beginPath(); for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -14 - i * 5; X.moveTo(k * 9, a); X.lineTo(k * (20 - i), a - 8 + i * 5 + w * 2); X.lineTo(k * (24 - i * 2), a + 4 + i * 4); } X.lineJoin = 'round'; line(3, DARK); oval(0, -19, 14, 14, '#7744bb'); X.fillStyle = '#ffdd44'; X.fillRect(-3, -32, 6, 4); eyes(0, -17, 6, 6, m); X.fillStyle = '#ffffff'; X.fillRect(-4, -9, 3, 4); X.fillRect(2, -9, 3, 4); break;
    case 'tiktok': // alarm clock, stops and dashes
      feet('#aa6622'); for (const k of [-1, 1]) oval(k * 10 + (o.roll ? w * 2 : 0), -37, 7, 6, '#ffcc33', 2.6, k * .5); X.beginPath(); X.moveTo(0, -35); X.lineTo(0, -42); line(3, DARK); oval(0, -19, 17, 16, '#33aa99'); oval(0, -19, 12.5, 12, '#ffffff', 2.4); eyes(1, -21, 4.8, 4.6, m); X.beginPath(); X.moveTo(0, -12); X.lineTo(o.roll ? 7 : 0, o.roll ? -12 : -9); X.moveTo(0, -12); X.lineTo(-6, -12); line(2.6, '#dd3344'); break;
    case 'slurp': // suction pot, swallows bubbles while its mouth is open
      feet('#556677'); rr(-17, -32, 24, 28, 9, '#44bbbb'); rr(-13, -38, 15, 8, 3, '#ffaa33', 2.4); if (o.roll) { poly([[4, -22], [24, -30], [24, -4], [4, -11]], '#ee66aa'); oval(24, -17, 5, 13, '#551133', 2.6); } else { poly([[4, -21], [16, -20], [16, -12], [4, -11]], '#ee66aa'); oval(16, -16, 2.6, 4.4, '#551133', 2); } eyes(-4, -21, 4.8, 5, m); break;
    case 'totto': // stack of carved blocks, loses one per bubble
      { const n = (o.armor || 0) + 1; for (let i = 0; i < n; i++) { const y = -2 - i * 14, top = i === n - 1; rr(-14 + (i % 2 ? w : -w), y - 14, 28, 14, 3, ['#dd6644', '#44aa88', '#ddaa33'][i], 2.6); if (!top) { X.fillStyle = DARK; X.fillRect(-7, y - 8, 14, 3); } } eyes(1, -9 - (n - 1) * 14, 5.4, 4.8, m); for (const k of [-1, 1]) oval(k * 16, -9 - (n - 1) * 14, 3, 4.5, '#ffdd66', 2); } break;
    case 'hummo': // music note, loops through the air
      path('M10,-12 L10,-45 Q24,-40 22,-25', 0, 8); X.strokeStyle = '#5566ee'; X.lineWidth = 4; X.stroke(P2('M10,-12 L10,-45 Q24,-40 22,-25')); oval(-1, -12, 15, 12, '#5566ee', 3, -.25); eyes(0, -13, 5.2, 5, m); break;
    case 'flapbook': // flying storybook
      { const f = Math.sin(t * .5) * 9; for (const k of [-1, 1]) { poly([[0, -12], [k * 24, -20 - f], [k * 24, -34 - f], [0, -29]], '#bb4433'); poly([[0, -15], [k * 21, -23 - f], [k * 21, -35 - f], [0, -31]], '#ffeecc', 2.2); } rr(-9, -30, 18, 22, 3, '#cc5544'); eyes(0, -21, 4.4, 4.8, m); } break;
    case 'tugg': // magnet, pulls you closer
      feet('#556688'); { const U = 'M-12,-36 L-12,-21 Q-12,-9 0,-9 Q12,-9 12,-21 L12,-36'; X.lineCap = 'butt'; for (const [q, c] of [[16, DARK], [10, '#ee3344']]) { X.lineWidth = q; X.strokeStyle = c; X.stroke(P2(U)); } rr(-18, -43, 12, 10, 1, '#ddeeff', 2.6); rr(6, -43, 12, 10, 1, '#ddeeff', 2.6); } eyes(0, -14, 5.4, 4.8, m); if (o.roll) { X.beginPath(); X.arc(0, -42, 7, 3.5, 5.9); line(2.6, '#ffee66'); } break;
    case 'mimi': // stage mask, copies your moves in reverse
      feet('#442266', 7); for (let i = -1; i < 2; i++) at(i * 7, -33, 1, 1, i * .45, () => oval(0, -8, 4.5, 10, ['#33bbaa', '#ffcc33', '#ee4488'][i + 1], 2.4)); path('M-17,-33 Q0,-40 17,-33 Q19,-7 0,-3 Q-19,-7 -17,-33 Z', '#ffffff'); X.save(); X.beginPath(); X.rect(0, -42, 20, 42); X.clip(); path('M-17,-33 Q0,-40 17,-33 Q19,-7 0,-3 Q-19,-7 -17,-33 Z', '#9944cc'); X.restore(); eyes(0, -23, 7, 5, m); X.beginPath(); X.arc(0, -15, 6, .3, 2.8); line(3, '#ee3355'); break;
    case 'glitchy': // bug made of loose pixels, moves in jumps
      { const R = (x, y, a, b2, c) => { X.fillStyle = c; X.fillRect(x, y, a, b2); }, k = Math.floor(t / 5) % 3 - 1; R(-18, -34, 36, 30, DARK); R(-13 + k * 3, -40, 5, 8, DARK); R(9 - k * 2, -41, 5, 8, DARK); R(-15, -31, 30, 9, '#33ffaa'); R(-15 + k * 3, -22, 30, 8, '#22ccff'); R(-15 - k * 2, -14, 30, 7, '#ff44cc'); for (const x of [-14, -4, 7]) R(x + k, -5, 6, 5, DARK); eyes(1, -23, 6, 5, m); } break;
  }
}
function star(x, y, r, c, w = 3, n = 5, rot = 0, inner = .5) { const p = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + rot + i * Math.PI / n, q = i % 2 ? r * inner : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } poly(p, c, w); }

/* ---- Items ---- (centred, ~34 px) */
const TREATS = ['cherry', 'lemon', 'melon', 'grapes', 'berry', 'donut', 'cupcake', 'pear', 'gem'];
const POWERS = { // effect name, description, weight
  long: ['Stretchy Gum', 'Bubbles fly farther', 9], swift: ['Mint Drop', 'Bubbles fly faster', 9], rapid: ['Lemon Fizz', 'Blow bubbles rapidly', 9], shoes: ['Zoom Boots', 'Run faster', 9],
  parasol: ['Parasol', 'Float up several stages', 3], clock: ['Sleepy Clock', 'Enemies freeze', 6], bomb: ['Party Bomb', 'Blasts every enemy', 5],
  ringRun: ['Run Ring', 'Points for running', 4], ringJump: ['Jump Ring', 'Points for jumping', 4], ringBlow: ['Bubble Ring', 'Points for blowing bubbles', 4],
  pepper: ['Hot Pepper', 'Breathe fireballs', 5], horn: ['Storm Horn', 'Lightning strikes', 5], shell: ['Wave Shell', 'Floods the stage', 5], drum: ['Quake Drum', 'Shakes walkers silly', 4],
  ball: ['Bouncy Star', 'A star that smashes enemies', 5], heart: ['Brave Heart', 'You cannot be hurt', 5], crown: ['Gem Crown', 'Gem rain when the stage ends', 3],
  party: ['Party Popper', 'Flower bonus round', 3], life: ['Extra Life', 'One more try', 1.5],
};
function drawItem(k, t = 0) {
  const leaf = (x, y, r = 0) => at(x, y, 1, 1, r, () => path('M0,0 Q6,-8 13,-3 Q8,4 0,0 Z', '#4fbf5d', 2.2));
  const ring = c => { ell(0, 4, 12, 12); line(9); ell(0, 4, 12, 12); line(4.5, '#ffd24f'); poly([[0, -17], [8, -10], [0, -2], [-8, -10]], c, 2.4); shine(-2, -12, 2.5, 1.5); };
  const candy = (c, d) => { poly([[-10, 0], [-20, -8], [-20, 8]], d); poly([[10, 0], [20, -8], [20, 8]], d); oval(0, 0, 12, 11, c); X.beginPath(); X.arc(0, 0, 6, .3, 4.6); line(3, d); shine(-4, -5, 3.5, 2); };
  switch (k) {
    case 'cherry': path('M-6,6 Q-4,-10 6,-16 Q8,-6 8,7', 0, 3); leaf(5, -15); oval(-7, 8, 8, 8, '#ff3d55'); oval(8, 9, 8, 8, '#ff3d55'); shine(-10, 5, 2.5, 2); shine(5, 6, 2.5, 2); break;
    case 'lemon': oval(0, 0, 16, 12, '#ffe14d', 3, -.4); leaf(9, -11); shine(-6, -2, 4, 2.4); break;
    case 'melon': path('M-17,-6 A17,17 0 0 0 17,-6 Z', '#4fbf5d'); path('M-13,-6 A13,13 0 0 0 13,-6 Z', '#ff6b7f', 0); for (const x of [-6, 0, 6]) { ell(x, -1 + (x ? 0 : 3), 1.4, 2.2); fill(INK); } break;
    case 'grapes': for (const g of [[-8, -4], [0, -5], [8, -4], [-4, 4], [4, 4], [0, 11]]) oval(g[0], g[1], 5.6, 5.6, '#9b5de5', 2.4); leaf(0, -11); break;
    case 'berry': path('M0,16 Q-18,4 -13,-8 Q0,-14 13,-8 Q18,4 0,16 Z', '#ff4f6d'); for (const g of [[-6, -1], [0, 5], [6, -1], [0, -5]]) { ell(g[0], g[1], 1.3, 2); fill('#ffe9a8'); } star(0, -11, 9, '#4fbf5d', 2.2); break;
    case 'donut': oval(0, 1, 16, 14, '#e8a860'); oval(0, -1, 15, 11, '#ff9ed2', 2.4); oval(0, 0, 5, 4, '#fff', 2.4); [[-9, -4, '#fff'], [7, -6, '#6fe0ff'], [9, 3, '#ffe14d'], [-7, 5, '#8dff9d']].forEach(s => { ell(s[0], s[1], 2.4, 1.3, 1); fill(s[2]); }); break;
    case 'cupcake': poly([[-12, 2], [12, 2], [8, 16], [-8, 16]], '#6fb9ff'); path('M-15,3 Q-16,-7 -6,-7 Q-6,-15 3,-14 Q8,-13 8,-7 Q17,-6 14,3 Z', '#fff1d6'); oval(1, -15, 4, 4, '#ff3d55', 2.2); break;
    case 'pear': path('M0,-13 Q7,-12 7,-4 Q16,4 10,12 Q0,19 -10,12 Q-16,4 -7,-4 Q-7,-12 0,-13 Z', '#b6e24b'); leaf(0, -13, -.3); shine(-5, 4, 3, 5, .3); break;
    case 'gem': poly([[-9, -11], [9, -11], [16, -2], [0, 15], [-16, -2]], '#5ee6ff'); poly([[-5, -2], [0, -11], [5, -2], [0, 15]], '#c8f9ff', 2); break;
    case 'coin': oval(0, 2, 12, 13, '#ffcc22', 3); X.fillStyle = '#ffee88'; X.fillRect(-6, -6, 4, 14); X.fillStyle = '#aa6611'; X.fillRect(0, -5, 4, 14); break;
    case 'flower': for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t * .02; oval(Math.cos(a) * 9, Math.sin(a) * 9, 6, 6, '#ffb0d9', 2.2); } oval(0, 0, 5.5, 5.5, '#ffe14d', 2.2); break;
    case 'long': candy('#ff8fc0', '#e0508f'); break;
    case 'swift': candy('#7df0d2', '#21b894'); break;
    case 'rapid': candy('#ffe14d', '#f29a1f'); break;
    case 'shoes': path('M-13,-12 L-1,-12 L0,-1 Q15,0 16,10 L-14,10 Z', '#ff5a5f'); rr(-15, 9, 32, 6, 3, '#fff'); path('M-13,-6 L-22,-10 L-18,-3 L-24,0 L-13,3 Z', '#dff6ff', 2.2); break;
    case 'parasol': path('M0,-12 L0,13 Q0,18 6,15', 0, 4); path('M-18,0 Q-16,-18 0,-18 Q16,-18 18,0 Q12,-5 6,0 Q0,-5 -6,0 Q-12,-5 -18,0 Z', '#ff8fc0'); path('M-6,0 Q-6,-14 0,-18 Q6,-14 6,0 Q0,-5 -6,0', '#fff', 2.2); break;
    case 'clock': oval(-10, -12, 5, 5, '#ffd24f'); oval(10, -12, 5, 5, '#ffd24f'); oval(0, 1, 15, 15, '#7ec8ff'); oval(0, 1, 10, 10, '#fff', 2); X.beginPath(); X.moveTo(0, 1); X.lineTo(0, -6); X.moveTo(0, 1); X.lineTo(5, 3); line(2.6); break;
    case 'bomb': oval(0, 3, 14, 14, '#7a5cff'); rr(-5, -16, 10, 7, 2, '#ffd24f'); for (const g of [[-6, 0, '#ffe14d'], [5, 6, '#7df0d2'], [4, -3, '#ff8fc0'], [-3, 9, '#fff']]) { ell(g[0], g[1], 2.6); fill(g[2]); } star(7, -19, 6 + Math.sin(t * .3), '#ffe14d', 1.8); break;
    case 'ringRun': ring('#ff5a5f'); break; case 'ringJump': ring('#5ee6ff'); break; case 'ringBlow': ring('#b06bff'); break;
    case 'pepper': path('M-4,-10 Q12,-14 13,-1 Q12,13 -12,16 Q3,6 -6,-4 Z', '#ff4433'); path('M0,-10 Q-1,-17 -7,-18', 0, 5); shine(7, -5, 2.4, 4, .2); break;
    case 'horn': path('M-16,3 L-10,-3 L8,-13 Q17,0 12,13 L-8,5 L-14,8 Z', '#ffd24f'); oval(11, 0, 4, 12, '#b97a12', 2.4, -.15); poly([[-6, -18], [-12, -9], [-7, -9], [-10, -3], [-1, -12], [-6, -12]], '#fff', 1.8); break;
    case 'shell': path('M0,14 Q-19,6 -16,-6 Q-12,-15 0,-15 Q12,-15 16,-6 Q19,6 0,14 Z', '#8fd8ff'); X.beginPath(); for (const x of [-9, 0, 9]) { X.moveTo(0, 12); X.quadraticCurveTo(x * 1.1, 0, x, -12); } line(2.4, '#2f7fc4'); break;
    case 'drum': rr(-15, -7, 30, 20, 4, '#ff7d5a'); oval(0, -7, 15, 6, '#fff3d0'); X.beginPath(); X.moveTo(-12, 0); X.lineTo(-5, 11); X.lineTo(0, 0); X.lineTo(5, 11); X.lineTo(12, 0); line(2.2, '#ffe9a8'); break;
    case 'ball': star(0, 0, 17, '#ffe14d', 3, 5, t * .05, .6); eyes(0, 0, 4, 3.6, 3); break;
    case 'heart': path('M0,15 Q-22,0 -14,-11 Q-6,-17 0,-7 Q6,-17 14,-11 Q22,0 0,15 Z', '#ff3d6e'); shine(-8, -7, 4, 2.6); break;
    case 'crown': path('M-16,11 L-17,-9 L-8,-1 L0,-15 L8,-1 L17,-9 L16,11 Z', '#ffd24f'); for (const g of [[-8, 6, '#ff3d55'], [0, 5, '#5ee6ff'], [8, 6, '#7dff9d']]) oval(...g.slice(0, 2), 2.8, 2.8, g[2], 1.6); break;
    case 'party': poly([[-14, 15], [-4, -6], [8, 6]], '#7df0d2'); [[2, -12, '#ff8fc0'], [12, -8, '#ffe14d'], [14, 3, '#b06bff'], [7, -3, '#ff5a5f']].forEach(g => oval(g[0], g[1], 2.6, 2.6, g[2], 1.4)); break;
    case 'life': path('M0,15 Q-22,0 -14,-11 Q-6,-17 0,-7 Q6,-17 14,-11 Q22,0 0,15 Z', '#33bbff'); X.fillStyle = '#fff'; X.fillRect(-3, -7, 6, 16); X.fillRect(-8, -2, 16, 6); break;
  }
}

/* ---- Logo: bubble letters made from thick strokes, no font needed ---- */
const GLYPH = { B: 'M10,8 L10,72 L30,72 Q52,72 52,55 Q52,38 30,38 Q48,38 48,23 Q48,8 30,8 L10,8 M10,38 L30,38', U: 'M8,8 L8,48 Q8,72 30,72 Q52,72 52,48 L52,8', N: 'M9,72 L9,8 L51,72 L51,8', C: 'M52,20 Q44,8 30,8 Q8,8 8,40 Q8,72 30,72 Q44,72 52,60', E: 'M48,8 L10,8 L10,72 L48,72 M10,40 L42,40' };
