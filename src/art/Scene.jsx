import { ANIMALS, AnimalShapes } from './Animal.jsx';
import { FoodShapes } from './Food.jsx';

const FLOOR = 296;
const TOP = 104;
const LEAN = 32; // the right rail ends at the edge of the shelf, never over it
const LEFT = 152;
const WIDTH = 46;

const railX = (y) => LEFT + ((FLOOR - y) / (FLOOR - TOP)) * LEAN;

// A ladder piece for every letter to find: two rails, then the rungs from the floor up.
function ladderPieces(total) {
  const rail = (shift) => `M${LEFT + shift} ${FLOOR}L${LEFT + LEAN + shift} ${TOP}`;
  const rungs = Array.from({ length: total - 2 }, (_, i) => {
    const y = FLOOR - ((i + 1) * (FLOOR - TOP)) / (total - 1);
    return `M${railX(y)} ${y}h${WIDTH}`;
  });
  return [rail(0), rail(WIDTH), ...rungs];
}

function Piece({ d, width }) {
  return (
    <>
      <path d={d} stroke="#6b3a17" strokeWidth={width} />
      <path d={d} stroke="#c98244" strokeWidth={width - 6} />
    </>
  );
}

export function Scene({ animal, outfit, mood, total, built, status, speech }) {
  const pieces = ladderPieces(total);
  // Long words need many rungs: thinner ones keep clear gaps between them.
  const widthOf = (i) => (i >= 2 && total > 6 ? 11 : 14);
  // Rungs are painted first so the rails overlap their ends.
  const order = pieces.map((_, i) => i).reverse();

  return (
    <svg className={`scene is-${status}`} viewBox="0 0 360 330" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <mask id="bites" maskUnits="userSpaceOnUse" x="-60" y="-80" width="140" height="90">
          <rect x="-60" y="-80" width="140" height="90" fill="#fff" />
          <g fill="#000">
            <path className="bite bite-1" d="M-60-80h34q12 10 4 22t4 22-4 20 0 20h-38Z" />
            <path className="bite bite-2" d="M-60-80h58q12 10 4 22t4 22-4 20 0 20h-62Z" />
            <path className="bite bite-3" d="M-60-80h140v90h-140Z" />
          </g>
        </mask>
      </defs>

      <rect x="-1500" y={FLOOR - 8} width="3360" height="600" className="floor" />
      <rect x="-1500" y={FLOOR - 16} width="3360" height="10" className="skirting" />

      <g strokeLinejoin="round" stroke="#6b3a17" strokeWidth="5">
        <path d="M336 138v26q-24-2-28-26ZM272 138v26q-20-2-24-26Z" fill="#a9652f" />
        <path d="M232 122h122v16H232Z" fill="#c98244" />
      </g>

      <g transform="translate(300 120)">
        <g className="food" mask={status === 'won' ? 'url(#bites)' : undefined}>
          <FoodShapes kind={ANIMALS[animal].food} />
        </g>
      </g>

      <g fill="none" strokeLinecap="round">
        <g className="ghost">
          {pieces.map((d, i) => i >= built && <path key={d} d={d} strokeWidth={widthOf(i) - 4} />)}
        </g>
        {order.filter((i) => i < built).map((i) => (
          <g key={pieces[i]} className="piece" style={{ '--i': i }}>
            <Piece d={pieces[i]} width={widthOf(i)} />
          </g>
        ))}
      </g>

      <ellipse className="shadow" cx="80" cy={FLOOR + 6} rx="46" ry="7" />
      <g className="walker">
        <g transform="translate(8 148) scale(.62)">
          <AnimalShapes kind={animal} mood={mood} outfit={outfit} />
        </g>
      </g>

      {speech && (
        <foreignObject x="10" y="20" width="216" height="104">
          <div className="bubble-place">
            <p key={speech.line} className="bubble">{speech.line}</p>
          </div>
        </foreignObject>
      )}

      {/* Above the empty shelf: over the animal's head there is no room on a small phone. */}
      {status === 'won' && (
        <g className="hearts" fill="#e8435f">
          {[[276, 84], [308, 72], [338, 90]].map(([x, y], i) => (
            <path key={x} style={{ '--i': i }} transformOrigin={`${x} ${y}`} d={`M${x} ${y + 9}q-15-9-9-17 6-4 9 3 3-7 9-3 6 8-9 17Z`} />
          ))}
        </g>
      )}
    </svg>
  );
}
