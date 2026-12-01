// Comet Courier — tuning constants. One place for every number the game balances on.
export const CFG = {
  W: 960,
  H: 640,
  SHIP_RADIUS: 16,
  SHIP_ACCEL: 1500,
  SHIP_MAX_SPEED: 340,
  SHIP_DRAG: 0.92,
  BOLT_SPEED: 620,
  BOLT_RADIUS: 5,
  BOLT_COOLDOWN: 0.16,
  BOLT_DAMAGE: 1,
  DASH_SPEED: 720,
  DASH_TIME: 0.16,
  DASH_COOLDOWN: 2.2,
  DASH_INVULN: 0.35,
  SHARD_RADIUS: 11,
  SHARD_SCORE: 50,
  SHARD_COMBO_WINDOW: 3.0,
  COMBO_MAX: 5,
  DELIVERY_BONUS: 200,
  ASTEROID_SCORE: 25,
  ASTEROID_RADIUS_MIN: 16,
  ASTEROID_RADIUS_MAX: 34,
  MITE_SCORE: 40,
  MITE_RADIUS: 12,
  MITE_SPEED: 150,
  START_LIVES: 3,
  HIT_INVULN: 2.0,
  QUOTA_BASE: 2,
  BEACON_RADIUS: 46,
  STAR_COUNT: 130,
  PARTICLE_MAX: 260,
};

// Wave scaling: wave n (1-based) gets faster, denser hazards and a bigger quota.
export function waveQuota(wave) {
  return CFG.QUOTA_BASE + wave;
}
export function waveSpeed(wave) {
  return 1 + (wave - 1) * 0.14;
}
export function waveSpawnInterval(wave) {
  return Math.max(0.55, 1.5 - (wave - 1) * 0.12);
}
export function waveMiteCount(wave) {
  return Math.min(2 + wave, 9);
}
