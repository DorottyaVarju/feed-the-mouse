# Feed the Mouse

A word guessing game for Android. Every correct letter adds a piece to the ladder; finish the word and the mouse (or panda, bunny, bear) climbs up to its food.

Built with React, Vite and [Capacitor](https://capacitorjs.com). It works offline and stores everything on the phone. It speaks Hungarian, English, Spanish, German, French and Italian.

## Develop

```sh
npm install
npm run dev       # play in the browser
npm test          # game rules
npm run android   # build, sync and open in Android Studio
```

Run `npm run android` again after changing anything in `src`, then press Run in Android Studio.

## Where things are

- `src/game`: rules, words, seasonal outfits, saving
- `src/game/words`: a word list for each language
- `src/game/hints`: the clue for every word; the tests check that none is missing
- `src/game/learning`: the learning mode: words in all six languages, repetition, rewards
- `src/sound`: the music and every sound, made by the code itself, so there are no sound files
- `src/ui/Story.jsx`: the opening story, without words; it plays by itself only the first time, later from the settings; every beat is one line in its list
- `src/ui/Words.jsx`: the child's own word list (known and practised words); new words are not shown, they are still to be guessed
- `src/share`, `SharePlugin.java`: a picture of the words learned, sent through the phone's own share window; a sum for a grown-up (`src/ui/GrownUp.jsx`) comes first, as it does before deleting the data
- `src/voice.js`, `public/voices`: the recorded words to learn; after changing a word run `node scripts/make-voices.mjs`, which makes the new recordings with Google Cloud Text-to-Speech
- `src/i18n`: every text on the screen, one file per language
- `src/art`: the drawings, as SVG components
- `src/ui`: screens and controls
- `scripts/make-icons.mjs`: renders the app icons from the mouse drawing (`npm run icons`)
- `scripts/make-umlauts.mjs`: builds the Ő and Ű that the Fredoka font lacks (output in `src/fonts`)
