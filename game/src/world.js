// Gobble Dash — the world: one run's state, its stages, its collisions and
// its particles. The renderer asks it what to draw; the loop asks it to step.
import { FIELD, GAME, STAGES, ESCAPE_DISTANCE_M, PX_PER_M } from './config.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { ObstacleField, KIND_CORN, KIND_WISHBONE, KIND_PIE, KIND_MUD, KIND_HAYSTACK } from './obstacles.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_COIN = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;

export class World {
  constructor(sound) {
    this.sound = sound;
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.field = new ObstacleField();
    this.particles = [];
    this.reset();
  }

  reset() {
    this.turkey.reset();
    this.farmer.reset();
    this.field.reset();
    this.particles = [];
    this.distanceM = 0;
    this.score = 0;
    this.bonusScore = 0;
    this.lives = GAME.startLives;
    this.speed = GAME.baseSpeed;
    this.time = 0;
    this.over = false;
    this.escaped = false;
    this.cause = '';
    this.stageIndex = 0;
    this.stageBannerTimer = 0;
    this.scrollX = 0;
    this.shake = 0;
    this.dustTimer = 0;
  }

  get stage() { return STAGES[this.stageIndex]; }

  get speedNow() {
    return Math.min(GAME.maxSpeed, GAME.baseSpeed + this.distanceM * GAME.speedGainPerMetre);
  }

  spawnParticles(x, y, count, color, speed, life, size) {
    for (let i = 0; i < count; i += 1) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * speed,
        vy: -Math.random() * speed * 0.7,
        life: life * (0.6 + Math.random() * 0.6),
        maxLife: life,
        size: size * (0.6 + Math.random() * 0.8),
        color,
      });
    }
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 300 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  /** Step the run forward; `action` is -1 slide, 0 none, 1 jump, 2 hide. */
  step(dt, action, autopilot) {
    if (this.over) return EVENT_OVER;
    this.time += dt;
    if (action === 1) this.turkey.jump(this.sound);
    if (action === -1) this.turkey.slide(this.sound);
    if (action === 2) {
      // Hide only works inside a haystack; anywhere else it is just a slide.
      const near = this.field.items.some(
        (item) => item.kind === KIND_HAYSTACK && item.active
          && this.turkey.right > item.x && this.turkey.left < item.x + item.width,
      );
      if (near && this.turkey.hide(this.sound)) {
        this.farmer.hiddenFrom();
      } else {
        this.turkey.slide(this.sound);
      }
    }
    this.speed = this.speedNow;
    this.distanceM += (this.speed * dt) / PX_PER_M;
    this.score = Math.floor(this.distanceM) * GAME.metreScore + this.bonusScore;
    this.scrollX += this.speed * dt;
    this.turkey.update(dt, this.speed);
    this.farmer.update(dt, true);
    this.field.update(dt, this.speed, this.stage);
    this.updateParticles(dt);
    if (this.shake > 0) this.shake -= dt;

    // Running dust.
    this.dustTimer -= dt;
    if (this.dustTimer <= 0 && this.turkey.onGround) {
      this.dustTimer = 0.12;
      this.spawnParticles(this.turkey.x + 10, FIELD.groundY - 2, 1, '#cbb98a', 60, 0.5, 5);
    }

    // Stage changes, with a banner each time.
    const next = STAGES.findIndex((s) => this.distanceM >= s.fromM && this.distanceM < s.toM);
    if (next !== -1 && next !== this.stageIndex) {
      this.stageIndex = next;
      this.stageBannerTimer = 2.4;
      if (this.sound) this.sound.gobble();
    }
    if (this.stageBannerTimer > 0) this.stageBannerTimer -= dt;

    let events = EVENT_NONE;
    if (this.distanceM >= ESCAPE_DISTANCE_M) {
      this.escaped = true;
      this.over = true;
      this.cause = 'escaped';
      if (this.sound) this.sound.escaped();
      return EVENT_OVER | EVENT_ESCAPED;
    }

    const turkey = this.turkey;
    for (const item of this.field.items) {
      if (!item.active) continue;
      const hit = this.field.hitbox(item);
      const overlaps = (box) => box
        && turkey.right - 14 > box.x && turkey.left + 14 < box.x + box.w
        && turkey.bottom - 6 > box.y && turkey.top + 8 < box.y + box.h;
      if (item.kind === KIND_CORN || item.kind === KIND_WISHBONE || item.kind === KIND_PIE) {
        const box = { x: item.x - 6, y: item.y - 6, w: item.width + 12, h: item.height + 12 };
        if (overlaps(box)) {
          item.active = false;
          if (item.kind === KIND_CORN) {
            this.bonusScore += GAME.cornScore;
            this.farmer.cornEaten();
            if (this.sound) this.sound.corn();
            this.spawnParticles(item.x + 17, item.y + 20, 8, '#f2c94c', 140, 0.5, 4);
          } else if (item.kind === KIND_WISHBONE) {
            this.bonusScore += GAME.wishboneScore;
            if (this.sound) this.sound.wishbone();
            this.spawnParticles(item.x + 22, item.y + 20, 12, '#fff3c4', 180, 0.6, 4);
          } else {
            this.lives = Math.min(3, this.lives + 1);
            if (this.sound) this.sound.pie();
            this.spawnParticles(item.x + 24, item.y + 18, 10, '#e8a33d', 160, 0.6, 5);
          }
          events |= EVENT_COIN;
        }
        continue;
      }
      if (item.kind === KIND_MUD) {
        if (hit && overlaps(hit) && turkey.onGround && !turkey.hidden) {
          if (!item.passed) {
            item.passed = true;
            this.farmer.mud();
            this.spawnParticles(turkey.x + 30, FIELD.groundY - 4, 10, '#5d3a1a', 120, 0.5, 6);
          }
        }
        continue;
      }
      if (turkey.hidden) continue;
      if (turkey.invulnerableTimer > 0) continue;
      if (hit && overlaps(hit)) {
        item.active = false;
        this.lives -= 1;
        this.farmer.stumble();
        this.shake = 0.35;
        this.turkey.invulnerableTimer = 1.5;
        this.spawnParticles(turkey.x + 40, turkey.y + 40, 16, '#ffffff', 260, 0.7, 6);
        this.spawnParticles(turkey.x + 40, turkey.y + 40, 8, '#8b5a2b', 200, 0.7, 5);
        if (this.sound) this.sound.hit();
        events |= EVENT_HIT;
        if (this.lives <= 0 || this.farmer.proximity >= 100) {
          this.over = true;
          this.cause = 'caught';
          if (this.sound) this.sound.caught();
          return events | EVENT_OVER;
        }
      }
    }
    if (this.farmer.proximity >= 100) {
      this.over = true;
      this.cause = 'caught';
      if (this.sound) this.sound.caught();
      return events | EVENT_OVER;
    }
    return events;
  }
}
