// Gregorian Easter Sunday (anonymous algorithm).
export function easterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

// What the animal wears today: a holiday outfit first, otherwise the season's.
export function outfitFor(date = new Date()) {
  const month = date.getMonth();
  const day = date.getDate();

  if (month === 11 && day >= 24 && day <= 26) return 'santa';
  if (month === 0 && day === 1) return 'party';
  if (month === 1 && day === 14) return 'valentine';
  if (month === 9 && day === 31) return 'pumpkin';

  const easter = easterSunday(date.getFullYear());
  const today = new Date(date.getFullYear(), month, day);
  const daysFromEaster = Math.round((today - easter) / 86400000);
  if (daysFromEaster >= -2 && daysFromEaster <= 1) return 'easter';

  if (month >= 2 && month <= 4) return 'flowers';
  if (month >= 5 && month <= 7) return 'sunglasses';
  if (month >= 8 && month <= 10) return 'raincoat';
  return 'scarf';
}
