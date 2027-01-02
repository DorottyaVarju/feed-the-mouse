import './outline.css';
import { Coat, Held, OnEyes, OnHead, OnNeck } from './Outfit.jsx';

export const ANIMALS = {
  mouse: { food: 'cheese' },
  panda: { food: 'bamboo' },
  bunny: { food: 'carrot' },
  bear: { food: 'honey' },
};

// The original drawings, redone as vectors. Shapes keep the coordinates of the
// old 1123 x 794 pictures; this places them in the space the outfits use.
const PLACE = 'translate(-82.4 -26.6) scale(.36)';

const COATS = {
  mouse: { line: '#3d3d42', fur: '#9a9a9e', shade: '#626267', near: '#7e7e83', farArm: '#b4b4b8', farFoot: '#b4b4b8' },
  panda: { line: '#161616', fur: '#f2f2f2', shade: '#d6d6d6', body: '#444444', bodyShade: '#161616', belly: '#f2f2f2', near: '#808080', nearShade: '#161616', farArm: '#444444', farFoot: '#444444' },
  bunny: { line: '#45454d', fur: '#a9a9b2', shade: '#7a7a84', belly: '#e6e6ea', near: '#a9a9b2', farArm: '#96969f', farFoot: '#878790' },
  bear: { line: '#48301d', fur: '#a98467', shade: '#73583f', near: '#856349', farArm: '#856349', farFoot: '#94714f' },
};

// The left side of the head is the same for everyone, the snout is not.
const HEAD_LEFT = '-46 14-94 14-135-4-52-26-98-88-98-136 0-90 65-155 145-152Z';
const HEADS = {
  mouse: `M580 220c62 3 128 62 160 121 8 11 28 4 50 0l13 14c-7 20-12 34-23 51-33 50-74 94-112 106${HEAD_LEFT}`,
  round: `M580 220c62 3 126 62 160 121 24 16 42 34 38 62-8 50-60 86-110 109${HEAD_LEFT}`,
};

const line = (color, width = 12) => ({ fill: 'none', stroke: color, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' });
const Shine = ({ d, width = 11 }) => <path d={d} {...line('#fff', width)} opacity=".85" />;

// A paw: a dome with softly rounded corners, `x` is its left edge and `y` its base.
function Paw({ x, y, color, shade }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M12 0Q0 0 2-13C10-58 42-84 84-84s74 26 82 71q2 13-10 13Z" fill={color} />
      {shade && <path d="M8-14C13-38 24-56 42-68" {...line(shade, 9)} />}
      <Shine d="M133-63q19 14 24 46" width={10} />
    </g>
  );
}

function Outlined({ color, children }) {
  return (
    <>
      <g className="outline" style={{ color }}>{children}</g>
      {children}
    </>
  );
}

function Tail({ kind, coat }) {
  if (kind === 'mouse') {
    return (
      <g className="tail">
        <path d="M460 678C380 680 318 668 315 571" {...line(coat.near, 22)} />
        <path d="M458 684C376 688 313 672 311 574" {...line(coat.shade, 11)} />
      </g>
    );
  }
  const color = { panda: coat.body, bunny: '#eeeef1', bear: coat.near }[kind];
  return (
    <g className="tail">
      <circle cx="402" cy="642" r="45" fill={color} />
      <path d="M369 622q-10 36 30 52" {...line(coat.bodyShade ?? coat.shade, 10)} />
    </g>
  );
}

function Ears({ kind, coat }) {
  switch (kind) {
    case 'mouse':
      return (
        <>
          <circle cx="622" cy="185" r="134" fill={coat.farArm} />
          <Shine d="M716 103c40 50 38 120-8 168" />
          <circle cx="430" cy="207" r="165" fill={coat.near} />
          <path d="M315 95C225 190 272 364 423 367" {...line(coat.shade)} />
          <circle cx="432" cy="217" r="90" fill="#ffd5d5" />
        </>
      );
    case 'bunny':
      return (
        <g strokeLinejoin="round">
          <path d="M600 226L668 56l66 124-58 86Z" fill="#f2f2f2" stroke="#f2f2f2" strokeWidth="8" />
          <path d="M621 234c22-46 38-138 74-151l26 46c-12 52-40 92-68 122Z" fill="#fda6bf" />
          <path d="M668 51c34-13 64-16 84 0 30 22 46 48 45 74-1 28-10 50-15 76-7 36-20 57-35 57-16 0-20-25-17-74-10-58-34-98-62-133Z" fill={coat.fur} />
          <path d="M772 74c18 24 18 50 8 92" {...line('#fff', 9)} opacity=".7" />
          <path d="M470 278L368 106l134 18 40 108Z" fill="#f2f2f2" stroke="#f2f2f2" strokeWidth="8" />
          <path d="M403 98c-2 34 22 72 46 108l40 58 27-22c-20-60-26-94-60-142Z" fill="#fda6bf" />
          <path d="M363 101c12-36 26-62 50-70 50-14 82 2 111 36l26 34c24 30 32 48 28 58-8 16-38 8-72-29-50-28-90-34-143-29Z" fill={coat.fur} />
          <path d="M382 74c10-20 20-30 38-34" {...line(coat.shade, 9)} />
        </g>
      );
    case 'panda':
      return (
        <>
          <circle cx="640" cy="225" r="64" fill={coat.body} />
          <path d="M687 184q26 42-2 82" {...line(coat.bodyShade, 8)} />
          <circle cx="438" cy="272" r="86" fill={coat.body} />
          <path d="M378 213C334 262 364 356 436 355" {...line(coat.bodyShade, 8)} />
          <circle cx="440" cy="278" r="47" fill="#838383" />
        </>
      );
    default:
      return (
        <>
          <circle cx="645" cy="213" r="66" fill={coat.near} />
          <Shine d="M692 172q28 42-4 86" width={8} />
          <circle cx="436" cy="248" r="81" fill={coat.fur} />
          <path d="M379 192C336 238 362 326 433 327" {...line(coat.shade, 8)} />
          <circle cx="437" cy="253" r="44" fill="#f0d9b5" />
        </>
      );
  }
}

const MOUSE_MOUTHS = {
  idle: 'M672 466q22 22 44 2',
  happy: 'M669 432a33 33 0 0 0 54 29',
  sad: 'M672 478q22-22 44-3',
  // Only the mouse has a story to act in.
  surprised: 'M694 448a13 16 0 1 0 .1 0Z',
  determined: 'M664 450q28 30 58-6',
  thinking: 'M670 470q12-12 23-3t24-5',
};
const BROWS = {
  sad: 'M548 262q24-20 54-18',
  surprised: 'M548 250q34-30 76-12',
  determined: 'M556 262q32-20 70-4',
  thinking: 'M550 256q30-22 70-20',
};
const MOUTHS = {
  idle: 'M705 406q30 26 52-14q4 12 13 17',
  happy: 'M697 396q32 54 60-4q5 16 17 16',
  sad: 'M757 390v12M712 422q28-32 56-8',
};

function Snout({ kind, mood }) {
  if (kind === 'mouse') {
    return (
      <>
        <circle cx="817" cy="325" r="6" fill="#fff" />
        <path d={MOUSE_MOUTHS[mood]} {...line('#ffccd0')} />
      </>
    );
  }
  if (kind === 'bear') {
    return (
      <>
        <g transform="translate(-22 10)">
          <path d={MOUTHS[mood]} {...line('#3b2314', 8)} />
          <path d="M723 356c6-24 64-24 65 0 0 12-18 26-28 36-10-4-36-24-37-36Z" fill="#3b2314" />
          <ellipse cx="750" cy="350" rx="10" ry="4" fill="#fff" opacity=".6" />
        </g>
      </>
    );
  }
  return (
    <>
      {kind === 'bunny' && (
        <>
          <path d="M676 355q24-1 46 7M684 390q20-11 40-12M784 363l17-2M776 378l25 6" {...line('#77777f', 4)} />
          {mood !== 'sad' && <path d="M748 400h17v28q-8 7-17 0Z" fill="#fff" stroke="#b3b3b3" strokeWidth="3" strokeLinejoin="round" />}
        </>
      )}
      <path d={MOUTHS[mood]} {...line('#161616', 7)} />
      <path d="M726 347h56q8 0 5 9c-5 14-18 24-29 32-15-7-28-17-35-32q-4-9 3-9Z" fill={kind === 'bunny' ? '#fda6bf' : '#6f6f6f'} />
      <ellipse cx="746" cy="354" rx="10" ry="3.5" fill="#fff" opacity=".6" />
    </>
  );
}

// Every animal shares one skeleton, so every outfit fits every animal.
// Outfits are painted after the part they sit on, so the animal never hides them.
// look: how far the pupil moves from its usual place, [x, y].
export function AnimalShapes({ kind, mood = 'idle', outfit, look }) {
  const coat = COATS[kind];
  const body = coat.body ?? coat.fur;
  const inCoat = outfit === 'raincoat';

  return (
    <g className={`animal mood-${mood}`}>
      <g transform={PLACE}>
        <Outlined color={coat.line}>
          <Tail kind={kind} coat={coat} />
          <g className="far-arm"><Paw x={575} y={612} color={coat.farArm} /></g>
          <Paw x={508} y={758} color={coat.farFoot} />
          <path d="M545 428c84 0 146 60 146 138S628 706 545 706 392 644 392 558s69-130 153-130Z" fill={body} />
          <Paw x={420} y={758} color={coat.near} shade={coat.nearShade ?? coat.shade} />
        </Outlined>
        {coat.belly && <ellipse cx="610" cy="590" rx="68" ry="88" fill={coat.belly} />}
        <path d="M462 444C380 496 378 620 466 683" {...line(coat.bodyShade ?? coat.shade)} />
        <Shine d="M676 508c14 62 2 126-62 172" />
        <Paw x={420} y={758} color={coat.near} shade={coat.nearShade ?? coat.shade} />
      </g>
      <Coat outfit={outfit} />
      <g transform={PLACE}>
        <g className="arm">
          <Paw x={495} y={611} color={inCoat ? '#f4b62c' : coat.near} shade={inCoat ? '#a56a08' : coat.shade} />
        </g>
      </g>
      <g className="head">
        <g transform={PLACE}>
          <Outlined color={coat.line}>
            <Ears kind={kind} coat={coat} />
            <path d={HEADS[kind] ?? HEADS.round} fill={coat.fur} />
            {kind === 'mouse' && <circle cx="810" cy="333" r="25" fill="#ffd5d5" />}
            {kind === 'bear' && <ellipse cx="707" cy="394" rx="65" ry="61" fill="#f0d9b5" />}
          </Outlined>
          <path d="M558 229C446 246 412 352 455 430c18 36 42 64 78 78" {...line(coat.shade)} />
          {kind === 'panda' && (
            <path d="M499 350c1-30 61-78 94-78 37 0 55 28 57 53 6 35 8 71-18 73-52 2-134-18-133-48Z" fill="#161616" />
          )}
          <g className="blink">
            <circle cx="595" cy="332" r="47" fill="#fff" />
            <g className="pupil" style={look && { transform: `translate(${look[0]}px, ${look[1]}px)` }}>
              <circle cx="614" cy="313" r="20" fill="#161214" />
              <circle cx="621" cy="305" r="6" fill="#fff" />
            </g>
          </g>
          {BROWS[mood] && <path d={BROWS[mood]} {...line(kind === 'panda' ? '#161616' : mood === 'sad' ? coat.shade : coat.line, mood === 'sad' ? 11 : 14)} />}
          <Snout kind={kind} mood={mood} />
        </g>
        <OnEyes outfit={outfit} />
        <OnHead outfit={outfit} />
      </g>
      <OnNeck outfit={outfit} />
      <Held outfit={outfit} />
    </g>
  );
}

export function Animal({ kind, label, mood, outfit, className }) {
  return (
    <svg viewBox="-12 -44 252 296" className={className} role="img" aria-label={label}>
      <AnimalShapes kind={kind} mood={mood} outfit={outfit} />
    </svg>
  );
}
