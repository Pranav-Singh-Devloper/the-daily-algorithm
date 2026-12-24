/* Arcade sounds, all synthesized: no audio files. One mute switch for every game
   (localStorage "playMuted").
   Everything runs through one small mixing desk: a master compressor, a shared reverb
   (a generated room) and a tempo echo, with optional stereo pan per sound. On top sit
   instruments (bells, drums, a formant "voice", crowds, slide whistle, brass) and the
   game sounds built from them. Each game also has an ambient bed (birdsong, town wind,
   festival crowd). Melodic sounds walk Raag Bhupali (S R G P D S'). */

export const SA = 523.25; // C5
export const BHUPALI = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];
const KEY = "playMuted";
const rnd = (a, b) => a + Math.random() * (b - a);
const clampPan = (p) => Math.max(-1, Math.min(1, p || 0));

let ctx = null;
let bus = null;
let noiseBuffer = null;
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch (e) {
    return false;
  }
})();

/* ---------- the mixing desk ---------- */
function impulse(c, secs, decay) {
  const len = Math.floor(c.sampleRate * secs);
  const b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return b;
}

function build(c) {
  const master = c.createGain();
  master.gain.value = 0.85;
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.knee.value = 14;
  comp.ratio.value = 5;
  comp.attack.value = 0.003;
  comp.release.value = 0.22;
  master.connect(comp);
  comp.connect(c.destination);
  // a warm room
  const conv = c.createConvolver();
  conv.buffer = impulse(c, 2.4, 2.8);
  const rev = c.createGain();
  rev.gain.value = 0.55;
  rev.connect(conv);
  conv.connect(master);
  // a soft tempo echo
  const echo = c.createGain();
  echo.gain.value = 0.5;
  const dl = c.createDelay(1.2);
  dl.delayTime.value = 0.24;
  const fb = c.createGain();
  fb.gain.value = 0.34;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2600;
  echo.connect(dl);
  dl.connect(lp);
  lp.connect(fb);
  fb.connect(dl);
  lp.connect(master);
  return { master, rev, echo };
}

export function ac() {
  if (muted) return null;
  try {
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
      bus = build(ctx);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  } catch (e) {
    return null;
  }
}

function route(c, node, o = {}) {
  let last = node;
  if (o.pan && c.createStereoPanner) {
    const p = c.createStereoPanner();
    p.pan.value = clampPan(o.pan);
    node.connect(p);
    last = p;
  }
  last.connect(bus.master);
  const rv = o.rev === undefined ? 0.12 : o.rev;
  if (rv) {
    const g = c.createGain();
    g.gain.value = rv;
    last.connect(g);
    g.connect(bus.rev);
  }
  if (o.echo) {
    const g = c.createGain();
    g.gain.value = o.echo;
    last.connect(g);
    g.connect(bus.echo);
  }
}

/* ---------- primitives ---------- */
export function tone(freq, o = {}) {
  const c = ac();
  if (!c) return;
  const { dur = 0.18, type = "sine", vol = 0.12, glide = 0, delay = 0, attack = 0.012, vib = 0, vibRate = 6, detune = 0 } = o;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (detune) osc.detune.value = detune;
  if (glide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq * glide), t + dur);
  if (vib) {
    const lfo = c.createOscillator();
    lfo.frequency.value = vibRate;
    const lg = c.createGain();
    lg.gain.value = freq * vib;
    lfo.connect(lg);
    lg.connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + dur + 0.1);
  }
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  let out = g;
  if (o.lp) {
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(o.lp, t);
    if (o.lpTo) f.frequency.exponentialRampToValueAtTime(o.lpTo, t + dur);
    g.connect(f);
    out = f;
  }
  route(c, out, o);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBuf(c) {
  if (noiseBuffer) return noiseBuffer;
  const len = Math.floor(c.sampleRate * 2);
  noiseBuffer = c.createBuffer(1, len, c.sampleRate);
  const d = noiseBuffer.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuffer;
}

export function noise(o = {}) {
  const c = ac();
  if (!c) return;
  const { dur = 0.12, freq = 1200, q = 0.8, vol = 0.08, type = "bandpass", sweep = 1, delay = 0, attack = 0.004, swell = false } = o;
  const t = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = noiseBuf(c);
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (sweep !== 1) f.frequency.exponentialRampToValueAtTime(Math.max(30, freq * sweep), t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  if (swell) {
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  } else {
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  src.connect(f);
  f.connect(g);
  route(c, g, o);
  src.start(t, Math.random() * 1.5);
  src.stop(t + dur + 0.05);
}

/* A little voice: a buzzy source through two moving formants ("hup", "oof", "ohh"). */
function vox(f0, o = {}) {
  const c = ac();
  if (!c) return;
  const { dur = 0.3, f0To = f0, F1 = 700, F2 = 1200, F1To = F1, F2To = F2, vol = 0.08, delay = 0, vib = 0 } = o;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, f0To), t + dur);
  if (vib) {
    const lfo = c.createOscillator();
    lfo.frequency.value = 5.5;
    const lg = c.createGain();
    lg.gain.value = f0 * vib;
    lfo.connect(lg);
    lg.connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + dur + 0.05);
  }
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.05, dur * 0.2));
  g.gain.setValueAtTime(vol, t + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  for (const [a, b, gain] of [
    [F1, F1To, 1],
    [F2, F2To, 0.6],
  ]) {
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 6;
    f.frequency.setValueAtTime(a, t);
    f.frequency.exponentialRampToValueAtTime(b, t + dur);
    const fg = c.createGain();
    fg.gain.value = gain;
    osc.connect(f);
    f.connect(fg);
    fg.connect(g);
  }
  route(c, g, o);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/* ---------- instruments ---------- */
// a small temple bell / santoor ping: inharmonic partials
const bellTone = (f, o = {}) => {
  const { vol = 0.07, dur = 0.9 } = o;
  [
    [1, 1],
    [2.01, 0.45],
    [2.76, 0.3],
    [5.4, 0.12],
  ].forEach(([m, a], i) => tone(f * m, { ...o, dur: dur / (1 + i * 0.5), vol: vol * a, type: "sine", attack: 0.004 }));
};
const kick = (o = {}) => tone(150, { dur: 0.32, vol: 0.32, glide: 0.28, attack: 0.002, rev: 0.05, ...o });
const snare = (o = {}) => {
  noise({ dur: 0.16, freq: 2200, type: "highpass", vol: 0.16, rev: 0.25, ...o });
  tone(200, { dur: 0.08, vol: 0.12, glide: 0.7, attack: 0.002, ...o });
};
const clap = (o = {}) => {
  for (const d of [0, 0.011, 0.022]) noise({ dur: 0.05, freq: 1500, q: 1.2, vol: 0.12, delay: (o.delay || 0) + d, rev: 0.3, pan: o.pan });
  noise({ dur: 0.22, freq: 1300, q: 1, vol: 0.06, delay: (o.delay || 0) + 0.03, rev: 0.4, pan: o.pan });
};
const cymbal = (o = {}) => noise({ dur: 1.4, freq: 6000, type: "highpass", vol: 0.08, rev: 0.4, ...o });
const whoosh = (o = {}) => noise({ dur: 0.45, freq: o.up ? 400 : 2600, sweep: o.up ? 7 : 0.18, q: 1.4, vol: 0.09, swell: true, rev: 0.2, ...o });
const boing = (f = 300, o = {}) => tone(f, { dur: 0.45, type: "triangle", vol: 0.1, glide: 2.2, vib: 0.18, vibRate: 22, ...o });
const slide = (f0, f1, o = {}) => tone(f0, { dur: 0.6, type: "sine", vol: 0.09, glide: f1 / f0, vib: 0.02, vibRate: 7, rev: 0.25, ...o });
const bubble = (o = {}) => tone(rnd(280, 420), { dur: 0.07, vol: 0.1, glide: 3, attack: 0.002, ...o });
const chirp = (o = {}) => {
  const base = rnd(2300, 3400);
  const m = Math.floor(rnd(2, 5));
  for (let i = 0; i < m; i++) tone(base * rnd(0.9, 1.1), { dur: 0.07, vol: o.vol || 0.025, glide: rnd(1.2, 1.5), delay: (o.delay || 0) + i * rnd(0.06, 0.1), rev: 0.35, pan: o.pan, attack: 0.004 });
};
// brass stab: detuned saws through an opening filter
const brass = (f, o = {}) => {
  for (const d of [-9, 0, 8]) tone(f, { dur: 0.32, type: "sawtooth", vol: (o.vol || 0.05) / 2, detune: d, lp: 600, lpTo: 2600, attack: 0.03, rev: 0.25, ...o });
};
const arp = (notes, o = {}) => notes.forEach((r, i) => bellTone(SA * r, { ...o, delay: (o.delay || 0) + i * (o.gap || 0.07) }));

function crowd(kind = "cheer", k = 1, o = {}) {
  const n = Math.round(4 + 5 * k);
  for (let i = 0; i < n; i++) {
    const d = (o.delay || 0) + rnd(0, 0.25);
    const f0 = rnd(170, 330);
    const pan = rnd(-0.8, 0.8);
    if (kind === "cheer") vox(f0, { dur: rnd(0.5, 0.9), f0To: f0 * rnd(1.25, 1.6), F1: 700, F2: 1150, F1To: 850, F2To: 1350, vol: 0.022 * k, delay: d, pan, rev: 0.45, vib: 0.03 });
    else if (kind === "aww") vox(f0 * 1.15, { dur: rnd(0.6, 0.9), f0To: f0 * 0.85, F1: 650, F2: 1050, F1To: 520, F2To: 900, vol: 0.02 * k, delay: d, pan, rev: 0.45 });
    else vox(f0, { dur: rnd(0.6, 1), f0To: f0 * 0.72, F1: 520, F2: 900, F1To: 420, F2To: 760, vol: 0.022 * k, delay: d, pan, rev: 0.45 }); // ohh / gasp
  }
  noise({ dur: 0.9, freq: 1000, q: 0.6, vol: 0.03 * k, swell: true, delay: o.delay || 0, rev: 0.4 });
}

function trombone(o = {}) {
  // wah, wah, wah, wahhh
  [
    [392, 0.34],
    [370, 0.34],
    [349, 0.34],
    [330, 1.1],
  ].reduce((t, [f, d], i) => {
    tone(f, { dur: d, type: "sawtooth", vol: 0.06, lp: 500, lpTo: i === 3 ? 380 : 1400, attack: 0.05, vib: i === 3 ? 0.03 : 0, vibRate: 6, delay: (o.delay || 0) + t, rev: 0.3 });
    return t + d * 0.92;
  }, 0);
}

function fanfare(o = {}) {
  const d0 = o.delay || 0;
  [1, 5 / 4, 3 / 2].forEach((r, i) => brass(SA * 0.5 * r, { delay: d0 + i * 0.11, vol: 0.06 }));
  [1, 5 / 4, 3 / 2, 2].forEach((r) => brass(SA * 0.5 * r, { delay: d0 + 0.36, dur: 0.7, vol: 0.05 }));
  kick({ delay: d0 });
  snare({ delay: d0 + 0.11 });
  snare({ delay: d0 + 0.22 });
  kick({ delay: d0 + 0.36 });
  cymbal({ delay: d0 + 0.36 });
  arp([2, 5 / 2, 3, 4], { delay: d0 + 0.4, gap: 0.06, vol: 0.05, echo: 0.3 });
}

// dhol: "dhin" (low, bent) and "dha" (slap)
const dhin = (o = {}) => {
  tone(95, { dur: 0.3, vol: 0.28, glide: 0.62, attack: 0.002, rev: 0.15, ...o });
  noise({ dur: 0.05, freq: 300, type: "lowpass", vol: 0.1, ...o });
};
const dha = (o = {}) => {
  tone(190, { dur: 0.12, vol: 0.16, glide: 0.8, attack: 0.002, rev: 0.2, ...o });
  noise({ dur: 0.07, freq: 2400, q: 1, vol: 0.12, ...o });
};

/* ---------- the bansuri (held) ---------- */
let fluteV = null;
function fluteStart(freq) {
  const c = ac();
  if (!c || fluteV) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(freq, t);
  const o2 = c.createOscillator(); // a breathy octave
  o2.type = "triangle";
  o2.frequency.setValueAtTime(freq * 2, t);
  const g2 = c.createGain();
  g2.gain.value = 0.12;
  const lfo = c.createOscillator();
  lfo.frequency.value = 5.4;
  const lfoG = c.createGain();
  lfoG.gain.value = freq * 0.012;
  lfo.connect(lfoG);
  lfoG.connect(o.frequency);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.075, t + 0.08);
  const len = Math.floor(c.sampleRate * 2);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const br = c.createBufferSource();
  br.buffer = buf;
  br.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = freq * 2;
  bp.Q.value = 2;
  const bg = c.createGain();
  bg.gain.value = 0.014;
  br.connect(bp);
  bp.connect(bg);
  bg.connect(g);
  o.connect(g);
  o2.connect(g2);
  g2.connect(g);
  route(c, g, { rev: 0.35, echo: 0.18 });
  o.start(t);
  o2.start(t);
  lfo.start(t);
  br.start(t);
  fluteV = { c, o, o2, g, lfo, br, bp, lfoG, freq };
}
function fluteSet(freq) {
  if (!fluteV || fluteV.freq === freq) return;
  const t = fluteV.c.currentTime;
  fluteV.o.frequency.setTargetAtTime(freq, t, 0.035); // meend: a soft glide
  fluteV.o2.frequency.setTargetAtTime(freq * 2, t, 0.035);
  fluteV.bp.frequency.setTargetAtTime(freq * 2, t, 0.05);
  fluteV.lfoG.gain.setTargetAtTime(freq * 0.012, t, 0.05);
  fluteV.freq = freq;
}
function fluteStop() {
  if (!fluteV) return;
  const { c, o, o2, g, lfo, br } = fluteV;
  const t = c.currentTime;
  g.gain.cancelScheduledValues(t);
  g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  [o, o2, lfo, br].forEach((n) => n.stop(t + 0.22));
  fluteV = null;
}

/* ---------- animal voices ---------- */
function moo(pitch = 1, pan = 0) {
  vox(310 * pitch, { dur: 0.6, f0To: 235 * pitch, F1: 480, F2: 900, F1To: 760, F2To: 1250, vol: 0.09, pan, rev: 0.25 });
}
const meh = (pan = 0) => vox(rnd(460, 540), { dur: 0.24, f0To: 380, F1: 700, F2: 1700, F1To: 600, F2To: 1400, vol: 0.07, pan, rev: 0.2 });
const caw = (pan = 0) => {
  for (const d of [0, 0.22]) {
    vox(rnd(640, 720), { dur: 0.18, f0To: 520, F1: 1100, F2: 1800, F1To: 900, F2To: 1500, vol: 0.09, delay: d, pan, rev: 0.3 });
    noise({ dur: 0.15, freq: 1500, q: 3, vol: 0.04, delay: d, pan });
  }
};
const bark = (pan = 0) => {
  for (const d of [0, 0.16]) vox(rnd(560, 660), { dur: 0.09, f0To: 820, F1: 1000, F2: 1900, F1To: 800, F2To: 1600, vol: 0.1, delay: d, pan, rev: 0.2 });
};

/* ---------- ambient beds ---------- */
const amb = { want: null, kind: null, nodes: [], timer: 0, dusk: 0 };
function bed(c, freq, q, vol, lfoRate) {
  const src = c.createBufferSource();
  src.buffer = noiseBuf(c);
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + 1.2);
  const lfo = c.createOscillator();
  lfo.frequency.value = lfoRate;
  const lg = c.createGain();
  lg.gain.value = vol * 0.6;
  lfo.connect(lg);
  lg.connect(g.gain);
  src.connect(f);
  f.connect(g);
  route(c, g, { rev: 0.2 });
  src.start();
  lfo.start();
  amb.nodes.push({ src, lfo, g, c });
}
function ambTick() {
  if (!amb.kind) return;
  const k = amb.kind;
  let next = 1;
  if (k === "meadow") {
    if (Math.random() < 1 - amb.dusk * 0.8) chirp({ pan: rnd(-0.9, 0.9), vol: 0.02 });
    if (amb.dusk > 0.35) {
      // crickets come out at dusk
      for (let i = 0; i < 6; i++) tone(4300, { dur: 0.03, vol: 0.012 * amb.dusk, delay: i * 0.05, pan: rnd(-0.6, 0.6), rev: 0.3, attack: 0.003 });
    }
    next = rnd(0.6, 2.2);
  } else if (k === "sky") {
    const r = Math.random();
    if (r < 0.35) chirp({ pan: rnd(-0.9, 0.9), vol: 0.015 });
    else if (r < 0.5) {
      const pan = rnd(-0.8, 0.8); // a cycle bell down the lane
      bellTone(1900, { vol: 0.02, pan, dur: 0.5, rev: 0.4 });
      bellTone(1900, { vol: 0.018, pan, delay: 0.12, dur: 0.5, rev: 0.4 });
    }
    else if (r < 0.6) vox(300, { dur: 0.35, f0To: 260, F1: 380, F2: 800, vol: 0.02, pan: rnd(-0.8, 0.8), rev: 0.4 }); // pigeon
    next = rnd(1.4, 4);
  } else if (k === "festival") {
    const r = Math.random();
    if (r < 0.45) vox(rnd(200, 320), { dur: rnd(0.4, 0.7), f0To: rnd(300, 420), F1: 750, F2: 1200, vol: 0.016, pan: rnd(-0.9, 0.9), rev: 0.5 });
    else if (r < 0.65) {
      // a distant dhol phrase
      [0, 0.18, 0.36, 0.45].forEach((d, i) => (i % 2 ? dha({ delay: d, vol: 0.05, pan: -0.5 }) : dhin({ delay: d, vol: 0.09, pan: -0.5 })));
    } else if (r < 0.75) tone(2100, { dur: 0.5, vol: 0.02, vib: 0.05, vibRate: 14, pan: rnd(-0.8, 0.8), rev: 0.4 }); // a whistle
    next = rnd(0.7, 2);
  }
  amb.timer = setTimeout(ambTick, next * 1000);
}
function ambStart(kind) {
  amb.want = kind;
  if (muted) return;
  if (amb.kind === kind) return;
  ambHalt();
  const c = ac();
  if (!c) return;
  amb.kind = kind;
  if (kind === "meadow") bed(c, 500, 0.5, 0.012, 0.13);
  else if (kind === "sky") bed(c, 750, 0.6, 0.016, 0.21);
  else if (kind === "festival") {
    bed(c, 620, 0.7, 0.02, 0.4);
    bed(c, 1400, 1.2, 0.008, 0.9);
  }
  amb.timer = setTimeout(ambTick, 600);
}
function ambHalt() {
  clearTimeout(amb.timer);
  for (const n of amb.nodes) {
    try {
      const t = n.c.currentTime;
      n.g.gain.cancelScheduledValues(t);
      n.g.gain.setValueAtTime(Math.max(0.0001, n.g.gain.value), t);
      n.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      n.src.stop(t + 0.45);
      n.lfo.stop(t + 0.45);
    } catch (e) {
      /* already stopped */
    }
  }
  amb.nodes = [];
  amb.kind = null;
}

/* ---------- the game sounds ---------- */
export const sfx = {
  flute: { start: fluteStart, set: fluteSet, stop: fluteStop },
  ambient: {
    start: ambStart,
    stop: () => {
      amb.want = null;
      ambHalt();
    },
    set: (dusk) => {
      amb.dusk = dusk;
    },
  },

  // ---- Paper Plane Post
  flap: () => {
    noise({ dur: 0.08, freq: rnd(800, 1100), q: 1.5, vol: 0.07, rev: 0.05 });
    noise({ dur: 0.09, freq: rnd(1500, 1900), q: 1.5, vol: 0.05, delay: 0.03, rev: 0.05 });
    whoosh({ up: true, dur: 0.22, vol: 0.05 });
  },
  pass: () => noise({ dur: 0.2, freq: 1800, sweep: 0.4, q: 2, vol: 0.025, swell: true, rev: 0.1 }),
  token: (n) => {
    const r = BHUPALI[(n - 1) % BHUPALI.length];
    bellTone(SA * r, { vol: 0.09, echo: 0.25, rev: 0.25 });
    tone(SA * 4 * r, { dur: 0.12, vol: 0.015, delay: 0.03 });
    if (n % 5 === 0) clap();
  },
  extra: () => {
    arp([2, 5 / 2, 3, 4, 5], { gap: 0.06, vol: 0.06, echo: 0.3 });
    brass(SA * 0.5, { delay: 0.05, vol: 0.05 });
    brass(SA * 0.75, { delay: 0.18, vol: 0.05, dur: 0.5 });
    crowd("cheer", 0.5, { delay: 0.1 });
  },
  level: () => {
    whoosh({ up: true, dur: 0.6, vol: 0.1 });
    fanfare({ delay: 0.15 });
    crowd("cheer", 0.8, { delay: 0.5 });
  },
  feather: () => {
    slide(SA, SA * 3, { dur: 0.7, vol: 0.06, echo: 0.3 });
    arp([1, 5 / 4, 3 / 2, 2, 5 / 2, 3, 4], { gap: 0.05, vol: 0.05, echo: 0.3, rev: 0.4 });
    noise({ dur: 1, freq: 6000, type: "highpass", vol: 0.03, swell: true, rev: 0.5 });
  },
  pop: () => {
    bubble({ vol: 0.14 });
    boing(220, { dur: 0.3, vol: 0.08 });
    noise({ dur: 0.1, freq: 400, vol: 0.12, type: "lowpass" });
  },
  crash: () => {
    noise({ dur: 0.35, freq: 1800, q: 0.7, vol: 0.18 }); // crumple
    noise({ dur: 0.5, freq: 600, sweep: 0.3, type: "lowpass", vol: 0.14 });
    kick({ vol: 0.3 });
    boing(260, { delay: 0.08 });
    slide(1400, 300, { delay: 0.15, dur: 0.8 });
    chirp({ delay: 0.6, vol: 0.03 }); // dizzy birdies
    chirp({ delay: 0.8, vol: 0.03 });
  },
  lose: () => trombone({ delay: 0.2 }),
  win: () => {
    fanfare();
    crowd("cheer", 1, { delay: 0.3 });
    [0.9, 1.08, 1.26, 1.35].forEach((d, i) => (i % 2 ? dha({ delay: d }) : dhin({ delay: d })));
  },

  // ---- Lost & Found
  moo: (pitch = 1, pan = 0) => moo(pitch, pan),
  meh: (pan = 0) => meh(pan),
  bell: (pan = 0) => {
    bellTone(1568, { vol: 0.06, pan, echo: 0.2 });
    bellTone(1568, { vol: 0.035, pan, delay: 0.16 });
  },
  home: (chain = 1, pan = 0) => {
    moo(rnd(0.95, 1.2), pan);
    bellTone(1568, { vol: 0.06, pan, echo: 0.25, delay: 0.05 });
    arp([1, 5 / 4, 3 / 2, 2].slice(0, 2 + Math.min(2, chain)).map((r) => r * (1 + 0.125 * (chain - 1))), { gap: 0.06, vol: 0.05, delay: 0.1, pan });
    crowd("aww", 0.35 + 0.15 * Math.min(3, chain), { delay: 0.25 });
    if (chain > 1) {
      clap({ delay: 0.15 });
      clap({ delay: 0.3 });
    }
  },
  wake: (pan = 0) => {
    vox(260, { dur: 0.55, f0To: 420, F1: 500, F2: 900, F1To: 800, F2To: 1300, vol: 0.05, pan }); // a yawn
    bellTone(SA * 2, { vol: 0.05, delay: 0.45, pan });
  },
  munch: (pan = 0) => {
    for (let i = 0; i < 4; i++) noise({ dur: 0.05, freq: rnd(2000, 3200), q: 1.4, vol: 0.09, delay: i * 0.09, pan });
    vox(220, { dur: 0.2, f0To: 180, F1: 400, F2: 800, vol: 0.04, delay: 0.1, pan });
    arp([3 / 2, 2], { gap: 0.08, vol: 0.05, delay: 0.3, pan });
  },
  bonus: () => arp([2, 5 / 2, 3], { gap: 0.05, vol: 0.05, echo: 0.3 }),
  caw: (pan = 0) => caw(pan),
  swoop: (pan = 0) => whoosh({ dur: 0.5, vol: 0.06, pan }),
  shoo: (pan = 0) => {
    whoosh({ up: true, dur: 0.35, vol: 0.07, pan });
    for (let i = 0; i < 3; i++) noise({ dur: 0.04, freq: 1500, q: 2, vol: 0.05, delay: 0.05 + i * 0.06, pan }); // flapping off
  },
  bark: (pan = 0) => bark(pan),
  pupNap: (pan = 0) => {
    vox(700, { dur: 0.35, f0To: 900, F1: 900, F2: 1800, vol: 0.05, pan }); // a happy whine
    arp([5 / 3, 5 / 4, 1], { gap: 0.12, vol: 0.04, delay: 0.3, pan });
  },
  splash: (pan = 0) => {
    noise({ dur: 0.35, freq: 2600, sweep: 0.2, type: "lowpass", vol: 0.1, pan });
    for (let i = 0; i < 3; i++) bubble({ delay: 0.05 + i * rnd(0.04, 0.08), vol: 0.06, pan });
  },
  tick: (urgent) => {
    tone(urgent ? 2000 : 1500, { dur: 0.04, vol: 0.06, attack: 0.002, rev: 0.05 });
    noise({ dur: 0.02, freq: 4000, q: 2, vol: 0.04 });
  },
  rumble: (pan = 0) => {
    noise({ dur: 1.4, freq: 120, type: "lowpass", q: 0.7, vol: 0.12, swell: true, pan, rev: 0.4 });
  },
  thunder: (pan = 0) => {
    noise({ dur: 0.18, freq: 3000, type: "highpass", vol: 0.22, pan, rev: 0.5 }); // the crack
    kick({ vol: 0.35, pan });
    noise({ dur: 2.6, freq: 260, sweep: 0.35, type: "lowpass", q: 0.6, vol: 0.3, delay: 0.05, pan, rev: 0.6 });
    noise({ dur: 2.2, freq: 140, type: "lowpass", vol: 0.18, delay: 0.5, swell: true, rev: 0.6 });
    noise({ dur: 3, freq: 5000, type: "highpass", vol: 0.03, delay: 0.2, swell: true, rev: 0.3 }); // the rain hiss
  },
  scare: (pan = 0) => {
    meh(pan);
    tone(1200, { dur: 0.15, vol: 0.04, glide: 1.5, pan, type: "square", lp: 2500 });
  },

  // ---- Matki Phod
  hup: () => {
    vox(300, { dur: 0.14, f0To: 420, F1: 600, F2: 1500, F1To: 800, F2To: 1800, vol: 0.06 });
    boing(330, { dur: 0.25, vol: 0.05 });
  },
  fall: () => noise({ dur: 0.45, freq: 900, sweep: 2.6, q: 2, vol: 0.05, swell: true, rev: 0.1 }),
  thud: (pan = 0) => {
    kick({ vol: 0.22, pan });
    noise({ dur: 0.08, freq: 500, vol: 0.07, type: "lowpass", pan });
    vox(220, { dur: 0.16, f0To: 150, F1: 500, F2: 900, F1To: 400, F2To: 700, vol: 0.05, pan }); // "oof"
  },
  perfect: (n) => {
    const r = BHUPALI[(n - 1) % BHUPALI.length];
    kick({ vol: 0.2 });
    bellTone(SA * r, { vol: 0.09, echo: 0.3, rev: 0.3 });
    bellTone(SA * 2 * r, { vol: 0.04, delay: 0.06 });
    clap({ delay: 0.02 });
    if (n >= 2) crowd("cheer", Math.min(1, 0.25 + n * 0.12), { delay: 0.1 });
  },
  oops: () => {
    slide(1300, 260, { dur: 0.7 });
    crowd("ohh", 0.6, { delay: 0.1 });
  },
  creak: () => {
    tone(150, { dur: 0.45, type: "sawtooth", vol: 0.03, glide: 0.75, vib: 0.08, vibRate: 30, lp: 900 });
    tone(230, { dur: 0.35, type: "sawtooth", vol: 0.02, glide: 1.2, vib: 0.1, vibRate: 24, lp: 1200, delay: 0.2 });
  },
  gasp: () => crowd("ohh", 1),
  topple: () => {
    slide(1600, 200, { dur: 1.2, vol: 0.08 });
    tone(70, { dur: 1.2, vol: 0.12, glide: 0.6, type: "sawtooth", lp: 200 }); // rumble
    crowd("ohh", 1, { delay: 0.1 });
  },
  bump: (pan = 0) => {
    kick({ vol: 0.16, pan });
    boing(rnd(180, 260), { dur: 0.3, vol: 0.06, pan });
  },
  clay: () => {
    noise({ dur: 0.12, freq: 3200, q: 2, vol: 0.2 }); // crack
    kick({ vol: 0.28 });
    for (let i = 0; i < 10; i++) tone(rnd(2500, 6000), { dur: 0.06, vol: 0.03, delay: 0.03 + i * rnd(0.015, 0.035), attack: 0.002, pan: rnd(-0.8, 0.8) }); // shards
    noise({ dur: 0.45, freq: 1800, sweep: 0.25, type: "lowpass", vol: 0.1, delay: 0.08 }); // makhan splat
    cymbal({ delay: 0.05 });
    arp([1, 5 / 4, 3 / 2, 2, 5 / 2], { gap: 0.07, vol: 0.06, delay: 0.1, echo: 0.3 });
    crowd("cheer", 1.2, { delay: 0.1 });
  },
  dhol: () => {
    // dhin dha dhin dha · dhin dhin dha — then a tasha flourish
    const pat = [
      [0.2, "dhin"],
      [0.38, "dha"],
      [0.56, "dhin"],
      [0.74, "dha"],
      [0.92, "dhin"],
      [1.01, "dhin"],
      [1.19, "dha"],
    ];
    for (const [d, k] of pat) (k === "dhin" ? dhin : dha)({ delay: d });
    for (let i = 0; i < 8; i++) snare({ delay: 1.3 + i * 0.045, vol: 0.06 + i * 0.01 });
    cymbal({ delay: 1.66 });
    dhin({ delay: 1.66 });
  },

  isMuted: () => muted,
  setMuted: (m) => {
    muted = m;
    if (m) {
      fluteStop();
      ambHalt();
    } else if (amb.want) ambStart(amb.want);
    try {
      localStorage.setItem(KEY, m ? "1" : "0");
    } catch (e) {
      /* ignore */
    }
  },
};
