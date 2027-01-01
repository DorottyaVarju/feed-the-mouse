import { createContext, useContext } from 'react';
import de from './de.js';
import en from './en.js';
import es from './es.js';
import fr from './fr.js';
import hu from './hu.js';
import it from './it.js';

export const TEXTS = { hu, en, es, de, fr, it };
export const LANGUAGES = Object.keys(TEXTS);

// The first language of the phone that the game speaks.
export function phoneLanguage(preferred = navigator.languages ?? [navigator.language]) {
  return preferred.map((tag) => tag.slice(0, 2).toLowerCase()).find((language) => language in TEXTS) ?? 'en';
}

export const TextContext = createContext(en);
export const useText = () => useContext(TextContext);
