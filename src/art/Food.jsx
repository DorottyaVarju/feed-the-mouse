// Each food stands on y = 0 and is about 92 wide, centred on x = 0.
const FOODS = {
  cheese: (
    <g strokeLinejoin="round" stroke="#a86a05" strokeWidth="4">
      <path d="M-44-22L14-62q28 6 30 40Z" fill="#ffe27a" />
      <path d="M-44-22h88V-2h-88Z" fill="#ffc938" />
      <g fill="#e9a31b" stroke="none">
        <ellipse cx="12" cy="-45" rx="9" ry="6" />
        <ellipse cx="-9" cy="-31" rx="6" ry="4" />
        <ellipse cx="29" cy="-31" rx="6" ry="5" />
        <circle cx="-24" cy="-11" r="5" />
        <circle cx="6" cy="-13" r="6" />
        <path d="M44-18a7 7 0 0 0 0 12Z" />
      </g>
    </g>
  ),
  bamboo: (
    <g strokeLinejoin="round" strokeLinecap="round" stroke="#2c5a1e" strokeWidth="4">
      <path d="M-44-18L40-26v17L-44-2Z" fill="#6fb244" />
      <path d="M-38-32L30-42l2 15L-36-17Z" fill="#8fce5a" />
      <path d="M-18-20v15M8-23v16M-14-35l2 15M12-39l2 15" fill="none" />
      <path d="M-20-36q-16-8-14-24q18 4 14 24ZM-20-36q0-20 16-24q2 16-16 24ZM26-41q-8-16 4-24q12 12-4 24ZM26-41q8-14 20-12q-4 14-20 12Z" fill="#4f9a33" />
    </g>
  ),
  carrot: (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M20-24q0-28 12-34 6 10-2 30 12-20 22-18 0 12-18 22 16-4 20 4-10 10-28 4Z" fill="#5fae3f" stroke="#2f6b22" strokeWidth="4" />
      <path d="M-46-6q28-32 58-32 18 2 18 18T12-2Q-20 2-46-6Z" fill="#ff9436" stroke="#b4540b" strokeWidth="4" />
      <path d="M-14-26q5 4 5 9M4-34q6 5 6 12M-6-3q4-4 3-9" fill="none" stroke="#b4540b" strokeWidth="3" />
    </g>
  ),
  honey: (
    <g strokeLinejoin="round" stroke="#7a3d0b" strokeWidth="4">
      <path d="M-24-52h48q16 12 14 30T20-2h-40Q-38-6-38-22t14-30Z" fill="#d98736" />
      <path d="M-28-66h56v14h-56Z" fill="#f2b05e" />
      <path d="M-27-64h54v10q-4 10-10 0q-3 24-10 3q-6 8-10-3-10 10-24 0Z" fill="#ffcc33" stroke="#b87407" strokeWidth="3" />
      <path d="M-24-34h48v20h-48Z" fill="#fff0c9" strokeWidth="3" />
      <path d="M0-16q-13-7-8-13 5-3 8 2 3-5 8-2 5 6-8 13Z" fill="#e85d4a" stroke="none" />
    </g>
  ),
};

export function FoodShapes({ kind }) {
  return FOODS[kind];
}
