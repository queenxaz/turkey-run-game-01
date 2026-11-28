// Gobble Dash — the entry point: the game loop, the screen state machine
// and the ?shot= staging used for the entry's screenshots. The game runs at
// a fixed 60 Hz step; rendering follows the browser's animation frames.
import { FIELD, STEP } from './config.js';
import { SoundEngine } from './audio.js';
import { Input } from './input.js';
import { World, EVENT_OVER, EVENT_ESCAPED } from './world.js';
import { Renderer, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, SCREEN_PAUSED } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sound = new SoundEngine();
const input = new Input(canvas);
const world = new World(sound);
const renderer = new Renderer(ctx);

let screen = SCREEN_TITLE;
let paused = false;
let best = 0;
let time = 0;
let accumulator = 0;
let lastFrame = 0;
let action = 0;
let shotMode = null;

try {
  best = Number(window.localStorage.getItem('gobble-dash-best') || 0) || 0;
} catch {
  best = 0;
}

/** Save the best score where the browser allows it; the game never needs it. */
function saveBest() {
  try {
    window.localStorage.setItem('gobble-dash-best', String(Math.max(best, world.score)));
  } catch {
    // Private mode or a host that blocks storage: the game plays on.
  }
  best = Math.max(best, world.score);
}

function startRun() {
  world.reset();
  screen = SCREEN_PLAY;
  paused = false;
  action = 0;
  sound.ensure();
  sound.gobble();
  sound.startMusic();
}

function endRun() {
  screen = SCREEN_OVER;
  saveBest();
  sound.stopMusic();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - lastFrame) / 1000 || 0);
  lastFrame = now;
  time += dt;
  const pressed = input.take();
  if (pressed.mute) {
    const muted = sound.toggleMute();
    document.getElementById('mute-note').textContent = muted ? 'SOUND OFF (M)' : 'SOUND ON (M)';
  }
  if (shotMode) {
    if (screen === SCREEN_TITLE) {
      renderer.drawTitle(world, best, time);
    } else if (screen === SCREEN_OVER) {
      renderer.drawOver(world, best);
    } else {
      renderer.drawBackground(world, time);
      world.field.draw(ctx, time);
      world.turkey.draw(ctx, time);
      world.farmer.draw(ctx, time);
      renderer.drawParticles(world);
      renderer.drawHud(world, best);
    }
    return;
  }
  if (screen === SCREEN_TITLE) {
    world.step(dt, 0, true);
    if (pressed.start) {
      sound.click();
      startRun();
    }
    renderer.drawTitle(world, best, time);
    return;
  }
  if (screen === SCREEN_OVER) {
    if (pressed.restart) {
      sound.click();
      startRun();
    }
    renderer.drawOver(world, best);
    return;
  }
  if (pressed.pause) paused = !paused;
  if (paused) {
    renderer.drawBackground(world, time);
    world.field.draw(ctx, time);
    world.turkey.draw(ctx, time);
    world.farmer.draw(ctx, time);
    renderer.drawHud(world, best);
    renderer.drawPaused();
    return;
  }
  if (pressed.jump) action = 1;
  if (pressed.slide) action = -1;
  if (pressed.hide) action = 2;
  if (pressed.restart) {
    startRun();
    return;
  }
  accumulator += dt;
  while (accumulator >= STEP) {
    const events = world.step(STEP, action, false);
    action = 0;
    accumulator -= STEP;
    if (events & EVENT_OVER) {
      endRun();
      break;
    }
  }
  const shakeX = world.shake > 0 ? (Math.random() - 0.5) * 10 : 0;
  const shakeY = world.shake > 0 ? (Math.random() - 0.5) * 8 : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);
  renderer.drawBackground(world, time);
  world.field.draw(ctx, time);
  world.turkey.draw(ctx, time);
  world.farmer.draw(ctx, time);
  renderer.drawParticles(world);
  renderer.drawHud(world, best);
  ctx.restore();
}

/** A ?shot= URL stages one scene for a screenshot and freezes it there. */
function stageFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  const staged = stageShot(shot, world);
  screen = staged.screen;
  best = staged.best;
  shotMode = shot;
  document.title = `Gobble Dash — ${shot}`;
  return true;
}

stageFromQuery();
requestAnimationFrame(frame);

// Exposed for play-testing: the live state, never used by the game itself.
window.__gobbleDash = { world, get screen() { return screen; }, startRun };
