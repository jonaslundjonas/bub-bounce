/* ===== 1. AUDIO: thirty original songs and all sound effects, synthesised live ===== */
// Melody and chords are written as scale degrees (0-9, a=10, b=11 ...). '-' holds the note, '.' rests.
const SONGS = [
  { name: 'Bubble Parade', bpm: 150, root: 60, scale: [0,2,4,5,7,9,11], beats: 8, lead: 'pulse', arp: 0, bass: 0,
    drum: 'k.h.s.hhk.hks.h.', chords: '0534054030530540',
    mel: '4-2-4-7-|5-4-2---|3-5-7-5-|4-3-1---|4-2-4-7-|9-8-7-5-|3-5-4-1-|0---0-.-|7-7-5-3-|4---2-4-|9-7-5-7-|5---7---|7-5-3-5-|4-7-9-7-|8-6-4-6-|7---7-.-' },
  { name: 'Lagoon Lullaby', bpm: 108, root: 62, scale: [0,2,4,5,7,9,10], beats: 8, lead: 'soft', arp: 1, bass: 3,
    drum: 'k..hs..hk.khs..h', chords: '0630063046350630',
    mel: '4---7-6-|8---6---|7-5-3-5-|4---2---|4-5-7-9-|8-6-8-a-|9-7-5-3-|4---....|8-8-6-4-|6---8-6-|7-5-3---|9---7-5-|7-9-b-9-|a-8-6---|5-7-5-3-|4-2-0---' },
  { name: 'Gumdrop Gallop', bpm: 172, root: 65, scale: [0,2,4,5,7,9,11], beats: 8, lead: 'square', arp: 0, bass: 1,
    drum: 'khshkhshkhshkkss', chords: '0044005403401540',
    mel: '4.424.7.|4.427-..|8.687.6.|4-3-1-..|4.424.7.|9.797-4-|5.797.5.|8-6-4-..|a-9-7-5-|9-7-4---|8.8.6.4.|7-4-2---|8.685.3.|9.795.7.|8.8.6.8.|7---7...' },
  { name: 'Maple Waltz', bpm: 138, root: 57, scale: [0,2,3,5,7,8,11], beats: 6, lead: 'flute', arp: 3, bass: 0,
    drum: 'k.h.h.k.h.hh', chords: '0340053420530340',
    mel: '4-5-4-|7-5-3-|6-4-3-|2---0-|4-7-9-|9-8-7-|5-7-5-|4-----|9-8-9-|b-9-7-|7-8-7-|5---3-|7-9-7-|5-7-5-|4-6-8-|7-----' },
  { name: 'Snowball Shuffle', bpm: 132, root: 67, scale: [0,2,4,5,7,9,11], beats: 8, lead: 'bell', arp: 3, bass: 2,
    drum: 'k.hhs.h.k.hks.hh', chords: '0203054005255340',
    mel: '7-4-2-4-|6-4-6---|7-9-7-4-|5---3---|4-7-9-b-|9-7-5---|8-6-4-6-|7---4---|9-b-9-7-|7-9-7-5-|6-8-6-4-|9---7---|7-5-7-9-|7-5-3-5-|8-4-6-8-|7---....' },
  { name: 'Dune Runner', bpm: 140, root: 62, scale: [0,1,4,5,7,8,10], beats: 8, lead: 'pulse', arp: 1, bass: 1,
    drum: 'k.hks.h.kkh.s.hh', chords: '0101001035103010',
    mel: '4-545-4-|3-212---|4-545-7-|8-7-5---|7-8-7-4-|5-4-2-4-|3-1-3-1-|0---..0-|7-787-5-|5-7-5---|8-7-8-a-|7---4---|5-7-9-7-|4-5-4-2-|3-5-3-1-|0---....' },
  { name: 'Neon Alley', bpm: 118, root: 60, scale: [0,2,3,5,7,9,10], beats: 8, lead: 'pulse', arp: 1, bass: 1,
    drum: 'k.hhs.hkkhh.s.hh', chords: '0033064003360640',
    mel: '..4.7-64|7---..4.|..5.7-5.|9-7-5---|7.7.9-7-|6-8-6-4-|8-6-4-6-|7---....|9-9-7-4-|7-4-2---|7-9-a-9-|7---5---|8-8-6-8-|9-7-9-b-|8-6-8-6-|7---....' },
  { name: 'Crystal Steps', bpm: 126, root: 64, scale: [0,2,4,6,7,9,11], beats: 8, lead: 'bell', arp: 3, bass: 3,
    drum: 'k...s..hk..hs...', chords: '0104014050150140',
    mel: '7-4-9-7-|8-5-3---|7-9-b-9-|8---6---|4-7-9-b-|a-8-5---|6-8-4-6-|7-------|9-7-c-9-|b-9-7---|9-7-5-7-|8-a-8-5-|7-5-9-7-|5-8-a-8-|8-6-4-6-|7-------' },
  { name: 'Magma March', bpm: 160, root: 57, scale: [0,2,3,5,7,8,10], beats: 8, lead: 'square', arp: 0, bass: 1,
    drum: 'k.kks.h.k.kks.hh', chords: '0056005635603564',
    mel: '7.7.4.7.|9-8-7-4-|9.9.7.5.|8-6-8---|7.7.4.7.|b-9-8-7-|9-a-9-7-|8-a-8-6-|c-a-c-a-|9-7-5---|8-a-8-6-|7-4-2---|a-9-a-c-|b-9-7-9-|a-8-6-8-|8---6---' },
  { name: 'Comet Carousel', bpm: 144, root: 65, scale: [0,2,4,5,7,9,11], beats: 8, lead: 'soft', arp: 1, bass: 2,
    drum: 'k.h.s.h.kkh.s.hh', chords: '0352035405243540',
    mel: '4---7---|a-9-7-5-|9---7-5-|6-4-2---|4---7-9-|c-a-9-7-|9-b-9-7-|8---6---|b---9-7-|9-7-5-7-|8-6-4-6-|8---6-4-|a-9-7-9-|9-7-9-b-|8-a-8-6-|7-------' },
  { name: 'Windmill Waltz', bpm: 150, root: 62, scale: [0,2,4,5,7,9,11], beats: 6, lead: 'flute', arp: 0, bass: 0,
    drum: 'k.h.h.k.hsh.', chords: '0045034005130450',
    mel: '4-7-9-|8-7---|6-8-6-|7-5---|4-7-4-|5-3-5-|6-4-6-|7-----|9-b-9-|7-9-7-|5-7-9-|8-5-3-|4-7-9-|b-8-6-|9-7-5-|7-----' },
  { name: 'Starfish Samba', bpm: 156, root: 60, scale: [0,2,4,5,7,9,11], beats: 8, lead: 'pulse', arp: 0, bass: 0,
    drum: 'k.hsh.skh.ksh.sh', chords: '0015001401530140',
    mel: '..4-7.7-|9.7-4---|..8-5.8-|9-8-7---|..4-7.7-|b.9-7---|8.a-8.5-|6-8-....|7.9.b.9.|7-4---7-|8.5.8.a.|9---7---|a.a.9.7.|8-5-3-5-|6.8.6.4.|7-----..' },
  { name: 'Taffy Twist', bpm: 166, root: 67, scale: [0,2,4,7,9], beats: 8, lead: 'square', arp: 3, bass: 2,
    drum: 'k.s.kks.k.s.kksh', chords: '0030003001300130',
    mel: '5.5.6-5-|4-2-5---|3-4-5-7-|6---5---|5.5.6-5-|7-9-8---|7-5-4-2-|5---....|a-9-7-9-|7-5-7---|6-8-6-5-|7---5---|3-5-6-8-|a---8---|7-6-4-2-|5---....' },
  { name: 'Owl O Clock', bpm: 104, root: 58, scale: [0,2,3,5,7,8,11], beats: 8, lead: 'soft', arp: 3, bass: 3,
    drum: 'k...s.h.k.k.s..h', chords: '0034005403540340',
    mel: '7---4-7-|9---7---|8-7-5-3-|6---4---|7-9-b-9-|7-5-4---|5-7-9-7-|8-6-4---|a---9-7-|5---7---|9-8-7-5-|6---8---|7-4-2-4-|5-3-5-7-|6-4-6-8-|7-------' },
  { name: 'Skating Stars', bpm: 122, root: 65, scale: [0,2,4,5,7,9,11], beats: 6, lead: 'bell', arp: 1, bass: 3,
    drum: 'k..s..k.hs.h', chords: '0530053403520340',
    mel: '7---9-|b---9-|a-9-7-|9-----|7---5-|3-5-7-|8-7-5-|6-----|9---b-|e---b-|c-b-9-|a-----|9-7-5-|8-5-3-|4-6-8-|7-----' },
  { name: 'Camel Train', bpm: 116, root: 57, scale: [0,1,4,5,7,8,11], beats: 8, lead: 'flute', arp: 0, bass: 0,
    drum: 'k.hhk.s.k.hhkks.', chords: '0010001030100350',
    mel: '4---5-4-|3-2-4---|5-8-7-5-|4-------|7---8-7-|5-4-2---|3-5-3-1-|0-------|7-8-9-8-|7-4-7---|8-9-b-9-|7-------|a-9-8-7-|8-5-3---|4-3-2-1-|0-------' },
  { name: 'Metro Bounce', bpm: 128, root: 57, scale: [0,2,3,5,7,9,10], beats: 8, lead: 'square', arp: 1, bass: 1,
    drum: 'khhhshhhkhkhshkh', chords: '0000333300556640',
    mel: '7.7.97..|4.4.7...|7.7.97.b|9---7...|a.a.97..|5.5.7...|a.9.7.5.|7---....|b.b.97..|7.9.b...|c-b-9-7-|9-8-5---|8.a.8.6.|a-c-a---|9-8-6-4-|7---....' },
  { name: 'Echo Grotto', bpm: 96, root: 61, scale: [0,2,3,5,7,8,10], beats: 8, lead: 'bell', arp: 1, bass: 3,
    drum: 'k.......s...k...', chords: '0505034006530640',
    mel: '7---..9-|b-9-7---|a---..9-|7-5-3---|4-7-9-7-|a---9---|8-6-4-6-|7-------|e---d-b-|9-b-d---|c---b-9-|a-9-7---|9-7-4-7-|8-a-d---|b-8-6-8-|7-------' },
  { name: 'Anvil Anthem', bpm: 146, root: 60, scale: [0,2,3,5,7,8,11], beats: 8, lead: 'pulse', arp: 3, bass: 1,
    drum: 'k.h.s.k.k.kks.ss', chords: '0340053403540340',
    mel: '4.4.7---|8-7-5---|6.6.8---|7-4-2---|7.7.9---|a-9-7-5-|8-7-6-8-|7---....|9.9.b-9-|a---7---|8.8.a-8-|9---7---|c-b-a-9-|8-7-5-7-|6-4-6-8-|7---....' },
  { name: 'Showdown Shuffle', bpm: 168, root: 55, scale: [0,1,3,5,7,8,10], beats: 8, lead: 'square', arp: 1, bass: 1,
    drum: 'k.hkshk.kkh.s.ss', chords: '0011001055660110',
    mel: '7.7.8.7.|4.7.9---|8.8.9.8.|5-8-a---|7.7.8.7.|b-9-7---|8-6-5-3-|4---4.4.|9.9.b.9.|7-9-c---|a.a.c.a.|8-a-d---|e-d-b-9-|8-a-8-5-|5-3-5-8-|7---....' },
  { name: 'Picnic Polka', bpm: 176, root: 60, scale: [0,2,4,5,7,9,11], beats: 8, lead: 'flute', arp: 0, bass: 0,
    drum: 'k.s.k.s.k.s.k.ss', chords: '0040004035404540',
    mel: '7.9.7.4.|2-4-7---|6.8.6.4.|8-6-4---|7.9.7.4.|9-b-9---|8.6.4.6.|7---7...|a.a.c.a.|9-7-5---|8.8.a.8.|9-7-4---|6-8-b-8-|9-c-9-7-|8-a-8-6-|7---7...' },
  { name: 'Jellyfish Jazz', bpm: 112, root: 63, scale: [0,2,4,5,7,9,10], beats: 8, lead: 'soft', arp: 0, bass: 2,
    drum: 'k.hhs.hhk.hhskh.', chords: '0303014015403140',
    mel: '..7-9-b-|a---9---|..7-9-7-|5-3-5---|4-7-.-9-|8---a-8-|6-4-.-6-|7-------|..b-9-7-|8---5---|9-7-.-5-|6-8-b---|a-9-7-5-|8-.-5-3-|4-6-8-6-|7---....' },
  { name: 'Marshmallow March', bpm: 120, root: 65, scale: [0,2,4,5,7,9,11], beats: 8, lead: 'pulse', arp: 3, bass: 0,
    drum: 'k.s.k.ssk.s.kkss', chords: '0340053403450340',
    mel: '4-4.4-7-|5-3---..|6-6.6-8-|7-4---..|7-7.7-9-|a-7---..|9-7-5-7-|8-6---..|7-9-b---|a-c-a---|8-6-8-b-|9-7---..|7-9-7-4-|5-7-a-7-|6-8-6-4-|7-----..' },
  { name: 'Foxglove Folk', bpm: 134, root: 62, scale: [0,2,3,5,7,9,10], beats: 6, lead: 'flute', arp: 3, bass: 0,
    drum: 'k.hs.hk.hsh.', chords: '0060006403640640',
    mel: '7-9-b-|9-7-4-|6-8-6-|4-----|7-9-b-|d-b-9-|8-6-4-|8-----|a-c-a-|9-7-5-|8-6-8-|b-----|9-b-9-|8-6-4-|6-4-6-|7-----' },
  { name: 'Aurora Drift', bpm: 92, root: 64, scale: [0,2,4,6,7,9,11], beats: 8, lead: 'soft', arp: 1, bass: 3,
    drum: 'k...h...s...h..h', chords: '0101045005140140',
    mel: '4-----7-|8---5---|7-----9-|a-8-5---|b---9-7-|8---6---|9---7-5-|7-------|b-----d-|c---9---|a---8-5-|8-------|7-9-b-9-|a-8-5---|6---8---|7-------' },
  { name: 'Scarab Scramble', bpm: 170, root: 59, scale: [0,1,4,5,7,8,10], beats: 8, lead: 'pulse', arp: 1, bass: 1,
    drum: 'k.hkk.s.kkh.s.sh', chords: '0101011006100610',
    mel: '7787.7.4|5-4-2---|8898.8.5|7-5-4---|7787.9.b|a-8-5---|8-7-5-4-|3-1-....|b.9.b.9.|7-9-7---|c-b-9-8-|8-a-8---|6.8.a.8.|b-9-7---|8-6-5-3-|4---7---' },
  { name: 'Rooftop Radio', bpm: 110, root: 58, scale: [0,2,4,5,7,9,11], beats: 8, lead: 'pulse', arp: 0, bass: 2,
    drum: 'k.h.s.hkh.khs.h.', chords: '0531053103510340',
    mel: '..9.9-7-|9-c-9---|..a.a-9-|8-5-....|..9.9-b-|c-9-7---|a-9-7-5-|8---....|b-9-7-9-|a---9-7-|9-7-5-7-|8-5---..|7-9-b-9-|a-7-5---|8-6-4-6-|7---....' },
  { name: 'Glowworm Glide', bpm: 130, root: 66, scale: [0,2,3,5,7,8,10], beats: 8, lead: 'bell', arp: 3, bass: 2,
    drum: 'k.h.h.s.k.hkh.s.', chords: '0534026005340640',
    mel: '9-7-4-7-|a-7-5---|9-7-3-5-|8-6-4---|7-9-b-9-|9-6-4---|8-a-d-a-|b-------|b-9-7-9-|c-a-9---|a-9-7-5-|8---b---|9-7-4-7-|8-a-8-6-|6-8-6-4-|7-------' },
  { name: 'Lantern Lava', bpm: 138, root: 62, scale: [0,2,3,5,7,8,11], beats: 8, lead: 'soft', arp: 1, bass: 1,
    drum: 'k.khs.h.kkh.s.hs', chords: '0044003403450340',
    mel: '4-7-9-7-|4-7-b---|8-6-4-6-|8-b-d---|b-9-7-9-|7-4-2---|5-7-a-7-|8---6---|9.9.b.9.|a-7-5-7-|8.8.b.8.|9-c-9---|b-9-7-4-|a-9-7-5-|8-6-4-6-|7---....' },
  { name: 'Grand Finale', bpm: 174, root: 57, scale: [0,2,3,5,7,8,11], beats: 8, lead: 'pulse', arp: 3, bass: 1,
    drum: 'kkh.s.k.k.kks.ss', chords: '0033445506344440',
    mel: '7-4-7-9-|b-9-7---|a-7-a-c-|e-c-a---|8-6-8-b-|d-b-8---|c-9-7-9-|c---a---|b-9-b-e-|d-b-a---|c-a-9-7-|b---8---|6-8-b-d-|d-b-8-6-|8-b-8-6-|7---....' },
];
SONGS.splice(8, 0, SONGS.splice(9, 1)[0]); // Magma March becomes the first boss theme
SONGS.forEach(s => { s.notes = s.mel.replace(/\|/g, ''); });

const Sound = {
  ac: null, song: -1, step: 0, next: 0, hurry: false, timer: 0,
  set: { mus: .6, sfx: .8, musOn: true, sfxOn: true },
  init() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume().catch(() => {}); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const ac = this.ac = new A();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.connect(ac.destination);
    this.mg = ac.createGain(); this.sg = ac.createGain(); this.mg.connect(comp); this.sg.connect(comp);
    const d = ac.createDelay(1), fb = ac.createGain(), dw = ac.createGain();
    d.delayTime.value = .21; fb.gain.value = .28; dw.gain.value = .22;
    this.echo = d; d.connect(fb); fb.connect(d); d.connect(dw); dw.connect(this.mg);
    const n = this.noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), ch = n.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    const N = 24, re = new Float32Array(N), im = new Float32Array(N);
    for (let k = 1; k < N; k++) im[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * .25);
    this.pulse = ac.createPeriodicWave(re, im);
    this.apply();
    this.timer = setInterval(() => this.tick(), 30);
  },
  apply() {
    if (!this.ac) return; const s = this.set, t = this.ac.currentTime;
    this.mg.gain.setTargetAtTime(s.musOn ? s.mus * .5 : 0, t, .03);
    this.sg.gain.setTargetAtTime(s.sfxOn ? s.sfx * .7 : 0, t, .02);
  },
  osc(type, f, t, d, v, out, f2, att = .005) {
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    if (type === 'pulse') o.setPeriodicWave(this.pulse); else o.type = type;
    o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); return g;
  },
  noise(t, d, v, freq, type, out, f2) {
    const s = this.ac.createBufferSource(), f = this.ac.createBiquadFilter(), g = this.ac.createGain();
    s.buffer = this.noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + d);
  },
  play(i) { if (this.song === i) return; this.song = i; this.step = 0; this.hurry = false; if (this.ac) this.next = this.ac.currentTime + .08; },
  stop() { this.song = -1; },
  deg(s, d, oct = 0) { const n = s.scale.length, o = Math.floor(d / n); return 440 * Math.pow(2, (s.root + s.scale[((d % n) + n) % n] + 12 * (o + oct) - 69) / 12); },
  tick() {
    const ac = this.ac; if (!ac || this.song < 0 || ac.state !== 'running') return;
    if (this.next < ac.currentTime - .3) this.next = ac.currentTime + .05;
    while (this.next < ac.currentTime + .14) { this.sched(this.next); this.next += 30 / (SONGS[this.song].bpm * (this.hurry ? 1.28 : 1)); this.step++; }
  },
  sched(t) {
    const s = SONGS[this.song], L = s.notes.length, i = this.step % L, B = s.beats, e = 30 / s.bpm;
    const inBar = i % B, bar = (i / B) | 0, ch = parseInt(s.chords[bar % s.chords.length], 36), out = this.mg, second = (this.step / L | 0) % 2;
    const c = s.notes[i];
    if (c !== '-' && c !== '.') {
      let n = 1; while (s.notes[i + n] === '-' && n < 8) n++;
      const f = this.deg(s, parseInt(c, 36)), d = e * n * .95;
      if (s.lead === 'bell') { this.osc('sine', f * 2, t, d + .3, .17, out).connect(this.echo); this.osc('sine', f * 6, t, .15, .04, out); }
      else if (s.lead === 'flute') { this.osc('triangle', f, t, d, .26, out, 0, .03).connect(this.echo); this.osc('sine', f * 2, t, d, .06, out, 0, .04); }
      else if (s.lead === 'soft') { this.osc('triangle', f, t, d, .24, out, 0, .012).connect(this.echo); this.osc('pulse', f, t, d * .6, .035, out); }
      else this.osc(s.lead, f, t, d, s.lead === 'pulse' ? .13 : .085, out).connect(this.echo);
      if (second) this.osc('triangle', this.deg(s, parseInt(c, 36) - 2), t, d * .8, .07, out);
    }
    if (s.arp === 0) { if (inBar % 2) [0, 2, 4].forEach(k => this.osc('square', this.deg(s, ch + k), t, .09, .022, out)); }
    else if (s.arp === 1) [0, 1].forEach(h => this.osc('pulse', this.deg(s, ch + [0, 2, 4, 7][(inBar * 2 + h) % 4]), t + h * e / 2, .1, .034, out));
    else this.osc('triangle', this.deg(s, ch + [0, 2, 4, 7, 4, 2][inBar % 6]), t, .2, .07, out);
    const bf = this.deg(s, ch, -2), b5 = this.deg(s, ch + 4, -2);
    if (s.bass === 0 && inBar % 2 === 0) this.osc('triangle', inBar % 4 ? b5 : bf, t, e * 1.6, .32, out);
    if (s.bass === 1) this.osc('triangle', inBar % 2 ? bf * 2 : bf, t, e * .8, .28, out);
    if (s.bass === 2 && inBar % 2 === 0) this.osc('triangle', this.deg(s, ch + [0, 2, 4, 5][inBar / 2 % 4], -2), t, e * 1.7, .32, out);
    if (s.bass === 3 && inBar % 4 === 0) this.osc('triangle', inBar ? b5 : bf, t, e * 3.6, .34, out);
    const dr = s.drum[this.step % s.drum.length];
    if (dr === 'k') this.osc('sine', 150, t, .14, .5, out, 42);
    if (dr === 's') { this.noise(t, .12, .2, 1800, 'bandpass', out); this.osc('triangle', 210, t, .08, .14, out, 120); }
    if (dr === 'h') this.noise(t, .035, .07, 8000, 'highpass', out);
  },
  fx(n, p = 0) {
    const ac = this.ac; if (!ac || !this.set.sfxOn || ac.state !== 'running') return;
    const t = ac.currentTime, o = this.sg, O = (...a) => this.osc(...a), N = (...a) => this.noise(...a);
    const run = (fs, d, type = 'pulse', v = .2) => fs.forEach((f, i) => O(type, f, t + i * d, d * 1.8, v, o));
    switch (n) {
      case 'shoot': O('sine', 320, t, .13, .35, o, 980); break;
      case 'mega': O('sine', 200, t, .3, .4, o, 1300); O('triangle', 400, t, .3, .2, o, 1900); break;
      case 'jump': O('pulse', 260, t, .15, .16, o, 620); break;
      case 'bounce': O('sine', 300 + p * 70, t, .2, .45, o, 820 + p * 130); break;
      case 'pop': O('sine', 900 + p * 90, t, .07, .4, o, 260); N(t, .06, .22, 3200, 'bandpass', o); break;
      case 'trap': O('triangle', 700, t, .18, .32, o, 240); O('sine', 1200, t + .06, .12, .18, o, 600); break;
      case 'kill': run([523, 659, 784, 1047].map(f => f * Math.pow(1.122, p)), .05, 'square', .12); break;
      case 'item': run([880, 1320], .06); break;
      case 'power': run([523, 659, 784, 1047, 1319], .065, 'pulse', .2); break;
      case 'letter': run([784, 988, 1175, 1568], .08, 'triangle', .35); break;
      case 'life': run([659, 784, 1319, 1047, 1175, 1568], .09); break;
      case 'die': run([740, 698, 622, 554, 466, 392, 311], .09, 'pulse', .22); break;
      case 'hurry': run([880, 660, 880, 660, 880, 660], .11, 'square', .15); break;
      case 'clear': run([523, 523, 659, 784, 659, 784, 1047], .1); run([262, 262, 330, 392, 330, 392, 523], .1, 'triangle', .25); break;
      case 'over': run([523, 494, 440, 392, 349, 330, 262], .2, 'triangle', .4); break;
      case 'win': run([523, 659, 784, 1047, 784, 1047, 1319, 1568], .13); break;
      case 'zap': N(t, .3, .4, 5000, 'bandpass', o, 700); O('sawtooth', 1400, t, .22, .14, o, 90); break;
      case 'water': N(t, .7, .3, 500, 'lowpass', o, 2200); break;
      case 'fire': N(t, .45, .35, 1400, 'lowpass', o, 200); break;
      case 'boom': N(t, .8, .7, 1400, 'lowpass', o, 60); O('sine', 130, t, .6, .6, o, 30); break;
      case 'hit': O('square', 220, t, .1, .2, o, 90); N(t, .06, .3, 1200, 'bandpass', o); break;
      case 'spit': O('triangle', 500, t, .14, .2, o, 180); break;
      case 'freeze': run([1568, 1319, 1175, 1047], .07, 'sine', .3); break;
      case 'hose': N(t, .12, .2, 2600, 'bandpass', o, 900); break;
      case 'pump': N(t, .09, .28, 700 + p * 260, 'bandpass', o, 1500 + p * 400); O('square', 150 + p * 70, t, .12, .2, o, 260 + p * 110); break;
      case 'burst': N(t, .3, .6, 2400, 'lowpass', o, 120); O('sine', 700, t, .22, .5, o, 60); run([784, 1047, 1319, 1568], .05, 'pulse', .18); break;
      case 'menu': O('triangle', 660, t, .07, .3, o, 880); break;
    }
  },
};
