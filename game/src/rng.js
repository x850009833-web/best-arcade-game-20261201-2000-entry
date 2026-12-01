// mulberry32 — a tiny seeded RNG. Deterministic screenshots use it so every
// ?shot= scene renders the same starfield and layout on every machine.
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

export function range(rng, min, max) {
  return min + rng() * (max - min);
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// A live (unseeded) RNG for real play, so no two runs are alike.
export function liveRng() {
  return mulberry32((Math.random() * 0xffffffff) >>> 0);
}
