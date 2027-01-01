// Fredoka has no Ő and Ű. This builds them from its own O and U and its own acute accent,
// as a tiny font per weight: node scripts/make-umlauts.mjs
import { writeFileSync } from 'node:fs';
import * as fontkit from 'fontkit';
import opentype from 'opentype.js';

const SOURCE = 'node_modules/@fontsource-variable/fredoka/files/fredoka-latin-wght-normal.woff2';
const WEIGHTS = [500, 600, 700];
const LETTERS = [['Ő', 'O', 'Ó'], ['ő', 'o', 'ó'], ['Ű', 'U', 'Ú'], ['ű', 'u', 'ú']];
const ANGLE = 56; // degrees: two accents need to stand up to fit side by side
const GAP = 0.5; // between the accents, in stroke widths

const contours = (commands) => commands.reduce((all, c) => {
  if (c.command === 'moveTo') all.push([]);
  all.at(-1).push(c);
  return all;
}, []);

function bounds(shape) {
  const xs = shape.flatMap((c) => c.args.filter((_, i) => i % 2 === 0));
  const ys = shape.flatMap((c) => c.args.filter((_, i) => i % 2 === 1));
  return { left: Math.min(...xs), right: Math.max(...xs), bottom: Math.min(...ys), top: Math.max(...ys) };
}

const mapPoints = (shape, fn) => shape.map((c) => ({
  ...c,
  args: c.args.flatMap((_, i) => (i % 2 === 0 ? fn(c.args[i], c.args[i + 1]) : [])),
}));

function rotate(shape, degrees) {
  const box = bounds(shape);
  const [cx, cy] = [(box.left + box.right) / 2, (box.bottom + box.top) / 2];
  const [cos, sin] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  return mapPoints(shape, (x, y) => [cx + (x - cx) * cos - (y - cy) * sin, cy + (x - cx) * sin + (y - cy) * cos]);
}

// How far the accent leans, and how thick it is: lying flat it is at its lowest.
function measure(shape) {
  const heightAt = (angle) => { const box = bounds(rotate(shape, -angle)); return box.top - box.bottom; };
  const lean = Array.from({ length: 90 }, (_, i) => i).reduce((best, i) => (heightAt(i) < heightAt(best) ? i : best));
  return { lean, stroke: heightAt(lean) };
}

function draw(shapes) {
  const path = new opentype.Path();
  const methods = { moveTo: 'moveTo', lineTo: 'lineTo', quadraticCurveTo: 'quadTo', bezierCurveTo: 'curveTo', closePath: 'close' };
  for (const c of shapes.flat()) path[methods[c.command]](...c.args);
  return path;
}

for (const weight of WEIGHTS) {
  const font = fontkit.openSync(SOURCE).getVariation({ wght: weight });
  const glyphOf = (char) => font.glyphForCodePoint(char.codePointAt(0));

  const made = LETTERS.map(([char, plain, acute]) => {
    const base = glyphOf(plain);
    const body = contours(base.path.commands);
    const plainTop = bounds(body.flat()).top;
    const accent = contours(glyphOf(acute).path.commands).find((shape) => bounds(shape).bottom > plainTop - 40);
    const old = bounds(accent);
    const { lean, stroke } = measure(accent);
    const one = rotate(accent, ANGLE - lean);
    const box = bounds(one);
    const step = (stroke * (1 + GAP)) / Math.sin((ANGLE * Math.PI) / 180);
    const middle = bounds(body.flat());
    const shift = (middle.left + middle.right) / 2 - (box.left + box.right) / 2;
    const lift = old.bottom - box.bottom;
    const accents = [-step / 2, step / 2].map((dx) => mapPoints(one, (x, y) => [x + shift + dx, y + lift]));
    return new opentype.Glyph({ name: `uni${char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`, unicode: char.codePointAt(0), advanceWidth: base.advanceWidth, path: draw([...body, ...accents]) });
  });

  const notdef = new opentype.Glyph({ name: '.notdef', unicode: 0, advanceWidth: 500, path: new opentype.Path() });
  const result = new opentype.Font({
    familyName: 'Hungarian Umlauts', styleName: `W${weight}`, unitsPerEm: font.unitsPerEm,
    ascender: font.ascent, descender: font.descent, glyphs: [notdef, ...made],
  });
  writeFileSync(`src/fonts/umlauts-${weight}.otf`, Buffer.from(result.toArrayBuffer()));
}
