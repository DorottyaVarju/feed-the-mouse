import { useCallback, useEffect, useRef, useState } from 'react';
import { defaults, load, save } from './game/storage.js';
import { TextContext, TEXTS } from './i18n/index.js';
import { onBackButton } from './native.js';
import { setSound } from './sound/index.js';
import { Game } from './ui/Game.jsx';
import { Home } from './ui/Home.jsx';
import { Learn } from './ui/Learn.jsx';
import { Loading } from './ui/Loading.jsx';
import { Settings } from './ui/Settings.jsx';
import { Story } from './ui/Story.jsx';

export default function App() {
  const [data, setData] = useState(load);
  const [screen, setScreen] = useState('loading');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const showStory = useCallback(() => setScreen('story'), []);
  const showHome = useCallback(() => setScreen('home'), []);
  const update = (changes) => setData((current) => ({ ...current, ...changes }));

  useEffect(() => save(data), [data]);
  useEffect(() => {
    document.documentElement.dataset.theme = data.theme;
  }, [data.theme]);
  useEffect(() => {
    document.documentElement.lang = data.language;
  }, [data.language]);

  useEffect(() => {
    setSound({ music: data.music && screen !== 'loading', effects: data.sounds });
  }, [data.music, data.sounds, screen]);

  const back = useRef(null);
  useEffect(() => {
    back.current = () => {
      const sheet = document.querySelector('dialog[open]');
      if (sheet) sheet.close();
      else if (screen === 'game' || screen === 'story') setScreen('home');
      else return false;
      return true;
    };
  });
  useEffect(() => onBackButton(() => back.current()), []);

  return (
    <TextContext value={TEXTS[data.language]}>
      {screen === 'loading' && <Loading language={data.language} onDone={showStory} />}
      {screen === 'story' && <Story onDone={showHome} />}
      {screen === 'home' && (
        <Home data={data} update={update} onPlay={() => setScreen('game')} onSettings={() => setSettingsOpen(true)} />
      )}
      {screen === 'game' && data.learning && <Learn data={data} update={update} onHome={showHome} />}
      {screen === 'game' && !data.learning && <Game data={data} update={update} onHome={showHome} />}
      {settingsOpen && (
        <Settings data={data} update={update} onReset={() => setData(defaults())} onClose={() => setSettingsOpen(false)} />
      )}
    </TextContext>
  );
}
