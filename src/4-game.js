/* ===== 4. GAME: rules, players, bubbles, enemies, bosses, power-ups ===== */
const DIFF = {
  easy: { name: 'Easy', spd: .78, hold: 720, hurry: 3600, shot: 1.6, boss: .7, add: -1 },
  normal: { name: 'Normal', spd: 1, hold: 540, hurry: 2400, shot: 1, boss: 1, add: 0 },
  hard: { name: 'Hard', spd: 1.24, hold: 390, hurry: 1680, shot: .66, boss: 1.4, add: 1 },
};
const START_LIVES = 5, WORD = 'BOUNCE', rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const G = { mode: 'title', t: 0, players: [], diff: 'normal', two: false, lv: null, bubbles: [], enemies: [], items: [], shots: [], fx: [], parts: [], pops: [], texts: [], tumbles: [] };

function newPlayer(i) { return { i, hero: (window.heroPick || [0, 2])[i], score: 0, lives: START_LIVES, state: 'in', x: 0, y: 0, vx: 0, vy: 0, w: 28, h: 36, dir: i ? -1 : 1, ground: true, cool: 0, inv: 0, chain: 0, mega: false, letters: {}, nextLife: 100000, pw: {}, t: 0, blow: 0, sq: 0 }; }
function resetPowers(p) { p.hose = null; p.pw = {}; p.mega = false; p.chain = 0; }
function spawnPos(p) { p.x = p.i ? W - 120 : 120; p.y = 17 * T; p.vx = p.vy = 0; p.dir = p.i ? -1 : 1; }
function startGame(two, diff, level) {
  G.two = two; G.diff = diff; G.D = DIFF[diff]; G.players = two ? [newPlayer(0), newPlayer(1)] : [newPlayer(0)];
  G.players.forEach(spawnPos); G.mode = 'play'; G.lv = null; loadLevel(level);
}
function clearBoard() { for (const k of ['bubbles', 'enemies', 'items', 'shots', 'fx', 'parts', 'pops', 'texts', 'tumbles']) G[k] = []; }
function loadLevel(n) {
  const old = G.lv; clearBoard(); G.lv = makeLevel(n); G.phase = 'enter'; G.pt = 0; G.time = 0; G.angry = false; G.freeze = 0; G.flood = 0; G.storm = 0; G.shake = 0; G.chaser = null; G.party = 0; G.crown = false; G.boss = null; G.gave = 0; G.skip = 0;
  G.prevArt = old ? G.art : null; G.art = null; if (window.renderStage) renderStage();
  G.players.forEach(p => { p.hose = null; p.fromX = p.x; p.fromY = p.y; p.pw.ringRun = p.pw.ringJump = p.pw.ringBlow = 0; p.pw.heart = 0; p.inv = 0; p.vx = p.vy = 0; if (p.state === 'dying') respawn(p); });
  let list = G.lv.list.slice(); if (G.D.add < 0 && list.length > 3) list.pop(); if (G.D.add > 0 && list.length) list.push({ ...pick(list), x: rand(200, 1000), y: 120 });
  if (G.two && list.length > 2) list.push({ ...list[0], x: W - list[0].x });
  list.forEach((e, i) => addEnemy(e.type, e.x, e.y, { drop: 30 + i * 12 }));
  if (G.lv.boss) addBoss();
  Sound.play(G.lv.song); if (window.onLevel) onLevel(n);
}
const FLIERS = new Set(['flit', 'zazz', 'drippy', 'wisp', 'flapbook', 'hummo', 'zoomlet', 'dangle', 'glitchy']);
function addEnemy(type, x, y, o = {}) {
  const e = { type, x, y, w: 30, h: 34, vx: 0, vy: 0, dir: Math.random() < .5 ? 1 : -1, t: rand(0, 200) | 0, cd: rand(90, 240), ground: false, angry: G.angry, state: 'free', ...o };
  if (type === 'clanky') e.armor = 1; if (type === 'totto') e.armor = 2; if (type === 'flit' || type === 'zazz' || type === 'flapbook') { e.fvx = e.dir * 1.6; e.fvy = 1.3; } if (e.small) { e.w = 22; e.h = 22; }
  G.enemies.push(e); return e;
}
function addBoss() {
  const b = G.lv.bossDef, k = G.lv.n / 30; const hp = Math.round((14 + k * 3.3) * G.D.boss * (G.two ? 1.5 : 1));
  G.boss = { ...b, x: W / 2, y: 230, r: 74, vx: 2.4, vy: 1.8, hp, max: hp, t: 0, dir: 1, hit: 0, cd: 150, state: 'free', k };
}

/* ---------- little helpers ---------- */
function addScore(p, n, x, y) {
  if (!p || p.state === 'out') return; p.score += n; if (x !== undefined) floatText(n, x, y, p.i ? '#a8dcff' : '#ffc2dc');
  while (p.score >= p.nextLife) { p.nextLife += 100000; p.lives++; Sound.fx('life'); floatText('1UP!', p.x, p.y - 60, '#ffe14d', 30); }
}
function floatText(s, x, y, c = '#fff', size = 22) { G.texts.push({ s: String(s), x, y, c, size, t: 0 }); }
function burst(x, y, n, cols, sp = 4, shape = 'dot') { if (G.parts.length > 260) return; for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(.3, 1) * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, c: pick(cols), r: rand(2, 5), t: 0, life: rand(20, 45), shape }); } }
const near = (ax, ay, bx, by, d) => (ax - bx) ** 2 + (ay - by) ** 2 < d * d;
const CONF = ['#ff7eb6', '#ffd24f', '#63d8ff', '#8dea6a', '#b06bff', '#ffffff'];
function nearestPlayer(x, y) { let b = null, d = 1e9; for (const p of G.players) if (p.state === 'in') { const q = Math.hypot(p.x - x, p.y - y); if (q < d) { d = q; b = p; } } return b; }

/* ---------- players ---------- */
function respawn(p) { p.state = 'in'; spawnPos(p); p.inv = 200; p.cool = 0; p.t = 0; }
function rejoin(p) { const i = p.i; Object.assign(p, newPlayer(i)); respawn(p); Sound.fx('power'); floatText('BACK IN!', p.x, p.y - 70, '#ffe14d', 26); }
function hurt(p) {
  if (p.state !== 'in' || p.inv > 0 || p.pw.heart > 0 || G.phase !== 'play') return;
  p.state = 'dying'; p.t = 0; p.vy = -8; resetPowers(p); Sound.fx('die'); burst(p.x, p.y - 20, 14, CONF, 4, 'star');
}
function updatePlayer(p, inp) {
  p.t++;
  if (p.state === 'out') { if (G.two && inp.fireP && G.phase === 'play' && G.players.some(q => q.state === 'in')) rejoin(p); return; }
  if (p.state === 'dying') {
    p.vy += .3; p.y += p.vy; if (p.t > 95) {
      p.lives--; G.chaser = null;
      if (p.lives > 0) respawn(p); else { p.state = 'out'; if (!G.players.some(q => q.state === 'in' || q.state === 'dying')) { G.mode = 'over'; Sound.stop(); Sound.fx('over'); window.onGameOver && onGameOver(); } }
    } return;
  }
  const w = p.pw, sp = w.shoes ? PHY.fast : PHY.run; if (p.inv > 0) p.inv--; if (w.heart > 0) w.heart--; if (w.pepper > 0) w.pepper--;
  let want = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  if (p.hose) { if (inp.jumpP || inp.fireP || (p.hose.target && want === -p.hose.dir)) p.hose = null; else want = 0; } // stand still to pump, step back to let go
  if (want) p.dir = want;
  p.vx += clamp(want * sp - p.vx, -.75, .75); if (!want && Math.abs(p.vx) < .3) p.vx = 0;
  if (p.ground) p.coyote = 7; else p.coyote--; if (inp.jumpP) p.buf = 8; else p.buf--;
  if (p.dropT > 0) p.dropT--;
  if (p.buf > 0 && p.coyote > 0) {
    p.buf = p.coyote = 0;
    if (inp.down && p.ground && p.y < 17 * T) { p.dropT = 8; p.y += 2; p.ground = false; }
    else { p.vy = -PHY.jump; p.ground = false; p.cut = true; p.sq = -6; Sound.fx('jump'); if (w.ringJump) addScore(p, 500, p.x, p.y - 50); }
  }
  if (p.cut && !inp.jump && p.vy < -5) { p.vy = -5; p.cut = false; } if (p.vy >= 0) p.cut = false;
  const ox = p.x; moveBody(G.lv.g, p, PHY.grav, p.dropT > 0);
  if (p.landed) { p.sq = 6; for (const k of [-1, 1]) G.parts.push({ x: p.x + k * 10, y: p.y - 3, vx: k * 1.4, vy: -.5, r: 3, c: '#eeeeff', t: 0, life: 16 }); } else if (p.ground && Math.abs(p.vx) > 2.5 && p.t % 9 === 0) G.parts.push({ x: p.x - p.dir * 12, y: p.y - 3, vx: -p.dir * .6, vy: -.5, r: 2, c: '#ddddee', t: 0, life: 14 }); if (p.ground) p.chain = 0; if (p.sq) p.sq -= Math.sign(p.sq);
  if (w.ringRun && p.ground && Math.abs(p.x - ox) > 1 && p.t % 12 === 0) addScore(p, 50);
  usePump(p, inp);
  // blowing bubbles
  if (p.cool > 0) p.cool--; if (p.blow > 0) p.blow--;
  if (inp.fireP) p.fbuf = 7; else p.fbuf--;
  if ((p.fbuf > 0 || (inp.fire && w.rapid)) && p.cool <= 0) {
    p.fbuf = 0; p.cool = w.rapid ? 9 : 19; p.blow = 9;
    if (w.pepper > 0) { G.fx.push({ k: 'ball', x: p.x + p.dir * 24, y: p.y - 20, vx: p.dir * 11, t: 0, own: p }); Sound.fx('fire'); }
    else blowBubble(p);
  }
}
/* ---------- the pump: hook an enemy with the hose and inflate it until it bursts ---------- */
const HOSE = 165, PUMP_SCORE = 3000, PUMP_ANGRY = 5000, puffMax = e => e.type === 'clanky' || e.type === 'totto' ? 6 : e.small ? 3 : 4;
function usePump(p, inp) {
  const h = p.hose;
  if (!h) { if (inp.pumpP && p.cool <= 0) { p.hose = { dir: p.dir, len: 0, t: 0, cd: 0, kick: 0, target: null }; p.cool = 10; Sound.fx('hose'); } return; }
  h.t++; if (h.kick > 0) h.kick--;
  if (!h.target) {
    h.len += 15; const tx = p.x + h.dir * (14 + h.len), ty = p.y - 18; if (h.len > HOSE || tx < T || tx > W - T) { p.hose = null; return; }
    let best = null; for (const e of G.enemies) { const d = (e.x - p.x) * h.dir; if (e.state === 'free' && !(e.drop > 0) && !(e.fade > 15 && e.fade < 45) && d > -6 && d < h.len + 30 && Math.abs(e.y - e.h / 2 - ty) < 32 && (!best || d < (best.x - p.x) * h.dir)) best = e; }
    const b = G.boss; if (!best && b && b.state === 'free' && near(tx, ty, b.x, b.y, b.r)) best = b;
    if (!best) return; h.target = best; h.cd = 0; inp = { pumpP: true };
  }
  const e = h.target, boss = e === G.boss, ey = boss ? e.y : e.y - e.h / 2;
  if (e.dead || e.state !== 'free' || Math.abs(e.x - p.x) > HOSE + (boss ? e.r + 60 : 60) || Math.abs(ey - p.y + 18) > (boss ? e.r + 50 : 70)) { p.hose = null; return; }
  if (!boss) e.held = 20; if (h.cd > 0) h.cd--;
  if ((inp.pumpP && h.cd < (boss ? 1 : 9)) || (inp.pump && h.cd <= 0)) {
    h.cd = boss ? 22 : 17; h.kick = 7; if (boss) { Sound.fx('pump', 2); hitBoss(1, p); return; }
    e.puff = (e.puff || 0) + 1; e.leak = 50; Sound.fx('pump', e.puff); if (e.puff >= puffMax(e)) { burstEnemy(e, p); p.hose = null; }
  }
}
function burstEnemy(e, p) { // worth far more than a single bubble pop, and it showers coins
  if (e.dead) return; const y = e.y - e.h / 2, v = e.angry ? PUMP_ANGRY : PUMP_SCORE; e.dead = true; G.enemies = G.enemies.filter(q => q !== e);
  addScore(p, v, e.x, y - 20); floatText('BURST!', e.x, y - 52, '#ffe14d', 28); Sound.fx('burst'); G.shake = 9; burst(e.x, y, 30, CONF, 8, 'star'); G.parts.push({ x: e.x, y, vx: 0, vy: 0, r: 30, t: 0, life: 14, shape: 'ring', c: '#fff' });
  for (let i = -1; i < 2; i++) dropItem('coin', clamp(e.x + i * 12, 60, W - 60), e.y - 10, { v: 500, vx: i * 2.4, vy: -7 - Math.random() * 2, life: 600 });
}
function blowBubble(p) {
  const mega = p.mega; p.mega = false; if (G.bubbles.length > 46) { const o = G.bubbles.find(b => !b.enemy && !b.kind); if (o) o.life = 0; }
  G.bubbles.push({ x: p.x + p.dir * 16, y: p.y - 20, vx: p.dir * (p.pw.swift ? 17 : 11.5) * (mega ? 1.15 : 1), vy: 0, r: mega ? 38 : 23, grow: .45, shot: Math.round((p.pw.long ? 24 : 13) * (p.pw.swift ? .75 : 1) * (mega ? 1.7 : 1)), t: 0, life: 900, own: p, mega, hits: [] });
  Sound.fx(mega ? 'mega' : 'shoot'); if (p.pw.ringBlow) addScore(p, 100);
}

/* ---------- bubbles ---------- */
function guarded(b, e) { // pot lids block and suction pots swallow bubbles that come from the front
  if (b.mega || e.stun > 0 || e.puff > 0 || Math.sign(b.vx) !== -e.dir || !(e.type === 'tinlid' || (e.type === 'slurp' && e.roll))) return false;
  Sound.fx(e.type === 'slurp' ? 'hose' : 'hit'); burst(b.x, b.y, 5, ['#ffffff', '#ffd24f'], 3); return true;
}
function trap(b, e) {
  if (e.armor > 0) { e.armor--; e.vx = b.vx * .3; e.stun = 40; Sound.fx('hit'); burst(e.x, e.y - 20, 8, ['#ffd24f', '#fff'], 4); b.life = 0; return false; }
  e.state = 'bub'; Sound.fx('trap'); addScore(b.own, 10);
  if (b.mega) { G.bubbles.push({ x: e.x, y: e.y - 18, vx: rand(-1, 1), vy: -1, r: 26, grow: 1, shot: 0, t: 20, life: G.D.hold, own: b.own, enemy: e, hits: [] }); return true; }
  b.enemy = e; b.r = 26; b.shot = 0; b.vx *= .15; b.life = G.D.hold; b.t = 20; return true;
}
function popBubble(b, p, chain) {
  if (b.dead) return; b.dead = true; chain = chain || { n: 0, p, pops: 0 }; chain.pops++;
  Sound.fx('pop', Math.min(chain.pops, 9)); burst(b.x, b.y, 7, b.own && b.own.i ? ['#8fd0ff', '#fff'] : ['#ffc2dc', '#fff'], 3); G.parts.push({ x: b.x, y: b.y, vx: 0, vy: 0, r: b.r, t: 0, life: 12, shape: 'ring', c: '#fff' });
  if (b.letter !== undefined) { takeLetter(chain.p, b.letter); return; }
  if (b.kind) { element(b.kind, b.x, b.y, chain.p); return; }
  if (b.boss) { bossDefeated(chain.p); return; }
  if (b.enemy) {
    const e = b.enemy; chain.n++; const v = Math.min(1000 * 2 ** (chain.n - 1), 64000);
    if (e.type === 'gloop' && !e.small) { G.enemies = G.enemies.filter(q => q !== e); for (const d of [-1, 1]) addEnemy('gloop', b.x + d * 16, b.y, { small: true, dir: d, vx: d * 3, vy: -5, stun: 30 }); addScore(chain.p, 500, b.x, b.y); return; }
    killEnemy(e, chain.p, v, b.x, b.y); Sound.fx('kill', Math.min(chain.n, 10));
    if (chain.n === 3) letterBubble(); if (chain.n === 4) dropItem(randomPower(), b.x, b.y); if (chain.n > 1) floatText(chain.n + 'x COMBO', b.x, b.y - 30, '#ffe14d', 24 + Math.min(chain.n, 8) * 2);
  } else addScore(chain.p, 10);
  for (const q of G.bubbles) if (!q.dead && !q.pend && q.shot <= 0 && q.letter === undefined && !q.boss && near(q.x, q.y, b.x, b.y, q.r + b.r + 9)) { q.pend = true; G.pops.push({ b: q, t: 4, chain }); }
}
function killEnemy(e, p, v = 1000, x = e.x, y = e.y - 18) {
  if (e.dead) return; e.dead = true; G.enemies = G.enemies.filter(q => q !== e); G.bubbles.forEach(b => { if (b.enemy === e) b.dead = true; });
  addScore(p, v, x, y); G.tumbles.push({ type: e.type, small: e.small, x, y, vx: rand(2, 5) * (Math.random() < .5 ? -1 : 1), vy: rand(-11, -8), t: 0, v });
  burst(x, y, 10, CONF, 4, 'star');
}
function letterBubble() { G.bubbles.push({ x: rand(150, W - 150), y: H - 20, vx: 0, vy: -1, r: 24, grow: 1, shot: 0, t: 30, life: 1200, letter: Math.random() * 6 | 0, hits: [] }); }
function takeLetter(p, i) {
  if (!p) return; Sound.fx('letter'); p.letters[i] = 1; addScore(p, 1000, p.x, p.y - 50);
  if (Object.keys(p.letters).length === 6) { p.letters = {}; p.lives++; Sound.fx('life'); floatText('BOUNCE BONUS! +1 LIFE', W / 2, H / 2 - 40, '#ffe14d', 52); addScore(p, 20000); if (!G.lv.boss) smiteAll(p); }
}
function updateBubbles() {
  const B = G.bubbles, hd = G.lv.boss ? .8 : 1;
  for (const b of B) {
    b.t++; if (b.grow < 1) b.grow = Math.min(1, b.grow + .07);
    if (b.shot > 0) {
      b.shot--; b.x += b.vx; b.hx = b.vx;
      const c = Math.floor((b.x + Math.sign(b.vx) * 12) / T), r = Math.floor(b.y / T); if (b.x < T + b.r || b.x > W - T - b.r) { b.shot = 0; b.x = clamp(b.x, T + b.r, W - T - b.r); }
      if (solid(G.lv.g, c, r) && b.t > 4 && !b.mega) b.shot = 0;
      for (const e of G.enemies) if (e.state === 'free' && !b.enemy && !b.dead && b.life > 0 && near(b.x, b.y, e.x, e.y - e.h / 2, b.r + e.w / 2 + 2)) { if (e.fade > 15 && e.fade < 45) continue; if (guarded(b, e)) { b.life = 0; break; } trap(b, e); if (!b.mega) break; }
      const o = G.boss; if (o && o.state === 'free' && !b.dead && b.life > 0 && near(b.x, b.y, o.x, o.y, o.r + b.r - 8)) { hitBoss(b.mega ? 5 : 1, b.own); b.dead = true; burst(b.x, b.y, 8, CONF, 4); }
      for (const s of G.shots) if (near(b.x, b.y, s.x, s.y, b.r + 10)) { s.dead = true; burst(s.x, s.y, 5, ['#fff'], 2); }
      if (b.shot <= 0) { b.vx *= .1; if (b.mega) b.r = 30; }
    } else {
      const top = 54 + ((b.own ? b.own.i : 0) * 8); b.vx += Math.sin((b.t + b.y) * .02) * .02; b.vy += (-1.25 * hd - b.vy) * .05;
      if (b.y < top + 20) { b.vy += (top - b.y) * .01 + .08; b.vx += clamp((G.lv.drift - b.x) * .0004, -.03, .03); }
      b.vx *= .97; b.vy = clamp(b.vy, -3, 3); b.x += b.vx; b.y += b.vy;
      if (b.x < T + b.r) { b.x = T + b.r; b.vx = Math.abs(b.vx); } if (b.x > W - T - b.r) { b.x = W - T - b.r; b.vx = -Math.abs(b.vx); } if (b.y < 30) b.y = 30;
    }
    b.life--;
    if (b.life <= 0 && !b.dead) {
      if (b.enemy) { const e = b.enemy; e.state = 'free'; e.x = b.x; e.y = b.y + 18; e.angry = true; e.vy = -3; e.stun = 20; if (e.type === 'clanky') e.armor = 1; }
      if (b.boss) { G.boss.state = 'free'; G.boss.hp = Math.ceil(G.boss.max * .2); }
      b.dead = true; burst(b.x, b.y, 4, ['#fff'], 2);
    }
    if (b.enemy) { b.enemy.x = b.x; b.enemy.y = b.y + 16; } if (b.boss) { G.boss.x = b.x; G.boss.y = b.y; }
  }
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { // gentle pushing
    const a = B[i], b = B[j]; if (a.shot > 0 || b.shot > 0 || a.dead || b.dead) continue; const dx = b.x - a.x, dy = b.y - a.y, m = (a.r + b.r) * .96, d2 = dx * dx + dy * dy;
    if (d2 < m * m && d2 > .01) { const d = Math.sqrt(d2), k = (m - d) * .12 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; }
  }
  for (const p of G.players) if (p.state === 'in') for (const b of B) { // touching bubbles
    if (b.dead || b.t < 16 || b.shot > 0 || !near(b.x, b.y, p.x, p.y - 20, b.r + 17)) continue;
    const above = p.vy > 0 && p.y < b.y + b.r * .45;
    if (b.enemy || b.boss || b.letter !== undefined) { popBubble(b, p); if (above && p.jumpHeld) bounce(p, b); }
    else if (above && p.jumpHeld) bounce(p, b);
    else if (above || p.y - p.h > b.y - 2 || b.kind) popBubble(b, p);
    else { b.vx += Math.sign(b.x - p.x) * .5; b.push = (b.push || 0) + 1; if (b.push > 22) popBubble(b, p); }
  }
  for (const q of G.pops) if (--q.t <= 0) { popBubble(q.b, null, q.chain); q.done = true; }
  G.pops = G.pops.filter(q => !q.done); G.bubbles = B.filter(b => !b.dead);
  G.pops = G.pops.filter(q => !q.b.dead);
}
function bounce(p, b) { // the Bounce Chain: three bounces without landing charges a Mega Bubble
  p.y = Math.min(p.y, b.y - b.r * .3); p.vy = -PHY.jump * .93; p.cut = false; p.sq = -7; p.chain++; b.vy += 2; Sound.fx('bounce', Math.min(p.chain, 7)); addScore(p, 50 * p.chain);
  if (p.chain >= 2) floatText('Bounce ' + p.chain + '!', p.x, p.y - 56, '#fff', 20); if (p.chain === 3 && !p.mega) { p.mega = true; Sound.fx('power'); floatText('MEGA BUBBLE!', p.x, p.y - 84, '#ffe14d', 30); }
}

/* ---------- elements and big effects ---------- */
function element(k, x, y, p) {
  if (k === 'zap') { Sound.fx('zap'); for (const d of [-1, 1]) G.fx.push({ k: 'bolt', x, y, vx: d * 13, t: 0, own: p }); }
  if (k === 'water') { Sound.fx('water'); const d = p ? p.dir : 1; for (let i = 0; i < 14; i++) G.fx.push({ k: 'drop', x, y, w: 14, h: 14, vx: 0, vy: 0, dir: d, wait: i * 4, t: 0, own: p }); }
  if (k === 'fire') { Sound.fx('fire'); G.fx.push({ k: 'flame0', x, y, w: 14, h: 14, vx: 0, vy: 0, t: 0, own: p }); }
}
function smite(x, y, d, p, dmg = 3) { // one harmful friendly effect against everything in range
  let hit = false; for (const e of G.enemies.slice()) if (near(x, y, e.x, e.y - 17, d + 18)) { killEnemy(e, p, 2000); Sound.fx('kill', 2); hit = true; }
  const b = G.boss; if (b && b.state === 'free' && !(b.im > 0) && near(x, y, b.x, b.y, b.r + d)) { hitBoss(dmg, p); b.im = 24; hit = true; } return hit;
}
function smiteAll(p) { G.enemies.slice().forEach((e, i) => killEnemy(e, p, 1000)); if (G.boss && G.boss.state === 'free') hitBoss(8, p); G.shots = []; }
function updateFx() {
  for (const f of G.fx) {
    f.t++; if (f.wait > 0) { f.wait--; continue; }
    switch (f.k) {
      case 'bolt': f.x += f.vx; smite(f.x, f.y, 20, f.own, 3); if (f.x < T || f.x > W - T) { f.dead = true; burst(f.x, f.y, 8, ['#ffe14d', '#fff'], 4); } break;
      case 'drop': moveBody(G.lv.g, f, .6); f.vx = f.ground ? f.dir * 6 : f.vx * .8; if (f.wall) f.dir *= -1; smite(f.x, f.y - 8, 12, f.own, 1); if (f.t > 230) f.dead = true; break;
      case 'flame0': moveBody(G.lv.g, f, .4); smite(f.x, f.y - 10, 14, f.own, 2); if (f.ground) { f.dead = true; const r = Math.round(f.y / T); for (let i = -4; i <= 4; i++) { const c = Math.floor(f.x / T) + i; if (c > 0 && c < 29 && solid(G.lv.g, c, r) && !solid(G.lv.g, c, r - 1)) G.fx.push({ k: 'flame', x: c * T + 20, y: f.y, t: 0, wait: Math.abs(i) * 5, own: f.own }); } } if (f.t > 400) f.dead = true; break;
      case 'flame': smite(f.x, f.y - 16, 16, f.own, 2); if (f.t > 170) f.dead = true; break;
      case 'ball': f.x += f.vx; if (smite(f.x, f.y, 16, f.own, 2) || f.t > 50 || f.x < T || f.x > W - T) { f.dead = true; burst(f.x, f.y, 10, ['#ff8a2f', '#ffe14d', '#ff4433'], 4); } break;
      case 'star': f.x += f.vx; f.y += f.vy; if (f.x < T + 20 || f.x > W - T - 20) { f.vx *= -1; f.x = clamp(f.x, T + 20, W - T - 20); Sound.fx('bounce', 1); } if (f.y < 24 || f.y > 17 * T - 18) { f.vy *= -1; f.y = clamp(f.y, 24, 17 * T - 18); } smite(f.x, f.y, 20, f.own, 2); if (f.t % 3 === 0) G.parts.push({ x: f.x, y: f.y, vx: 0, vy: 0, r: 7, c: pick(CONF), t: 0, life: 22, shape: 'star' }); if (f.t > 620) f.dead = true; break;
      case 'strike': if (f.t === 1) { Sound.fx('zap'); G.shake = 5; smite(f.x, f.y, 46, f.own, 2); } if (f.t > 14) f.dead = true; break;
    }
  }
  G.fx = G.fx.filter(f => !f.dead); if (G.fx.length > 90) G.fx.splice(0, G.fx.length - 90);
  if (G.storm > 0 && --G.storm % 14 === 0) { const e = pick(G.enemies), b = G.boss && G.boss.state === 'free' ? G.boss : null; G.fx.push({ k: 'strike', x: e ? e.x : b ? b.x : rand(80, W - 80), y: e ? e.y - 15 : b ? b.y : rand(200, H - 60), t: 0, own: G.stormBy }); }
  if (G.flood > 0) { G.flood--; const y = floodY(); for (const e of G.enemies.slice()) if (e.y > y + 10) killEnemy(e, G.floodBy, 2000); const b = G.boss; if (b && b.state === 'free' && b.y > y && !(b.im > 0)) { hitBoss(2, G.floodBy); b.im = 30; } }
}
const floodY = () => H - Math.sin(clamp(1 - G.flood / 300, 0, 1) * Math.PI) * (H + 30);

/* ---------- items ---------- */
function randomPower() { const ks = Object.keys(POWERS).filter(k => !(G.lv.boss && (k === 'parasol' || k === 'party'))); let s = 0; ks.forEach(k => s += POWERS[k][2]); let r = Math.random() * s; for (const k of ks) if ((r -= POWERS[k][2]) <= 0) return k; return 'long'; }
function dropItem(k, x, y, o = {}) { if (x === undefined) { const s = []; for (let r = 4; r < 18; r++) for (let c = 2; c < 28; c++) if (G.lv.g[r][c] && !G.lv.g[r - 1][c]) s.push([c, r]); const q = pick(s); x = q[0] * T + 20; y = q[1] * T; } G.items.push({ k, x, y, w: 26, h: 30, vx: 0, vy: 0, t: 0, life: 720, v: TREATS.includes(k) ? 500 * (1 + TREATS.indexOf(k)) : 1000, ...o }); }
function takeItem(p, it) {
  if (it.k === 'flower') { addScore(p, 1000, it.x, it.y - 30); Sound.fx('item'); if (!G.items.some(q => q.k === 'flower' && q !== it)) { addScore(p, 50000, W / 2, H / 2); floatText('PERFECT PARTY!', W / 2, H / 2 - 50, '#ffe14d', 50); Sound.fx('win'); } return; }
  addScore(p, it.v, it.x, it.y - 34); if (!POWERS[it.k]) { Sound.fx('item'); return; }
  Sound.fx('power'); floatText(POWERS[it.k][0] + '!', it.x, it.y - 58, '#ffe14d', 24); const w = p.pw;
  switch (it.k) {
    case 'long': case 'swift': case 'rapid': case 'shoes': case 'ringRun': case 'ringJump': case 'ringBlow': w[it.k] = 1; break;
    case 'pepper': w.pepper = 720; break; case 'heart': w.heart = 660; break; case 'life': p.lives++; Sound.fx('life'); break;
    case 'clock': G.freeze = 600; Sound.fx('freeze'); break;
    case 'bomb': Sound.fx('boom'); G.shake = 24; G.flash = 12; smiteAll(p); break;
    case 'horn': G.storm = 170; G.stormBy = p; break; case 'shell': G.flood = 300; G.floodBy = p; Sound.fx('water'); break;
    case 'drum': Sound.fx('boom'); G.shake = 40; G.enemies.slice().forEach(e => { if (e.ground) killEnemy(e, p, 2000); else e.stun = 200; }); if (G.boss && G.boss.state === 'free') hitBoss(5, p); break;
    case 'ball': for (const d of [-1, 1]) G.fx.push({ k: 'star', x: p.x, y: p.y - 30, vx: d * 6, vy: -5, t: 0, own: p }); break;
    case 'crown': G.crown = true; break;
    case 'parasol': G.skip = pick([2, 2, 3, 4]); break;
    case 'party': G.enemies.slice().forEach(e => { e.dead = true; burst(e.x, e.y - 18, 10, CONF, 4, 'star'); }); G.enemies = []; G.bubbles = G.bubbles.filter(b => !b.enemy); G.party = 720; for (let i = 0; i < 24; i++) dropItem('flower', undefined, undefined, { life: 720 }); break;
  }
}
function updateItems() {
  for (const it of G.items) {
    it.t++; it.life--; moveBody(G.lv.g, it, .35); if (it.ground) it.vx = 0;
    for (const p of G.players) if (p.state === 'in' && !it.got && it.t > 12 && Math.abs(p.x - it.x) < 30 && Math.abs(p.y - it.y) < 38) { it.got = true; takeItem(p, it); burst(it.x, it.y - 16, 6, ['#fff', '#ffe14d'], 3, 'star'); }
  }
  G.items = G.items.filter(i => !i.got && i.life > 0);
}

/* ---------- enemies ---------- */
const shoot = (x, y, vx, vy, kind, g = 0) => { if (G.shots.length < 40) G.shots.push({ x, y, vx, vy, kind, g, t: 0 }); };
function updateEnemy(e) {
  if (e.state !== 'free') { e.t++; e.puff = 0; return; }
  if (e.held > 0 || e.puff > 0) { // hooked or inflated: helpless and harmless until the air has leaked out
    if (e.held > 0) e.held--; else if (--e.leak <= 0) { e.leak = 45; e.puff--; } e.t++; e.roll = 0; e.dive = 0;
    if (!FLIERS.has(e.type)) { e.vx = 0; moveBody(G.lv.g, e, .35); } return;
  }
  if (G.freeze > 0) return; if (e.drop > 0) { e.drop--; return; } e.t++;
  if (e.stun > 0) { e.stun--; e.vx *= .95; moveBody(G.lv.g, e, .35); return; }
  const g = G.lv.g, s = G.D.spd * (e.angry ? 1.55 : 1) * (1 + G.lv.n * .001), p = nearestPlayer(e.x, e.y); e.cd -= e.angry ? 1.6 : 1;
  const walk = (v, jump = .012) => {
    e.vx = e.ground ? e.dir * v * s : e.vx; if (e.wall) e.dir = -e.wall, e.vx = e.dir * v * s;
    if (e.ground) {
      const c = Math.floor((e.x + e.dir * 20) / T), r = Math.round(e.y / T);
      if (!solid(g, c, r) && e.edge !== c) { e.edge = c; if (Math.random() < (p && p.y > e.y + 30 ? .2 : .6)) { if (Math.random() < .45) { e.vy = -7.5; e.vx = e.dir * 3.2 * s; } else e.dir *= -1; } }
      else if (solid(g, c, r)) e.edge = -1;
      if (p && p.y < e.y - 50 && Math.random() < jump * s) { const cc = Math.floor(e.x / T); if (solid(g, cc, r - 3) && !solid(g, cc, r - 1)) { e.vy = -11.3; e.vx = 0; } }
      if (p && Math.random() < .006) e.dir = Math.sign(p.x - e.x) || 1;
    }
    moveBody(g, e, PHY.grav);
  };
  switch (e.type) {
    case 'trundle': walk(1.7); break;
    case 'gloop': walk(e.small ? 2.2 : 1.4, .02); break;
    case 'clanky': walk(1.35); break;
    case 'hopsy': if (e.ground) { e.vx = 0; if (e.cd <= 0) { e.cd = rand(20, 55); e.dir = p && Math.random() < .65 ? Math.sign(p.x - e.x) || 1 : pick([-1, 1]); e.vy = pick([-7, -9, -11.3]); e.vx = e.dir * rand(1.5, 3) * s; } } else if (e.wall) e.vx = -e.vx || 0; moveBody(g, e, .34); break;
    case 'flit': e.x += e.fvx * s; e.y += e.fvy * s + Math.sin(e.t * .1) * .7; flyBounds(e); break;
    case 'zazz': if (e.dive > 0) { e.dive--; e.x += e.dx * s; e.y += e.dy * s; flyBounds(e); } else { e.x += e.fvx * s * .8; e.y += Math.sin(e.t * .07) * 1.2; flyBounds(e); if (e.cd <= 0 && p) { e.cd = rand(150, 260); const d = Math.hypot(p.x - e.x, p.y - e.y) || 1; e.dx = (p.x - e.x) / d * 4.6; e.dy = (p.y - e.y) / d * 4.6; e.dir = Math.sign(e.dx) || 1; e.dive = 55; } } break;
    case 'rollo': if (e.roll) { if (--e.roll <= 0) e.roll = 0; e.vx = e.dir * 4.6 * s; if (e.wall) { e.dir = -e.wall; } moveBody(g, e, PHY.grav); } else { walk(1.3); if (e.ground && e.cd <= 0 && p && Math.abs(p.y - e.y) < 30) { e.cd = 200; e.dir = Math.sign(p.x - e.x) || 1; e.roll = 85; } } break;
    case 'spitz': walk(1.4); if (e.cd <= 0 && p && Math.abs(p.y - e.y) < 60 && (p.x - e.x) * e.dir > 0) { e.cd = 170 * G.D.shot; shoot(e.x + e.dir * 28, e.y - 24, e.dir * 4.2 * Math.sqrt(s), 0, 'tea'); Sound.fx('spit'); } break;
    case 'drippy': e.x += e.dir * 1.5 * s; if (p) e.y += clamp(p.y - 190 - e.y, -.5, .5); flyBounds(e); if (e.cd <= 0) { e.cd = 110 * G.D.shot; shoot(e.x, e.y + 4, 0, 2.5, 'rain', .05); } break;
    case 'wisp': if (p) { const d = Math.hypot(p.x - e.x, p.y - e.y) || 1; e.x += (p.x - e.x) / d * .95 * s; e.y += (p.y - e.y) / d * .95 * s + Math.sin(e.t * .08) * .6; e.dir = p.x > e.x ? 1 : -1; } break;
    case 'fizz': walk(1.3); if (e.ground && e.cd <= 0 && p) { e.cd = 190 * G.D.shot; const dx = clamp((p.x - e.x) / 60, -5, 5); e.dir = Math.sign(dx) || 1; shoot(e.x, e.y - 40, dx, -7.5, 'spark', .25); Sound.fx('spit'); } break;
    case 'prickle': walk(.75); if (e.cd <= 0 && p && Math.hypot(p.x - e.x, p.y - e.y) < 420) { e.cd = 200 * G.D.shot; for (const a of [-2.5, 0, 2.5]) shoot(e.x, e.y - 40, a, a ? -4.2 : -5.6, 'spine', .16); Sound.fx('spit'); } break;
    case 'lumo': if (e.roll > 0) { e.vx = 0; if (--e.roll === 0) { for (let i = 0; i < 3; i++) shoot(e.x + e.dir * (20 + i * 22), e.y - 20, e.dir * 7, 0, 'beam'); Sound.fx('zap'); } moveBody(g, e, PHY.grav); } else { walk(1.1); if (e.ground && e.cd <= 0 && p && Math.abs(p.y - e.y) < 45) { e.cd = 210 * G.D.shot; e.dir = Math.sign(p.x - e.x) || 1; e.roll = 48; } } break;
    case 'mudge': if (e.dig > 0) { e.dig--; e.roll = 1; e.fade = 30; const d = p ? Math.sign(p.x - e.x) : e.dir, c = Math.floor((e.x + d * 20) / T), r = Math.round(e.y / T); e.vx = solid(g, c, r) && !solid(g, c, r - 1) ? d * 2.9 * s : 0; if (d) e.dir = d; moveBody(g, e, PHY.grav); if (e.dig <= 0 || (p && Math.abs(p.x - e.x) < 12 && e.dig < 70)) { e.dig = 0; e.roll = 0; e.fade = 0; e.vy = -7.5; e.vx = 0; burst(e.x, e.y, 9, ['#aa7744', '#ddaa77'], 4); } } else { walk(1.5); if (e.ground && e.cd <= 0) { e.cd = rand(200, 300); e.dig = 105; burst(e.x, e.y, 6, ['#aa7744', '#ddaa77'], 3); } } break;
    case 'wick': walk(1.5); if (e.ground && e.cd <= 0) { e.cd = 80 * G.D.shot; shoot(e.x, e.y - 11, 0, 0, 'ember'); } break;
    case 'zoomlet': if (e.dive > 0) { e.dive--; e.x += e.dir * 5.8 * s; if (e.x < T + 24 || e.x > W - T - 24) e.dive = 0; } else if (p) { e.y += clamp(p.y - e.y, -1.3, 1.3) * s; e.dir = Math.sign(p.x - e.x) || 1; if (e.cd <= 0) { e.cd = rand(150, 230); e.dive = 110; } } e.roll = e.dive > 0 ? 1 : 0; flyBounds(e); break;
    case 'brolly': if (e.ground) { e.roll = 0; walk(1.3); if (e.ground && e.cd <= 0) { e.cd = rand(110, 200); e.vy = -12.4; } } else { if (p) e.dir = Math.sign(p.x - e.x) || 1; if (e.vy > .8) { e.roll = 1; e.vy = .8; e.vx = e.dir * 1.5 * s; } moveBody(g, e, .36); } break;
    case 'nipper': { const c = Math.floor((e.x + e.dir * 22) / T), r = Math.round(e.y / T), see = p && Math.abs(p.y - e.y) < 30 && (p.x - e.x) * e.dir > 0; if (e.wall) e.dir = -e.wall; else if (e.ground && !solid(g, c, r)) e.dir *= -1; e.vx = e.ground ? e.dir * (see ? 3.5 : 1.8) * s : 0; moveBody(g, e, PHY.grav); } break;
    case 'bonbo': if (e.ground) { e.vy = -pick([6.5, 9, 11.3]); if (p && Math.random() < .3) e.dir = Math.sign(p.x - e.x) || 1; } if (e.wall) e.dir = -e.wall; e.vx = e.dir * 2.2 * s; moveBody(g, e, .34); break;
    case 'tinlid': walk(1.35); break;
    case 'dangle': if (!e.vd) e.vd = 1; if (e.hang > 0) { e.hang--; if (p) e.x += clamp(p.x - e.x, -2.2, 2.2) * s; if (!e.hang) { e.vd = 1; e.low = clamp(p ? p.y + 20 : 500, 240, 17 * T - 4); } } else { e.y += e.vd * (e.vd > 0 ? 2.7 : 1.5) * s; if (e.vd > 0 && e.y >= (e.low || 480)) e.vd = -1; if (e.vd < 0 && e.y < 92) e.hang = 55; } flyBounds(e); break;
    case 'tiktok': e.roll = e.t % 170 > 105 ? 1 : 0; if (e.roll) walk(4, 0); else { e.vx = 0; if (e.t % 170 === 90 && p) e.dir = Math.sign(p.x - e.x) || 1; moveBody(g, e, PHY.grav); } break;
    case 'slurp': e.roll = e.t % 210 < 115 ? 1 : 0; walk(e.roll ? .9 : 1.7); break;
    case 'totto': walk(1 + (2 - e.armor) * .6); break;
    case 'hummo': e.ang = (e.ang || 0) + .05 * s; e.x += (-Math.sin(e.ang) * 3.1 + e.dir * .8) * s; e.y += Math.cos(e.ang) * 3.1 * s + (p ? clamp(p.y - e.y, -1, 1) * .25 : 0); flyBounds(e); break;
    case 'flapbook': e.x += e.fvx * 1.35 * s; e.y += Math.cos(e.t * .055) * 3.2; flyBounds(e); break;
    case 'tugg': walk(1.1); e.roll = 0; for (const q of G.players) if (q.state === 'in' && !(q.pw.heart > 0) && Math.abs(q.y - e.y) < 60 && Math.abs(q.x - e.x) < 320) { e.roll = 1; const d = Math.sign(e.x - q.x) * 1.25; if (!boxHit(g, q.x + d, q.y - 1, q.w, q.h - 4)) q.x += d; } break;
    case 'mimi': if (p) { const v = Math.abs(p.vx) > .5 ? -p.vx * .72 * s : 0; if (v) { e.vx = v; e.dir = Math.sign(v); } else if (e.ground) e.vx = e.dir * .8 * s; if (e.ground && p.vy < -8) e.vy = -PHY.jump; if (e.wall && !v) e.dir = -e.wall; } moveBody(g, e, PHY.grav); break;
    case 'glitchy': if (e.cd <= 0) { e.cd = rand(20, 46); const d = p && Math.random() < .6 ? Math.hypot(p.x - e.x, p.y - e.y) || 1 : 0, a = Math.random() * 4 | 0; burst(e.x, e.y - 18, 4, ['#33ffaa', '#ff44cc', '#22ccff'], 2); const sx = d ? Math.sign(p.x - e.x) : [1, -1, 0, 0][a], sy = d ? Math.sign(p.y - e.y) : [0, 0, 1, -1][a]; if (!d || Math.abs(p.x - e.x) > Math.abs(p.y - e.y)) e.x += sx * 42; else e.y += sy * 42; if (sx) e.dir = sx; flyBounds(e); } break;
    case 'wink': walk(1.2); if (e.cd <= 0) { e.fade = (e.fade || 0) + 1; if (e.fade === 30) { const q = [], r0 = p ? p.y : 400; for (let r = 4; r < 18; r++) for (let c = 2; c < 28; c++) if (solid(g, c, r) && !solid(g, c, r - 1) && (!p || Math.hypot(c * T - p.x, r * T - p.y) > 170)) q.push([c, r]); const k = pick(q); burst(e.x, e.y - 20, 8, ['#b06bff', '#ffe14d'], 3, 'star'); e.x = k[0] * T + 20; e.y = k[1] * T; e.vy = 0; } if (e.fade > 60) { e.fade = 0; e.cd = rand(200, 330); if (p) { const d = Math.hypot(p.x - e.x, p.y - e.y) || 1; shoot(e.x, e.y - 24, (p.x - e.x) / d * 3.4, (p.y - e.y) / d * 3.4, 'magic'); } } } break;
  }
  if (e.fade > 15 && e.fade < 45) return;
  for (const q of G.players) if (q.state === 'in' && Math.abs(q.x - e.x) < (q.w + e.w) / 2 - 5 && q.y - q.h < e.y - 6 && q.y > e.y - e.h + 5) { if (q.pw.heart > 0) { killEnemy(e, q, 2000); Sound.fx('kill', 1); } else hurt(q); }
}
function flyBounds(e) { if (e.x < T + 20) { e.x = T + 20; e.dir = 1; e.fvx = Math.abs(e.fvx || 0); e.dx = Math.abs(e.dx || 0); } if (e.x > W - T - 20) { e.x = W - T - 20; e.dir = -1; e.fvx = -Math.abs(e.fvx || 0); e.dx = -Math.abs(e.dx || 0); } if (e.y < 70) { e.y = 70; e.fvy = Math.abs(e.fvy || 0); } if (e.y > 17 * T - 4) { e.y = 17 * T - 4; e.fvy = -Math.abs(e.fvy || 0); } if (e.fvx && !e.dive) e.dir = Math.sign(e.fvx); }

/* ---------- bosses ---------- */
function hitBoss(n, p) {
  const b = G.boss; if (!b || b.state !== 'free') return; b.hp -= n; b.hit = 10; Sound.fx('hit'); addScore(p, 200 * n);
  if (b.hp <= 0) { b.hp = 0; b.state = 'bub'; G.shots = []; Sound.fx('mega'); G.bubbles.push({ x: b.x, y: b.y, vx: 0, vy: 0, r: 92, grow: .7, shot: 0, t: 0, life: 900, boss: true, hits: [], own: p }); floatText('NOW POP IT!', b.x, b.y - 110, '#ffe14d', 42); }
}
function bossDefeated(p) {
  const b = G.boss; b.state = 'dead'; G.shake = 40; Sound.fx('boom'); burst(b.x, b.y, 70, CONF, 11, 'star'); addScore(p, 50000, b.x, b.y); smiteAll(p);
  for (let i = 0; i < 26; i++) dropItem(pick(TREATS), b.x + rand(-60, 60), b.y, { vx: rand(-8, 8), vy: rand(-12, -3), life: 900 }); dropItem(G.lv.n % 20 === 0 ? 'life' : randomPower(), b.x, b.y, { life: 900 });
}
function updateBoss() {
  const b = G.boss; if (!b) return; if (b.hit > 0) b.hit--; if (b.im > 0) b.im--; b.t++; if (b.state !== 'free' || G.freeze > 0) return;
  const s = G.D.spd * (1 + (1 - b.hp / b.max) * .5) * (.9 + b.k * .04), p = nearestPlayer(b.x, b.y), fl = 17 * T - b.r; b.cd--;
  const aim = (v, a0 = 0) => { if (!p) return; const a = Math.atan2(p.y - 20 - b.y, p.x - b.x) + a0; shoot(b.x + Math.cos(a) * 50, b.y + Math.sin(a) * 50, Math.cos(a) * v, Math.sin(a) * v, 'magic'); };
  const ring = (n, v) => { for (let i = 0; i < n; i++) { const a = i * TAU / n + b.t; shoot(b.x + Math.cos(a) * 55, b.y + Math.sin(a) * 55, Math.cos(a) * v, Math.sin(a) * v, 'magic'); } };
  if (b.move === 0) { b.x += b.vx * s; b.y += b.vy * s; if (b.cd <= 0) { b.cd = 130 * G.D.shot; ring(6, 2.6); Sound.fx('spit'); } }
  if (b.move === 1) { b.vy2 = (b.vy2 ?? 0) + .35; b.y += b.vy2; if (b.y >= fl) { if (b.vy2 > 6) { G.shake = 12; Sound.fx('boom'); for (const d of [-1, 1]) shoot(b.x + d * 60, 17 * T - 14, d * 3.6, 0, 'wave'); } b.y = fl; b.vy2 = 0; b.sx = 0; if (b.cd <= 0) { b.cd = 75 * G.D.shot; b.vy2 = -13; b.sx = p ? clamp((p.x - b.x) / 75, -5, 5) : 0; } } b.x += (b.sx || 0) * s; }
  if (b.move === 2) { b.x += Math.cos(b.t * .012 * s) * 4.4 * s; b.y = 290 + Math.sin(b.t * .016) * 130; if (b.cd <= 0) { b.cd = 62 * G.D.shot; if (b.t % 3 === 0) [-.3, 0, .3].forEach(a => aim(3.3, a)); else { shoot(b.x - 30, b.y + 50, 0, 2, 'rain', .05); shoot(b.x + 30, b.y + 50, 0, 2, 'rain', .05); } Sound.fx('spit'); } }
  if (b.move === 3) { if (b.ch > 0) { b.ch--; b.x += b.dir * 8 * s; if (b.x < T + b.r || b.x > W - T - b.r) { b.ch = 0; G.shake = 14; Sound.fx('hit'); ring(5, 2.4); } } else { if (p) b.y += clamp(p.y - 30 - b.y, -1.8, 1.8) * s; b.y = clamp(b.y, 90, fl); if (p) b.dir = Math.sign(p.x - b.x) || 1; if (b.cd <= 0) { b.cd = 150 * G.D.shot; b.ch = 200; } } }
  if (b.move === 4) { b.y += Math.sin(b.t * .05); if (b.cd <= 0) { b.cd = 170 * G.D.shot; burst(b.x, b.y, 16, ['#b06bff', '#ffe14d'], 6, 'star'); for (let i = 0; i < 9; i++) { b.x = rand(150, W - 150); b.y = rand(240, 590); if (!p || Math.hypot(b.x - p.x, b.y - p.y) > 260) break; } ring(8, 2.5); Sound.fx('freeze'); } if (b.t % 70 === 0) aim(3.6); }
  if (b.x < T + b.r) { b.x = T + b.r; b.vx = Math.abs(b.vx); } if (b.x > W - T - b.r) { b.x = W - T - b.r; b.vx = -Math.abs(b.vx); } if (b.y < 85) { b.y = 85; b.vy = Math.abs(b.vy); } if (b.y > fl) { b.y = fl; b.vy = -Math.abs(b.vy); } if (b.move === 0) b.dir = Math.sign(b.vx);
  if (b.t % Math.round(560 * G.D.shot) === 0 && G.enemies.length < 3) addEnemy(pick(castFor(G.lv.n)), pick([90, W - 90]), 100);
  for (const q of G.players) if (q.state === 'in' && near(q.x, q.y - 18, b.x, b.y, b.r + 8)) { if (q.pw.heart > 0) { if (!(b.im > 0)) { hitBoss(2, q); b.im = 30; } } else hurt(q); }
}

/* ---------- main step ---------- */
function updateWorld(inputs) {
  G.t++; const n = G.lv.n;
  if (G.phase === 'enter') { if (++G.pt >= 105) { G.phase = 'play'; G.pt = 0; G.prevArt = null; G.players.forEach(p => { if (p.state === 'in') { spawnPos(p); p.inv = 90; } }); } stepParts(); return; }
  G.pt++; G.time++; if (G.freeze > 0) G.freeze--; if (G.shake > 0) G.shake--; if (G.flash > 0) G.flash--;
  G.players.forEach((p, i) => { p.jumpHeld = inputs[i].jump; updatePlayer(p, inputs[i]); }); if (G.mode !== 'play') return;
  updateBubbles(); for (const e of G.enemies.slice()) if (!e.dead) updateEnemy(e); updateBoss(); updateFx(); updateItems();
  for (const s of G.shots) { s.t++; if (G.freeze > 0) continue; s.vy += s.g; s.x += s.vx; s.y += s.vy; if (s.x < T || s.x > W - T || s.y > 17 * T + 10 || s.y < -80 || s.t > (s.kind === 'ember' ? 150 : 420)) s.dead = true; for (const p of G.players) if (p.state === 'in' && near(s.x, s.y, p.x, p.y - 20, 23)) { s.dead = true; hurt(p); } }
  G.shots = G.shots.filter(s => !s.dead);
  for (const u of G.tumbles) { u.t++; u.vy = Math.min(u.vy + .35, 8); u.x += u.vx; u.y += u.vy; if (u.x < T + 20 || u.x > W - T - 20) { u.vx *= -1; u.x = clamp(u.x, T + 20, W - T - 20); } if (u.y > H) u.y = H - 60, u.vy = -6; if (u.t > 50 && u.vy > 0) { const r = Math.floor((u.y + 16) / T), c = Math.floor(u.x / T); if (solid(G.lv.g, c, r) && !solid(G.lv.g, c, r - 1) || u.t > 160) { u.dead = true; dropItem(TREATS[clamp(Math.log2(u.v / 500) + Math.random() * 3 | 0, 0, 8)], u.x, Math.min(u.y + 10, r * T)); } } }
  G.tumbles = G.tumbles.filter(u => !u.dead); stepParts();
  if (G.phase === 'play') {
    if (G.time === 300) dropItem(pick(TREATS)); if (G.time === 540 || G.time === 1260 || (G.lv.boss && G.time % 900 === 0)) dropItem(randomPower()); if (G.time % 1500 === 700 && Math.random() < .6) letterBubble();
    if (G.lv.element && G.time % (G.lv.boss ? 260 : 330) === 100 && G.bubbles.filter(b => b.kind).length < 3) G.bubbles.push({ x: rand(100, W - 100), y: H - 10, vx: 0, vy: -1, r: 24, grow: 1, shot: 0, t: 30, life: 1100, kind: G.lv.element, hits: [] });
    if (!G.lv.boss && !G.party) {
      if (G.time === G.D.hurry) { G.angry = true; G.enemies.forEach(e => e.angry = true); G.banner = { s: 'HURRY UP!', t: 110, c: '#ff5a5f' }; Sound.fx('hurry'); Sound.hurry = true; }
      if (G.time > G.D.hurry + 900 && !G.chaser) G.chaser = { x: W / 2, y: -60, t: 0 };
      const c = G.chaser; if (c) { c.t++; const p = nearestPlayer(c.x, c.y); if (p) { const d = Math.hypot(p.x - c.x, p.y - 20 - c.y) || 1, v = Math.min(1.1 + c.t * .0012, 3) * G.D.spd; c.x += (p.x - c.x) / d * v; c.y += (p.y - 20 - c.y) / d * v; if (d < 40) hurt(p); } }
    }
    if (G.party > 0 && --G.party >= 0 && (!G.items.some(i => i.k === 'flower') || G.party === 0)) { G.items = G.items.filter(i => i.k !== 'flower'); G.party = 0; finish(); return; }
    if (G.skip) { G.phase = 'skip'; G.pt = 0; Sound.fx('win'); return; }
    if (!G.party && !G.enemies.length && !G.tumbles.length && (!G.boss || G.boss.state === 'dead')) finish();
  } else if (G.phase === 'clear') {
    if (G.crown && G.pt % 7 === 0 && G.pt < 200) dropItem('gem', rand(80, W - 80), -20, { life: 500, v: 3000 });
    if (G.pt > (G.lv.boss ? 380 : G.crown ? 380 : 230)) next(n + 1);
  } else if (G.phase === 'skip') { G.players.forEach(p => { if (p.state === 'in') { p.y -= 4 + G.pt * .1; p.vy = 0; p.inv = 5; } }); if (G.pt > 80) next(Math.min(Math.floor((n - 1) / 10) * 10 + 10, n + G.skip)); }
}
function finish() { G.phase = 'clear'; G.pt = 0; G.chaser = null; G.shots = []; Sound.hurry = false; Sound.fx('clear'); for (const b of G.bubbles) { if (b.letter === undefined) { b.dead = true; burst(b.x, b.y, 4, ['#fff'], 2); } } G.bubbles = G.bubbles.filter(b => !b.dead); }
function next(n) { if (n > WORLDS.length * 10) { G.mode = 'win'; Sound.fx('win'); window.onWin && onWin(); } else loadLevel(n); }
function stepParts() {
  for (const q of G.parts) { q.t++; q.x += q.vx; q.y += q.vy; q.vx *= .96; if (q.shape !== 'ring') q.vy = q.vy * .96 + .1; } G.parts = G.parts.filter(q => q.t < q.life);
  for (const q of G.texts) { q.t++; q.y -= .7; } G.texts = G.texts.filter(q => q.t < 60); if (G.banner && --G.banner.t <= 0) G.banner = null;
}
