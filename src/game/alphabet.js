// The keys each language plays with. Accents that have no key of their own count as the plain letter.
const LATIN = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

export const ALPHABETS = {
  hu: [...'AÁBCDEÉFGHIÍJKLMNOÓÖŐPRSTUÚÜŰVYZ'],
  en: LATIN,
  es: [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'],
  de: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ'],
  fr: LATIN,
  it: LATIN,
};

export function keyFor(letter, language) {
  const upper = letter.toUpperCase();
  return ALPHABETS[language].includes(upper) ? upper : upper.normalize('NFD').replace(/\p{M}/gu, '');
}
