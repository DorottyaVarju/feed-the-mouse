// Renders the app icon from the mouse drawing: npm run icons
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import sharp from 'sharp';
import { createServer } from 'vite';

// The brown theme, as on the start screen.
const WALL = '#f0d19a';
const BRICK = '#dfb674';
const FLOOR = '#c08a52';
const RES = 'android/app/src/main/res';
const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { AnimalShapes } = await vite.ssrLoadModule('/src/art/Animal.jsx');
const mouse = renderToStaticMarkup(h(AnimalShapes, { kind: 'mouse', mood: 'idle' }));
await vite.close();
const outline = await readFile('src/art/outline.css', 'utf8');

// One picture in a 108-unit square, drawn for Android's adaptive icon: everything
// that matters is inside the middle circle. Older, unmasked icons zoom in on it.
const brick = (x, y, width) => `<rect x="${x}" y="${y}" width="${width}" height="5" fill="${BRICK}"/>`;
const room = `<rect x="-54" y="-54" width="216" height="216" fill="${WALL}"/>
  ${brick(21, 51, 11) + brick(33, 51, 7) + brick(25, 57, 11)}
  ${brick(74, 27, 11) + brick(67, 33, 11) + brick(79, 33, 9)}
  <rect x="-54" y="78" width="216" height="84" fill="${FLOOR}"/>`;
const standing = `<g transform="translate(54 54) scale(.22) translate(-117 -117)">${mouse}</g>`;

const picture = (content, { zoom = 1, clip = '' } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 108 108">
  <style>${outline}</style><defs><clipPath id="shape">${clip}</clipPath></defs>
  <g ${clip && 'clip-path="url(#shape)"'}><g transform="translate(54 54) scale(${zoom}) translate(-54 -54)">${content}</g></g></svg>`;

const write = (svg, px, file) => sharp(Buffer.from(svg)).resize(px, px).png().toFile(file);

const zoom = 1.45;
const square = picture(room + standing, { zoom, clip: '<rect width="108" height="108" rx="24"/>' });
const round = picture(room + standing, { zoom, clip: '<circle cx="54" cy="54" r="54"/>' });

for (const [name, scale] of Object.entries(DENSITIES)) {
  const dir = `${RES}/mipmap-${name}`;
  await mkdir(dir, { recursive: true });
  await write(picture(room), 108 * scale, `${dir}/ic_launcher_background.png`);
  await write(picture(standing), 108 * scale, `${dir}/ic_launcher_foreground.png`);
  await write(square, 48 * scale, `${dir}/ic_launcher.png`);
  await write(round, 48 * scale, `${dir}/ic_launcher_round.png`);
}
// Loading screen (drawable/splash_scene.xml). The mouse is 288dp, the size Android gives
// the splash icon, so it stays put when the system's splash hands over to ours.
for (const name of ['xhdpi', 'xxhdpi', 'xxxhdpi']) {
  const dir = `${RES}/drawable-${name}`;
  await mkdir(dir, { recursive: true });
  await write(picture(standing), 288 * DENSITIES[name], `${dir}/splash_mouse.png`);
}
// A thin strip that is stretched sideways: wall, then floor from 64dp below the middle.
const STRIP = 2400;
const strip = `<svg xmlns="http://www.w3.org/2000/svg" width="2" height="${STRIP}"><rect width="2" height="${STRIP}" fill="${WALL}"/><rect y="${STRIP / 2 + 64}" width="2" height="${STRIP}" fill="${FLOOR}"/></svg>`;
await mkdir(`${RES}/drawable-nodpi`, { recursive: true });
await sharp(Buffer.from(strip)).png().toFile(`${RES}/drawable-nodpi/splash_room.png`);
const bricks = [[22, 70, 52], [78, 70, 34], [40, 94, 52], [262, 150, 34], [300, 150, 40], [276, 174, 52]]
  .map(([x, y, width]) => `<rect x="${x}" y="${y}" width="${width}" height="20" fill="#e7c286"/>`).join('');
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="960" viewBox="0 0 360 480">${bricks}</svg>`))
  .png().toFile(`${RES}/drawable-xhdpi/splash_bricks.png`);

await mkdir('store', { recursive: true });
await write(picture(room + standing, { zoom }), 512, 'store/play-icon-512.png');
await write(square, 192, 'public/icon.png');
