import { useEffect } from 'react';
import { AnimalShapes } from '../art/Animal.jsx';
import { FoodShapes } from '../art/Food.jsx';
import { useText } from '../i18n/index.js';
import { MadeBy } from './MadeBy.jsx';

const SHOWN_FOR = 1500;

// Continues Android's own loading picture (splash_scene.xml): the same room and the
// same mouse in the same place, now with a progress bar.
export function Loading({ onDone }) {
  const t = useText();
  useEffect(() => {
    let active = true;
    const shown = new Promise((resolve) => setTimeout(resolve, SHOWN_FOR));
    Promise.all([shown, document.fonts.ready]).then(() => active && onDone());
    return () => { active = false; };
  }, [onDone]);

  return (
    <main className="loading" data-theme="brown" style={{ '--shown-for': `${SHOWN_FOR}ms` }}>
      <svg className="loading-bricks" viewBox="0 0 360 480" aria-hidden="true">
        <path d="M22 70h52v20H22ZM78 70h34v20H78ZM40 94h52v20H40ZM262 150h34v20h-34ZM300 150h40v20h-40ZM276 174h52v20h-52Z" />
      </svg>
      <svg className="loading-mouse" viewBox="0 0 108 108" aria-hidden="true">
        <g transform="translate(54 54) scale(.22) translate(-117 -117)">
          <AnimalShapes kind="mouse" />
        </g>
      </svg>
      <div className="loading-track" role="progressbar" aria-label={t.loading}>
        <div className="loading-fill" />
        <div className="loading-cheese">
          <svg viewBox="-50 -68 100 72" aria-hidden="true"><FoodShapes kind="cheese" /></svg>
        </div>
      </div>
      <MadeBy />
    </main>
  );
}
