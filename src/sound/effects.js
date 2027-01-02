import { bell, marimba, pitch, tone } from './instruments.js';

const SCALE = ['c5', 'd5', 'e5', 'g5', 'a5', 'c6', 'd6', 'e6'];

// Every sound: (ctx, out, at, detail) => void
export const EFFECTS = {
  // Each good letter sounds a step higher than the last.
  good(ctx, out, at, step = 1) {
    const i = Math.min(step, SCALE.length - 1);
    marimba(ctx, out, at, pitch(SCALE[i - 1] ?? SCALE[0]), 0.3);
    marimba(ctx, out, at + 0.09, pitch(SCALE[i]), 0.35);
  },
  // Soft and round: a miss is nothing to be scared of.
  wrong(ctx, out, at) {
    tone(ctx, out, at, { shape: 'triangle', frequency: 311, bend: [[0.16, 277]], loud: 0.3, rise: 0.015, length: 0.2 });
    tone(ctx, out, at + 0.17, { shape: 'triangle', frequency: 247, bend: [[0.3, 185]], loud: 0.32, rise: 0.015, length: 0.36 });
  },
  won(ctx, out, at) {
    ['c5', 'e5', 'g5', 'c6'].forEach((note, i) => marimba(ctx, out, at + i * 0.1, pitch(note), 0.3));
    [['g5', 0.5], ['c5', 0.7], ['e5', 0.7], ['g5', 0.7], ['c6', 0.7]].forEach(([note, wait]) => {
      tone(ctx, out, at + wait, { shape: 'triangle', frequency: pitch(note), loud: 0.13, rise: 0.02, length: wait === 0.5 ? 0.2 : 1.1 });
    });
    ['c6', 'e6', 'g6', 'c7', 'e7', 'g7'].forEach((note, i) => bell(ctx, out, at + 0.75 + i * 0.07, pitch(note), 0.09));
  },
  // An empty stomach: a few soft bubbles.
  hungry(ctx, out, at) {
    [[0.5, 150], [0.64, 190], [0.8, 165], [1.1, 140], [1.24, 205], [1.38, 170]].forEach(([wait, frequency]) => {
      tone(ctx, out, at + wait, { shape: 'sine', frequency, bend: [[0.09, frequency * 1.7]], loud: 0.4, rise: 0.015, length: 0.13 });
    });
  },
  idea(ctx, out, at) {
    ['g5', 'c6', 'e6', 'g6'].forEach((note, i) => bell(ctx, out, at + i * 0.09, pitch(note), 0.14));
  },
  lost(ctx, out, at) {
    ['g4', 'e4', 'c4'].forEach((note, i) => marimba(ctx, out, at + 0.15 + i * 0.22, pitch(note), 0.35));
  },
};
