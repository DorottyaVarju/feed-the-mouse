import { EFFECTS } from './effects.js';
import { renderMusic } from './music.js';

const MUSIC = 0.2;
const MUSIC_BEHIND = 0.05; // while a word is said or a round ends
const EFFECT = 0.7;

// Android may not have sound at all (or the browser may block it): then the game is simply silent.
let audio = null;
let wanted = { music: false, effects: false };
let music = null; // { source, volume }
let rendering = null;
let behindUntil = 0;

function start() {
  if (!window.AudioContext) return;
  audio = new AudioContext();
  // Silent while the app is in the background.
  document.addEventListener('visibilitychange', wake);
  // Browsers only allow sound after a touch.
  window.addEventListener('pointerdown', wake);
  window.addEventListener('keydown', wake);
}

function wake() {
  if (document.hidden || !(wanted.music || wanted.effects)) audio.suspend();
  else if (audio.state !== 'running') audio.resume().catch(() => {});
}

function startMusic(buffer) {
  if (!wanted.music || music) return;
  const source = audio.createBufferSource();
  const volume = audio.createGain();
  source.buffer = buffer;
  source.loop = true;
  volume.gain.setValueAtTime(0, audio.currentTime);
  volume.gain.linearRampToValueAtTime(MUSIC, audio.currentTime + 1.5);
  source.connect(volume).connect(audio.destination);
  source.start();
  music = { source, volume };
}

function stopMusic() {
  if (!music) return;
  music.volume.gain.cancelScheduledValues(audio.currentTime);
  music.volume.gain.setTargetAtTime(0, audio.currentTime, 0.08);
  music.source.stop(audio.currentTime + 0.5);
  music = null;
}

export function setSound(next) {
  wanted = next;
  if (!wanted.music) stopMusic();
  if ((wanted.music || wanted.effects) && !audio) start();
  if (!audio) return;
  wake();
  if (wanted.music && !music) {
    rendering ??= renderMusic();
    rendering.then(startMusic, () => {});
  }
}

// Turns the music down for a moment, so that something else can be heard.
export function quietMusic(seconds) {
  if (!music) return;
  const now = audio.currentTime;
  behindUntil = Math.max(behindUntil, now + seconds);
  const { gain } = music.volume;
  gain.cancelScheduledValues(now);
  gain.setTargetAtTime(MUSIC_BEHIND, now, 0.08);
  gain.setTargetAtTime(MUSIC, behindUntil, 0.5);
}

export function play(name, detail) {
  if (!wanted.effects || audio?.state !== 'running') return;
  const out = audio.createGain();
  out.gain.value = EFFECT;
  out.connect(audio.destination);
  EFFECTS[name](audio, out, audio.currentTime + 0.01, detail);
}
