// Friendly topics everyone knows; the level makes the puzzle.
// easy: 4-5 letters, medium: 5-6, hard: 7-8. Every word needs at least 4 different letters.
// Each language has words of its own: translations would not fit the lengths.
import de from './de.js';
import en from './en.js';
import es from './es.js';
import fr from './fr.js';
import hu from './hu.js';
import it from './it.js';

export const LEVELS = ['easy', 'medium', 'hard'];
export const CATEGORIES = ['mixed', ...Object.keys(en)];

function withMixed(topics) {
  const everyTopic = (level) => [...new Set(Object.values(topics).flatMap((topic) => topic[level]))];
  return { mixed: Object.fromEntries(LEVELS.map((level) => [level, everyTopic(level)])), ...topics };
}

export const WORDS = Object.fromEntries(
  Object.entries({ hu, en, es, de, fr, it }).map(([language, topics]) => [language, withMixed(topics)]),
);
