import { useEffect, useRef, useState } from 'react';
import { Scene } from '../art/Scene.jsx';
import { markSeen } from '../game/engine.js';
import { earnsReward, isClean, isDoneToday, knownCount, learnedLanguage, newLesson, nextTopic, outfitOf, progressIn, record } from '../game/learning/index.js';
import { lessonsFor } from '../game/learning/words.js';
import { useText } from '../i18n/index.js';
import { quietMusic } from '../sound/index.js';
import { speak } from '../voice.js';
import { Chances, Keys, Word } from './Board.jsx';
import { IconButton } from './Icon.jsx';
import { usePlay } from './usePlay.js';

const SAY_AFTER = 1400; // the word is said when the sound of the end is over
const SAY_TIME = 2; // seconds the music stays behind the word
const PIECES = 5; // short words still get a whole ladder

export function Learn({ data, update, onHome }) {
  const t = useText();
  const language = learnedLanguage(data);
  const inLanguage = t.learn.inLanguage[language];
  const lessons = lessonsFor(data.language, language);
  const words = lessons[data.lesson];
  const progress = progressIn(data, language);
  const [helped, setHelped] = useState(false);
  const [ending, setEnding] = useState(null);
  const saying = useRef(null);
  const skipped = useRef([]);

  const play = usePlay({
    first: () => newLesson(words, language, progress, []),
    language,
    data,
    onEnd: (after) => {
      const clean = isClean(after, helped);
      const next = { ...data.progress, [language]: record(progress, round.id, clean) };
      const isKnown = (words) => words[round.id]?.known;
      setEnding(earnsReward(data.progress, next) ? t.learn.reward
        : !clean ? t.learn.again
        : !isKnown(next[language].words) ? t.learn.almost
        : isKnown(progress.words) ? t.learn.learned : t.learn.collected);
      update({ progress: next });
      saying.current = setTimeout(() => !document.hidden && say(), data.sounds ? SAY_AFTER : 0);
    },
  });
  const { round, roundNumber, good, total, status, chancesLeft, mood, speech, setSpeech, tapLetter, isHasty, start } = play;

  const say = () => {
    clearTimeout(saying.current);
    quietMusic(SAY_TIME);
    speak(round.id, language);
  };
  useEffect(() => () => clearTimeout(saying.current), [roundNumber]);

  // Every round opens with the question.
  useEffect(() => setSpeech({ line: t.learn.question(round.question, inLanguage), stays: true }), [roundNumber]);

  // Hearing the word before it is found is help, just like a letter.
  const hearAnswer = () => {
    setHelped(true);
    say();
  };

  const giveLetter = () => {
    const letter = round.keys.find((key) => !round.guessed.includes(key));
    setHelped(true);
    setSpeech({ line: t.learn.tryThis(letter), stays: true });
  };

  const nextWord = () => {
    if (playing) skipped.current = markSeen(skipped.current, round.id);
    setHelped(false);
    start(newLesson(words, language, progress, [...skipped.current, round.id]));
  };

  const changeTopic = (lesson) => {
    update({ lesson });
    setHelped(false);
    start(newLesson(lessons[lesson], language, progress, [round.id]));
  };

  const pieces = Math.max(total, PIECES);
  const playing = status === 'playing';
  const done = status === 'won' && isDoneToday(words, progress);
  const another = done ? nextTopic(lessons, data.lesson, progress) : null;

  return (
    <main className="screen game">
      <header className="topbar">
        <IconButton icon="back" label={t.back} onClick={onHome} />
        <p className="round-info">{t.learn.topics[data.lesson]}<small>{knownCount(words, progress)} / {words.length}</small></p>
        {playing && <IconButton icon="listen" label={t.learn.listen} onClick={hearAnswer} />}
        {playing && <IconButton icon="hint" label={t.learn.help} onClick={giveLetter} />}
        {playing && <IconButton icon="skip" label={t.skip} onClick={nextWord} />}
      </header>

      <section className="stage">
        <Chances left={chancesLeft} />
        <p className="only-heard" role="status">{speech?.stays ? speech.line : ''}</p>
        <Scene key={roundNumber} animal={data.animal} outfit={outfitOf(data)} mood={mood} total={pieces}
          built={Math.floor((good / total) * pieces)} status={status} speech={speech} />
      </section>

      <p className="prompt"><b>{round.question}</b> {inLanguage}:</p>
      <Word key={`word-${roundNumber}`} round={round} status={status} />

      <div className="controls">
        {playing ? <Keys round={round} language={language} onLetter={tapLetter} /> : (
          <section className="result" role="status">
            <h2>{done ? t.learn.done : status === 'won' ? t.learn.won : t.learn.lost}</h2>
            <div className="pair">
              <p><b lang={language}>{round.answer}</b> = {round.question}</p>
              <IconButton icon="listen" label={t.learn.listen} onClick={say} />
            </div>
            {!(another && ending === t.learn.almost) && <p>{ending}</p>}
            {another && <button type="button" className="button primary" onClick={() => !isHasty() && changeTopic(another)}>{t.learn.newTopic(t.learn.topics[another])}</button>}
            <button type="button" className={`button ${another ? 'quiet' : 'primary'}`} onClick={() => !isHasty() && nextWord()}>{done ? t.learn.practise : t.nextWord}</button>
          </section>
        )}
      </div>
    </main>
  );
}
