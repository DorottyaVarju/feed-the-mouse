import { useEffect, useState } from 'react';
import { AnimalShapes } from '../art/Animal.jsx';
import { useText } from '../i18n/index.js';
import { MadeBy } from './MadeBy.jsx';

const SHOWN_FOR = 2000;
const SLICES = 8;
const SLICE_TIME = SHOWN_FOR / (SLICES + 1); // the whole cheese is seen for a moment too

// One slice of a round cheese seen from above, its tip in the middle of the wheel.
function Slice({ i }) {
  const half = Math.PI / SLICES;
  const x = 50 * Math.sin(half);
  const y = -50 * Math.cos(half);
  return (
    <g transform={`rotate(${(i + 0.5) * (360 / SLICES)})`}>
      <g className="slice" style={{ '--i': i }}>
        <path d={`M0 0L${-x} ${y}A50 50 0 0 1 ${x} ${y}Z`} fill="#ffd94f" stroke="#a86a05" strokeWidth="2.5" strokeLinejoin="round" />
        <path d={`M${-x * 0.88} ${y * 0.94}A46 46 0 0 1 ${x * 0.88} ${y * 0.94}`} fill="none" stroke="#f2a722" strokeWidth="5" />
        <g fill="#e9a31b">
          <circle cx={i % 2 ? 5 : -5} cy="-35" r="4" />
          <circle cx={i % 2 ? -4 : 3} cy="-24" r="2.6" />
        </g>
      </g>
    </g>
  );
}

// Counts along with the slices.
function Percent({ language }) {
  const [part, setPart] = useState(0);
  useEffect(() => {
    const from = performance.now();
    const timer = setInterval(() => {
      const now = Math.min((performance.now() - from) / (SLICES * SLICE_TIME), 1);
      setPart(now);
      if (now === 1) clearInterval(timer);
    }, 40);
    return () => clearInterval(timer);
  }, []);
  return <p className="loading-percent" aria-hidden="true">{part.toLocaleString(language, { style: 'percent' })}</p>;
}

// Continues Android's own loading picture (splash_scene.xml): the same room and the
// same mouse in the same place, now with a cheese that is put together slice by slice.
export function Loading({ language, onDone }) {
  const t = useText();
  useEffect(() => {
    let active = true;
    const shown = new Promise((resolve) => setTimeout(resolve, SHOWN_FOR));
    Promise.all([shown, document.fonts.ready]).then(() => active && onDone());
    return () => { active = false; };
  }, [onDone]);

  return (
    <main className="loading" data-theme="brown" style={{ '--slice-time': `${SLICE_TIME}ms` }}>
      <svg className="loading-bricks" viewBox="0 0 360 480" aria-hidden="true">
        <path d="M22 70h52v20H22ZM78 70h34v20H78ZM40 94h52v20H40ZM262 150h34v20h-34ZM300 150h40v20h-40ZM276 174h52v20h-52Z" />
      </svg>
      <svg className="loading-mouse" viewBox="0 0 108 108" aria-hidden="true">
        <g transform="translate(54 54) scale(.22) translate(-117 -117)">
          <AnimalShapes kind="mouse" />
        </g>
      </svg>
      <svg className="loading-cheese" viewBox="-54 -54 108 108" role="progressbar" aria-label={t.loading}>
        <circle r="52" className="loading-plate" />
        {Array.from({ length: SLICES }, (_, i) => <Slice key={i} i={i} />)}
      </svg>
      <Percent language={language} />
      <MadeBy />
    </main>
  );
}
