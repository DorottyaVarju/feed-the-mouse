import { ANIMALS } from '../art/Animal.jsx';
import { LANGUAGES, phoneLanguage } from '../i18n/index.js';
import { LESSON_TOPICS } from './learning/words.js';
import { CATEGORIES, LEVELS } from './words/index.js';

const KEY = 'feed-the-mouse';

export const THEMES = ['brown', 'pink', 'blue', 'green', 'purple'];

const DEFAULTS = {
  name: '',
  animal: 'mouse',
  category: 'mixed',
  level: 'easy',
  theme: 'brown',
  music: true,
  sounds: true,
  vibration: true,
  streak: 0,
  bestStreak: 0,
  seen: {},
  learning: false,
  learned: 'en',
  lesson: 'mixed',
  progress: {},
  outfit: null,
  storySeen: false, // it plays by itself only once
};

export const defaults = () => ({ ...DEFAULTS, language: phoneLanguage() });

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const only = (object, isGood) => Object.fromEntries(Object.entries(object).filter(([, value]) => isGood(value)));

const isWord = (word) => isObject(word) && ['box', 'day', 'turn'].every((key) => Number.isFinite(word[key]));
const isProgress = (one) => isObject(one) && Number.isFinite(one.turn) && isObject(one.words);

// Turns what was saved into data the game can use. Whatever is damaged, or comes from a version
// with other choices, falls back to the default by itself; the rest is kept.
export function restore(saved) {
  const data = defaults();
  for (const key of Object.keys(DEFAULTS)) {
    const fits = isObject(DEFAULTS[key]) ? isObject(saved[key]) : typeof saved[key] === typeof DEFAULTS[key];
    if (fits) data[key] = saved[key];
  }
  if (typeof saved.outfit === 'string') data.outfit = saved.outfit;
  if (LANGUAGES.includes(saved.language)) data.language = saved.language;

  const choices = { animal: Object.keys(ANIMALS), category: CATEGORIES, level: LEVELS, theme: THEMES, learned: LANGUAGES, lesson: LESSON_TOPICS };
  for (const [key, options] of Object.entries(choices)) {
    if (!options.includes(data[key])) data[key] = DEFAULTS[key];
  }

  // The first learning version knew English only.
  const progress = isProgress(data.progress) ? { en: data.progress } : only(data.progress, isProgress);
  data.progress = Object.fromEntries(Object.entries(progress).map(([language, one]) => [language, { ...one, words: only(one.words, isWord) }]));
  data.seen = only(data.seen, Array.isArray);
  for (const key of ['streak', 'bestStreak']) {
    if (!Number.isInteger(data[key]) || data[key] < 0) data[key] = DEFAULTS[key];
  }
  return data;
}

export function load() {
  try {
    return restore(JSON.parse(localStorage.getItem(KEY)) ?? {});
  } catch {
    return defaults();
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage full or blocked: the game still works, it just won't remember.
  }
}
