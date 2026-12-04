// Seeded RNG (mulberry32) and helpers. The game never reads
// Math.random or the clock inside the simulation: the same seed
// always deals the same rack order, so demo/screenshot modes are
// reproducible frame for frame.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fisher-Yates shuffle that consumes only the given RNG.
export function shuffle(array, rng) {
  const out = array.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// Rack display order for a round: deterministic per (seed, round).
export function rackOrder(rack, seed, roundIndex) {
  const rng = mulberry32((seed * 2654435761 + roundIndex * 97 + 7) >>> 0);
  return shuffle(rack.split(''), rng);
}
