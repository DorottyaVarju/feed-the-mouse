// Pure game rules: no DOM, no React.
import { keyFor } from './alphabet.js';
import { WORDS } from './words/index.js';

export const MISTAKE_LIMIT = { easy: 8, medium: 10, hard: 12 };

// The key that reveals each letter of a word.
export const keysOf = (word, language) => [...word].map((letter) => keyFor(letter, language));

// Where best times and played words are kept. English has no prefix: it was there first.
export const gameKeyFor = (language, category, level) => `${language === 'en' ? '' : `${language}-`}${category}-${level}`;

// seen: the words already played on this topic and level, oldest first.
// Nothing comes back until every word has had its turn.
export function pickWord(language, category, level, seen = [], random = Math.random) {
  const words = WORDS[language][category][level];
  const fresh = words.filter((word) => !seen.includes(word));
  const pool = fresh.length > 0 ? fresh : words.filter((word) => word !== seen.at(-1));
  return pool[Math.floor(random() * pool.length)];
}

// Adds a word to the seen list. A word that is already on it means a new lap has begun.
export function markSeen(seen, word) {
  if (seen.at(-1) === word) return seen;
  return seen.includes(word) ? [word] : [...seen, word];
}

export function newRound(language, category, level, seen, random) {
  const word = pickWord(language, category, level, seen, random);
  return {
    word,
    keys: keysOf(word, language),
    guessed: [],
    limit: MISTAKE_LIMIT[level],
  };
}

export function describe(round) {
  const good = round.guessed.filter((letter) => round.keys.includes(letter)).length;
  const wrong = round.guessed.length - good;
  const total = new Set(round.keys).size;
  const status = good === total ? 'won' : wrong >= round.limit ? 'lost' : 'playing';
  return { good, wrong, total, status, chancesLeft: round.limit - wrong };
}

export function guess(round, letter) {
  if (describe(round).status !== 'playing' || round.guessed.includes(letter)) return round;
  return { ...round, guessed: [...round.guessed, letter] };
}

// Adds a result to a top 10 list. rank is 0 when it did not make the list.
export function addBestTime(list, entry) {
  const sorted = [...list, entry].sort((a, b) => a.time - b.time).slice(0, 10);
  return { list: sorted, rank: sorted.indexOf(entry) + 1 };
}

export function formatTime(seconds) {
  const rest = String(seconds % 60).padStart(2, '0');
  return `${Math.floor(seconds / 60)}:${rest}`;
}
