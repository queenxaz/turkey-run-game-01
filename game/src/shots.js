// Gobble Dash — the screenshot scenes behind ?shot=start|play|kitchen|end.
// Each one plays the real rules forward from a fresh world for a fixed number
// of steps, steered by a simple autopilot (jump what is coming, slide under
// a swooping knife, hide in a haystack when the farmer is close, chase the
// lowest corn), so every frame is what a short game really looks like and the
// same seed always gives the same frame.
import { FIELD, STEP, PLAYER } from './config.js';
import { EVENT_OVER, EVENT_HIT } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { KIND_CORN, KIND_KNIFE, KIND_HAYSTACK, KIND_MUD } from './obstacles.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 24;
const KITCHEN_SECONDS = 30;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;
/** How far ahead, in seconds, the autopilot checks each way it could move. */
const HORIZON_PLAY = 0.8;
const HORIZON_END = 0.22;

/** Seconds until the turkey, running as it is, hits a danger; Infinity if safe.
 * The jump arc uses the game's real jump velocity and gravity, and a rolling
 * pumpkin is counted at its real approach speed. */
function timeToHit(state, world, jump) {
  const turkey = state.turkey;
  for (let t = SAMPLE; t <= HORIZON_PLAY; t += SAMPLE) {
    const y = jump
      ? turkey.y + (PLAYER.jumpVelocity * t + 0.5 * PLAYER.gravity * t * t)
      : turkey.y;
    const h = jump ? 96 : 96;
    for (const item of state.field.items) {
      if (!item.active) continue;
      const hit = world.field.hitbox(item);
      if (!hit) continue;
      const approach = item.kind === 'pumpkin' ? world.speed * 1.25 : world.speed;
      const ix = item.x - approach * t;
      if (ix + hit.w < turkey.x + 14 || ix > turkey.x + turkey.width - 14) continue;
      if (y + h - 6 > hit.y && y + 8 < hit.y + hit.h) return t;
    }
  }
  return Infinity;
}

/** The autopilot: jump the next danger at the last fair moment, slide under
 * a swooping knife, hide in a haystack only once inside it, when the farmer
 * is breathing down the turkey's neck. */
function autopilot(world, horizon) {
  const turkey = world.turkey;
  const farmerClose = world.farmer.proximity > 55;
  for (const item of world.field.items) {
    if (!item.active) continue;
    const ahead = item.x - turkey.right;
    if (ahead < -40 || ahead > 320) continue;
    if (item.kind === KIND_HAYSTACK) {
      // Hide only once the turkey is actually inside the haystack; before
      // that, just run through it — it is cover, never a wall.
      const inside = turkey.right > item.x + 10 && turkey.left < item.x + item.width - 10;
      if (inside && farmerClose && turkey.onGround) return 2;
      continue;
    }
    if (item.kind === KIND_KNIFE) {
      if (item.state === 1 && ahead < 90 && turkey.onGround) return -1;
      continue;
    }
    if (item.kind === KIND_MUD) continue;
    const hit = world.field.hitbox(item);
    if (!hit) continue;
    if (horizon === HORIZON_END) {
      // The end scene's pilot is hurried: it only reacts at the last moment,
      // and never clears a tall obstacle, so it is caught out once the
      // dangers speed up, as a hurried player is.
      const short = item.kind === 'fence' || item.kind === 'pot' || item.kind === 'pumpkin';
      if (short && ahead < 25 && turkey.onGround) return 1;
      continue;
    }
    const safeJump = timeToHit(world, world, true);
    const safeStay = timeToHit(world, world, false);
    if (safeStay < 0.28 && safeJump > safeStay && turkey.onGround) return 1;
  }
  // Chase high corn with a jump, but only when the road ahead is clear.
  let corn = null;
  let dangerNear = false;
  for (const item of world.field.items) {
    if (!item.active) continue;
    if (item.kind === KIND_CORN && item.y < FIELD.groundY - 100 && (corn === null || item.y > corn.y)) corn = item;
    if (world.field.hitbox(item) && item.x - turkey.right < 420) dangerNear = true;
  }
  if (corn && !dangerNear && turkey.onGround) return 1;
  return 0;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best score to show. Any other name is the title scene.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, 0, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'kitchen' ? KITCHEN_SECONDS : PLAY_SECONDS;
  const horizon = name === 'end' ? HORIZON_END : HORIZON_PLAY;
  // The end scene's pilot gives up after 18 seconds: it stops dodging and
  // the farmer catches it, as a hurried player is caught.
  const giveUpAt = name === 'end' ? 18 : Infinity;
  let events = 0;
  for (let i = 0; i < limit / STEP; i += 1) {
    const action = world.time < giveUpAt ? autopilot(world, horizon) : 0;
    events = world.step(STEP, action, true);
    if (events & EVENT_OVER) break;
  }
  const over = world.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
}
