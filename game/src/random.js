// Deterministic randomness for TWINLIGHT ATELIER.
// Scene dressing (stars, rain, book spines, grain) and the endless remix are
// seeded, so a given seed always paints the same painting and a screenshot
// staging query reproduces byte-for-byte. Nothing here touches Math.random.

/** Mulberry32: tiny, fast, good enough for dressing a painting. */
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [low, high], inclusive, from an rng made by makeRng. */
export function rngInt(rng, low, high) {
  return low + Math.floor(rng() * (high - low + 1));
}

/** Pick one entry from a list with a seeded rng. */
export function rngPick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

/** Fisher-Yates shuffle on a copy, driven by the seeded rng. */
export function rngShuffle(rng, list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Stable 32-bit hash of a string, for turning scene names into seeds. */
export function hashText(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
