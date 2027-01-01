// What the animal says when asked for help. A clue fits a few words, so it narrows the
// search without giving the answer away.
import de from './de.js';
import en from './en.js';
import es from './es.js';
import fr from './fr.js';
import hu from './hu.js';
import it from './it.js';

export const HINTS = { hu, en, es, de, fr, it };

const byWord = Object.fromEntries(
  Object.entries(HINTS).map(([language, clues]) => [
    language,
    new Map(Object.entries(clues).flatMap(([clue, words]) => words.split(' ').map((word) => [word, clue]))),
  ]),
);

export const hintFor = (word, language) => byWord[language].get(word);
