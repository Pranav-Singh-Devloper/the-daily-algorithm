/* Arcade sounds, all synthesized like the rest of the paper. One mute switch for every
   game (localStorage "playMuted"). Tokens and the flute walk Raag Bhupali
   (S R G P D S'), so play turns into a little melody. */

export const SA = 523.25; // C5
export const BHUPALI = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];
const KEY = "playMuted";

let ctx = null;
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch (e) {
    return false;
  }
})();

export function ac() {
  if (muted) return null;
  try {
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  } catch (e) {
    return null;
  }
}

export function tone(freq, { dur = 0.18, type = "sine", vol = 0.12, glide = 0, delay = 0 } = {}) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (glide) o.frequency.exponentialRampToValueAtTime(freq * glide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function noise({ dur = 0.12, freq = 1200, q = 0.8, vol = 0.08, type = "bandpass", sweep = 1 } = {}) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (sweep !== 1) f.frequency.exponentialRampToValueAtTime(freq * sweep, t + dur);
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f);
  f.connect(g);
  g.connect(c.destination);
  src.start(t);
}

const chime = (notes, gap = 0.1, vol = 0.08) =>
  notes.forEach((r, i) => tone(SA * r, { dur: 0.28, type: "triangle", vol, delay: i * gap }));

/* A held bansuri voice: start on press, glide between Bhupali notes, fade on release. */
let fluteV = null;
function fluteStart(freq) {
  const c = ac();
  if (!c || fluteV) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(freq, t);
  const lfo = c.createOscillator();
  lfo.frequency.value = 5.4;
  const lfoG = c.createGain();
  lfoG.gain.value = freq * 0.012;
  lfo.connect(lfoG);
  lfoG.connect(o.frequency);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.075, t + 0.08);
  // breath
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
  bg.gain.value = 0.012;
  br.connect(bp);
  bp.connect(bg);
  bg.connect(g);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  lfo.start(t);
  br.start(t);
  fluteV = { c, o, g, lfo, br, bp, lfoG, freq };
}
function fluteSet(freq) {
  if (!fluteV || fluteV.freq === freq) return;
  const t = fluteV.c.currentTime;
  fluteV.o.frequency.setTargetAtTime(freq, t, 0.035); // meend: a soft glide
  fluteV.bp.frequency.setTargetAtTime(freq * 2, t, 0.05);
  fluteV.lfoG.gain.setTargetAtTime(freq * 0.012, t, 0.05);
  fluteV.freq = freq;
}
function fluteStop() {
  if (!fluteV) return;
  const { c, o, g, lfo, br } = fluteV;
  const t = c.currentTime;
  g.gain.cancelScheduledValues(t);
  g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  [o, lfo, br].forEach((n) => n.stop(t + 0.22));
  fluteV = null;
}

/* A small calf "mmeh": a buzzy voice through a moving vowel filter. */
function moo(pitch = 1) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(310 * pitch, t);
  o.frequency.exponentialRampToValueAtTime(240 * pitch, t + 0.5);
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.Q.value = 7;
  f.frequency.setValueAtTime(500, t);
  f.frequency.exponentialRampToValueAtTime(1300, t + 0.16);
  f.frequency.exponentialRampToValueAtTime(650, t + 0.55);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.07, t + 0.06);
  g.gain.setValueAtTime(0.07, t + 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
  o.connect(f);
  f.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t + 0.65);
}

export const sfx = {
  flute: { start: fluteStart, set: fluteSet, stop: fluteStop },
  moo,
  bell: () => {
    tone(1568, { dur: 0.55, type: "triangle", vol: 0.05, delay: 0.05 });
    tone(2349, { dur: 0.4, type: "sine", vol: 0.03, delay: 0.05 });
  },
  wake: () => tone(SA * 2, { dur: 0.12, type: "triangle", vol: 0.07, glide: 1.5 }),
  flap: () => noise({ dur: 0.13, freq: 700, sweep: 2.6, vol: 0.07 }),
  token: (n) => tone(SA * BHUPALI[(n - 1) % BHUPALI.length], { dur: 0.22, type: "triangle", vol: 0.1 }),
  extra: () => chime([2, 5 / 2], 0.12),
  level: () => chime([1, 5 / 4, 3 / 2, 2], 0.09, 0.09),
  feather: () => tone(SA * 1.5, { dur: 0.7, vol: 0.09, glide: 4 / 3 }),
  pop: () => noise({ dur: 0.1, freq: 400, vol: 0.12, type: "lowpass" }),
  crash: () => {
    noise({ dur: 0.35, freq: 900, sweep: 0.2, vol: 0.14, type: "lowpass" });
    tone(140, { dur: 0.3, vol: 0.18, glide: 0.4 });
  },
  win: () => chime([1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2], 0.11, 0.09),
  lose: () => chime([3 / 2, 5 / 4, 9 / 8, 1], 0.16, 0.07),
  // Matki Phod
  hup: () => tone(420, { dur: 0.1, type: "triangle", vol: 0.05, glide: 1.4 }),
  thud: () => {
    tone(120, { dur: 0.14, vol: 0.14, glide: 0.6 });
    noise({ dur: 0.08, freq: 500, vol: 0.06, type: "lowpass" });
  },
  perfect: (n) => {
    tone(SA * BHUPALI[(n - 1) % BHUPALI.length], { dur: 0.24, type: "triangle", vol: 0.1 });
    tone(SA * 2 * BHUPALI[(n - 1) % BHUPALI.length], { dur: 0.16, vol: 0.03, delay: 0.04 });
    tone(110, { dur: 0.1, vol: 0.1, glide: 0.7 });
  },
  oops: () => {
    tone(640, { dur: 0.38, type: "triangle", vol: 0.06, glide: 0.45 });
    noise({ dur: 0.35, freq: 1500, sweep: 0.25, vol: 0.05 });
  },
  creak: () => tone(190, { dur: 0.3, type: "sawtooth", vol: 0.025, glide: 0.8 }),
  clay: () => {
    noise({ dur: 0.22, freq: 2400, q: 1.4, vol: 0.18 });
    noise({ dur: 0.32, freq: 320, vol: 0.12, type: "lowpass" });
    tone(95, { dur: 0.25, vol: 0.16, glide: 0.5 });
    chime([1, 5 / 4, 3 / 2, 2, 5 / 2], 0.09, 0.08);
  },
  dhol: () =>
    [0.25, 0.43, 0.61, 0.7].forEach((d, i) => tone(i === 3 ? 140 : 82, { dur: 0.16, vol: 0.16, glide: 0.55, delay: d })),
  isMuted: () => muted,
  setMuted: (m) => {
    muted = m;
    if (m) fluteStop();
    try {
      localStorage.setItem(KEY, m ? "1" : "0");
    } catch (e) {
      /* ignore */
    }
  },
};
