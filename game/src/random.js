// random.js — one small seeded random (mulberry32), so a round drawn with
// ?seed=N plays the same deals in the same order every time. Screenshots
// and replays stay reproducible; live play draws a fresh seed.

export function createRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seed from the page's query (?seed=N) or a fresh one for live play. */
export function seedFromQuery(params) {
  const parsed = Number.parseInt(params.get('seed') ?? '', 10);
  if (Number.isInteger(parsed)) return parsed >>> 0;
  return Math.floor(Math.random() * 4294967296);
}
