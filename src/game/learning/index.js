// Which word comes next, and what the child already knows. No DOM, no React.
// Progress in one language: { turn, words: { [id]: { box, day, turn, known } } }
// A word is known when it was guessed on two different days with nothing missed in between, and stays known.
import { keysOf } from '../engine.js';
import { outfitFor } from '../season.js';

const NO_PROGRESS = { turn: 0, words: {} };

const CHANCES = 8;
const MISTAKES_FORGIVEN = 3; // more wrong letters than this, and the word comes back soon
const RETRY_AFTER = 4; // rounds
const REST_DAYS = [1, 3, 7, 21]; // a known word returns after a longer rest each time
const NEW_AT_ONCE = 5; // new words come from the easiest few
const NEW_EVERY = 3; // rounds; otherwise the words to repeat would leave no room for new ones

export const today = (date = new Date()) => Math.floor((date - date.getTimezoneOffset() * 60000) / 86400000);

// The language to learn is never the one the child speaks.
export const learnedLanguage = ({ language, learned }) => (learned !== language ? learned : language === 'en' ? 'es' : 'en');

// A new mother tongue keeps the language being learned. If they would be the same, the two change places.
export function speakInstead(chosen, language) {
  const learned = learnedLanguage(chosen);
  return { language, learned: learned === language ? chosen.language : learned };
}

export const progressIn = (data, language) => data.progress[language] ?? NO_PROGRESS;

// avoid: ids not to ask now, the latest last. When nothing else is left, only the latest is avoided.
export function pickWord(words, progress, avoid, day, random = Math.random) {
  const others = words.filter(({ id }) => !avoid.includes(id));
  const list = (others.length > 0 ? others : words.filter(({ id }) => id !== avoid.at(-1))).map((word) => ({ word, past: progress.words[word.id] }));
  const oldest = (some) => [...some].sort((a, b) => a.past.box - b.past.box || a.past.turn - b.past.turn)[0].word;

  const fresh = list.filter(({ past }) => !past).slice(0, NEW_AT_ONCE);
  const pickFresh = () => fresh[Math.floor(random() * fresh.length)].word;
  if (fresh.length > 0 && progress.turn % NEW_EVERY === NEW_EVERY - 1) return pickFresh();

  const missed = list.filter(({ past }) => past?.box === 0 && past.turn <= progress.turn);
  if (missed.length > 0) return oldest(missed);
  const due = list.filter(({ past }) => past?.box > 0 && past.day <= day);
  if (due.length > 0) return oldest(due);
  if (fresh.length > 0) return pickFresh();
  return oldest(list);
}

export function newLesson(words, language, progress, avoid, day = today(), random = Math.random) {
  const lesson = pickWord(words, progress, avoid, day, random);
  const word = lesson.answer.toUpperCase();
  return { ...lesson, word, keys: keysOf(word, language), guessed: [], limit: CHANCES };
}

export const isClean = ({ status, wrong }, helped) => status === 'won' && !helped && wrong <= MISTAKES_FORGIVEN;

export function record(progress, id, clean, day = today()) {
  const turn = progress.turn + 1;
  const past = progress.words[id];
  let entry;
  if (!clean) {
    entry = { box: 0, day, turn: turn + RETRY_AFTER, known: past?.known ?? false };
  } else if (past?.box > 0 && past.day > day) {
    entry = { ...past, turn }; // played again before its time: nothing new was proved
  } else {
    const box = Math.min((past?.box ?? 0) + 1, REST_DAYS.length);
    entry = { box, day: day + REST_DAYS[box - 1], turn, known: past?.known || box > 1 };
  }
  return { turn, words: { ...progress.words, [id]: entry } };
}

export const knownCount = (words, progress) => words.filter(({ id }) => progress.words[id]?.known).length;

// Words guessed once: the second day makes them known. now: that day has come.
export function almostKnown(words, progress, day = today()) {
  const almost = words.map(({ id }) => progress.words[id]).filter((entry) => entry?.box > 0 && !entry.known);
  const now = almost.filter((entry) => entry.day <= day).length;
  return { now, tomorrow: almost.length - now };
}

// Nothing new, missed or due is left: playing on is only practice.
export const isDoneToday = (words, progress, day = today()) => words.every(({ id }) => progress.words[id]?.box > 0 && progress.words[id].day > day);

// The next topic that still has something to learn today, or null.
export function nextTopic(lessons, lesson, progress, day = today()) {
  const topics = Object.keys(lessons).filter((topic) => topic !== 'mixed');
  const from = topics.indexOf(lesson) + 1;
  return [...topics.slice(from), ...topics.slice(0, from)].find((topic) => !isDoneToday(lessons[topic], progress, day)) ?? null;
}

// What the child's own word list shows. lessons: see lessonsFor; lesson: one topic, or 'mixed' for all of them.
export function collection(lessons, lesson, progress) {
  const all = lessons[lesson];
  const isKnown = ({ id }) => progress.words[id]?.known;
  const practising = all.filter((word) => progress.words[word.id] && !isKnown(word));
  const count = knownCount(all, progress);
  const topics = Object.keys(lessons)
    .filter((topic) => (lesson === 'mixed' ? topic !== 'mixed' : topic === lesson))
    .map((topic) => ({ topic, words: lessons[topic].filter(isKnown), total: lessons[topic].length }))
    .filter(({ words }) => words.length > 0);
  return { topics, practising, count, total: all.length, waiting: all.length - count - practising.length };
}

// The known words played last. One that was missed since then is taken only if there are not enough others.
export function latestKnown(words, progress, count) {
  const past = ({ id }) => progress.words[id];
  return words.filter((word) => past(word)?.known)
    .sort((a, b) => (past(b).box > 0) - (past(a).box > 0) || past(b).turn - past(a).turn)
    .slice(0, count);
}

// Known words, counted in all languages together, earn outfits that can be worn on any day.
export const REWARDS = {
  sunglasses: 5, flowers: 15, scarf: 30, party: 45, raincoat: 60, pumpkin: 80, valentine: 100, easter: 110, santa: 120,
};

const knownInAll = (progress) => Object.values(progress).flatMap(({ words }) => Object.values(words)).filter((entry) => entry.known).length;

const earned = (progress) => {
  const known = knownInAll(progress);
  return Object.keys(REWARDS).filter((outfit) => REWARDS[outfit] <= known);
};

// How many more words the next outfit takes; null when all are earned. Today's own outfit is worn already, so it is not promised.
export function wordsToReward(progress, date) {
  const known = knownInAll(progress);
  const next = Object.keys(REWARDS).find((outfit) => REWARDS[outfit] > known && outfit !== outfitFor(date));
  return next ? REWARDS[next] - known : null;
}

const NOTHING = 'none'; // chosen by the child: the animal wears nothing extra

export function outfitOf(data) {
  if (data.outfit === NOTHING) return null;
  return earned(data.progress).includes(data.outfit) ? data.outfit : outfitFor();
}

// null stands for the outfit of the day.
export const wardrobe = (data, date) => [null, ...earned(data.progress).filter((outfit) => outfit !== outfitFor(date)), NOTHING];

// Only when there is something new to put on: today's own outfit is worn already.
export const earnsReward = (before, after, date) => wardrobe({ progress: after }, date).length > wardrobe({ progress: before }, date).length;
