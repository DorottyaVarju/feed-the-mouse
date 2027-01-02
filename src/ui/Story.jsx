import { useEffect, useRef, useState } from 'react';
import { AnimalShapes } from '../art/Animal.jsx';
import { FoodShapes } from '../art/Food.jsx';
import { useText } from '../i18n/index.js';
import { play } from '../sound/index.js';

const LEAVES_IN = 300; // ms; a second tap on the skip button must not press anything on the next screen

// The story has no words, so it is the same in every language. The movements are in styles.css, by the name of the beat.
const BEATS = [
  { name: 'hungry', lasts: 2400, mood: 'idle', sound: 'hungry' },
  { name: 'surprised', lasts: 1800, mood: 'surprised', look: [-11, 42] },
  { name: 'determined', lasts: 2300, mood: 'determined', look: [4, -3] },
  { name: 'reach', lasts: 3100, mood: 'determined', look: [0, -6] },
  { name: 'think', lasts: 3900, mood: 'thinking', look: [-22, -6] },
  { name: 'idea', lasts: 3000, mood: 'happy', look: [-14, -6], sound: 'idea' },
];

const FLOOR = 420;

function Room() {
  return (
    <>
      <defs>
        <pattern id="brick-wall" width="76" height="56" patternUnits="userSpaceOnUse">
          <path className="brick" d="M2 2h72v24H2ZM0 30h36v24H0ZM40 30h36v24H40Z" />
        </pattern>
      </defs>
      <rect x="-1500" y="-1500" width="3360" height={FLOOR + 1500} className="wall" />
      <rect x="-1500" y="-1500" width="3360" height={FLOOR + 1500} fill="url(#brick-wall)" />
      <rect x="-1500" y={FLOOR - 8} width="3360" height="1500" className="floor" />
      <rect x="-1500" y={FLOOR - 16} width="3360" height="10" className="skirting" />
      <g strokeLinejoin="round" stroke="#6b3a17" strokeWidth="5">
        <path d="M340 166v26q-24-2-28-26ZM246 166v26q-20-2-24-26Z" fill="#a9652f" />
        <path d="M196 150h158v16H196Z" fill="#c98244" />
      </g>
      <g strokeLinejoin="round" stroke="#7d2436" strokeWidth="4">
        <path d="M209 110h32q7 6 7 14v24h-46v-24q0-8 7-14Z" fill="#d4506a" />
        <path d="M207 98h36v12h-36Z" fill="#fff0c9" />
        <path d="M211 124h28v14h-28Z" fill="#fff0c9" strokeWidth="2" />
      </g>
    </>
  );
}

export function Story({ onDone }) {
  const t = useText();
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const beat = BEATS[step];
  const played = useRef(-1);

  useEffect(() => {
    if (leaving) {
      const timer = setTimeout(onDone, LEAVES_IN);
      return () => clearTimeout(timer);
    }
    if (beat.sound && played.current !== step) play(beat.sound);
    played.current = step;
    const timer = setTimeout(() => (step < BEATS.length - 1 ? setStep(step + 1) : setLeaving(true)), beat.lasts);
    return () => clearTimeout(timer);
  }, [step, leaving, onDone]);

  return (
    <main className={`story story-${beat.name} ${leaving ? 'is-leaving' : ''}`} data-theme="brown">
      <svg className="story-scene" viewBox="0 0 360 520" role="img" aria-label={t.story}>
        <Room />
        <g transform="translate(302 148)"><FoodShapes kind="cheese" /></g>
        {beat.name === 'determined' && (
          <path className="glints" d="M302 62v-16M338 76l12-12M266 76l-12-12" />
        )}

        <g className="story-walker">
          <ellipse className="shadow" cx="96" cy={FLOOR + 6} rx="52" ry="8" />
          <g className="story-hopper">
            <g className="story-turner">
              <g transform={`translate(14 ${FLOOR - 167}) scale(.7)`}>
                <AnimalShapes kind="mouse" mood={beat.mood} look={beat.look} />
                {beat.name === 'hungry' && <path className="rumbles" d="M190 160l10 10-10 10 10 10-10 10M210 150l13 13-13 13 13 13-13 13" />}
              </g>
            </g>
          </g>
        </g>

        {(beat.name === 'think' || beat.name === 'idea') && (
          <g className="thought">
            <circle className="thought-part" cx="92" cy="240" r="6" />
            <circle className="thought-part" cx="84" cy="220" r="10" />
            <path className="thought-part" d="M46 200c-34 2-44-34-20-48-18-28 12-54 38-42 14-28 58-26 68-2 30-8 52 20 34 44 18 24-6 52-34 46-20 18-66 18-86 2Z" />
            {beat.name === 'think' && [62, 96, 130].map((x, i) => <circle key={x} className="thought-dot" style={{ '--i': i }} cx={x} cy="155" r="8" />)}
            {beat.name === 'idea' && (
              <g className="thought-ladder" fill="none" strokeLinecap="round">
                {[['#6b3a17', 10], ['#c98244', 5]].map(([color, width]) => (
                  <path key={color} stroke={color} strokeWidth={width} d="M80 194L96 112M108 194L124 112M84 176h28M88 156h28M92 136h28" />
                ))}
              </g>
            )}
          </g>
        )}
      </svg>
      <button type="button" className="skip-story" onClick={() => setLeaving(true)}>{t.skipStory}</button>
    </main>
  );
}
