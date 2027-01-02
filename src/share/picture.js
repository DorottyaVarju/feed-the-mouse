import outline from '../art/outline.css?inline';

// The picture that can be shared: the animal in its room and what the child has reached.
// It is drawn on the phone, and it never has the nickname on it.
const SIZE = 1080;
const FLOOR = 890;
const WORDS = { x: 560, width: 470 };
const FONT = '"Fredoka Variable", "Hungarian Umlauts", sans-serif';
const BRICKS = [[60, 430, 150], [220, 430, 100], [110, 500, 150], [880, 560, 150], [820, 630, 150]];

async function imageOf(svg, height) {
  const copy = svg.cloneNode(true);
  const { width, height: full } = svg.viewBox.baseVal;
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', (width / full) * height);
  copy.setAttribute('height', height);
  // An image knows nothing of the page's styles; without this one the outlines are missing.
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = outline;
  copy.prepend(style);
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode();
  return image;
}

// Breaks a sentence into lines that fit.
export function wrap(text, fits) {
  return text.split(' ').reduce((lines, word) => {
    const longer = `${lines.at(-1)} ${word}`;
    return lines.length > 0 && fits(longer) ? [...lines.slice(0, -1), longer] : [...lines, word];
  }, []);
}

// animal: an <svg> element; words: a few pairs of { answer, question }; more: says that there are others, or null.
// Returns a PNG as a data URL.
export async function drawPicture(animal, text, words, more) {
  const pairs = words.map(({ answer, question }) => [answer, question.replace(/ \(.*\)$/, '')]); // no room for notes
  const letters = [text, pairs, more].join();
  const [image] = await Promise.all([
    imageOf(animal, 600),
    document.fonts.load(`700 84px "Fredoka Variable"`, letters),
    document.fonts.load(`700 84px "Hungarian Umlauts"`, letters),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  const styles = getComputedStyle(document.documentElement);
  const color = (name) => styles.getPropertyValue(`--${name}`);
  const box = (name, x, y, width, height, radius = 0) => {
    ctx.fillStyle = color(name);
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  };

  box('wall', 0, 0, SIZE, SIZE);
  BRICKS.forEach(([x, y, width]) => box('brick', x, y, width, 56));
  box('skirting', 0, FLOOR - 40, SIZE, 24);
  box('floor', 0, FLOOR - 16, SIZE, SIZE);
  ctx.drawImage(image, 20, FLOOR + 20 - image.height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 84px ${FONT}`;
  const lines = wrap(text, (line) => ctx.measureText(line).width <= 860);
  box('paper', 50, 50, SIZE - 100, lines.length * 96 + 50, 48);
  ctx.fillStyle = color('accent');
  lines.forEach((line, i) => ctx.fillText(line, SIZE / 2, 50 + 25 + 48 + i * 96));

  const height = pairs.length * 108 + (more ? 62 : 0) + 30;
  const top = FLOOR - 50 - height;
  box('paper', WORDS.x, top, WORDS.width, height, 40);
  const write = (line, y, weight, size, name) => {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = color(name);
    ctx.fillText(line, WORDS.x + WORDS.width / 2, y, WORDS.width - 40);
  };
  pairs.forEach(([answer, question], i) => {
    write(answer, top + 46 + i * 108, 700, 56, 'accent');
    write(question, top + 88 + i * 108, 500, 38, 'ink');
  });
  if (more) write(more, top + height - 42, 600, 40, 'ink');

  ctx.font = `600 52px ${FONT}`;
  ctx.fillStyle = '#fff';
  ctx.fillText('Feed the Mouse', SIZE / 2, 995);
  return canvas.toDataURL('image/png');
}
