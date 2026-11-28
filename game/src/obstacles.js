// Gobble Dash — everything the turkey meets on the run: fences to jump,
// mud to avoid, rolling pumpkins, scarecrows, haystacks to hide in, the
// kitchen's oven and carving knife, and the corn, wishbone and pie to grab.
import { FIELD } from './config.js';

export const KIND_FENCE = 'fence';
export const KIND_MUD = 'mud';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_SCARECROW = 'scarecrow';
export const KIND_HAYSTACK = 'haystack';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_POT = 'pot';
export const KIND_CORN = 'corn';
export const KIND_WISHBONE = 'wishbone';
export const KIND_PIE = 'pie';

const SIZES = {
  fence: { w: 46, h: 74 },
  mud: { w: 110, h: 16 },
  pumpkin: { w: 56, h: 56 },
  scarecrow: { w: 60, h: 110 },
  haystack: { w: 120, h: 84 },
  oven: { w: 130, h: 120 },
  knife: { w: 30, h: 90 },
  pot: { w: 64, h: 52 },
  corn: { w: 34, h: 44 },
  wishbone: { w: 44, h: 40 },
  pie: { w: 48, h: 36 },
};

function makeObstacle(kind, x, speed) {
  const size = SIZES[kind];
  const obstacle = {
    kind,
    x,
    y: FIELD.groundY - size.h,
    width: size.w,
    height: size.h,
    active: true,
    passed: false,
    state: 0,
    timer: 0,
    roll: 0,
  };
  if (kind === KIND_KNIFE) {
    // A knife telegraphs first: it glints above its spot, then swoops down.
    obstacle.state = 0;
    obstacle.timer = 0.55;
    obstacle.y = FIELD.groundY - 260;
  }
  if (kind === KIND_CORN || kind === KIND_WISHBONE) {
    // Corn hangs at jump height or on the ground, alternating.
    obstacle.y = Math.random() < 0.5 ? FIELD.groundY - 150 : FIELD.groundY - 60;
  }
  if (kind === KIND_PIE) obstacle.y = FIELD.groundY - 150;
  if (kind === KIND_PUMPKIN) obstacle.rollSpeed = speed * 0.25;
  return obstacle;
}

/** Pick the next thing on the road for this stage, with corn between dangers. */
export function pickKind(stage, sinceCorn) {
  const kinds = stage.kinds;
  if (sinceCorn >= 3) return KIND_CORN;
  return kinds[Math.floor(Math.random() * kinds.length)];
}

export class ObstacleField {
  constructor() {
    this.items = [];
    this.spawnTimer = 1.2;
    this.sinceCorn = 0;
  }

  reset() {
    this.items = [];
    this.spawnTimer = 1.2;
    this.sinceCorn = 0;
  }

  spawn(kind, x, speed) {
    this.items.push(makeObstacle(kind, x, speed));
  }

  update(dt, speed, stage) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const kind = pickKind(stage, this.sinceCorn);
      this.spawn(kind, FIELD.width + 80, speed);
      this.sinceCorn = kind === KIND_CORN ? 0 : this.sinceCorn + 1;
      const gap = 340 + Math.random() * 260;
      this.spawnTimer = gap / speed;
    }
    for (const item of this.items) {
      if (!item.active) continue;
      item.x -= speed * dt;
      if (item.kind === KIND_PUMPKIN) {
        item.x -= item.rollSpeed * dt;
        item.roll += dt * 6;
      }
      if (item.kind === KIND_KNIFE) {
        item.timer -= dt;
        if (item.state === 0 && item.timer <= 0) {
          // Swoop: the blade drops to head height and hangs a moment.
          item.state = 1;
          item.timer = 0.45;
          item.y = FIELD.groundY - 150;
        } else if (item.state === 1 && item.timer <= 0) {
          item.state = 2;
          item.timer = 0.3;
        } else if (item.state === 2 && item.timer <= 0) {
          item.active = false;
        }
      }
      if (item.x + item.width < -40) item.active = false;
    }
    this.items = this.items.filter((item) => item.active);
  }

  /** The hitbox the turkey must respect; null when the thing cannot hurt.
   * Hitboxes are narrower than the art: the turkey clears a fence by its
   * posts, a scarecrow by its pole and the oven by its hot middle, so a
   * well-timed jump always fits. A haystack is cover, never a wall: the
   * turkey runs straight through it and hides inside. */
  hitbox(item) {
    if (item.kind === KIND_CORN || item.kind === KIND_WISHBONE || item.kind === KIND_PIE) return null;
    if (item.kind === KIND_HAYSTACK) return null;
    if (item.kind === KIND_KNIFE) {
      if (item.state !== 1) return null;
      return { x: item.x - 6, y: FIELD.groundY - 150, w: item.width + 12, h: 96 };
    }
    if (item.kind === KIND_MUD) return { x: item.x + 8, y: FIELD.groundY - 10, w: item.width - 16, h: 10 };
    if (item.kind === KIND_OVEN) return { x: item.x + 33, y: item.y + 4, w: 64, h: item.height - 4 };
    if (item.kind === KIND_FENCE) return { x: item.x + 8, y: item.y + 4, w: item.width - 16, h: item.height - 4 };
    if (item.kind === KIND_SCARECROW) return { x: item.x + 10, y: item.y + 4, w: item.width - 20, h: item.height - 4 };
    return { x: item.x + 4, y: item.y + 4, w: item.width - 8, h: item.height - 4 };
  }

  draw(ctx, time) {
    for (const item of this.items) {
      if (!item.active) continue;
      ctx.save();
      if (item.kind === KIND_FENCE) this.drawFence(ctx, item);
      else if (item.kind === KIND_MUD) this.drawMud(ctx, item);
      else if (item.kind === KIND_PUMPKIN) this.drawPumpkin(ctx, item);
      else if (item.kind === KIND_SCARECROW) this.drawScarecrow(ctx, item);
      else if (item.kind === KIND_HAYSTACK) this.drawHaystack(ctx, item);
      else if (item.kind === KIND_OVEN) this.drawOven(ctx, item, time);
      else if (item.kind === KIND_KNIFE) this.drawKnife(ctx, item, time);
      else if (item.kind === KIND_POT) this.drawPot(ctx, item);
      else if (item.kind === KIND_CORN) this.drawCorn(ctx, item, time);
      else if (item.kind === KIND_WISHBONE) this.drawWishbone(ctx, item, time);
      else if (item.kind === KIND_PIE) this.drawPie(ctx, item, time);
      ctx.restore();
    }
  }

  drawFence(ctx, item) {
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(item.x, item.y, 8, item.height);
    ctx.fillRect(item.x + item.width - 8, item.y, 8, item.height);
    ctx.fillStyle = '#9c6b33';
    ctx.fillRect(item.x - 4, item.y + 8, item.width + 8, 10);
    ctx.fillRect(item.x - 4, item.y + 34, item.width + 8, 10);
    ctx.fillStyle = '#e03131';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KEEP OUT', item.x + item.width / 2, item.y - 6);
  }

  drawMud(ctx, item) {
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(item.x + item.width / 2, FIELD.groundY - 4, item.width / 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.ellipse(item.x + item.width * 0.3, FIELD.groundY - 6, 14, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(item.x + item.width * 0.7, FIELD.groundY - 5, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPumpkin(ctx, item) {
    ctx.save();
    ctx.translate(item.x + item.width / 2, item.y + item.height / 2);
    ctx.rotate(item.roll);
    ctx.fillStyle = '#e8590c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 28, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b34700';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(i * 10, 0, 8, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#2b8a3e';
    ctx.fillRect(-3, -32, 6, 10);
    ctx.restore();
  }

  drawScarecrow(ctx, item) {
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(item.x + 30, item.y + item.height);
    ctx.lineTo(item.x + 30, item.y + 20);
    ctx.moveTo(item.x + 6, item.y + 44);
    ctx.lineTo(item.x + 54, item.y + 44);
    ctx.stroke();
    ctx.fillStyle = '#4a7c59';
    ctx.beginPath();
    ctx.moveTo(item.x + 30, item.y + 18);
    ctx.lineTo(item.x + 58, item.y + 46);
    ctx.lineTo(item.x + 2, item.y + 46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(item.x + 30, item.y + 12, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.ellipse(item.x + 30, item.y + 2, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(item.x + 20, item.y - 12, 20, 12);
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(item.x + 25, item.y + 10, 2, 0, Math.PI * 2);
    ctx.arc(item.x + 35, item.y + 10, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHaystack(ctx, item) {
    // A tall peaked stack of straw, with strokes radiating from the peak.
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(item.x, item.y + item.height);
    ctx.quadraticCurveTo(item.x + item.width * 0.2, item.y + 8, item.x + item.width / 2, item.y - 6);
    ctx.quadraticCurveTo(item.x + item.width * 0.8, item.y + 8, item.x + item.width, item.y + item.height);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b9832a';
    ctx.lineWidth = 3;
    const peakX = item.x + item.width / 2;
    const peakY = item.y - 6;
    for (let i = 0; i <= 6; i += 1) {
      const t = i / 6;
      const bx = item.x + item.width * t;
      ctx.beginPath();
      ctx.moveTo(peakX, peakY);
      ctx.lineTo(bx, item.y + item.height - 4);
      ctx.stroke();
    }
    ctx.fillStyle = '#2b1a08';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE HERE ↓', item.x + item.width / 2, item.y - 16);
  }

  drawOven(ctx, item, time) {
    const flicker = 0.7 + Math.sin(time * 9) * 0.3;
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(item.x, item.y, item.width, item.height);
    ctx.fillStyle = '#555555';
    ctx.fillRect(item.x + 8, item.y + 8, item.width - 16, 26);
    // The oven window glows with the fire inside.
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + 80 * flicker)}, 20, ${0.85 * flicker})`;
    ctx.fillRect(item.x + 18, item.y + 48, item.width - 36, 56);
    ctx.strokeStyle = '#222222';
    ctx.lineWidth = 4;
    ctx.strokeRect(item.x + 18, item.y + 48, item.width - 36, 56);
    ctx.beginPath();
    ctx.moveTo(item.x + item.width / 2, item.y + 48);
    ctx.lineTo(item.x + item.width / 2, item.y + 104);
    ctx.stroke();
    // Dials and a warning.
    ctx.fillStyle = '#e03131';
    ctx.beginPath();
    ctx.arc(item.x + 24, item.y + 22, 5, 0, Math.PI * 2);
    ctx.arc(item.x + 44, item.y + 22, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT OVEN!', item.x + item.width / 2, item.y - 8);
  }

  drawKnife(ctx, item, time) {
    if (item.state === 0) {
      // Telegraph: a glint and a warning shadow where the blade will fall.
      const pulse = 0.5 + Math.sin(time * 14) * 0.5;
      ctx.fillStyle = `rgba(224, 49, 49, ${0.5 + pulse * 0.5})`;
      ctx.font = 'bold 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', item.x + 15, item.y + 40);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(item.x + 15, FIELD.groundY - 4, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (item.state === 1) {
      ctx.save();
      ctx.translate(item.x + 15, item.y + 45);
      ctx.rotate(0.9);
      ctx.fillStyle = '#d9d9d9';
      ctx.beginPath();
      ctx.moveTo(-6, -46);
      ctx.lineTo(8, -46);
      ctx.lineTo(4, 26);
      ctx.lineTo(-4, 34);
      ctx.lineTo(-8, 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(-8, 26, 16, 18);
      ctx.restore();
      ctx.fillStyle = '#e03131';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('SLIDE!', item.x + 15, FIELD.groundY - 160);
    }
  }

  drawPot(ctx, item) {
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.ellipse(item.x + item.width / 2, item.y + 14, item.width / 2, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(item.x, item.y + 14, item.width, item.height - 18);
    ctx.fillStyle = '#6a6a6a';
    ctx.fillRect(item.x - 6, item.y + 18, 10, 8);
    ctx.fillRect(item.x + item.width - 4, item.y + 18, 10, 8);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('BOILING', item.x + item.width / 2, item.y - 6);
  }

  drawCorn(ctx, item, time) {
    const bob = Math.sin(time * 4 + item.x * 0.01) * 4;
    ctx.save();
    ctx.translate(item.x + 17, item.y + 22 + bob);
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    for (let r = -1; r <= 1; r += 1) {
      for (let c = -1; c <= 1; c += 1) {
        ctx.beginPath();
        ctx.arc(c * 6, r * 9, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#69b34c';
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(-18, 20);
    ctx.lineTo(-4, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawWishbone(ctx, item, time) {
    const bob = Math.sin(time * 5 + item.x * 0.01) * 5;
    ctx.save();
    ctx.translate(item.x + 22, item.y + 20 + bob);
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -12);
    ctx.quadraticCurveTo(0, 14, 0, 16);
    ctx.quadraticCurveTo(0, 14, 12, -12);
    ctx.stroke();
    ctx.fillStyle = '#e03131';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('+150', 0, -20);
    ctx.restore();
  }

  drawPie(ctx, item, time) {
    const bob = Math.sin(time * 4 + item.x * 0.01) * 4;
    ctx.save();
    ctx.translate(item.x + 24, item.y + 18 + bob);
    ctx.fillStyle = '#c97b2d';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-20, 12);
    ctx.lineTo(20, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-20, 12);
    ctx.lineTo(20, 12);
    ctx.closePath();
    ctx.globalAlpha = 0.7;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#d43d2a';
    ctx.beginPath();
    ctx.arc(0, 6, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#69b34c';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('+1 ♥', 0, -8);
    ctx.restore();
  }
}
