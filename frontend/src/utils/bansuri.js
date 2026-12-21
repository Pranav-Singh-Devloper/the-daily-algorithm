// A short bansuri phrase in Raag Bhupali (S R G P D), synthesised with WebAudio,
// like every other sound in this paper. One continuous breath: notes glide into
// each other (meend), vibrato blooms on held notes, a soft Sa–Pa drone sits under it.
// The ambient jazz, if playing, ducks while the flute speaks.
import { getAudio, fadeTo, isOn, AMBIENT_VOLUME } from "@/utils/ambient";

const SA = 329.63; // E4: a medium E bansuri
const R = { "D.": 5 / 6, S: 1, R: 9 / 8, G: 5 / 4, P: 3 / 2, D: 5 / 3, "S'": 2 };

// Bhupali pakad, then a resolving line. [swara, beats]
const PHRASE = [
  ["G", 1], ["R", 0.5], ["S", 1], ["D.", 0.75], ["S", 0.5], ["R", 0.5], ["G", 1.6],
  ["P", 0.5], ["G", 0.6], ["D", 1.1], ["P", 0.5], ["G", 0.5], ["R", 0.5], ["S", 2.4],
];
const BEAT = 0.42;

let playing = false;

function reverb(ctx, seconds = 2.4) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  const c = ctx.createConvolver();
  c.buffer = buf;
  return c;
}

export function isBansuriPlaying() {
  return playing;
}

export function playBansuri() {
  if (playing) return 0;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return 0;
  let ctx;
  try {
    ctx = new Ctx();
  } catch {
    return 0;
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  playing = true;

  const t0 = ctx.currentTime + 0.08;
  const total = PHRASE.reduce((s, [, b]) => s + b, 0) * BEAT;
  const end = t0 + total;

  // Duck the jazz under the flute
  const jazz = getAudio();
  const jazzOn = jazz && !jazz.paused && jazz.volume > 0.01;
  if (jazzOn) fadeTo(0.03, 600);

  const out = ctx.createGain();
  out.gain.value = 0.22;
  const wet = ctx.createGain();
  wet.gain.value = 0.35;
  const verb = reverb(ctx);
  out.connect(ctx.destination);
  out.connect(verb);
  verb.connect(wet);
  wet.connect(ctx.destination);

  // Breath envelope shared by tone and air
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(1, t0 + 0.18);
  env.connect(out);

  // Tone: fundamental + soft 2nd and 3rd partials
  const partials = [
    [1, 1],
    [2, 0.09],
    [3, 0.025],
  ].map(([mult, level]) => {
    const o = ctx.createOscillator();
    o.type = "sine";
    const g = ctx.createGain();
    g.gain.value = level;
    o.connect(g);
    g.connect(env);
    return { o, mult };
  });

  // Vibrato: 5.3 Hz, fades in on each held note
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 5.3;
  const vib = ctx.createGain();
  vib.gain.value = 0;
  lfo.connect(vib);
  partials.forEach(({ o, mult }) => {
    const depth = ctx.createGain();
    depth.gain.value = mult;
    vib.connect(depth);
    depth.connect(o.frequency);
  });

  // Air: band-passed noise riding the same envelope
  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuf;
  noise.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 1.4;
  const air = ctx.createGain();
  air.gain.value = 0.045;
  noise.connect(band);
  band.connect(air);
  air.connect(env);

  // Schedule the phrase
  let t = t0;
  PHRASE.forEach(([swara, beats], i) => {
    const f = SA * R[swara];
    const dur = beats * BEAT;
    partials.forEach(({ o, mult }) => {
      if (i === 0) o.frequency.setValueAtTime(f * mult, t);
      else o.frequency.setTargetAtTime(f * mult, t, 0.035); // meend
    });
    band.frequency.setTargetAtTime(f * 2, t, 0.05);
    // light tonguing between notes
    if (i > 0) {
      env.gain.setTargetAtTime(0.72, t - 0.03, 0.015);
      env.gain.setTargetAtTime(1, t + 0.02, 0.03);
    }
    // vibrato only on notes long enough to breathe
    vib.gain.setTargetAtTime(0, t, 0.02);
    if (dur > 0.5) vib.gain.setTargetAtTime(f * 0.007, t + 0.22, 0.12);
    t += dur;
  });
  env.gain.setTargetAtTime(0.0001, end - 0.5, 0.35);

  // Drone: Sa and low Pa, like a distant tanpura
  const droneGain = ctx.createGain();
  droneGain.gain.setValueAtTime(0.0001, t0);
  droneGain.gain.exponentialRampToValueAtTime(0.05, t0 + 1.2);
  droneGain.gain.setTargetAtTime(0.0001, end - 0.3, 0.5);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 900;
  droneGain.connect(lp);
  lp.connect(out);
  const drones = [SA / 2, (SA * 3) / 4, SA].map((f, i) => {
    const o = ctx.createOscillator();
    o.type = i === 2 ? "sine" : "triangle";
    o.frequency.value = f;
    o.detune.value = i === 1 ? -3 : 2;
    const g = ctx.createGain();
    g.gain.value = i === 2 ? 0.25 : 0.6;
    o.connect(g);
    g.connect(droneGain);
    return o;
  });

  const stopAt = end + 1.6;
  [...partials.map((p) => p.o), lfo, noise, ...drones].forEach((n) => {
    n.start(t0);
    n.stop(stopAt);
  });

  const ms = (stopAt - ctx.currentTime) * 1000;
  setTimeout(() => {
    playing = false;
    if (jazzOn && isOn()) fadeTo(AMBIENT_VOLUME, 1400);
    ctx.close().catch(() => {});
  }, ms + 200);
  return ms;
}
