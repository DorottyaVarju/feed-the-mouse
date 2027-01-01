import { LANGUAGES, phoneLanguage } from '../i18n/index.js';
import { LESSON_TOPICS } from './learning/words.js';
import { CATEGORIES } from './words/index.js';

const KEY = 'feed-the-mouse';

const DEFAULTS = {
  name: '',
  animal: 'mouse',
  category: 'mixed',
  level: 'easy',
  timer: false,
  theme: 'brown',
  music: true,
  sounds: true,
  vibration: true,
  bestTimes: {},
  seen: {},
  learning: false,
  learned: 'en',
  lesson: 'mixed',
  progress: {},
  outfit: null,
};

export const defaults = () => ({ ...DEFAULTS, language: phoneLanguage() });

export function load() {
  try {
    const data = { ...defaults(), ...JSON.parse(localStorage.getItem(KEY)) };
    // The topic may be one that an older version had.
    if (!CATEGORIES.includes(data.category)) data.category = DEFAULTS.category;
    if (!LANGUAGES.includes(data.learned)) data.learned = DEFAULTS.learned;
    // The first learning version knew English only.
    if (data.progress.words) data.progress = { en: data.progress };
    if (!LESSON_TOPICS.includes(data.lesson)) data.lesson = DEFAULTS.lesson;
    if (!LANGUAGES.includes(data.language)) data.language = phoneLanguage();
    return data;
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
