// Comet Courier — all canvas drawing: starfield, ship, entities, particles,
// the HUD (score top-center, hearts top-left, wave top-right, quota pips,
// dash bar at the bottom) and the title / game-over screens.
import { CFG } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.bezierCurveTo(0, 8, -6, 4, -6, 0);
  ctx.bezierCurveTo(-6, -4, -2, -6, 0, -3);
  ctx.bezierCurveTo(1.5, -5, 3, -6, 4, -5);
  ctx.bezierCurveTo(6, -7, 8, -5, 8, -3);
  ctx.bezierCurveTo(10, -5, 12, -6, 13, -4);
  ctx.bezierCurveTo(16, -6, 18, -4, 18, 0);
  ctx.bezierCurveTo(18, 4, 14, 8, 8, 14);
  ctx.closePath();
  // The path above is drawn in a 24-wide box; recenter by eye with a small shift.
  ctx.translate(-2, 0);
  if (filled) {
    ctx.fillStyle = '#ff5d7a';
    ctx.shadowColor = '#ff5d7a';
    ctx.shadowBlur = 12;
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255,93,122,0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

function drawStarfield(ctx, world) {
  const grad = ctx.createLinearGradient(0, 0, 0, CFG.H);
  grad.addColorStop(0, '#070b1e');
  grad.addColorStop(0.55, '#0a1030');
  grad.addColorStop(1, '#120a2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  // A faint nebula wash so the field is never flat black.
  const neb = ctx.createRadialGradient(700, 140, 20, 700, 140, 420);
  neb.addColorStop(0, 'rgba(126,231,255,0.10)');
  neb.addColorStop(1, 'rgba(126,231,255,0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  const neb2 = ctx.createRadialGradient(180, 520, 20, 180, 520, 380);
  neb2.addColorStop(0, 'rgba(255,157,226,0.09)');
  neb2.addColorStop(1, 'rgba(255,157,226,0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  for (const s of world.stars) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(s.twinkle));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#dfe9ff';
    ctx.fillRect(s.x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

function drawShip(ctx, world) {
  const ship = world.ship;
  const blink = ship.invuln > 0 && Math.floor(world.time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (blink) ctx.globalAlpha = 0.35;
  ctx.shadowColor = '#7ee7ff';
  ctx.shadowBlur = 18;
  // Comet tail: a fading trail behind the nose.
  const tail = ctx.createLinearGradient(-14, 0, -64, 0);
  tail.addColorStop(0, 'rgba(126,231,255,0.85)');
  tail.addColorStop(0.5, 'rgba(255,157,226,0.35)');
  tail.addColorStop(1, 'rgba(126,231,255,0)');
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(-12, -5);
  ctx.lineTo(-62, 0);
  ctx.lineTo(-12, 5);
  ctx.closePath();
  ctx.fill();
  // Hull: a sleek dart with a gold cockpit.
  ctx.fillStyle = '#eaf6ff';
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-12, -11);
  ctx.lineTo(-7, 0);
  ctx.lineTo(-12, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(6, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5d7a';
  ctx.fillRect(-14, -3, 4, 6);
  ctx.restore();
}

function drawShard(ctx, s) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.angle);
  const pulse = 1 + 0.18 * Math.sin(s.pulse);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = s.hue;
  ctx.shadowBlur = 14;
  ctx.fillStyle = s.hue;
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.lineTo(3.5, -3.5);
  ctx.lineTo(11, 0);
  ctx.lineTo(3.5, 3.5);
  ctx.lineTo(0, 11);
  ctx.lineTo(-3.5, 3.5);
  ctx.lineTo(-11, 0);
  ctx.lineTo(-3.5, -3.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAsteroid(ctx, a) {
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(a.angle);
  ctx.fillStyle = '#8a6f5c';
  ctx.strokeStyle = '#c9a37e';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#c9a37e';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  for (let i = 0; i < a.verts; i++) {
    const ang = (i / a.verts) * Math.PI * 2;
    const r = a.r * a.jag[i % a.jag.length];
    if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
    else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.arc(-a.r * 0.25, -a.r * 0.2, a.r * 0.28, 0, Math.PI * 2);
  ctx.arc(a.r * 0.3, a.r * 0.3, a.r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMite(ctx, m) {
  ctx.save();
  ctx.translate(m.x, m.y);
  const pulse = 1 + 0.15 * Math.sin(m.pulse);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = '#ff5d8f';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = '#ff5d8f';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + m.pulse * 0.4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
    ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
    ctx.stroke();
  }
  ctx.fillStyle = '#ff8fb0';
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a0a1e';
  ctx.beginPath();
  ctx.arc(-3, -2, 2, 0, Math.PI * 2);
  ctx.arc(3, -2, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBolt(ctx, b) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(Math.atan2(b.vy, b.vx));
  ctx.shadowColor = '#7ee7ff';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#bff4ff';
  roundRect(ctx, -9, -2.5, 18, 5, 2.5);
  ctx.fill();
  ctx.restore();
}

function drawBeacon(ctx, beacon) {
  const pulse = 1 + 0.12 * Math.sin(beacon.pulse);
  ctx.save();
  ctx.translate(beacon.x, beacon.y);
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = '#7ee7ff';
  ctx.shadowColor = '#7ee7ff';
  ctx.shadowBlur = 22;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, beacon.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.arc(0, 0, beacon.r - 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#eafcff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DELIVER', 0, 0);
  ctx.restore();
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters(ctx, world) {
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

// --- HUD: score top-center, hearts top-left, wave top-right, quota pips, dash bar. ---
function drawHud(ctx, world) {
  ctx.textBaseline = 'alphabetic';
  // Score, big, top-center.
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#7ee7ff';
  ctx.shadowBlur = 12;
  ctx.fillText(String(world.score), CFG.W / 2, 44);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('SCORE', CFG.W / 2, 60);
  // Delivery quota pips under the score.
  const pipW = 16;
  const totalW = world.quota * (pipW + 6) - 6;
  for (let i = 0; i < world.quota; i++) {
    const x = CFG.W / 2 - totalW / 2 + i * (pipW + 6);
    ctx.fillStyle = i < world.delivered ? '#7ee7ff' : 'rgba(255,255,255,0.18)';
    ctx.strokeStyle = '#7ee7ff';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, 70, pipW, 9, 4);
    ctx.fill();
    ctx.stroke();
  }
  // Lives as hearts, top-left.
  ctx.textAlign = 'left';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('LIVES', 20, 24);
  for (let i = 0; i < CFG.START_LIVES; i++) {
    drawHeart(ctx, 28 + i * 30, 44, 20, i < world.lives);
  }
  // Wave number, top-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('WAVE', CFG.W - 20, 24);
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffd76a';
  ctx.shadowColor = '#ffd76a';
  ctx.shadowBlur = 10;
  ctx.fillText(String(world.wave), CFG.W - 20, 52);
  ctx.shadowBlur = 0;
  // Carried shards, under the wave number.
  if (world.carried > 0) {
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = '#ffd76a';
    ctx.fillText('CARRYING ' + world.carried, CFG.W - 20, 74);
  }
  // Combo, shown near the ship.
  if (world.combo >= 2) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillStyle = '#ff9de2';
    ctx.shadowColor = '#ff9de2';
    ctx.shadowBlur = 10;
    ctx.fillText('COMBO x' + world.combo, world.ship.x, world.ship.y - 34);
    ctx.shadowBlur = 0;
  }
  // Dash cooldown bar, bottom-center.
  const barW = 150;
  const barX = (CFG.W - barW) / 2;
  const barY = CFG.H - 22;
  const frac = world.ship.dashCd <= 0 ? 1 : 1 - world.ship.dashCd / CFG.DASH_COOLDOWN;
  ctx.textAlign = 'left';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('DASH [SHIFT]', barX, barY - 5);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  roundRect(ctx, barX, barY, barW, 7, 3);
  ctx.fill();
  ctx.fillStyle = frac >= 1 ? '#7ee7ff' : '#4d7ea8';
  if (frac > 0) {
    roundRect(ctx, barX, barY, barW * frac, 7, 3);
    ctx.fill();
  }
  // Mute hint, bottom-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(159,180,216,0.7)';
  ctx.fillText(world.muted ? 'MUTED (M)' : 'M: SOUND', CFG.W - 16, CFG.H - 14);
}

function drawTitle(ctx, world) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.shadowColor = '#7ee7ff';
  ctx.shadowBlur = 28;
  ctx.fillText('COMET COURIER', CFG.W / 2, 190);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText('A NEON DEEP-SPACE DELIVERY RUN', CFG.W / 2, 224);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#c8d6ee';
  const lines = [
    'Fly with WASD or arrows — or hold the mouse to steer toward it.',
    'SPACE or click fires pulse bolts. SHIFT dashes through danger.',
    'Collect star shards, then fly them into the glowing DELIVER ring.',
    'Asteroids and spark mites cost a life. Deliver 2 + wave loads to advance.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, CFG.W / 2, 268 + i * 26));
  if (world.best > 0) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = '#ffd76a';
    ctx.fillText('BEST SCORE: ' + world.best, CFG.W / 2, 392);
  }
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = '#7ee7ff';
  const blink = 0.65 + 0.35 * Math.sin(world.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillText('PRESS ENTER OR CLICK TO START', CFG.W / 2, 452);
  ctx.globalAlpha = 1;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('M toggles sound  ·  P pauses', CFG.W / 2, 486);
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(5,8,20,0.72)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5d7a';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.shadowColor = '#ff5d7a';
  ctx.shadowBlur = 24;
  ctx.fillText('GAME OVER', CFG.W / 2, 210);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#c8d6ee';
  ctx.font = '16px system-ui, sans-serif';
  if (world.deathCause) ctx.fillText('Your courier was lost to a ' + world.deathCause + '.', CFG.W / 2, 248);
  ctx.fillStyle = '#9fb4d8';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', CFG.W / 2, 300);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.shadowColor = '#ffd76a';
  ctx.shadowBlur = 20;
  ctx.fillText(String(world.score), CFG.W / 2, 366);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('BEST SCORE: ' + world.best, CFG.W / 2, 404);
  ctx.fillStyle = '#c8d6ee';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('WAVE REACHED: ' + world.wave + '  ·  DELIVERIES: ' + world.delivered, CFG.W / 2, 438);
  const blink = 0.65 + 0.35 * Math.sin(world.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#7ee7ff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER TO FLY AGAIN', CFG.W / 2, 500);
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, world) {
  if (world.bannerTimer <= 0 || !world.banner) return;
  const a = Math.min(1, world.bannerTimer);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.fillStyle = '#ffd76a';
  ctx.shadowColor = '#ffd76a';
  ctx.shadowBlur = 24;
  ctx.fillText(world.banner, CFG.W / 2, CFG.H / 2 - 60);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('DELIVER ' + world.quota + ' LOADS TO ADVANCE', CFG.W / 2, CFG.H / 2 - 28);
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(5,8,20,0.6)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText('PAUSED', CFG.W / 2, CFG.H / 2);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#c8d6ee';
  ctx.fillText('Press P to resume', CFG.W / 2, CFG.H / 2 + 36);
}

export function render(ctx, world, paused) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawStarfield(ctx, world);
  if (world.beacon) drawBeacon(ctx, world.beacon);
  for (const s of world.shards) drawShard(ctx, s);
  for (const a of world.asteroids) drawAsteroid(ctx, a);
  for (const m of world.mites) drawMite(ctx, m);
  for (const b of world.bolts) drawBolt(ctx, b);
  if (world.state !== 'over') drawShip(ctx, world);
  drawParticles(ctx, world);
  drawFloaters(ctx, world);
  if (world.state === 'playing' || world.state === 'over') drawHud(ctx, world);
  if (world.state === 'title') drawTitle(ctx, world);
  if (world.state === 'playing') drawBanner(ctx, world);
  if (world.state === 'over') drawGameOver(ctx, world);
  if (paused) drawPaused(ctx);
  ctx.restore();
  if (world.flash > 0) {
    ctx.fillStyle = 'rgba(255,40,60,' + (world.flash * 0.45).toFixed(3) + ')';
    ctx.fillRect(0, 0, CFG.W, CFG.H);
  }
}
