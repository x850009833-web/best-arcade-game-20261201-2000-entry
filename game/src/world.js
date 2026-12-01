// Comet Courier — world state: entities, spawning, waves, collisions, scoring.
// The ship is a courier comet: collect drifting star shards, then fly them to the
// glowing beacon ring for a delivery bonus. Asteroids and spark mites are hazards.
import { CFG, waveQuota, waveSpeed, waveSpawnInterval, waveMiteCount } from './config.js';
import { range } from './rng.js';

export function createWorld(rng) {
  const stars = [];
  for (let i = 0; i < CFG.STAR_COUNT; i++) {
    stars.push({
      x: rng() * CFG.W,
      y: rng() * CFG.H,
      size: 0.6 + rng() * 1.9,
      twinkle: rng() * Math.PI * 2,
      speed: 0.3 + rng() * 0.9,
    });
  }
  return {
    rng,
    time: 0,
    state: 'title', // title | playing | over
    ship: {
      x: CFG.W / 2, y: CFG.H / 2 + 80, vx: 0, vy: 0,
      angle: -Math.PI / 2, invuln: 0, dashCd: 0, dashTime: 0, dashX: 0, dashY: 0,
    },
    bolts: [],
    shards: [],
    asteroids: [],
    mites: [],
    particles: [],
    floaters: [], // floating score text
    stars,
    score: 0,
    lives: CFG.START_LIVES,
    wave: 1,
    carried: 0,
    delivered: 0,
    quota: waveQuota(1),
    combo: 0,
    comboTimer: 0,
    beacon: null,
    spawnTimer: 0,
    shardTimer: 0.4,
    miteTimer: 4,
    shake: 0,
    flash: 0,
    banner: '',
    bannerTimer: 0,
    fireCd: 0,
    best: 0,
    muted: false,
    deathCause: '',
  };
}

export function startRun(world) {
  const w = world;
  w.state = 'playing';
  w.ship.x = CFG.W / 2;
  w.ship.y = CFG.H / 2 + 80;
  w.ship.vx = 0;
  w.ship.vy = 0;
  w.ship.angle = -Math.PI / 2;
  w.ship.invuln = 0;
  w.ship.dashCd = 0;
  w.ship.dashTime = 0;
  w.bolts.length = 0;
  w.shards.length = 0;
  w.asteroids.length = 0;
  w.mites.length = 0;
  w.particles.length = 0;
  w.floaters.length = 0;
  w.score = 0;
  w.lives = CFG.START_LIVES;
  w.wave = 1;
  w.carried = 0;
  w.delivered = 0;
  w.quota = waveQuota(1);
  w.combo = 0;
  w.comboTimer = 0;
  w.beacon = null;
  w.spawnTimer = 0.8;
  w.shardTimer = 0.3;
  w.miteTimer = 5;
  w.shake = 0;
  w.flash = 0;
  w.banner = 'WAVE 1';
  w.bannerTimer = 1.6;
  w.fireCd = 0;
  w.deathCause = '';
}

function spawnShard(world, edge) {
  const { rng } = world;
  const m = 30;
  let x, y;
  if (edge === 0) { x = range(rng, m, CFG.W - m); y = -14; }
  else if (edge === 1) { x = CFG.W + 14; y = range(rng, m, CFG.H - m); }
  else if (edge === 2) { x = range(rng, m, CFG.W - m); y = CFG.H + 14; }
  else { x = -14; y = range(rng, m, CFG.H - m); }
  world.shards.push({
    x, y,
    vx: range(rng, -28, 28), vy: range(rng, -28, 28),
    spin: range(rng, -2.4, 2.4), angle: rng() * Math.PI * 2,
    hue: pickHue(rng), pulse: rng() * Math.PI * 2,
  });
}

function pickHue(rng) {
  const hues = ['#ffd76a', '#7ee7ff', '#ff9de2', '#b6ff7e'];
  return hues[Math.floor(rng() * hues.length)];
}

function spawnAsteroid(world) {
  const { rng } = world;
  const speed = waveSpeed(world.wave);
  const edge = Math.floor(rng() * 4);
  const m = 40;
  let x, y, vx, vy;
  const base = range(rng, 55, 110) * speed;
  if (edge === 0) { x = range(rng, m, CFG.W - m); y = -40; vx = range(rng, -30, 30); vy = base; }
  else if (edge === 1) { x = CFG.W + 40; y = range(rng, m, CFG.H - m); vx = -base; vy = range(rng, -30, 30); }
  else if (edge === 2) { x = range(rng, m, CFG.W - m); y = CFG.H + 40; vx = range(rng, -30, 30); vy = -base; }
  else { x = -40; y = range(rng, m, CFG.H - m); vx = base; vy = range(rng, -30, 30); }
  world.asteroids.push({
    x, y, vx, vy,
    r: range(rng, CFG.ASTEROID_RADIUS_MIN, CFG.ASTEROID_RADIUS_MAX),
    spin: range(rng, -1.2, 1.2), angle: rng() * Math.PI * 2,
    hp: 2, verts: 9 + Math.floor(rng() * 4),
    jag: Array.from({ length: 13 }, () => range(rng, 0.72, 1.18)),
  });
}

function spawnMite(world) {
  const { rng } = world;
  const edge = Math.floor(rng() * 4);
  const m = 30;
  let x, y;
  if (edge === 0) { x = range(rng, m, CFG.W - m); y = -16; }
  else if (edge === 1) { x = CFG.W + 16; y = range(rng, m, CFG.H - m); }
  else if (edge === 2) { x = range(rng, m, CFG.W - m); y = CFG.H + 16; }
  else { x = -16; y = range(rng, m, CFG.H - m); }
  world.mites.push({ x, y, vx: 0, vy: 0, r: CFG.MITE_RADIUS, hp: 1, pulse: rng() * Math.PI * 2 });
}

function spawnBeacon(world) {
  const { rng } = world;
  const m = 90;
  const edge = Math.floor(rng() * 4);
  let x, y;
  if (edge === 0) { x = range(rng, m, CFG.W - m); y = m; }
  else if (edge === 1) { x = CFG.W - m; y = range(rng, m, CFG.H - m); }
  else if (edge === 2) { x = range(rng, m, CFG.W - m); y = CFG.H - m; }
  else { x = m; y = range(rng, m, CFG.H - m); }
  world.beacon = { x, y, r: CFG.BEACON_RADIUS, pulse: 0 };
}

export function burst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    if (world.particles.length >= CFG.PARTICLE_MAX) return;
    const a = world.rng() * Math.PI * 2;
    const s = range(world.rng, speed * 0.3, speed);
    world.particles.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      life: range(world.rng, 0.35, 0.8), maxLife: 0.8, color, size: range(world.rng, 1.5, 3.5),
    });
  }
}

function addFloater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color, life: 1.0 });
}

function hurtShip(world, cause, sfx) {
  const w = world;
  if (w.ship.invuln > 0 || w.state !== 'playing') return;
  w.lives -= 1;
  w.ship.invuln = CFG.HIT_INVULN;
  w.shake = 14;
  w.flash = 0.55;
  w.combo = 0;
  w.comboTimer = 0;
  w.carried = Math.max(0, w.carried - 1);
  w.deathCause = cause;
  burst(w, w.ship.x, w.ship.y, '#ff5d5d', 26, 260);
  if (sfx) sfx.hit();
  if (w.lives <= 0) {
    w.state = 'over';
    burst(w, w.ship.x, w.ship.y, '#7ee7ff', 60, 340);
    burst(w, w.ship.x, w.ship.y, '#ffd76a', 40, 240);
    if (w.score > w.best) w.best = w.score;
    try { localStorage.setItem('comet-courier-best', String(w.best)); } catch (e) { /* storage unavailable */ }
  }
}

function advanceWave(world, sfx) {
  world.wave += 1;
  world.delivered = 0;
  world.quota = waveQuota(world.wave);
  world.banner = 'WAVE ' + world.wave;
  world.bannerTimer = 1.8;
  world.miteTimer = 3;
  if (sfx) sfx.fanfare();
}

// One fixed step of gameplay. dt is seconds since the last frame (clamped by main).
export function updateWorld(world, input, dt, sfx) {
  const w = world;
  w.time += dt;
  if (w.shake > 0) w.shake = Math.max(0, w.shake - dt * 30);
  if (w.flash > 0) w.flash = Math.max(0, w.flash - dt * 1.6);
  if (w.bannerTimer > 0) w.bannerTimer -= dt;
  for (const s of w.stars) s.twinkle += dt * s.speed;

  // Particles and floating score text always animate, even on the title screen.
  for (const p of w.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.96;
    p.vy *= 0.96;
    p.life -= dt;
  }
  w.particles = w.particles.filter((p) => p.life > 0);
  for (const f of w.floaters) { f.y -= 34 * dt; f.life -= dt * 0.9; }
  w.floaters = w.floaters.filter((f) => f.life > 0);

  if (w.state !== 'playing') return;

  const ship = w.ship;
  if (ship.invuln > 0) ship.invuln -= dt;
  if (ship.dashCd > 0) ship.dashCd -= dt;
  if (w.fireCd > 0) w.fireCd -= dt;
  if (w.comboTimer > 0) {
    w.comboTimer -= dt;
    if (w.comboTimer <= 0) w.combo = 0;
  }

  // --- Steering: keys first; holding the mouse steers toward the cursor. ---
  const mv = input.moveVector();
  if (mv) {
    ship.vx += mv.x * CFG.SHIP_ACCEL * dt;
    ship.vy += mv.y * CFG.SHIP_ACCEL * dt;
    ship.angle = Math.atan2(mv.y, mv.x);
  } else if (input.mouse.inside && input.mouse.down) {
    const dx = input.mouse.x - ship.x;
    const dy = input.mouse.y - ship.y;
    const d = Math.hypot(dx, dy);
    if (d > 8) {
      ship.vx += (dx / d) * CFG.SHIP_ACCEL * dt;
      ship.vy += (dy / d) * CFG.SHIP_ACCEL * dt;
      ship.angle = Math.atan2(dy, dx);
    }
  }
  // Dash: Shift bursts forward with brief invulnerability.
  if (input.wasPressed('ShiftLeft') || input.wasPressed('ShiftRight')) {
    if (ship.dashCd <= 0 && ship.dashTime <= 0) {
      ship.dashTime = CFG.DASH_TIME;
      ship.dashCd = CFG.DASH_COOLDOWN;
      ship.dashX = Math.cos(ship.angle);
      ship.dashY = Math.sin(ship.angle);
      ship.invuln = Math.max(ship.invuln, CFG.DASH_INVULN);
      burst(w, ship.x, ship.y, '#7ee7ff', 12, 180);
      if (sfx) sfx.dash();
    }
  }
  if (ship.dashTime > 0) {
    ship.dashTime -= dt;
    ship.vx = ship.dashX * CFG.DASH_SPEED;
    ship.vy = ship.dashY * CFG.DASH_SPEED;
  } else {
    ship.vx *= Math.pow(CFG.SHIP_DRAG, dt * 60);
    ship.vy *= Math.pow(CFG.SHIP_DRAG, dt * 60);
    const sp = Math.hypot(ship.vx, ship.vy);
    if (sp > CFG.SHIP_MAX_SPEED) {
      ship.vx = (ship.vx / sp) * CFG.SHIP_MAX_SPEED;
      ship.vy = (ship.vy / sp) * CFG.SHIP_MAX_SPEED;
    }
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(18, Math.min(CFG.W - 18, ship.x));
  ship.y = Math.max(18, Math.min(CFG.H - 18, ship.y));

  // --- Firing: Space or held mouse button, rate-limited. ---
  if ((input.down('Space') || input.mouse.down) && w.fireCd <= 0) {
    w.fireCd = CFG.BOLT_COOLDOWN;
    const a = ship.angle;
    w.bolts.push({
      x: ship.x + Math.cos(a) * 22,
      y: ship.y + Math.sin(a) * 22,
      vx: Math.cos(a) * CFG.BOLT_SPEED + ship.vx * 0.4,
      vy: Math.sin(a) * CFG.BOLT_SPEED + ship.vy * 0.4,
      life: 0.9,
    });
    if (sfx) sfx.shoot();
  }

  // --- Spawning ---
  w.spawnTimer -= dt;
  if (w.spawnTimer <= 0) {
    w.spawnTimer = waveSpawnInterval(w.wave);
    spawnAsteroid(w);
  }
  w.shardTimer -= dt;
  if (w.shardTimer <= 0) {
    w.shardTimer = 0.9 + w.rng() * 0.8;
    spawnShard(w, Math.floor(w.rng() * 4));
  }
  w.miteTimer -= dt;
  if (w.miteTimer <= 0 && w.mites.length < waveMiteCount(w.wave)) {
    w.miteTimer = 2.6;
    spawnMite(w);
  }

  // --- Bolts ---
  for (const b of w.bolts) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
  }
  w.bolts = w.bolts.filter((b) => b.life > 0 && b.x > -20 && b.x < CFG.W + 20 && b.y > -20 && b.y < CFG.H + 20);

  // --- Shards drift and spin ---
  for (const s of w.shards) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.angle += s.spin * dt;
    s.pulse += dt * 4;
  }
  w.shards = w.shards.filter((s) => s.x > -30 && s.x < CFG.W + 30 && s.y > -30 && s.y < CFG.H + 30);

  // --- Asteroids tumble across ---
  for (const a of w.asteroids) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.angle += a.spin * dt;
  }
  w.asteroids = w.asteroids.filter((a) => a.x > -80 && a.x < CFG.W + 80 && a.y > -80 && a.y < CFG.H + 80);

  // --- Mites chase the ship ---
  for (const m of w.mites) {
    const dx = ship.x - m.x;
    const dy = ship.y - m.y;
    const d = Math.hypot(dx, dy) || 1;
    const sp = CFG.MITE_SPEED * waveSpeed(w.wave);
    m.vx += ((dx / d) * sp - m.vx) * Math.min(1, dt * 3);
    m.vy += ((dy / d) * sp - m.vy) * Math.min(1, dt * 3);
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    m.pulse += dt * 6;
  }

  // --- Bolt hits ---
  for (const b of [...w.bolts]) {
    let spent = false;
    for (const a of w.asteroids) {
      if (Math.hypot(b.x - a.x, b.y - a.y) < a.r + CFG.BOLT_RADIUS) {
        a.hp -= CFG.BOLT_DAMAGE;
        spent = true;
        burst(w, b.x, b.y, '#ffb347', 6, 140);
        if (a.hp <= 0) {
          w.score += CFG.ASTEROID_SCORE;
          addFloater(w, a.x, a.y, '+' + CFG.ASTEROID_SCORE, '#ffb347');
          burst(w, a.x, a.y, '#c9a37e', 22, 220);
          if (sfx) sfx.explosion(false);
          w.asteroids.splice(w.asteroids.indexOf(a), 1);
        }
        break;
      }
    }
    if (spent) { w.bolts.splice(w.bolts.indexOf(b), 1); continue; }
    for (const m of w.mites) {
      if (Math.hypot(b.x - m.x, b.y - m.y) < m.r + CFG.BOLT_RADIUS) {
        m.hp -= CFG.BOLT_DAMAGE;
        burst(w, b.x, b.y, '#ff5d8f', 6, 140);
        if (m.hp <= 0) {
          w.score += CFG.MITE_SCORE;
          addFloater(w, m.x, m.y, '+' + CFG.MITE_SCORE, '#ff5d8f');
          burst(w, m.x, m.y, '#ff5d8f', 18, 200);
          if (sfx) sfx.explosion(false);
          w.mites.splice(w.mites.indexOf(m), 1);
        }
        w.bolts.splice(w.bolts.indexOf(b), 1);
        break;
      }
    }
  }

  // --- Shard pickups: combo builds on pickups within the window. ---
  for (const s of [...w.shards]) {
    if (Math.hypot(s.x - ship.x, s.y - ship.y) < CFG.SHARD_RADIUS + CFG.SHIP_RADIUS) {
      if (w.comboTimer > 0) w.combo = Math.min(w.combo + 1, CFG.COMBO_MAX);
      else w.combo = 1;
      w.comboTimer = CFG.SHARD_COMBO_WINDOW;
      const gain = CFG.SHARD_SCORE * w.combo;
      w.score += gain;
      w.carried += 1;
      addFloater(w, s.x, s.y, '+' + gain, '#ffd76a');
      burst(w, s.x, s.y, s.hue, 10, 150);
      if (sfx) sfx.pickup(w.combo);
      w.shards.splice(w.shards.indexOf(s), 1);
      if (w.carried >= 1 && !w.beacon) spawnBeacon(w);
    }
  }

  // --- Delivery: fly through the beacon ring while carrying shards. ---
  if (w.beacon) {
    w.beacon.pulse += dt * 3;
    const d = Math.hypot(ship.x - w.beacon.x, ship.y - w.beacon.y);
    if (d < w.beacon.r) {
      const bonus = CFG.DELIVERY_BONUS * w.carried;
      w.score += bonus;
      w.delivered += 1;
      addFloater(w, w.beacon.x, w.beacon.y - 30, 'DELIVERED +' + bonus, '#7ee7ff');
      burst(w, w.beacon.x, w.beacon.y, '#7ee7ff', 30, 260);
      if (sfx) sfx.delivery();
      w.carried = 0;
      w.beacon = null;
      if (w.delivered >= w.quota) advanceWave(w, sfx);
    }
  }

  // --- Hazard contact ---
  if (ship.invuln <= 0) {
    for (const a of w.asteroids) {
      if (Math.hypot(a.x - ship.x, a.y - ship.y) < a.r + CFG.SHIP_RADIUS - 4) {
        hurtShip(w, 'asteroid', sfx);
        w.asteroids.splice(w.asteroids.indexOf(a), 1);
        break;
      }
    }
    if (w.state === 'playing') {
      for (const m of w.mites) {
        if (Math.hypot(m.x - ship.x, m.y - ship.y) < m.r + CFG.SHIP_RADIUS - 4) {
          hurtShip(w, 'spark mite', sfx);
          w.mites.splice(w.mites.indexOf(m), 1);
          break;
        }
      }
    }
  }
}
