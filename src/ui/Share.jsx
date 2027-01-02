import { useEffect, useRef, useState } from 'react';
import { Animal } from '../art/Animal.jsx';
import { latestKnown, learnedLanguage, outfitOf, progressIn } from '../game/learning/index.js';
import { lessonsFor } from '../game/learning/words.js';
import { useText } from '../i18n/index.js';
import { newSum, sharePicture } from '../share/index.js';
import { drawPicture } from '../share/picture.js';
import { Sheet } from './Sheet.jsx';

const WORDS = 3; // a taste of what the child knows

function GrownUp({ onPassed }) {
  const t = useText();
  const [sum, setSum] = useState(newSum);
  const [answer, setAnswer] = useState('');
  const [missed, setMissed] = useState(false);

  const check = (e) => {
    e.preventDefault();
    if (Number(answer) === sum.answer) {
      onPassed();
      return;
    }
    setMissed(true);
    setSum(newSum());
    setAnswer('');
  };

  return (
    <form className="grown-up" onSubmit={check}>
      <label className="field">
        <span>{t.share.askGrownUp}</span>
        <b>{sum.question} =</b>
        <input type="text" inputMode="numeric" autoComplete="off" enterKeyHint="done" maxLength={4} value={answer}
          onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ''))} />
      </label>
      <p role="status">{missed && t.share.missed}</p>
      <button type="submit" className="button primary" disabled={!answer}>{t.share.next}</button>
    </form>
  );
}

function Picture({ data, known, text }) {
  const t = useText();
  const animal = useRef(null);
  const [picture, setPicture] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const language = learnedLanguage(data);
    const words = latestKnown(lessonsFor(data.language, language).mixed, progressIn(data, language), WORDS);
    const more = known > words.length ? t.share.more(known - words.length) : null;
    drawPicture(animal.current.querySelector('svg'), text, words, more).then((url) => active && setPicture(url), () => active && setFailed(true));
    return () => { active = false; };
  }, []);

  const send = () => {
    setFailed(false);
    sharePicture(picture, text).catch(() => setFailed(true));
  };

  return (
    <>
      <div ref={animal} hidden><Animal kind={data.animal} mood="happy" outfit={outfitOf(data)} /></div>
      <div className="share-picture">{picture && <img src={picture} alt={text} />}</div>
      <p role="status">{failed && t.share.failed}</p>
      <button type="button" className="button primary" disabled={!picture} onClick={send}>{t.share.send}</button>
    </>
  );
}

export function Share({ data, known, onClose }) {
  const t = useText();
  const text = t.share.words(known, t.learn.inLanguage[learnedLanguage(data)]);
  const [passed, setPassed] = useState(false);
  return (
    <Sheet title={t.share.title} onClose={onClose}>
      {passed ? <Picture data={data} known={known} text={text} /> : <GrownUp onPassed={() => setPassed(true)} />}
    </Sheet>
  );
}
