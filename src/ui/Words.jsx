import { useEffect, useState } from 'react';
import { collection, learnedLanguage, progressIn } from '../game/learning/index.js';
import { lessonsFor } from '../game/learning/words.js';
import { useText } from '../i18n/index.js';
import { quietMusic } from '../sound/index.js';
import { canSpeak, speak } from '../voice.js';
import { Icon } from './Icon.jsx';
import { Sheet } from './Sheet.jsx';

const SAY_TIME = 2; // seconds the music stays behind the word

export function Progress({ label, count, total, children }) {
  return (
    <>
      <span className="known-line"><span>{label}</span><span>{count} / {total}{children}</span></span>
      <span className="known-track" aria-hidden="true"><span style={{ width: `${(count / total) * 100}%` }} /></span>
    </>
  );
}

function WordList({ words, language, voice }) {
  const say = (word) => {
    quietMusic(SAY_TIME);
    speak(word, language);
  };
  return (
    <ul className="words">
      {words.map(({ id, question, answer }) => {
        const pair = <span><b lang={language}>{answer}</b> – {question}</span>;
        return (
          <li key={id}>
            {voice ? <button type="button" onClick={() => say(answer)}><Icon name="listen" />{pair}</button> : pair}
          </li>
        );
      })}
    </ul>
  );
}

// The words the child knows and the ones being practised. New words stay a secret: they are still to be guessed.
export function Words({ data, onClose }) {
  const t = useText();
  const language = learnedLanguage(data);
  const [voice, setVoice] = useState(false);
  const { topics, practising, count, total, waiting } = collection(lessonsFor(data.language, language), data.lesson, progressIn(data, language));

  useEffect(() => {
    let active = true;
    canSpeak(language).then((can) => active && setVoice(can));
    return () => { active = false; };
  }, []);

  return (
    <Sheet title={t.learn.myWords} onClose={onClose}>
      <p className="known"><Progress label={t.learn.topics[data.lesson]} count={count} total={total} /></p>
      {count + practising.length === 0 && <p>{t.learn.noWords}</p>}
      {topics.map(({ topic, words, total: all }) => (
        <section key={topic}>
          {data.lesson === 'mixed' && <h3 className="known-line"><span>{t.learn.topics[topic]}</span><span>{words.length} / {all}</span></h3>}
          <WordList words={words} language={language} voice={voice} />
        </section>
      ))}
      {practising.length > 0 && (
        <section>
          <h3>{t.learn.practising}</h3>
          <WordList words={practising} language={language} voice={voice} />
        </section>
      )}
      {waiting > 0 && count + practising.length > 0 && <p className="words-waiting">{t.learn.waiting(waiting)}</p>}
    </Sheet>
  );
}
