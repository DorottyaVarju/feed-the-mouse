import { useRef, useState } from 'react';
import { ANIMALS, Animal } from '../art/Animal.jsx';
import { knownCount, learnedLanguage, outfitOf, progressIn, wardrobe } from '../game/learning/index.js';
import { lessonsFor, LESSON_TOPICS } from '../game/learning/words.js';
import { CATEGORIES, LEVELS } from '../game/words/index.js';
import { useText } from '../i18n/index.js';
import { Icon, IconButton } from './Icon.jsx';
import { Share } from './Share.jsx';
import { Switch } from './Switch.jsx';
import { Progress, Words } from './Words.jsx';

const KINDS = Object.keys(ANIMALS);
const SWIPE = 40;

function Choice({ legend, name, options, labels, value, onChange }) {
  return (
    <fieldset className={`choice choice-${name}`}>
      <legend>{legend}</legend>
      <div className="choice-options">
        {options.map((option) => (
          <label key={option}>
            <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
            <span>{labels[option]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Known({ data, language, onOpen }) {
  const t = useText();
  const words = lessonsFor(data.language, language)[data.lesson];
  const count = knownCount(words, progressIn(data, language));
  return (
    <button type="button" className="known" onClick={onOpen}>
      <Progress label={t.learn.myWords} count={count} total={words.length}><Icon name="next" /></Progress>
    </button>
  );
}

export function Home({ data, update, onPlay, onSettings }) {
  const t = useText();
  const startX = useRef(null);
  const [sharing, setSharing] = useState(false);
  const [showsWords, setShowsWords] = useState(false);
  const step = (by) => update({ animal: KINDS[(KINDS.indexOf(data.animal) + by + KINDS.length) % KINDS.length] });

  const endSwipe = (e) => {
    const moved = e.clientX - startX.current;
    if (startX.current !== null && Math.abs(moved) > SWIPE) step(moved < 0 ? 1 : -1);
    startX.current = null;
  };

  // Sized for the longest title, so it stays put while the animals change.
  const titleLength = Math.max(...KINDS.map((kind) => `${t.feed} ${t.animals[kind].fed}`.length));

  const learned = learnedLanguage(data);
  const known = data.learning ? knownCount(lessonsFor(data.language, learned).mixed, progressIn(data, learned)) : 0;
  const outfits = wardrobe(data);
  const changeOutfit = () => update({ outfit: outfits[(Math.max(outfits.indexOf(data.outfit), 0) + 1) % outfits.length] });

  return (
    <main className="screen home">
      <header className="topbar">
        <p className="greeting">{data.name.trim() && t.hi(data.name.trim())}</p>
        {known > 0 && <IconButton icon="share" label={t.share.title} onClick={() => setSharing(true)} />}
        <IconButton icon="outfit" label={t.changeOutfit} onClick={changeOutfit} />
        <IconButton icon="settings" label={t.settings} onClick={onSettings} />
      </header>

      <h1 className="title" style={{ '--length': titleLength }}>{t.feed} <span key={data.animal}>{t.animals[data.animal].fed}</span></h1>

      <section className="picker" aria-label={t.pickAnimal}
        onPointerDown={(e) => { startX.current = e.clientX; }}
        onPointerUp={endSwipe}
        onPointerCancel={() => { startX.current = null; }}>
        <IconButton icon="back" label={t.previousAnimal} onClick={() => step(-1)} />
        <Animal key={data.animal} kind={data.animal} label={t.animals[data.animal].name} outfit={outfitOf(data)} className="picker-animal" />
        <IconButton icon="next" label={t.nextAnimal} onClick={() => step(1)} />
      </section>

      <div className="options">
        {data.learning ? (
          <>
            <Choice legend={`${t.learn.target}: ${t.learn.languages[learned]}`} name="lesson" options={LESSON_TOPICS} labels={t.learn.topics} value={data.lesson} onChange={(lesson) => update({ lesson })} />
            <Known data={data} language={learned} onOpen={() => setShowsWords(true)} />
          </>
        ) : (
          <>
            <Choice legend={t.topic} name="category" options={CATEGORIES} labels={t.categories} value={data.category} onChange={(category) => update({ category })} />
            <Choice legend={t.level} name="level" options={LEVELS} labels={t.levels} value={data.level} onChange={(level) => update({ level })} />
            <Switch label={t.clock} checked={data.timer} onChange={(timer) => update({ timer })} />
          </>
        )}
        <button type="button" className="button primary" onClick={onPlay}>{data.learning ? t.learn.start : t.play}</button>
      </div>

      {showsWords && <Words data={data} onClose={() => setShowsWords(false)} />}
      {sharing && <Share data={data} known={known} onClose={() => setSharing(false)} />}
    </main>
  );
}
