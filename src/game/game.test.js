import { existsSync, readFileSync } from 'node:fs';
import { describe as suite, expect, test } from 'vitest';
import { LANGUAGES, phoneLanguage, TEXTS } from '../i18n/index.js';
import { ALPHABETS, keyFor } from './alphabet.js';
import { almostKnown, collection, earnsReward, isClean, isDoneToday, knownCount, latestKnown, learnedLanguage, newLesson, nextTopic, outfitOf, pickWord as pickLesson, record, speakInstead, wardrobe, wordsToReward } from './learning/index.js';
import { lessonsFor, LESSON_TOPICS } from './learning/words.js';
import { countStreak, isGivenUp, describe, gameKeyFor, guess, keysOf, markSeen, newRound, pickWord } from './engine.js';
import { HINTS, hintFor } from './hints/index.js';
import { easterSunday, outfitFor } from './season.js';
import { pickLine } from './speech.js';
import { defaults, restore } from './storage.js';
import { WORDS } from './words/index.js';
import { newSum } from '../share/index.js';
import { wrap } from '../share/picture.js';
import { EFFECTS } from '../sound/effects.js';
import { pitch } from '../sound/instruments.js';
import { CHORDS, TUNE } from '../sound/music.js';

const round = (word, limit = 3, language = 'en') => ({ word, keys: keysOf(word, language), limit, guessed: [] });
const play = (start, letters) => [...letters].reduce(guess, start);

suite('rounds', () => {
  test('repeated letters count once and win the round', () => {
    expect(describe(play(round('GIRAFFE'), 'GIRAF')).status).toBe('playing');
    expect(describe(play(round('GIRAFFE'), 'GIRAFE'))).toMatchObject({ status: 'won', good: 6, wrong: 0 });
  });
  test('using every chance loses', () => {
    expect(describe(play(round('LION'), 'XY'))).toMatchObject({ status: 'playing', chancesLeft: 1 });
    expect(describe(play(round('LION'), 'XYZ'))).toMatchObject({ status: 'lost', chancesLeft: 0 });
  });
  test('a repeated guess costs nothing', () => {
    expect(describe(play(round('LION'), 'XXX')).wrong).toBe(1);
  });
  test('guesses after the end are ignored', () => {
    const lost = play(round('LION'), 'XYZ');
    expect(guess(lost, 'L')).toBe(lost);
  });
  test('no word returns until all of them were played', () => {
    const all = WORDS.en.magic.easy;
    let seen = [];
    for (let lap = 0; lap < 2; lap += 1) {
      const played = all.map(() => {
        const word = pickWord('en', 'magic', 'easy', seen);
        expect(word).not.toBe(seen.at(-1));
        seen = markSeen(seen, word);
        return word;
      });
      expect(new Set(played).size).toBe(all.length);
    }
  });
  test('marking the same word twice changes nothing', () => {
    const seen = ['LION'];
    expect(markSeen(seen, 'LION')).toBe(seen);
  });
  test('a harder level gives fewer chances', () => {
    expect(newRound('en', 'nature', 'easy').limit).toBe(10);
    expect(newRound('en', 'nature', 'hard').limit).toBe(6);
  });
});

suite('languages', () => {
  test('accents without a key count as the plain letter', () => {
    expect(describe(play(round('FLÈCHE', 3, 'fr'), 'FLECH')).status).toBe('won');
    expect(keyFor('ñ', 'es')).toBe('Ñ');
    expect(keyFor('ó', 'es')).toBe('O');
    expect(keyFor('ß', 'de')).not.toBe('S');
  });
  test('accents with a key are letters of their own', () => {
    expect(describe(play(round('KÖRTE', 3, 'hu'), 'KORTE'))).toMatchObject({ status: 'playing', wrong: 1 });
    expect(describe(play(round('KÖRTE', 3, 'hu'), 'KÖRTE')).status).toBe('won');
  });
  test('the phone decides the first language', () => {
    expect(phoneLanguage(['pl-PL', 'hu-HU', 'en-US'])).toBe('hu');
    expect(phoneLanguage(['pl-PL'])).toBe('en');
  });
  test('English keeps the results saved before there were languages', () => {
    expect(gameKeyFor('en', 'mixed', 'easy')).toBe('mixed-easy');
    expect(gameKeyFor('hu', 'mixed', 'easy')).toBe('hu-mixed-easy');
  });
});

const SIZES = { easy: [4, 5], medium: [5, 6], hard: [7, 8] };

suite.each(LANGUAGES)('%s', (language) => {
  test('every word is playable and fits its level', () => {
    for (const levels of Object.values(WORDS[language])) {
      for (const [level, list] of Object.entries(levels)) {
        expect(list.length).toBeGreaterThanOrEqual(25);
        expect(new Set(list).size).toBe(list.length);
        for (const word of list) {
          expect(SIZES[level], word).toContain(word.length);
          const keys = new Set(keysOf(word, language));
          expect(keys.size, word).toBeGreaterThanOrEqual(4);
          for (const key of keys) expect(ALPHABETS[language], word).toContain(key);
        }
      }
    }
  });
  test('every word has one hint, and it does not give the word away', () => {
    const words = WORDS[language].mixed;
    const all = [...new Set(Object.values(words).flat())].sort();
    expect(Object.values(HINTS[language]).flatMap((list) => list.split(' ')).sort()).toEqual(all);
    const plain = (text) => text.toUpperCase().normalize('NFD').replace(/\p{M}/gu, '');
    for (const word of all) {
      const stem = plain(word).slice(0, 5);
      const clue = plain(hintFor(word, language)).split(/[^A-Z]+/);
      expect(clue.filter((part) => part.startsWith(stem)), word).toEqual([]);
    }
  });
  test('no text is missing', () => {
    const shape = (value) => (typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)])) : typeof value);
    const { foods, ...texts } = TEXTS[language];
    const { foods: englishFoods, ...english } = TEXTS.en;
    expect(shape(texts)).toEqual(shape(english));
    expect(Object.keys(foods)).toEqual(Object.keys(englishFoods));
    for (const food of Object.values(foods)) {
      const lines = [...texts.cheers(food), ...texts.ladderReady(food), texts.gotFood('X', food)];
      for (const line of lines) expect(line).not.toContain('undefined');
    }
  });
});

suite('learning', () => {
  const day = 100;
  const NOTHING = { turn: 0, words: {} };
  const { animals, colors } = lessonsFor('hu', 'en');
  const learnAll = (words) => [day - 1, day].reduce((past, on) => words.reduce((now, { id }) => record(now, id, true, on), past), NOTHING);
  const pairs = LANGUAGES.flatMap((spoken) => LANGUAGES.filter((other) => other !== spoken).map((learned) => [spoken, learned]));

  test.each(pairs)('%s to %s: enough words, each playable, no question asked twice', (spoken, learned) => {
    const lessons = lessonsFor(spoken, learned);
    for (const topic of LESSON_TOPICS) expect(lessons[topic].length, topic).toBeGreaterThanOrEqual(7);
    expect(lessons.mixed.length).toBeGreaterThanOrEqual(90);
    expect(new Set(lessons.mixed.map(({ question }) => question)).size).toBe(lessons.mixed.length);
    for (const { question, answer } of lessons.mixed) {
      expect(question).toBeTruthy();
      expect(answer).not.toMatch(/[ ()]/);
    }
  });
  test('a word that the question already spells is not asked', () => {
    expect(animals.map(({ id }) => id)).not.toContain('zebra');
    expect(lessonsFor('es', 'hu').animals.map(({ id }) => id)).toContain('zebra');
  });
  test('nobody learns the language they speak', () => {
    expect(learnedLanguage({ language: 'hu', learned: 'de' })).toBe('de');
    expect(learnedLanguage({ language: 'de', learned: 'de' })).toBe('en');
    expect(learnedLanguage({ language: 'en', learned: 'en' })).toBe('es');
  });
  test('a new mother tongue keeps the language to learn, or changes places with it', () => {
    expect(speakInstead({ language: 'en', learned: 'en' }, 'hu')).toEqual({ language: 'hu', learned: 'es' });
    expect(speakInstead({ language: 'hu', learned: 'de' }, 'fr')).toEqual({ language: 'fr', learned: 'de' });
    expect(speakInstead({ language: 'hu', learned: 'en' }, 'en')).toEqual({ language: 'en', learned: 'hu' });
  });

  test('a missed word comes back after a few rounds', () => {
    let progress = record(NOTHING, 'cat', false, day);
    const played = [];
    while (played.at(-1) !== 'cat' && played.length < 20) {
      const { id } = newLesson(animals, 'en', progress, [played.at(-1) ?? 'cat'], day);
      played.push(id);
      progress = record(progress, id, true, day);
    }
    expect([5, 6]).toContain(played.length); // a new word may come first
  });
  test('a known word rests longer each time', () => {
    let progress = record(NOTHING, 'cat', true, day);
    expect(progress.words.cat.day).toBe(day + 1);
    progress = record(progress, 'cat', true, day);
    expect(progress.words.cat.day).toBe(day + 1);
    progress = record(progress, 'cat', true, day + 1);
    expect(progress.words.cat.day).toBe(day + 4);
    expect(pickLesson(animals, progress, [], day + 1).id).not.toBe('cat');
    expect(pickLesson(animals, progress, [], day + 4).id).toBe('cat');
  });
  test('help or many mistakes mean more practice, but nothing is taken away', () => {
    expect(isClean({ status: 'won', wrong: 3 }, false)).toBe(true);
    expect(isClean({ status: 'won', wrong: 4 }, false)).toBe(false);
    expect(isClean({ status: 'won', wrong: 0 }, true)).toBe(false);
    const progress = record(learnAll([{ id: 'cat' }]), 'cat', false, day);
    expect(knownCount(animals, progress)).toBe(1);
  });
  test('a word is known after two different days, with nothing missed in between', () => {
    const known = (...turns) => knownCount(animals, turns.reduce((now, [clean, on]) => record(now, 'cat', clean, on), NOTHING));
    expect(known([true, day])).toBe(0);
    expect(known([true, day], [true, day])).toBe(0);
    expect(known([true, day], [true, day + 1])).toBe(1);
    expect(known([true, day], [false, day + 1], [true, day + 1])).toBe(0);
    expect(known([true, day], [false, day + 1], [true, day + 1], [true, day + 2])).toBe(1);
  });
  test('every third word is new, however many wait to be repeated', () => {
    let progress = animals.slice(0, 12).reduce((now, { id }) => record(now, id, true, day), NOTHING);
    const isNew = [];
    for (let i = 0; i < 9; i++) {
      const { id } = pickLesson(animals, progress, [], day + 1);
      isNew.push(!progress.words[id]);
      progress = record(progress, id, true, day + 1);
    }
    expect(isNew).toEqual([false, false, true, false, false, true, false, false, true]);
  });
  test('words guessed once wait for the next day', () => {
    const progress = record(record(NOTHING, 'cat', true, day), 'dog', false, day);
    expect(almostKnown(animals, progress, day)).toEqual({ now: 0, tomorrow: 1 });
    expect(almostKnown(animals, progress, day + 1)).toEqual({ now: 1, tomorrow: 0 });
    expect(almostKnown(animals, learnAll(animals), day)).toEqual({ now: 0, tomorrow: 0 });
  });
  test('a topic is done for the day when nothing is new, missed or due', () => {
    const lessons = lessonsFor('hu', 'en');
    const once = (words, past = NOTHING) => words.reduce((now, { id }) => record(now, id, true, day), past);
    const progress = once(colors);
    expect(isDoneToday(colors, once(colors.slice(1)), day)).toBe(false);
    expect(isDoneToday(colors, progress, day)).toBe(true);
    expect(isDoneToday(colors, progress, day + 1)).toBe(false);
    expect(isDoneToday(colors, record(progress, colors[0].id, false, day), day)).toBe(false);
    expect(nextTopic(lessons, 'colors', progress, day)).toBe('numbers');
    expect(nextTopic(lessons, 'food', progress, day)).toBe('numbers');
    expect(nextTopic(lessons, 'school', progress, day)).toBe('animals');
    expect(nextTopic(lessons, 'mixed', once(lessons.mixed), day)).toBe(null);
  });
  test('a finished topic keeps going without repeating itself', () => {
    const progress = learnAll(colors);
    const { id } = pickLesson(colors, progress, [], day);
    expect(pickLesson(colors, record(progress, id, true, day), [id], day).id).not.toBe(id);
  });
  test('skipping goes through every word before one comes back', () => {
    const { animals } = lessonsFor('hu', 'en');
    const progress = animals.reduce((past, { id }) => record(past, id, true, day), { turn: 0, words: {} });
    let skipped = [];
    for (let i = 0; i < animals.length; i++) skipped = markSeen(skipped, pickLesson(animals, progress, skipped, day + 1).id);
    expect(new Set(skipped).size).toBe(animals.length);
    expect(pickLesson(animals, progress, skipped, day + 1).id).not.toBe(skipped.at(-1));
  });

  test('a mix has words of every topic from the start', () => {
    const lessons = lessonsFor('hu', 'en');
    const topics = LESSON_TOPICS.filter((topic) => topic !== 'mixed');
    const first = lessons.mixed.slice(0, topics.length);
    for (const topic of topics) expect(first.some((word) => lessons[topic].includes(word)), topic).toBe(true);
    expect(lessons.mixed).toHaveLength(topics.reduce((sum, topic) => sum + lessons[topic].length, 0));
  });

  test('an outfit that is worn that day anyway is not announced as new', () => {
    const known = (count) => ({ en: { turn: count, words: Object.fromEntries(Array.from({ length: count }, (_, i) => [i, { known: true }])) } });
    expect(earnsReward(known(29), known(30), new Date(2027, 0, 5))).toBe(false);
    expect(earnsReward(known(29), known(30), new Date(2027, 6, 5))).toBe(true);
    expect(wordsToReward(known(29), new Date(2027, 0, 5))).toBe(16);
    expect(wordsToReward(known(29), new Date(2027, 6, 5))).toBe(1);
    expect(wordsToReward({}, new Date(2027, 0, 5))).toBe(5);
    expect(wordsToReward(known(120), new Date(2027, 6, 5))).toBe(null);
  });

  test('the word list shows what is known and practised, and keeps the rest a secret', () => {
    const word = (id) => ({ id });
    const lessons = { mixed: ['a', 'c', 'b', 'd'].map(word), animals: ['a', 'b'].map(word), food: ['c', 'd'].map(word) };
    const progress = { turn: 9, words: { a: { box: 0, known: true }, c: { box: 0, known: false } } };
    expect(collection(lessons, 'mixed', progress)).toEqual({
      topics: [{ topic: 'animals', words: [{ id: 'a' }], total: 2 }], practising: [{ id: 'c' }], count: 1, total: 4, waiting: 2,
    });
    expect(collection(lessons, 'food', progress)).toEqual({ topics: [], practising: [{ id: 'c' }], count: 0, total: 2, waiting: 1 });
  });

  test('the words on the shared picture are the latest known ones', () => {
    const words = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }));
    const progress = { turn: 9, words: { a: { box: 1, turn: 3, known: true }, b: { box: 0, turn: 12, known: true }, c: { box: 2, turn: 8, known: true }, d: { box: 0, turn: 13, known: false } } };
    expect(latestKnown(words, progress, 2).map(({ id }) => id)).toEqual(['c', 'a']);
    expect(latestKnown(words, progress, 3).map(({ id }) => id)).toEqual(['c', 'a', 'b']);
  });

  test('known words of all languages earn outfits together', () => {
    expect(wardrobe({ progress: {} })).toEqual([null, 'none']);
    const before = { en: learnAll(animals.slice(0, 3)), de: learnAll(animals.slice(0, 1)) };
    const after = { ...before, de: learnAll(animals.slice(0, 2)) };
    expect(earnsReward(before, after, new Date(2027, 0, 5))).toBe(true);
    expect(outfitOf({ progress: before, outfit: 'sunglasses' })).toBe(outfitFor());
    expect(outfitOf({ progress: after, outfit: 'sunglasses' })).toBe('sunglasses');
    expect(outfitOf({ progress: after, outfit: 'none' })).toBe(null);
  });
});

test('a lost word ends the streak, the longest one is kept', () => {
  const four = { streak: 4, bestStreak: 4 };
  expect(countStreak(four, true)).toEqual({ streak: 5, bestStreak: 5 });
  expect(countStreak(four, false)).toEqual({ streak: 0, bestStreak: 4 });
  expect(countStreak({ streak: 0, bestStreak: 4 }, true)).toEqual({ streak: 1, bestStreak: 4 });
});

test('a word is given up only after a wrong letter', () => {
  expect(isGivenUp({ status: 'playing', wrong: 1 })).toBe(true);
  expect(isGivenUp({ status: 'playing', wrong: 0 })).toBe(false);
  expect(isGivenUp({ status: 'won', wrong: 2 })).toBe(false);
});

test('the animal never repeats itself', () => {
  expect(pickLine(['Yay!', 'Woohoo!'], 'Yay!', () => 0)).toBe('Woohoo!');
});

test('outfits follow the calendar', () => {
  expect(easterSunday(2027)).toEqual(new Date(2027, 2, 28));
  expect(outfitFor(new Date(2027, 2, 28, 18))).toBe('easter');
  expect(outfitFor(new Date(2027, 0, 1))).toBe('party');
  expect(outfitFor(new Date(2027, 9, 31))).toBe('pumpkin');
  expect(outfitFor(new Date(2027, 6, 5))).toBe('sunglasses');
  expect(outfitFor(new Date(2027, 11, 10))).toBe('scarf');
});

suite('sound', () => {
  test('every event has a sound', () => {
    for (const name of ['good', 'wrong', 'won', 'lost']) expect(EFFECTS[name], name).toBeTypeOf('function');
  });

  test('every bar of the music is whole and playable', () => {
    for (const { chord, melody } of TUNE) {
      expect(melody).toHaveLength(8);
      for (const note of [...CHORDS[chord], ...melody.filter((step) => step !== '.')]) expect(pitch(note), note).toBeGreaterThan(60);
    }
    expect(pitch('a4')).toBe(440);
    expect(pitch('c5')).toBeCloseTo(523.25, 1);
  });
});

suite('saved data', () => {
  const word = { box: 2, day: 9, turn: 4, known: true };

  test('good data comes back unchanged', () => {
    const data = {
      ...defaults(), language: 'de', name: 'Zoé', animal: 'bear', theme: 'blue', music: false, outfit: 'scarf', learning: true, learned: 'hu',
      progress: { hu: { turn: 4, words: { cat: word } } }, seen: { 'de-mixed-easy': ['HUND'] }, streak: 2, bestStreak: 7, storySeen: true,
    };
    expect(restore(JSON.parse(JSON.stringify(data)))).toEqual(data);
  });

  test('damaged parts fall back, the rest is kept', () => {
    const data = restore({
      name: null, animal: 'cat', level: 7, theme: 'zebra', language: 'xx', learned: 'zz', music: 'yes', seen: { a: 'x' }, streak: -1, bestStreak: 'x', bestTimes: {}, timer: true,
      vibration: false, progress: { en: { turn: 4, words: { cat: word, dog: null } }, de: {} },
    });
    expect(data).toEqual({ ...defaults(), vibration: false, progress: { en: { turn: 4, words: { cat: word } } } });
    expect(restore([])).toEqual(defaults());
  });

  test('progress from the first learning version belongs to English', () => {
    expect(restore({ progress: { turn: 4, words: { cat: word } } }).progress).toEqual({ en: { turn: 4, words: { cat: word } } });
  });
});

test.each(LANGUAGES)('every word to learn is recorded as it is written: %s', (language) => {
  const recorded = JSON.parse(readFileSync('public/voices/words.json', 'utf8'))[language];
  for (const spoken of LANGUAGES.filter((other) => other !== language)) {
    for (const { id, answer } of lessonsFor(spoken, language).mixed) {
      expect(recorded[id], id).toBe(answer);
      expect(existsSync(`public/voices/${language}/${id}.ogg`), id).toBe(true);
    }
  }
});

suite('sharing', () => {
  test('the sum is for a grown-up, and its answer is right', () => {
    for (const random of [() => 0, () => 0.5, () => 0.999]) {
      const { question, answer } = newSum(random);
      const [a, b] = question.split(' × ').map(Number);
      expect(a * b).toBe(answer);
      expect(a).toBeGreaterThan(12);
    }
  });

  test('a long sentence is broken between words', () => {
    expect(wrap('Már 25 szót tudok angolul!', (line) => line.length <= 14)).toEqual(['Már 25 szót', 'tudok angolul!']);
    expect(wrap('Hosszúszó', () => false)).toEqual(['Hosszúszó']);
  });
});
