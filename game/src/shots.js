// Deterministic screenshot scenes: ?shot=title|play|surge|over&seed=N renders a
// fixed, attractive scene from the game's own code, using a seeded RNG so the
// same URL always renders the same picture.
import { CFG } from './config.js';
import { mulberry32, range } from './rng.js';
import { createWorld, startRun, burst } from './world.js';

function scatterStars(world, rng) {
  world.stars = [];
  for (let i = 0; i < CFG.STAR_COUNT; i++) {
    world.stars.push({
      x: rng() * CFG.W, y: rng() * CFG.H,
      size: 0.6 + rng() * 1.9, twinkle: rng() * Math.PI * 2, speed: 0.3 + rng() * 0.9,
    });
  }
}

function placeShard(world, rng, x, y) {
  world.shards.push({
    x, y, vx: 0, vy: 0, spin: 0.8, angle: rng() * Math.PI * 2,
    hue: ['#ffd76a', '#7ee7ff', '#ff9de2'][Math.floor(rng() * 3)], pulse: rng() * 3,
  });
}

function placeAsteroid(world, rng, x, y, r) {
  world.asteroids.push({
    x, y, vx: 0, vy: 0, r,
    spin: 0.3, angle: rng() * Math.PI * 2, hp: 2,
    verts: 10, jag: Array.from({ length: 13 }, () => range(rng, 0.72, 1.18)),
  });
}

function placeMite(world, rng, x, y) {
  world.mites.push({ x, y, vx: 0, vy: 0, r: CFG.MITE_RADIUS, hp: 1, pulse: rng() * 3 });
}

function placeBolt(world, x, y, angle) {
  world.bolts.push({ x, y, vx: Math.cos(angle) * 620, vy: Math.sin(angle) * 620, life: 0.9 });
}

// Build the world for one named shot. Returns a world ready to render as-is.
export function buildShotScene(kind, seed) {
  const rng = mulberry32(seed);
  const world = createWorld(rng);
  world.time = 1.0; // fixed clock so twinkle/blink are identical every render
  scatterStars(world, rng);

  if (kind === 'title') {
    world.state = 'title';
    world.best = 7320;
    world.ship.x = CFG.W / 2;
    world.ship.y = 560;
    world.ship.angle = -Math.PI / 2;
    placeShard(world, rng, 210, 250);
    placeShard(world, rng, 760, 300);
    placeShard(world, rng, 690, 180);
    placeAsteroid(world, rng, 120, 420, 26);
    placeAsteroid(world, rng, 850, 470, 20);
    return world;
  }

  if (kind === 'play') {
    startRun(world);
    world.state = 'playing';
    world.time = 1.0;
    world.bannerTimer = 0; // startRun sets a WAVE 1 banner; a mid-action shot shows none
    world.score = 1250;
    world.lives = 3;
    world.wave = 2;
    world.delivered = 1;
    world.quota = 4;
    world.carried = 2;
    world.combo = 3;
    world.comboTimer = 2.0;
    world.ship.x = 430;
    world.ship.y = 380;
    world.ship.angle = -0.5;
    world.beacon = { x: 830, y: 200, r: CFG.BEACON_RADIUS, pulse: 0.8 };
    placeShard(world, rng, 300, 250);
    placeShard(world, rng, 360, 300);
    placeShard(world, rng, 560, 470);
    placeShard(world, rng, 700, 520);
    placeAsteroid(world, rng, 180, 180, 28);
    placeAsteroid(world, rng, 620, 210, 22);
    placeAsteroid(world, rng, 800, 430, 32);
    placeBolt(world, 470, 360, -0.5);
    placeBolt(world, 500, 345, -0.5);
    burst(world, 620, 210, '#ffb347', 8, 120);
    world.floaters.push({ x: 300, y: 225, text: '+150', color: '#ffd76a', life: 1 });
    return world;
  }

  if (kind === 'surge') {
    startRun(world);
    world.state = 'playing';
    world.time = 1.0;
    world.score = 4800;
    world.lives = 2;
    world.wave = 5;
    world.delivered = 3;
    world.quota = 7;
    world.carried = 4;
    world.combo = 5;
    world.comboTimer = 2.4;
    world.ship.x = 470;
    world.ship.y = 400;
    world.ship.angle = -1.1;
    world.beacon = { x: 120, y: 120, r: CFG.BEACON_RADIUS, pulse: 1.6 };
    placeShard(world, rng, 280, 300);
    placeShard(world, rng, 620, 480);
    placeShard(world, rng, 720, 260);
    placeShard(world, rng, 180, 480);
    placeAsteroid(world, rng, 150, 200, 30);
    placeAsteroid(world, rng, 350, 150, 22);
    placeAsteroid(world, rng, 700, 160, 26);
    placeAsteroid(world, rng, 830, 420, 34);
    placeAsteroid(world, rng, 260, 520, 20);
    placeMite(world, rng, 600, 330);
    placeMite(world, rng, 380, 480);
    placeMite(world, rng, 540, 200);
    placeMite(world, rng, 760, 520);
    placeBolt(world, 500, 370, -1.1);
    placeBolt(world, 520, 350, -1.1);
    burst(world, 350, 150, '#ffb347', 10, 140);
    world.floaters.push({ x: 280, y: 275, text: '+250', color: '#ffd76a', life: 1 });
    world.banner = 'WAVE 5';
    world.bannerTimer = 0;
    return world;
  }

  // 'over': game-over screen with a final score.
  startRun(world);
  world.state = 'over';
  world.time = 1.0;
  world.score = 7320;
  world.best = 7320;
  world.lives = 0;
  world.wave = 6;
  world.delivered = 2;
  world.quota = 8;
  world.deathCause = 'spark mite';
  world.ship.x = 480;
  world.ship.y = 320;
  placeAsteroid(world, rng, 200, 180, 26);
  placeAsteroid(world, rng, 760, 200, 22);
  placeShard(world, rng, 300, 480);
  placeShard(world, rng, 660, 480);
  burst(world, 480, 320, '#7ee7ff', 24, 200);
  return world;
}
