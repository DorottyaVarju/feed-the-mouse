import { bell, marimba, pitch, puff, tone } from './instruments.js';

// The tune, one line per bar: the chord, then eight steps of melody. A dot is silence.
const parse = (text) => text.trim().split('\n').map((line) => {
  const [chord, ...melody] = line.trim().split(/\s+/);
  return { chord, melody };
});

const VERSE = parse(`
  C  e5 . g5 . g5 a5 g5 .
  Am e5 . c5 . e5 . . .
  F  f5 . a5 . a5 g5 f5 .
  G  d5 . . . b4 . d5 .
  C  e5 . g5 . g5 a5 g5 .
  Am e5 . c5 . a4 . c5 .`);
const ASK = parse(`
  Dm d5 . f5 . e5 . d5 .
  G  g4 . b4 . d5 . . .`);
const ANSWER = parse(`
  G  f5 . d5 . b4 . d5 .
  C  c5 . e5 . c5 . . .`);
const MIDDLE = parse(`
  F  a5 . . f5 . a5 . .
  C  g5 . . e5 . . . .
  G  f5 . d5 . f5 . g5 .
  C  e5 . . . . . . .
  F  a5 . . f5 . a5 . .
  C  g5 . . e5 . c5 . .
  Dm d5 . e5 . f5 . . .
  G  g5 . . . d5 . . .`);

export const TUNE = [...VERSE, ...ASK, ...VERSE, ...ANSWER, ...MIDDLE, ...VERSE, ...ANSWER];

export const CHORDS = {
  C: ['c3', 'g4', 'c4', 'e4'],
  Am: ['a2', 'e4', 'a3', 'c4'],
  F: ['f2', 'a4', 'c4', 'f4'],
  G: ['g2', 'g4', 'b3', 'd4'],
  Dm: ['d3', 'a4', 'd4', 'f4'],
};

const STEP = 60 / 104 / 2;
const SWING = STEP * 0.16; // every second step comes a little late
const TAIL = 1.5; // the last notes ring on into the next turn
const RATE = 24000;

export const LENGTH = TUNE.length * 8 * STEP;

function playBar(ctx, out, start, { chord, melody }, sparkle) {
  const time = (step) => start + step * STEP + (step % 2 ? SWING : 0);
  const [root, ...strings] = CHORDS[chord];
  melody.forEach((note, step) => {
    if (note === '.') return;
    marimba(ctx, out, time(step), pitch(note), 0.3);
    if (sparkle) bell(ctx, out, time(step), pitch(note) * 2, 0.035);
  });
  [0, 4].forEach((step) => tone(ctx, out, time(step), { shape: 'triangle', frequency: pitch(root), loud: 0.3, rise: 0.01, length: 0.5 }));
  [2, 5, 6].forEach((step) => strings.forEach((note, i) => {
    tone(ctx, out, time(step) + i * 0.012, { shape: 'triangle', frequency: pitch(note), loud: 0.07, length: 0.28 });
  }));
  [1, 3, 5, 7].forEach((step) => puff(ctx, out, time(step), { frequency: 7000, loud: 0.05, rise: 0.01, length: 0.06 }));
}

const SPARKLING = TUNE.length - VERSE.length - ANSWER.length; // from here on, bells join in

// Plays the tune into memory once, so that looping it costs the phone almost nothing.
// Bars that come back are played only once, which makes this many times faster.
export async function renderMusic() {
  const loop = new AudioBuffer({ length: Math.round(LENGTH * RATE), sampleRate: RATE });
  const samples = loop.getChannelData(0);
  const played = new Map();
  for (const [i, bar] of TUNE.entries()) {
    const sparkle = i >= SPARKLING;
    const key = `${bar.chord} ${bar.melody} ${sparkle}`;
    if (!played.has(key)) {
      const ctx = new OfflineAudioContext(1, Math.ceil((8 * STEP + TAIL) * RATE), RATE);
      playBar(ctx, ctx.destination, 0, bar, sparkle);
      played.set(key, (await ctx.startRendering()).getChannelData(0));
    }
    const from = Math.round(i * 8 * STEP * RATE);
    played.get(key).forEach((sample, j) => { samples[(from + j) % samples.length] += sample; });
  }
  return loop;
}
