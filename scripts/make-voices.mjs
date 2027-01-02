// Has the learning words said by Google Cloud Text-to-Speech: node scripts/make-voices.mjs
// Only new and changed words are made. The recordings are part of the app, which itself asks Google for nothing.
// The access key is read from google-tts-key.txt in your home folder, so it can never end up in the project.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { lessonsFor } from '../src/game/learning/words.js';

const VOICES = {
  hu: 'hu-HU-Wavenet-B', en: 'en-GB-Wavenet-A', es: 'es-ES-Wavenet-F', de: 'de-DE-Wavenet-G', fr: 'fr-FR-Wavenet-F', it: 'it-IT-Wavenet-E',
};
const SPEED = 0.9;
const AT_ONCE = 5;
const OUT = 'public/voices';
const LIST = join(OUT, 'words.json'); // what every recording says: { language: { id: word } }

const keyFile = join(homedir(), 'google-tts-key.txt');
const key = (await readFile(keyFile, 'utf8').catch(() => '')).replace(/^\uFEFF/, '').trim();
if (!key) {
  console.error(`No access key: save it in ${keyFile}`);
  process.exit(1);
}

async function record(language, text) {
  const name = VOICES[language];
  const response = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST',
    headers: { 'X-Goog-Api-Key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      input: { text }, voice: { languageCode: name.slice(0, 5), name }, audioConfig: { audioEncoding: 'OGG_OPUS', speakingRate: SPEED },
    }),
  });
  const answer = await response.json();
  if (!response.ok) throw new Error(answer.error?.message ?? `Error ${response.status}`);
  return Buffer.from(answer.audioContent, 'base64');
}

const made = JSON.parse(await readFile(LIST, 'utf8').catch(() => '{}'));
const missing = [];
for (const language of Object.keys(VOICES)) {
  const wanted = Object.fromEntries(Object.keys(VOICES).filter((spoken) => spoken !== language)
    .flatMap((spoken) => lessonsFor(spoken, language).mixed.map(({ id, answer }) => [id, answer])));
  made[language] ??= {};
  await mkdir(join(OUT, language), { recursive: true });
  for (const id of Object.keys(made[language])) {
    if (wanted[id] === made[language][id]) continue;
    delete made[language][id];
    await rm(join(OUT, language, `${id}.ogg`), { force: true });
  }
  missing.push(...Object.entries(wanted).filter(([id]) => !made[language][id]).map(([id, word]) => ({ language, id, word })));
}

const total = missing.length;
try {
  while (missing.length > 0) {
    await Promise.all(missing.splice(0, AT_ONCE).map(async ({ language, id, word }) => {
      await writeFile(join(OUT, language, `${id}.ogg`), await record(language, word));
      made[language][id] = word;
    }));
  }
  console.log(`${total} new recordings`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  const sorted = Object.entries(made).map(([language, words]) => [language, Object.fromEntries(Object.entries(words).sort(([a], [b]) => (a < b ? -1 : 1)))]);
  await writeFile(LIST, `${JSON.stringify(Object.fromEntries(sorted), null, 1)}\n`);
}
