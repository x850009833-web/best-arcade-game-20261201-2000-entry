// Comet Courier — game loop, state machine, shot mode. Wires input, world,
// rendering and sound together; reads ?shot= for deterministic screenshots.
import { CFG } from './config.js';
import { liveRng } from './rng.js';
import { Sfx } from './audio.js';
import { Input } from './input.js';
import { createWorld, startRun, updateWorld } from './world.js';
import { render } from './render.js';
import { buildShotScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotKind = params.get('shot');
const shotSeed = parseInt(params.get('seed') || '7', 10) || 7;

const sfx = new Sfx();
const input = new Input(canvas);

let world;
let paused = false;
let shotMode = false;

// Exposed for play-testing only (read the live state from the console / automation).
window.__cometWorld = null;

if (shotKind && ['title', 'play', 'surge', 'over'].includes(shotKind)) {
  // Deterministic screenshot mode: render the fixed scene, no gameplay updates.
  shotMode = true;
  world = buildShotScene(shotKind, shotSeed);
  render(ctx, world, false);
} else {
  world = createWorld(liveRng());
  window.__cometWorld = world;
  try {
    world.best = parseInt(localStorage.getItem('comet-courier-best') || '0', 10) || 0;
  } catch (e) { world.best = 0; }
  // Decorative drift on the title screen so it feels alive before play starts.
  world.shards.push(
    { x: 200, y: 250, vx: 8, vy: 6, spin: 0.8, angle: 0.5, hue: '#ffd76a', pulse: 0 },
    { x: 760, y: 300, vx: -6, vy: 8, spin: -0.7, angle: 1.2, hue: '#7ee7ff', pulse: 1 },
  );
}

function startGame() {
  sfx.ensure();
  startRun(world);
  paused = false;
  if (sfx) sfx.fanfare();
}

function onPress(code) {
  if (code === 'KeyM') {
    world.muted = sfx.toggleMute();
    return;
  }
  if (code === 'KeyP' && world.state === 'playing') {
    paused = !paused;
    return;
  }
  if (world.state === 'title') {
    if (code === 'Enter' || code === 'Space' || code === 'MouseClick') startGame();
  } else if (world.state === 'over') {
    if (code === 'Enter' || code === 'Space' || code === 'MouseClick') startGame();
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotMode) {
    if (input.wasPressed('Enter')) onPress('Enter');
    if (input.wasPressed('Space')) onPress('Space');
    if (input.wasPressed('MouseClick')) onPress('MouseClick');
    if (input.wasPressed('KeyM')) onPress('KeyM');
    if (input.wasPressed('KeyP')) onPress('KeyP');
    if (!paused) updateWorld(world, input, dt, sfx);
    render(ctx, world, paused);
    input.endFrame();
    requestAnimationFrame(frame);
  }
}

if (!shotMode) requestAnimationFrame(frame);
