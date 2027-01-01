// Picks a line to say, never the same one twice in a row.
export function pickLine(lines, previous, random = Math.random) {
  const fresh = lines.filter((line) => line !== previous);
  return fresh[Math.floor(random() * fresh.length)];
}
