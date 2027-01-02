import { Capacitor, registerPlugin } from '@capacitor/core';

// Opens the phone's own share window (SharePlugin.java). The game itself sends nothing anywhere.
const Share = registerPlugin('Share');

// picture: a PNG as a data URL
export async function sharePicture(picture, text) {
  if (Capacitor.isNativePlatform()) {
    await Share.picture({ data: picture.split(',')[1], text });
    return;
  }
  const link = document.createElement('a');
  link.href = picture;
  link.download = 'feed-the-mouse.png';
  link.click();
}

const between = (low, high, random) => low + Math.floor(random() * (high - low + 1));

// A sum for a grown-up, so that a child does not send anything alone.
export function newSum(random = Math.random) {
  const a = between(13, 19, random);
  const b = between(6, 9, random);
  return { question: `${a} × ${b}`, answer: a * b };
}
