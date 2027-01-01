// Outfit pieces, split by the layer of the animal they belong to.

function Balloon({ x, y, color, heart, scale = 1 }) {
  return (
    <g>
      <path d={`M${x} ${y + 30 * scale}C${x + 4} ${y + 80} ${x + 30} 196 114 190`} fill="none" stroke="#6d4a56" strokeWidth="2.5" />
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {heart ? (
          <path d="M0 32C-20 14-32 2-30-12-28-26-10-30 0-14 10-30 28-26 30-12 32 2 20 14 0 32Z" fill={color} />
        ) : (
          <path d="M0-32c17 0 27 13 27 30S14 29 4 31l3 7H-7l3-7C-14 29-27 15-27-2s10-30 27-30Z" fill={color} />
        )}
        <path d={heart ? 'M-20-9q1-7 7-8' : 'M-16-6q1-10 9-14'} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" />
      </g>
    </g>
  );
}

export function Coat({ outfit }) {
  if (outfit !== 'raincoat') return null;
  return (
    <g stroke="#a56a08" strokeWidth="5" strokeLinejoin="round">
      <path d="M112 138c32 0 51 27 54 60q2 18-2 28q-50 14-104 0q-4-12 0-28c4-33 20-60 52-60Z" fill="#ffc83d" />
      <path d="M138 148q12 36 8 82" fill="none" strokeWidth="3.5" />
      <g fill="#fff3cf" strokeWidth="3">
        <circle cx="133" cy="180" r="5" />
        <circle cx="134" cy="204" r="5" />
      </g>
    </g>
  );
}

export function OnNeck({ outfit }) {
  if (outfit !== 'scarf') return null;
  return (
    <g stroke="#8c2f2a" strokeWidth="4" strokeLinejoin="round">
      <path d="M132 164l22 4 2 48-22 3Z" fill="#e85d4a" />
      <path d="M134 182l21-1M134 199l21-1" stroke="#ffe1a8" strokeWidth="7" />
      <path d="M70 150q44 26 92 0q9 10 2 20q-50 26-98 0q-6-10 4-20Z" fill="#e85d4a" />
      <path d="M88 160l-4 16M112 165v17M137 162l4 16" stroke="#ffe1a8" strokeWidth="7" />
    </g>
  );
}

function Basket({ children }) {
  return (
    <g>
      <path d="M88 206q24-44 48 0" fill="none" stroke="#7a4a1f" strokeWidth="5" />
      {children}
    </g>
  );
}

export function Held({ outfit }) {
  if (outfit === 'party') return <Balloon x={18} y={62} color="#e8453c" />;
  if (outfit === 'valentine') {
    return (
      <>
        <Balloon x={46} y={28} color="#ff9db5" heart scale={0.8} />
        <Balloon x={20} y={78} color="#e02f53" heart />
      </>
    );
  }
  if (outfit === 'easter') {
    return (
      <Basket>
        <ellipse cx="98" cy="210" rx="9" ry="12" fill="#5db7e8" />
        <ellipse cx="113" cy="207" rx="9" ry="12" fill="#ffd34d" />
        <ellipse cx="127" cy="210" rx="9" ry="12" fill="#f26d8d" />
        <path d="M84 212h56l-7 28q-21 6-42 0Z" fill="#c98a4b" stroke="#7a4a1f" strokeWidth="4" strokeLinejoin="round" />
        <path d="M88 225h48" stroke="#7a4a1f" strokeWidth="3" />
      </Basket>
    );
  }
  if (outfit === 'pumpkin') {
    return (
      <Basket>
        <path d="M112 206c20-8 32 2 32 17s-12 23-32 23-32-8-32-23 12-25 32-17Z" fill="#f58a1f" stroke="#a04c06" strokeWidth="4" />
        <path d="M96 220l6-8 6 8ZM117 220l6-8 6 8ZM95 228q17 6 34 0q-4 11-17 11t-17-11Z" fill="#54250a" />
      </Basket>
    );
  }
  return null;
}

export function OnEyes({ outfit }) {
  if (outfit !== 'sunglasses') return null;
  return (
    <g>
      <path d="M84 88l6-9h62" fill="none" stroke="#1d1a2b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M106 76q26-5 52 0q3 39-26 39-29 0-26-39Z" fill="#1d1a2b" />
      <path d="M117 85l14-1" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".55" />
    </g>
  );
}

const FLOWERS = [
  [76, 74, '#f26d8d'],
  [96, 59, '#fff'],
  [119, 52, '#ffb02e'],
  [143, 55, '#8f7be8'],
  [163, 68, '#f26d8d'],
];

export function OnHead({ outfit }) {
  switch (outfit) {
    case 'santa':
      return (
        <g strokeLinejoin="round" strokeWidth="5">
          <path d="M84 56C88 18 118-10 158-6q26 4 32 28q-18-12-30-4q-2 20 2 36Z" fill="#e03a3a" stroke="#8d1c1c" />
          <path d="M76 52q46-18 90 0q9 5 5 14t-14 6q-36-12-72 1q-10 2-14-7t5-14Z" fill="#fff" stroke="#c9b8b0" strokeWidth="4" />
          <circle cx="190" cy="24" r="12" fill="#fff" stroke="#c9b8b0" strokeWidth="4" />
        </g>
      );
    case 'party':
      return (
        <g>
          <path d="M92 56L126-22l30 74q-32-10-64 4Z" fill="#8f7be8" stroke="#4d3c9c" strokeWidth="5" strokeLinejoin="round" />
          <path d="M104 29q18-9 41-3M114 6q10-5 22-3" fill="none" stroke="#ffd34d" strokeWidth="8" />
          <circle cx="126" cy="-24" r="11" fill="#ffd34d" stroke="#b87f08" strokeWidth="4" />
        </g>
      );
    case 'pumpkin':
      return (
        <g strokeLinejoin="round" stroke="#241536" strokeWidth="5">
          <path d="M88 52q18-26 24-70q28 2 42 22q-14-2-18 2q6 24 22 44Z" fill="#4b2f72" />
          <path d="M62 62q60-32 120-4q-58 24-120 4Z" fill="#4b2f72" />
          <path d="M94 47q28-12 58-1" fill="none" stroke="#f58a1f" strokeWidth="9" />
        </g>
      );
    case 'raincoat':
      return (
        <g strokeLinejoin="round" stroke="#a56a08" strokeWidth="5">
          <path d="M82 54q4-50 42-50t40 48Z" fill="#ffc83d" />
          <path d="M58 66q8-20 64-20t66 16q-4 12-20 8q-46-12-94 2q-16 4-16-6Z" fill="#ffc83d" />
          <path d="M124 6q-8 18-6 38" fill="none" strokeWidth="3" />
        </g>
      );
    case 'flowers':
      return FLOWERS.map(([x, y, color]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((turn) => (
            <circle key={turn} cx="0" cy="-8" r="6.5" fill={color} stroke="#5b3a4a" strokeWidth="1.5" transform={`rotate(${turn})`} />
          ))}
          <circle r="5" fill="#ffd34d" stroke="#5b3a4a" strokeWidth="1.5" />
        </g>
      ));
    default:
      return null;
  }
}
