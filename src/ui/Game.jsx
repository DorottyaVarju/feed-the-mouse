import { useEffect, useState } from 'react';
import { ANIMALS } from '../art/Animal.jsx';
import { Scene } from '../art/Scene.jsx';
import { countStreak, gameKeyFor, markSeen, newRound } from '../game/engine.js';
import { hintFor } from '../game/hints/index.js';
import { outfitOf } from '../game/learning/index.js';
import { useText } from '../i18n/index.js';
import { Chances, Keys, Word } from './Board.jsx';
import { IconButton } from './Icon.jsx';
import { usePlay } from './usePlay.js';

function Result({ status, animal, food, streak, isBest, onNext }) {
  const t = useText();
  const won = status === 'won';
  return (
    <section className="result" role="status">
      <h2>{won ? t.won : t.lost}</h2>
      <p>
        {won ? t.gotFood(t.animals[animal].subject, t.foods[food]) : t.stillHungry(t.animals[animal].subject)}
        {won && streak > 1 && ` ${t.inARow(streak)}`}
        {won && streak > 1 && isBest && ` ${t.newBest}`}
      </p>
      <button type="button" className="button primary" onClick={onNext}>{t.nextWord}</button>
    </section>
  );
}

export function Game({ data, update, onHome }) {
  const t = useText();
  const { animal, category, language, level, streak } = data;
  const gameKey = gameKeyFor(language, category, level);
  const seen = data.seen[gameKey] ?? [];
  const [isBest, setIsBest] = useState(false);

  const play = usePlay({
    first: () => newRound(language, category, level, seen),
    language,
    data,
    onEnd: (after) => {
      const next = countStreak(data, after.status === 'won');
      setIsBest(next.bestStreak > data.bestStreak);
      update(next);
    },
  });
  const { round, roundNumber, good, total, status, chancesLeft, mood, speech, setSpeech, tapLetter, isHasty, start } = play;

  useEffect(() => {
    update({ seen: { ...data.seen, [gameKey]: markSeen(seen, round.word) } });
  }, [round.word]);

  const hinting = Boolean(speech?.stays);
  const toggleHint = () => setSpeech(hinting ? null : { line: hintFor(round.word, language), stays: true });

  const nextWord = () => start(newRound(language, category, level, seen));

  return (
    <main className="screen game">
      <header className="topbar">
        <IconButton icon="back" label={t.back} onClick={onHome} />
        <p className="round-info">{t.categories[category]}<small>{t.levels[level]}</small></p>
        {status === 'playing' && <IconButton icon="hint" label={hinting ? t.hideHint : t.showHint} pressed={hinting} onClick={toggleHint} />}
        {status === 'playing' && <IconButton icon="skip" label={t.skip} onClick={nextWord} />}
      </header>

      <section className="stage">
        <Chances left={chancesLeft} />
        {streak > 0 && <p className="streak">{t.streak(streak)}</p>}
        <p className="only-heard" role="status">{hinting ? speech.line : ''}</p>
        <Scene key={roundNumber} animal={animal} outfit={outfitOf(data)} mood={mood} total={total} built={good} status={status} speech={speech} />
      </section>

      <Word key={`word-${roundNumber}`} round={round} status={status} />

      <div className="controls">
        {status === 'playing' ? (
          <Keys round={round} language={language} onLetter={tapLetter} />
        ) : (
          <Result status={status} animal={animal} food={ANIMALS[animal].food} streak={streak} isBest={isBest} onNext={() => !isHasty() && nextWord()} />
        )}
      </div>
    </main>
  );
}
