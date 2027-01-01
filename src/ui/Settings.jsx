import { useRef, useState } from 'react';
import { learnedLanguage, speakInstead } from '../game/learning/index.js';
import { LANGUAGES, TEXTS, useText } from '../i18n/index.js';
import { Segments } from './Segments.jsx';
import { Sheet } from './Sheet.jsx';
import { Switch } from './Switch.jsx';

const THEMES = ['brown', 'pink', 'blue', 'green', 'purple'];

// The question opens at the very bottom: on a small phone its buttons would stay out of sight.
const showWhole = (element) => element?.scrollIntoView({ block: 'end' });

function LanguageSwitch({ name, legend, languages, value, onChange }) {
  const t = useText();
  return (
    <fieldset className="field">
      <legend>{legend}: <b>{t.learn.languages[value]}</b></legend>
      <Segments name={name} value={value} onChange={onChange}
        options={languages.map((language) => [language, language.toUpperCase(), TEXTS[language].languageName])} />
    </fieldset>
  );
}

export function Settings({ data, update, onReset, onClose }) {
  const t = useText();
  const [confirming, setConfirming] = useState(false);
  // The pair of languages last chosen on purpose: trying out mother tongues one after the other must not change it.
  const chosen = useRef({ language: data.language, learned: learnedLanguage(data) });

  const speak = (language) => update(data.learning ? speakInstead(chosen.current, language) : { language });
  const learn = (changes) => {
    chosen.current = { language: data.language, learned: learnedLanguage({ ...data, ...changes }) };
    update(changes);
  };

  return (
    <Sheet title={t.settings} onClose={onClose}>
      <LanguageSwitch name="language" legend={t.language} languages={LANGUAGES} value={data.language} onChange={speak} />
      <Switch label={t.learn.mode} checked={data.learning} onChange={(learning) => learn({ learning })} />
      {data.learning && (
        <LanguageSwitch name="learned" legend={t.learn.target} languages={LANGUAGES.filter((language) => language !== data.language)}
          value={learnedLanguage(data)} onChange={(learned) => learn({ learned })} />
      )}

      <label className="field">
        <span>{t.nickname}</span>
        <input type="text" maxLength={10} autoComplete="off" enterKeyHint="done" placeholder={t.anonymous} value={data.name}
          onChange={(e) => update({ name: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && e.target.blur()} />
      </label>

      <fieldset className="field">
        <legend>{t.color}</legend>
        <div className="swatches">
          {THEMES.map((theme) => (
            <label key={theme} className="swatch" data-theme={theme}>
              <input type="radio" name="theme" aria-label={t.colors[theme]} checked={data.theme === theme} onChange={() => update({ theme })} />
            </label>
          ))}
        </div>
      </fieldset>

      <Switch label={t.music} checked={data.music} onChange={(music) => update({ music })} />
      <Switch label={t.sounds} checked={data.sounds} onChange={(sounds) => update({ sounds })} />
      <Switch label={t.vibration} checked={data.vibration} onChange={(vibration) => update({ vibration })} />

      {confirming ? (
        <div className="confirm" ref={showWhole}>
          <p>{t.deleteWarning}</p>
          <div className="confirm-actions">
            <button type="button" className="button quiet" onClick={() => setConfirming(false)}>{t.keep}</button>
            <button type="button" className="button danger" onClick={() => { onReset(); setConfirming(false); }}>{t.delete}</button>
          </div>
        </div>
      ) : (
        <button type="button" className="button quiet" onClick={() => setConfirming(true)}>{t.deleteData}</button>
      )}
    </Sheet>
  );
}
