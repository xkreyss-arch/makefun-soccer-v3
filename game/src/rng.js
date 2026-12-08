// rng.js — THROUGH: a small seeded random generator.
//
// The crowd, the confetti and the AI's tie-breaks all draw from this, so a
// screenshot taken twice from the same state is pixel-identical. The live
// game seeds from the clock; the shot states seed from a fixed number.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  // mulberry32: tiny, fast, good enough for cosmetic randomness.
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick an element of an array with a seeded rng.
export function pick(rng, array) {
  return array[Math.floor(rng() * array.length)];
}

// A number in [min, max) from a seeded rng.
export function range(rng, min, max) {
  return min + rng() * (max - min);
}
