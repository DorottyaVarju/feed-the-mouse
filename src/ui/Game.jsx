import { useEffect, useState } from 'react';
import { ANIMALS } from '../art/Animal.jsx';
import { Scene } from '../art/Scene.jsx';
import { addBestTime, formatTime, gameKeyFor, markSeen, newRound } from '../game/engine.js';
import { hintFor } from '../game/hints/index.js';
import { outfitOf } from '../game/learning/index.js';
import { useText } from '../i18n/index.js';
import { Chances, Keys, Word } from './Board.jsx';
import { IconButton } from './Icon.jsx';
import { Sheet } from './Sheet.jsx';
import { usePlay } from './usePlay.js';

function useStopwatch(running, resetKey) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => setSeconds(0), [resetKey]);
  useEffect(() => {
    if (!running) return undefined;
    // The clock waits while the app is in the background.
    const id = setInterval(() => !document.hidden && setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running, resetKey]);
  return seconds;
}

function BestTimes({ data, onClose }) {
  const t = useText();
  const times = data.bestTimes[gameKeyFor(data.language, data.category, data.level)] ?? [];
  return (
    <Sheet title={t.bestTimes} onClose={onClose}>
      <p className="sheet-note">{t.categories[data.category]}, {t.levels[data.level].toLowerCase()}</p>
      {times.length === 0 ? (
        <p>{t.noTimes}</p>
      ) : (
        <ol className="times">
          {times.map((entry, i) => (
            <li key={i}><span>{entry.name}</span><span>{formatTime(entry.time)}</span></li>
          ))}
        </ol>
      )}
    </Sheet>
  );
}

function Result({ status, animal, food, time, rank, onNext }) {
  const t = useText();
  const won = status === 'won';
  return (
    <section className="result" role="status">
      <h2>{won ? t.won : t.lost}</h2>
      <p>
        {won ? t.gotFood(t.animals[animal].subject, t.foods[food]) : t.stillHungry(t.animals[animal].subject)}
        {won && time !== null && ` ${t.time(formatTime(time))}`}
        {won && rank > 0 && ` ${t.rank(rank)}`}
      </p>
      <button type="button" className="button primary" onClick={onNext}>{t.nextWord}</button>
    </section>
  );
}

export function Game({ data, update, onHome }) {
  const t = useText();
  const { animal, category, language, level, timer } = data;
  const gameKey = gameKeyFor(language, category, level);
  const seen = data.seen[gameKey] ?? [];
  const [rank, setRank] = useState(0);
  const [timesOpen, setTimesOpen] = useState(false);

  const play = usePlay({
    first: () => newRound(language, category, level, seen),
    language,
    data,
    paused: timesOpen,
    onEnd: (after) => {
      if (after.status !== 'won' || !timer) return;
      const best = addBestTime(data.bestTimes[gameKey] ?? [], { name: data.name.trim() || t.anonymous, time: seconds });
      setRank(best.rank);
      update({ bestTimes: { ...data.bestTimes, [gameKey]: best.list } });
    },
  });
  const { round, roundNumber, good, total, status, chancesLeft, mood, speech, setSpeech, tapLetter, isHasty, start } = play;
  const seconds = useStopwatch(timer && status === 'playing' && !timesOpen, roundNumber);

  useEffect(() => {
    update({ seen: { ...data.seen, [gameKey]: markSeen(seen, round.word) } });
  }, [round.word]);

  const hinting = Boolean(speech?.stays);
  const toggleHint = () => setSpeech(hinting ? null : { line: hintFor(round.word, language), stays: true });

  const nextWord = () => {
    setRank(0);
    start(newRound(language, category, level, seen));
  };

  return (
    <main className="screen game">
      <header className="topbar">
        <IconButton icon="back" label={t.back} onClick={onHome} />
        <p className="round-info">{t.categories[category]}<small>{t.levels[level]}</small></p>
        {timer && <IconButton icon="trophy" label={t.bestTimes} onClick={() => setTimesOpen(true)} />}
        {status === 'playing' && <IconButton icon="hint" label={hinting ? t.hideHint : t.showHint} pressed={hinting} onClick={toggleHint} />}
        {status === 'playing' && <IconButton icon="skip" label={t.skip} onClick={nextWord} />}
      </header>

      <section className="stage">
        <Chances left={chancesLeft} />
        {timer && <p className="clock" role="timer">{formatTime(seconds)}</p>}
        <p className="only-heard" role="status">{hinting ? speech.line : ''}</p>
        <Scene key={roundNumber} animal={animal} outfit={outfitOf(data)} mood={mood} total={total} built={good} status={status} speech={speech} />
      </section>

      <Word key={`word-${roundNumber}`} round={round} status={status} />

      <div className="controls">
        {status === 'playing' ? (
          <Keys round={round} language={language} onLetter={tapLetter} />
        ) : (
          <Result status={status} animal={animal} food={ANIMALS[animal].food} time={timer ? seconds : null} rank={rank} onNext={() => !isHasty() && nextWord()} />
        )}
      </div>

      {timesOpen && <BestTimes data={data} onClose={() => setTimesOpen(false)} />}
    </main>
  );
}
