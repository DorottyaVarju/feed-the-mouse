import { Capacitor, registerPlugin } from '@capacitor/core';

// Android's web view cannot speak, so the app has a small plugin for it (VoicePlugin.java).
const Voice = registerPlugin('Voice');
const isNative = Capacitor.isNativePlatform();

const ACCENTS = { hu: 'hu-HU', en: 'en-GB', es: 'es-ES', de: 'de-DE', fr: 'fr-FR', it: 'it-IT' };

// False when the phone has no voice for the language.
export async function canSpeak(language) {
  if (!isNative) return 'speechSynthesis' in window;
  try {
    return (await Voice.available({ language: ACCENTS[language] })).available;
  } catch {
    return false;
  }
}

export function speak(text, language) {
  if (isNative) {
    Voice.speak({ text, language: ACCENTS[language] }).catch(() => {});
    return;
  }
  const words = new SpeechSynthesisUtterance(text);
  words.lang = ACCENTS[language];
  words.rate = 0.85;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(words);
}
