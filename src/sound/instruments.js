// The building blocks of every sound. `out` is the audio node to play into, `at` is the start in seconds.
const QUIET = 0.0001;

const STEPS = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

// 'a4' -> 440
export const pitch = (note) => 440 * 2 ** ((STEPS[note[0]] - 9 + (Number(note[1]) - 4) * 12) / 12);

// A volume that rises to `loud`, then fades out over the rest of `length`.
function fade(ctx, out, at, { loud, rise = 0.005, length }) {
  const gain = ctx.createGain();
  gain.connect(out);
  gain.gain.setValueAtTime(QUIET, at);
  gain.gain.exponentialRampToValueAtTime(loud, at + rise);
  gain.gain.exponentialRampToValueAtTime(QUIET, at + length);
  return gain;
}

// bend: [[seconds from the start, frequency], ...]
export function tone(ctx, out, at, { shape = 'sine', frequency, bend = [], ...volume }) {
  const wave = ctx.createOscillator();
  wave.type = shape;
  wave.frequency.setValueAtTime(frequency, at);
  for (const [time, to] of bend) wave.frequency.exponentialRampToValueAtTime(to, at + time);
  wave.connect(fade(ctx, out, at, volume));
  wave.start(at);
  wave.stop(at + volume.length);
  return wave;
}

const noises = new WeakMap();

function noiseOf(ctx) {
  if (!noises.has(ctx)) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    noises.set(ctx, buffer);
  }
  return noises.get(ctx);
}

// A short breath of air around one frequency.
export function puff(ctx, out, at, { frequency, ...volume }) {
  const noise = ctx.createBufferSource();
  noise.buffer = noiseOf(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  noise.connect(filter).connect(fade(ctx, out, at, volume));
  noise.start(at);
  noise.stop(at + volume.length);
}

export function marimba(ctx, out, at, frequency, loud) {
  tone(ctx, out, at, { frequency, loud, length: 0.55 });
  tone(ctx, out, at, { frequency: frequency * 4, loud: loud * 0.25, length: 0.12 });
}

export function bell(ctx, out, at, frequency, loud) {
  tone(ctx, out, at, { frequency, loud, length: 1.1 });
  tone(ctx, out, at, { frequency: frequency * 2.76, loud: loud * 0.2, length: 0.35 });
}
