// Gobble Dash — the turkey: its physics (run, jump, slide, hide) and its
// drawing (a plump brown bird with a fan tail, red wattle and a worried eye).
import { FIELD, PLAYER } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = PLAYER.x;
    this.y = FIELD.groundY - PLAYER.height;
    this.vy = 0;
    this.onGround = true;
    this.sliding = false;
    this.slideTimer = 0;
    this.hidden = false;
    this.hiddenTimer = 0;
    this.invulnerableTimer = 0;
    this.runPhase = 0;
    this.squash = 0;
  }

  get width() { return PLAYER.width; }
  get height() { return this.sliding ? PLAYER.slideHeight : PLAYER.height; }

  get top() { return this.y; }
  get bottom() { return this.y + this.height; }
  get left() { return this.x; }
  get right() { return this.x + this.width; }

  jump(sound) {
    if (!this.onGround || this.hidden) return false;
    this.vy = PLAYER.jumpVelocity;
    this.onGround = false;
    this.sliding = false;
    this.slideTimer = 0;
    if (sound) sound.jump();
    return true;
  }

  slide(sound) {
    if (!this.onGround || this.hidden) return false;
    if (this.sliding) return false;
    this.sliding = true;
    this.slideTimer = PLAYER.slideSeconds;
    if (sound) sound.slide();
    return true;
  }

  hide(sound) {
    if (this.hidden || !this.onGround) return false;
    this.hidden = true;
    this.hiddenTimer = PLAYER.hiddenSeconds;
    this.sliding = false;
    if (sound) sound.hide();
    return true;
  }

  update(dt, speed) {
    this.runPhase += dt * (speed / 28);
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;
    if (this.hiddenTimer > 0) {
      this.hiddenTimer -= dt;
      if (this.hiddenTimer <= 0) this.hidden = false;
    }
    if (this.slideTimer > 0) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) this.sliding = false;
    }
    if (!this.onGround) {
      this.vy += PLAYER.gravity * dt;
      this.y += this.vy * dt;
      const floor = FIELD.groundY - PLAYER.height;
      if (this.y >= floor) {
        this.y = floor;
        this.vy = 0;
        this.onGround = true;
        this.squash = 0.18;
      }
    }
    if (this.squash > 0) this.squash -= dt;
  }

  /** The turkey's own drawing: fan tail, round body, wing, head, beak, wattle. */
  draw(ctx, time) {
    const blink = this.invulnerableTimer > 0 && Math.floor(time * 12) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;
    const bob = this.onGround && !this.sliding ? Math.sin(this.runPhase) * 3 : 0;
    const squashY = 1 - this.squash * 0.6;
    const squashX = 1 + this.squash * 0.5;
    ctx.save();
    ctx.translate(this.x + this.width / 2, this.y + this.height);
    // A soft shadow grounds the bird and keeps it readable on any backdrop.
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 46, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.scale(squashX, squashY);
    ctx.translate(0, bob);
    if (this.sliding) {
      // Low and stretched, beak first, feet kicking dust behind.
      ctx.fillStyle = '#8b5a2b';
      ctx.beginPath();
      ctx.ellipse(-6, -26, 52, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6e4520';
      ctx.beginPath();
      ctx.ellipse(-34, -30, 26, 12, -0.3, 0, Math.PI * 2);
      ctx.fill();
      this.drawHead(ctx, 42, -38, 1);
      ctx.restore();
      if (blink) ctx.globalAlpha = 1;
      return;
    }
    if (this.hidden) {
      // Tucked inside a haystack: only the tail fan and one eye peek out.
      ctx.fillStyle = '#5a3a1c';
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.ellipse(i * 12, -58, 7, 22, i * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(18, -34, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(20, -34, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (blink) ctx.globalAlpha = 1;
      return;
    }
    // Fan tail.
    ctx.fillStyle = '#5a3a1c';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(-34, -52);
      ctx.rotate(i * 0.32 - 0.1);
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c98a3d';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(-34, -52);
      ctx.rotate(i * 0.32 - 0.1);
      ctx.beginPath();
      ctx.ellipse(0, -46, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.ellipse(0, -44, 42, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing, flapping with the run.
    const flap = this.onGround ? Math.sin(this.runPhase * 2) * 0.25 : -0.5;
    ctx.save();
    ctx.translate(-6, -48);
    ctx.rotate(flap);
    ctx.fillStyle = '#6e4520';
    ctx.beginPath();
    ctx.ellipse(-8, 0, 26, 16, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Legs, scissoring while running.
    const legSwing = this.onGround ? Math.sin(this.runPhase) * 10 : 6;
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(10, -6);
    ctx.lineTo(10 - legSwing, 0);
    ctx.stroke();
    this.drawHead(ctx, 30, -92, 1);
    ctx.restore();
    if (blink) ctx.globalAlpha = 1;
  }

  drawHead(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Neck and head.
    ctx.fillStyle = '#c97b4a';
    ctx.fillRect(-7, 0, 12, 16);
    ctx.beginPath();
    ctx.arc(2, -4, 15, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(12, -8);
    ctx.lineTo(30, -2);
    ctx.lineTo(12, 2);
    ctx.closePath();
    ctx.fill();
    // Wattle, the red giveaway.
    ctx.fillStyle = '#d43d2a';
    ctx.beginPath();
    ctx.ellipse(14, 6, 5, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Worried eye.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(6, -8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(8, -8, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
