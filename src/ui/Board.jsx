import { ALPHABETS } from '../game/alphabet.js';
import { useText } from '../i18n/index.js';

const LOW_CHANCES = 3;
const SEVEN_COLUMNS = 28; // four rows of seven; a longer alphabet gets eight

export function Chances({ left }) {
  const t = useText();
  return (
    <p className={`chances ${left <= LOW_CHANCES ? 'low' : ''}`}>
      <strong key={left}>{left}</strong> {t.chancesLeft(left)}
    </p>
  );
}

export function Word({ round, status }) {
  const t = useText();
  const found = (i) => round.guessed.includes(round.keys[i]);
  const letters = [...round.word];
  return (
    <div className="word" style={{ '--letters': letters.length }}
      role="img" aria-label={letters.map((letter, i) => (found(i) || status === 'lost' ? letter : t.blank)).join(' ')}>
      {letters.map((letter, i) => (
        <span key={i} className={found(i) ? 'tile found' : status === 'lost' ? 'tile missed' : 'tile'}>
          {(found(i) || status === 'lost') && <b>{letter}</b>}
        </span>
      ))}
    </div>
  );
}

export function Keys({ round, language, onLetter }) {
  const letters = ALPHABETS[language];
  return (
    <div className="keys" style={{ '--columns': letters.length > SEVEN_COLUMNS ? 8 : 7 }}>
      {letters.map((letter) => {
        const used = round.guessed.includes(letter);
        const state = used ? (round.keys.includes(letter) ? 'right' : 'wrong') : '';
        return (
          <button key={letter} type="button" className={`key ${state}`} disabled={used} onClick={() => onLetter(letter)}>
            {letter}
          </button>
        );
      })}
    </div>
  );
}
