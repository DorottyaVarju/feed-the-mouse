import { almostKnown, collection, learnedLanguage, progressIn } from '../game/learning/index.js';
import { lessonsFor } from '../game/learning/words.js';
import { useText } from '../i18n/index.js';
import { quietMusic } from '../sound/index.js';
import { speak } from '../voice.js';
import { Icon } from './Icon.jsx';
import { Sheet } from './Sheet.jsx';

const SAY_TIME = 2; // seconds the music stays behind the word

// almost: words guessed once, shown paler
export function Progress({ label, count, almost, total, children }) {
  return (
    <>
      <span className="known-line"><span>{label}</span><span>{count} / {total}{children}</span></span>
      <span className="known-track" aria-hidden="true">
        {[count + almost, count].map((n, i) => <span key={i} style={{ width: `${(n / total) * 100}%` }} />)}
      </span>
    </>
  );
}

function WordList({ words, language }) {
  const say = (id) => {
    quietMusic(SAY_TIME);
    speak(id, language);
  };
  return (
    <ul className="words">
      {words.map(({ id, question, answer }) => (
        <li key={id}>
          <button type="button" onClick={() => say(id)}>
            <Icon name="listen" />
            <span><b lang={language}>{answer}</b> – {question}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

// The words the child knows and the ones being practised. New words stay a secret: they are still to be guessed.
export function Words({ data, onClose }) {
  const t = useText();
  const language = learnedLanguage(data);
  const lessons = lessonsFor(data.language, language);
  const progress = progressIn(data, language);
  const { topics, practising, count, total, waiting } = collection(lessons, data.lesson, progress);
  const { now, tomorrow } = almostKnown(lessons[data.lesson], progress);

  return (
    <Sheet title={t.learn.myWords} onClose={onClose}>
      <p className="known"><Progress label={t.learn.topics[data.lesson]} count={count} almost={now + tomorrow} total={total} /></p>
      {count + practising.length === 0 && <p>{t.learn.noWords}</p>}
      {topics.map(({ topic, words, total: all }) => (
        <section key={topic}>
          {data.lesson === 'mixed' && <h3 className="known-line"><span>{t.learn.topics[topic]}</span><span>{words.length} / {all}</span></h3>}
          <WordList words={words} language={language} />
        </section>
      ))}
      {practising.length > 0 && (
        <section>
          <h3>{t.learn.practising}</h3>
          <WordList words={practising} language={language} />
        </section>
      )}
      {waiting > 0 && count + practising.length > 0 && <p className="words-waiting">{t.learn.waiting(waiting)}</p>}
    </Sheet>
  );
}
