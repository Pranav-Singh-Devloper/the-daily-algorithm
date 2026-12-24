/* Paper Plane Post sounds — all synthesized, like the rest of the paper.
   Tokens climb Raag Bhupali (S R G P D S'), so a good run plays a little melody. */

const SA = 523.25; // C5
const BHUPALI = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];
const KEY = "playMuted";

let ctx = null;
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch (e) {
    return false;
  }
})();

function ac() {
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

function tone(freq, { dur = 0.18, type = "sine", vol = 0.12, glide = 0, delay = 0 } = {}) {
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

function noise({ dur = 0.12, freq = 1200, q = 0.8, vol = 0.08, type = "bandpass", sweep = 1 } = {}) {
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

export const sfx = {
  flap: () => noise({ dur: 0.13, freq: 700, sweep: 2.6, vol: 0.07 }),
  token: (n) => {
    const r = BHUPALI[(n - 1) % BHUPALI.length];
    tone(SA * r, { dur: 0.22, type: "triangle", vol: 0.1 });
  },
  extra: () => {
    tone(SA * 2, { dur: 0.16, type: "triangle", vol: 0.08, delay: 0.12 });
    tone(SA * 2.5, { dur: 0.3, type: "triangle", vol: 0.08, delay: 0.24 });
  },
  feather: () => tone(SA * 1.5, { dur: 0.7, vol: 0.09, glide: 4 / 3 }),
  pop: () => noise({ dur: 0.1, freq: 400, vol: 0.12, type: "lowpass" }),
  crash: () => {
    noise({ dur: 0.35, freq: 900, sweep: 0.2, vol: 0.14, type: "lowpass" });
    tone(140, { dur: 0.3, vol: 0.18, glide: 0.4 });
  },
  isMuted: () => muted,
  setMuted: (m) => {
    muted = m;
    try {
      localStorage.setItem(KEY, m ? "1" : "0");
    } catch (e) {
      /* ignore */
    }
  },
};
