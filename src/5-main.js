/* ===== 5. MAIN: drawing, input, menus and the game loop ===== */
const $ = id => document.getElementById(id), cv = $('game'), ctx = cv.getContext('2d');
let touchOn = matchMedia('(pointer:coarse)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('bubbounce.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('bubbounce.' + k, JSON.stringify(v)); } catch {} } };
Object.assign(Sound.set, store.get('sound', {}));
const save = Object.assign({ best: { easy: 0, normal: 0, hard: 0 }, open: { easy: 1, normal: 1, hard: 1 }, diff: 'normal' }, store.get('save', {}));
let startLevel = save.open[save.diff], picking = 0, pickTwo = false;
window.heroPick = store.get('heroes', [0, 2]);

/* ---------- input: keyboard, controllers, touch ---------- */
const keys = {}, tapK = {}, tapT = [{}, {}], touch = [{}, {}], prev = [{}, {}];
const K1 = { left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], jump: ['ArrowUp', 'KeyW', 'KeyK'], down: ['ArrowDown', 'KeyS'], fire: ['Space', 'KeyX', 'KeyJ', 'Enter', 'ControlLeft'], pump: ['KeyC', 'KeyL', 'ShiftLeft', 'ShiftRight'] };
const K2 = [{ left: ['KeyA'], right: ['KeyD'], jump: ['KeyW'], down: ['KeyS'], fire: ['Space', 'KeyF'], pump: ['KeyG', 'KeyQ'] }, { left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['ArrowUp'], down: ['ArrowDown'], fire: ['Enter', 'ShiftRight', 'ControlRight', 'Numpad0', 'Slash'], pump: ['Period', 'KeyM', 'Numpad1'] }];
const pads = () => { try { return [...navigator.getGamepads()].filter(p => p && p.connected); } catch { return []; } };
function readPad(p) { const b = i => !!(p.buttons[i] && p.buttons[i].pressed), ax = p.axes[0] || 0, ay = p.axes[1] || 0; return { left: b(14) || ax < -.35, right: b(15) || ax > .35, up: b(12) || ay < -.5, down: b(13) || ay > .5, jump: b(0), fire: b(2) || b(7), pump: b(1) || b(3) || b(5), start: b(9), back: b(1), ok: b(0) }; }
function readInputs() {
  const ps = pads(), out = [];
  for (let i = 0; i < 2; i++) {
    const m = G.two ? K2[i] : K1, o = {}; for (const k of ['left', 'right', 'jump', 'down', 'fire', 'pump']) o[k] = (i && !G.two ? false : m[k].some(c => keys[c] || tapK[c])) || !!touch[i][k] || !!tapT[i][k];
    const p = G.two ? (ps.length > 1 ? ps[i] : i === 1 ? ps[0] : null) : i === 0 ? ps[0] : null; if (p) { const q = readPad(p); for (const k of ['left', 'right', 'jump', 'down', 'fire', 'pump']) o[k] = o[k] || q[k]; }
    o.jumpP = o.jump && !prev[i].jump; o.fireP = o.fire && !prev[i].fire; o.pumpP = o.pump && !prev[i].pump; prev[i] = o; out.push(o); tapT[i] = {};
  } for (const k in tapK) delete tapK[k]; return out;
}
addEventListener('keydown', e => {
  Sound.init(); if (G.mode === 'play') { if (/Arrow|Space|Enter|Control|Slash/.test(e.code)) e.preventDefault(); if (!e.repeat && (e.code === 'Escape' || e.code === 'KeyP')) { pause(); return; } keys[e.code] = true; if (!e.repeat) tapK[e.code] = true; if (touchOn && !G.touchUsed) setTouch(false); }
  else { if (e.code === 'Escape') back(); const d = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -2, ArrowRight: 2 }[e.code]; if (d && moveFocus(d)) e.preventDefault(); }
});
addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (G.mode === 'play') pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G.mode === 'play') pause(); if (Sound.ac) Sound.ac.suspend().catch(() => {}); } else if (Sound.ac) Sound.ac.resume().catch(() => {}); });
function setTouch(v) { touchOn = v; layout(); }
const thumbs = {}; // last direction of each finger
function readTouch(e) { // every finger is checked against every button, so thumbs can slide
  touch[0] = {}; touch[1] = {}; const list = [...(e.touches || [])], btn = [...document.querySelectorAll('#pad button')].map(el => ({ el, r: el.getBoundingClientRect(), on: false })).filter(b => b.r.width), live = {};
  for (const q of list) {
    const hit = btn.filter(b => { const m = 10; return q.clientX > b.r.left - m && q.clientX < b.r.right + m && q.clientY > b.r.top - m && q.clientY < b.r.bottom + m; }), ks = hit.map(b => b.el.dataset.k), old = thumbs[q.identifier]; live[q.identifier] = 1;
    for (const b of hit) { b.on = true; touch[+b.el.dataset.p][b.el.dataset.k] = true; if (e.type === 'touchstart') tapT[+b.el.dataset.p][b.el.dataset.k] = true; }
    const dir = ks.includes('left') ? 'left' : ks.includes('right') ? 'right' : null;
    if (dir) thumbs[q.identifier] = { k: dir, p: +hit.find(b => b.el.dataset.k === dir).el.dataset.p }; else if (ks.includes('jump') && old) touch[old.p][old.k] = true; // slide from a direction onto jump = running jump
  }
  for (const id in thumbs) if (!live[id]) delete thumbs[id]; for (const b of btn) b.el.classList.toggle('on', b.on);
}
for (const ev of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) addEventListener(ev, e => { Sound.init(); G.touchUsed = true; if (!touchOn) setTouch(true); if (G.mode === 'play') { if (!e.target.closest || !e.target.closest('#pause')) e.preventDefault(); readTouch(e); } }, { passive: false });
addEventListener('pointerdown', () => Sound.init()); addEventListener('contextmenu', e => { if (G.mode === 'play') e.preventDefault(); });

/* ---------- menus ---------- */
let screen = 'title', backTo = 'title', padPrev = {};
function show(s) { screen = s; document.querySelectorAll('.screen').forEach(e => e.hidden = e.id !== 's-' + s); document.body.dataset.screen = s || 'play'; layout(); if (s) { const f = $('s-' + s).querySelector('[data-first]') || $('s-' + s).querySelector('button'); f && f.focus({ preventScroll: true }); $('s-' + s).scrollTop = 0; } else if (document.activeElement) document.activeElement.blur(); syncUi(); }
function moveFocus(d) {
  if (!screen) return false; const a = document.activeElement; if (a && a.type === 'range' && Math.abs(d) === 2) { a.value = +a.value + d * 2.5; a.dispatchEvent(new Event('input')); return true; }
  const L = [...$('s-' + screen).querySelectorAll('button,input')].filter(e => e.offsetWidth && !e.disabled), i = L.indexOf(a); if (i < 0) { L[0] && L[0].focus(); return true; }
  const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = null, bd = 1e9;
  for (const e of L) { if (e === a) continue; const q = e.getBoundingClientRect(), dx = q.left + q.width / 2 - cx, dy = q.top + q.height / 2 - cy, m = Math.abs(d) === 1 ? dy * d : dx * d / 2, o = Math.abs(d) === 1 ? Math.abs(dx) : Math.abs(dy) * 4; if (m > 6 && m + o * .6 < bd) { bd = m + o * .6; best = e; } }
  if (best) { best.focus(); Sound.fx('menu'); } return true;
}
function padMenu() { const p = pads()[0]; if (!p) return; const q = readPad(p), hit = k => q[k] && !padPrev[k]; if (G.mode === 'play') { if (hit('start')) pause(); } else { if (hit('up')) moveFocus(-1); if (hit('down')) moveFocus(1); if (hit('left')) moveFocus(-2); if (hit('right')) moveFocus(2); if (hit('ok') || hit('start')) { Sound.init(); document.activeElement && document.activeElement.click(); } if (hit('back')) back(); } padPrev = q; }
function pause() { if (G.mode !== 'play') return; G.mode = 'pause'; if (Sound.ac) Sound.mg.gain.setTargetAtTime(Sound.set.musOn ? Sound.set.mus * .15 : 0, Sound.ac.currentTime, .05); show('pause'); }
function resume() { G.mode = 'play'; prev[0] = { jump: true, fire: true, pump: true }; prev[1] = { jump: true, fire: true, pump: true }; for (const k in keys) keys[k] = false; for (const k in tapK) delete tapK[k]; Sound.apply(); show(null); }
function back() { Sound.fx('menu'); if (screen === 'pause') resume(); else if (screen === 'pick') { if (picking) { picking = 0; showPick(); } else show('title'); } else if (screen === 'options' || screen === 'help') show(backTo); }
function toTitle() { G.mode = 'title'; G.lv = null; Sound.apply(); Sound.play(0); startLevel = Math.min(startLevel, save.open[save.diff]); show('title'); }
function landscape() { const e = document.documentElement, lock = () => { try { const o = window.screen.orientation; o && o.lock && o.lock('landscape').catch(() => {}); } catch {} }; try { if (document.fullscreenElement) lock(); else if (e.requestFullscreen) e.requestFullscreen({ navigationUI: 'hide' }).then(lock).catch(() => {}); } catch {} }
function play(two, lv = startLevel) { if (touchOn) landscape(); Sound.init(); Sound.apply(); touch[0] = {}; touch[1] = {}; startGame(two, save.diff, lv); prev[0] = { jump: true, fire: true, pump: true }; prev[1] = { jump: true, fire: true, pump: true }; show(null); }
function pick1(two) { if (touchOn) landscape(); pickTwo = two; picking = 0; showPick(); }
function showPick() { show('pick'); $('pickT').textContent = pickTwo ? `Player ${picking + 1}: pick your hero` : 'Pick your hero'; HEROES.forEach((h, i) => { $('hero' + i).disabled = picking === 1 && heroPick[0] === i; }); let d = heroPick[picking]; if (picking && d === heroPick[0]) d = (d + 1) % 4; $('hero' + d).focus({ preventScroll: true }); }
function choose(i) { heroPick[picking] = i; if (pickTwo && !picking) { picking = 1; showPick(); return; } store.set('heroes', heroPick); play(pickTwo); }
function saveScore() { const s = Math.max(...G.players.map(p => p.score)), rec = s > save.best[G.diff]; if (rec) save.best[G.diff] = s; store.set('save', save); return rec; }
window.onLevel = n => { if (n > save.open[G.diff]) save.open[G.diff] = n; const s = Math.max(...G.players.map(p => p.score)); if (s > save.best[G.diff]) save.best[G.diff] = s; store.set('save', save); startLevel = n; };
const results = () => G.players.map(p => `<div><b class="p${p.i}">${HEROES[p.hero].name}</b><span>${p.score.toLocaleString('en-US')}</span></div>`).join('');
window.onGameOver = () => { const r = saveScore(); $('overInfo').innerHTML = results() + `<p>${r ? 'New best score! ' : ''}You reached stage ${G.lv.n}.</p>`; setTimeout(() => { if (G.mode === 'over') show('over'); }, 1300); };
window.onWin = () => { saveScore(); $('winInfo').innerHTML = results(); show('win'); };
function syncUi() {
  document.querySelectorAll('[data-diff]').forEach(b => b.setAttribute('aria-pressed', b.dataset.diff === save.diff)); $('lvNum').textContent = startLevel; $('lvDown').disabled = startLevel <= 1; $('lvUp').disabled = startLevel >= save.open[save.diff];
  const s = Sound.set; $('mus').value = s.mus * 100; $('sfx').value = s.sfx * 100; $('musV').textContent = Math.round(s.mus * 100) + '%'; $('sfxV').textContent = Math.round(s.sfx * 100) + '%';
  for (const [id, on] of [['musOn', s.musOn], ['sfxOn', s.sfxOn]]) { $(id).setAttribute('aria-pressed', on); $(id).textContent = on ? 'On' : 'Off'; }
}
const HOME = 'https://jonaslundjonas.github.io/game-selector/';
function exitGame() { // leave any surrounding frame too; where that is blocked, open the game selector in a new tab
  if (window.top === window) { location.href = HOME; return; }
  try { window.top.location.href = HOME; } catch (e) { window.open(HOME, '_blank', 'noopener'); }
}
const ACT = { exit: exitGame,
  one: () => pick1(false), two: () => pick1(true), hero0: () => choose(0), hero1: () => choose(1), hero2: () => choose(2), hero3: () => choose(3), resume, options: () => { backTo = screen; show('options'); }, help: () => { backTo = screen; show('help'); }, back, quit: () => { saveScore(); toTitle(); }, cont: () => play(G.two, G.lv.n), title: toTitle, restart: () => play(G.two, G.lv.n),
  lvUp: () => { startLevel = Math.min(startLevel + 1, save.open[save.diff]); syncUi(); }, lvDown: () => { startLevel = Math.max(1, startLevel - 1); syncUi(); },
  musOn: () => { Sound.set.musOn = !Sound.set.musOn; snd(); }, sfxOn: () => { Sound.set.sfxOn = !Sound.set.sfxOn; snd(); },
  full: () => { if (document.fullscreenElement) document.exitFullscreen(); else landscape(); },
};
function snd() { Sound.apply(); store.set('sound', Sound.set); syncUi(); }
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; Sound.init(); if (b.dataset.diff) { save.diff = b.dataset.diff; startLevel = save.open[save.diff]; store.set('save', save); Sound.fx('menu'); syncUi(); } const a = b.dataset.act || b.id; if (ACT[a]) { Sound.fx('menu'); ACT[a](); } });
$('mus').addEventListener('input', e => { Sound.set.mus = e.target.value / 100; snd(); }); $('sfx').addEventListener('input', e => { Sound.set.sfx = e.target.value / 100; snd(); Sound.fx('item'); });
$('pause').addEventListener('click', () => pause());
let holdT = 0; const holdEnd = () => { clearTimeout(holdT); clearInterval(holdT); }; // hold + or - to run through the stages
for (const id of ['lvUp', 'lvDown']) $(id).addEventListener('pointerdown', () => { holdEnd(); holdT = setTimeout(() => { holdT = setInterval(() => ACT[id](), 45); }, 380); });
for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, holdEnd);
function buildHelp() { // power-up and enemy guide drawn with the real sprites
  const icon = (sp, w, h) => { const c = mk(w, h); c.getContext('2d').drawImage(sp.c, Math.round(w / 2 - sp.c.width / 2), h - sp.c.height); return c; };
  for (const k in POWERS) { const d = document.createElement('div'); d.append(icon(itemSpr(k), 20, 20)); const s = document.createElement('span'); s.innerHTML = `<b>${POWERS[k][0]}</b>${POWERS[k][1]}`; d.append(s); $('powers').append(d); }
  for (const k of ETYPES) { const d = document.createElement('div'); d.append(icon(foeSpr(k, 0, { armor: 1 }), 28, 28)); d.append(ENAMES[k]); $('foes').append(d); }
  HEROES.forEach((h, i) => { const b = $('hero' + i); b.append(icon(heroSpr(i), 20, 18)); const s = document.createElement('span'); s.innerHTML = `<b>${h.name}</b>${h.what}`; b.append(s); });
}

/* ---------- layout and loop ---------- */
function layout() {
  const rot = touchOn && innerHeight > innerWidth, vw = rot ? innerHeight : innerWidth, vh = rot ? innerWidth : innerHeight, st = $('stage'), port = !rot && vh > vw, playing = !screen, pad = touchOn && playing, B = document.body, set = (k, v) => st.style.setProperty(k, v + 'px');
  // a phone held upright gets the whole game turned sideways, so it is always horizontal
  st.style.cssText = `width:${vw}px;height:${vh}px;transform:${rot ? `translateX(${innerWidth}px) rotate(90deg)` : 'none'}`;
  B.classList.toggle('port', port); B.classList.toggle('two', G.two); B.classList.toggle('short', vh < 480); B.classList.toggle('roomy', vw >= 900 && vh >= 640); $('pad').hidden = !pad; $('pause').hidden = !playing;
  const ar = W / (H + HUD); let w = Math.min(vw, vh * ar); if (port && screen === 'title') w = Math.min(vw, vh * .6 * ar); const h = w / ar, spare = vw - w, left = pad && !G.two && spare > 130 ? spare * .66 : spare / 2, topY = pad && vh - h > 60 ? 0 : port && screen === 'title' ? 0 : (vh - h) / 2;
  cv.style.cssText = `width:${w}px;height:${h}px;left:${left}px;top:${topY}px`; set('--cvh', h); set('--vh', vh); set('--u', Math.min(vw / 100, vh / 46)); B.classList.toggle('tight', spare / 2 < 58); set('--pr', vw - left - w); set('--hud', topY + HUD * w / W);
  const k = clamp(Math.ceil(w * (devicePixelRatio || 1) / LW), 1, 4); if (cv.width !== LW * k) { cv.width = LW * k; cv.height = LH * k; } const lv = G.lv || titleLv; if (lv) sidePanels(lv);
}
addEventListener('resize', layout);
let last = 0, acc = 0;
function frame(now) {
  requestAnimationFrame(frame); acc = Math.min(acc + (now - last) / (1000 / 60), 4); last = now; padMenu();
  while (acc >= 1) { acc--; if (G.mode === 'play') updateWorld(readInputs()); else if (G.mode === 'over' || G.mode === 'win') { G.t++; if (G.mode === 'win' && G.t % 12 === 0) burst(rand(100, W - 100), rand(80, 500), 16, CONF, 6, 'star'); stepParts(); } else if (G.mode === 'title') { drawTitleNow = true; } }
  if (G.mode === 'title') { if (drawTitleNow) { drawTitle(); drawTitleNow = false; } } else if (G.lv) drawWorld();
}
let drawTitleNow = true;
buildHelp(); Sound.play(0); show('title');
(document.fonts ? Promise.all([document.fonts.load('8px "Press Start 2P"'), document.fonts.load('20px VT323')]).then(() => SPC.clear()).catch(() => {}) : Promise.resolve()).then(() => requestAnimationFrame(frame));
