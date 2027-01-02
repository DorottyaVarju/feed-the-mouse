import { useRef, useState } from 'react';
import { learnedLanguage, speakInstead } from '../game/learning/index.js';
import { defaults, THEMES } from '../game/storage.js';
import { LANGUAGES, TEXTS, useText } from '../i18n/index.js';
import { GrownUp } from './GrownUp.jsx';
import { Segments } from './Segments.jsx';
import { Sheet } from './Sheet.jsx';
import { Switch } from './Switch.jsx';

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

export function Settings({ data, update, onReset, onStory, onClose }) {
  const t = useText();
  const [deleting, setDeleting] = useState(null); // 'warned', then 'asking' a grown-up
  // The pair of languages last chosen on purpose: trying out mother tongues one after the other must not change it.
  const chosen = useRef({ language: data.language, learned: learnedLanguage(data) });

  const speak = (language) => update(speakInstead(chosen.current, language));
  const learn = (learned) => {
    chosen.current = { language: data.language, learned };
    update({ learned });
  };

  const deleteAll = () => {
    const fresh = defaults();
    chosen.current = { language: fresh.language, learned: learnedLanguage(fresh) };
    onReset(fresh);
    setDeleting(null);
  };

  return (
    <Sheet title={t.settings} onClose={onClose}>
      <LanguageSwitch name="language" legend={t.language} languages={LANGUAGES} value={data.language} onChange={speak} />
      <LanguageSwitch name="learned" legend={t.learn.target} languages={LANGUAGES.filter((language) => language !== data.language)}
        value={learnedLanguage(data)} onChange={learn} />

      <label className="field">
        <span>{t.nickname}</span>
        <input type="text" maxLength={10} autoComplete="off" enterKeyHint="done" value={data.name}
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

      <button type="button" className="button quiet" onClick={onStory}>{t.watchStory}</button>

      {deleting === null && <button type="button" className="button quiet" onClick={() => setDeleting('warned')}>{t.deleteData}</button>}
      {deleting === 'warned' && (
        <div className="confirm" ref={showWhole}>
          <p>{t.deleteWarning}</p>
          <div className="confirm-actions">
            <button type="button" className="button quiet" onClick={() => setDeleting(null)}>{t.keep}</button>
            <button type="button" className="button danger" onClick={() => setDeleting('asking')}>{t.delete}</button>
          </div>
        </div>
      )}
      {/* The sum comes last: a second tap on its button must not delete anything */}
      {deleting === 'asking' && (
        <div className="confirm" ref={showWhole}>
          <p>{t.deleteWarning}</p>
          <GrownUp onPassed={deleteAll} />
        </div>
      )}
    </Sheet>
  );
}
