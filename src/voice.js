// The words to learn were recorded in advance (scripts/make-voices.mjs), so they sound the same on every phone.
let saying = null;

export function speak(id, language) {
  saying?.pause();
  saying = new Audio(`./voices/${language}/${id}.ogg`);
  saying.play().catch(() => {}); // blocked, or another word was asked for meanwhile
}
