import { useEffect, useRef, useState } from 'react';
import { ANIMALS } from '../art/Animal.jsx';
import { ALPHABETS, keyFor } from '../game/alphabet.js';
import { describe, guess } from '../game/engine.js';
import { pickLine } from '../game/speech.js';
import { useText } from '../i18n/index.js';
import { vibrate } from '../native.js';
import { play, quietMusic } from '../sound/index.js';

const SPEECH_TIME = 1700;
const TAP_PAUSE = 400; // ms in which a hasty second tap would land on what has just appeared under the finger
const EATS_AFTER = 3800; // ms; the first bite in styles.css
const END_TIME = 2; // seconds the music stays behind the sound of the end

// A round with everything that reacts to it: the animal's mood and words, sounds, vibration, a real keyboard.
// speech: { line, stays }. A line that stays is shown until the next letter.
export function usePlay({ first, language, data, onEnd }) {
  const t = useText();
  const [round, setRound] = useState(first);
  const [roundNumber, setRoundNumber] = useState(1);
  const [missed, setMissed] = useState(0);
  const [upset, setUpset] = useState(false);
  const [speech, setSpeech] = useState(null);
  const lastLine = useRef(null);
  const changedAt = useRef(performance.now());
  const state = describe(round);

  // A short sad face after every wrong letter.
  useEffect(() => {
    if (missed === 0) return undefined;
    setUpset(true);
    const id = setTimeout(() => setUpset(false), 900);
    return () => clearTimeout(id);
  }, [missed]);

  useEffect(() => {
    if (!speech || speech.stays) return undefined;
    const id = setTimeout(() => setSpeech(null), SPEECH_TIME);
    return () => clearTimeout(id);
  }, [speech]);

  const won = state.status === 'won';
  useEffect(() => {
    if (!won) return undefined;
    const id = setTimeout(() => {
      quietMusic(END_TIME);
      play('eat');
    }, EATS_AFTER);
    return () => clearTimeout(id);
  }, [won, roundNumber]);

  const isHasty = () => performance.now() - changedAt.current < TAP_PAUSE;

  const tryLetter = (letter) => {
    const next = guess(round, letter);
    if (next === round) return;
    const after = describe(next);
    const correct = after.good > state.good;
    setRound(next);
    setMissed(correct ? 0 : missed + 1);
    if (correct) setUpset(false);
    const food = t.foods[ANIMALS[data.animal].food];
    const line = after.status === 'won' ? pickLine(t.ladderReady(food)) : pickLine(t.cheers(food), lastLine.current);
    lastLine.current = line;
    setSpeech(correct ? { line } : null);
    const event = after.status === 'playing' ? (correct ? 'good' : 'wrong') : after.status;
    if (data.vibration) vibrate(event);
    play(event, after.good);
    if (after.status === 'playing') return;
    changedAt.current = performance.now();
    quietMusic(END_TIME);
    onEnd(after);
  };

  const tapLetter = (letter) => !isHasty() && tryLetter(letter);

  const start = (next) => {
    changedAt.current = performance.now();
    setRound(next);
    setRoundNumber((n) => n + 1);
    setMissed(0);
    setUpset(false);
    setSpeech(null);
  };

  const onKey = useRef(null);
  useEffect(() => {
    onKey.current = (e) => {
      if (document.querySelector('dialog[open]')) return;
      const letter = keyFor(e.key, language);
      if (!e.ctrlKey && !e.metaKey && !e.altKey && ALPHABETS[language].includes(letter)) tryLetter(letter);
    };
  });
  useEffect(() => {
    const listener = (e) => onKey.current(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  const mood = state.status === 'won' || (speech && !speech.stays) ? 'happy' : state.status === 'lost' || upset ? 'sad' : 'idle';

  return { round, roundNumber, ...state, mood, speech, setSpeech, tapLetter, isHasty, start };
}
