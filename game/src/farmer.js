// Gobble Dash — the farmer: he chases from the left edge with his pitchfork.
// His closeness is the run's real timer. He never catches the turkey by
// walking; he catches it when the turkey stumbles, slows or hides too late.
import { FIELD, FARMER } from './config.js';
import { PALETTE } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.proximity = FARMER.startProximity;
    this.spottedFlash = 0;
    this.runPhase = 0;
    this.grabTimer = 0;
  }

  /** How far onto the screen the farmer stands, from his proximity. */
  get screenX() {
    const t = this.proximity / FARMER.caughtAt;
    return -150 + t * 330;
  }

  get danger() {
    return this.proximity >= 75 ? 'hot' : this.proximity >= 50 ? 'warm' : 'cool';
  }

  update(dt, running) {
    this.runPhase += dt * 11;
    if (this.spottedFlash > 0) this.spottedFlash -= dt;
    if (running) this.proximity = Math.min(99, this.proximity + FARMER.driftPerSecond * dt);
  }

  stumble() {
    this.proximity = Math.min(FARMER.caughtAt, this.proximity + FARMER.hitPenalty);
    this.spottedFlash = 0.9;
  }

  mud() {
    this.proximity = Math.min(FARMER.caughtAt, this.proximity + FARMER.mudPenalty);
  }

  cornEaten() {
    this.proximity = Math.max(0, this.proximity - FARMER.cornRelief);
  }

  hiddenFrom() {
    this.proximity = Math.max(0, this.proximity - FARMER.hideRelief);
  }

  /** The farmer, mid-stride, pitchfork in hand, hat and red shirt. */
  draw(ctx, time) {
    const x = this.screenX;
    const y = FIELD.groundY;
    const bob = Math.sin(this.runPhase) * 4;
    const legSwing = Math.sin(this.runPhase) * 12;
    ctx.save();
    ctx.translate(x, y + bob * 0.3);
    // Legs.
    ctx.strokeStyle = '#2b3a55';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -58);
    ctx.lineTo(-10 + legSwing, 0);
    ctx.moveTo(0, -58);
    ctx.lineTo(10 - legSwing, 0);
    ctx.stroke();
    // Overalls and red shirt.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(-26, -118, 52, 46);
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-24, -88, 48, 34);
    ctx.fillRect(-24, -88, 10, 26);
    ctx.fillRect(14, -88, 10, 26);
    // Arms reaching forward, one holding the pitchfork.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(14, -108);
    ctx.lineTo(44, -84);
    ctx.moveTo(-14, -108);
    ctx.lineTo(-38, -88);
    ctx.stroke();
    // Head, moustache and straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, -134, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(-12, -128, 24, 6);
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(0, -150, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-16, -166, 32, 16);
    // Angry eyes.
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-7, -138, 2.5, 0, Math.PI * 2);
    ctx.arc(7, -138, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Pitchfork.
    ctx.save();
    ctx.translate(48, -84);
    ctx.rotate(0.5);
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.lineTo(0, -52);
    ctx.stroke();
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 9, -52);
      ctx.lineTo(i * 9, -72);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
    // "SPOTTED!" flash when the turkey stumbles.
    if (this.spottedFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.spottedFlash);
      ctx.fillStyle = '#e03131';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('SPOTTED!', Math.max(90, x + 10), FIELD.groundY - 190);
      ctx.restore();
    }
  }
}
