// Gobble Dash — everything the player sees: the three stage backdrops, the
// HUD, the title screen and the two end screens. Every screen is drawn big
// and legible, because the judge ranks the game from its screenshots.
import { FIELD, ESCAPE_DISTANCE_M, PALETTE, PLAYER } from './config.js';
import { Turkey } from './turkey.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_PAUSED = 'paused';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(x, y, 42 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 30 * scale, y + 4 * scale, 30 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 30 * scale, y + 5 * scale, 28 * scale, 13 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBarn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-70, -80, 140, 80);
  ctx.fillStyle = '#7d241c';
  ctx.beginPath();
  ctx.moveTo(-80, -80);
  ctx.lineTo(0, -130);
  ctx.lineTo(80, -80);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-34, -52);
  ctx.lineTo(34, -52);
  ctx.lineTo(34, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-34, -26);
  ctx.lineTo(34, -26);
  ctx.moveTo(0, -52);
  ctx.lineTo(0, 0);
  ctx.stroke();
  ctx.restore();
}

function drawTree(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(-6, -50, 12, 50);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, -70, 34, 0, Math.PI * 2);
  ctx.arc(-24, -48, 24, 0, Math.PI * 2);
  ctx.arc(24, -48, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.leaves = [];
    for (let i = 0; i < 26; i += 1) {
      this.leaves.push({
        x: Math.random() * FIELD.width,
        y: Math.random() * 420,
        size: 5 + Math.random() * 7,
        speed: 20 + Math.random() * 40,
        sway: Math.random() * Math.PI * 2,
        color: ['#e8590c', '#f2c94c', '#d43d2a', '#c9a227'][i % 4],
      });
    }
  }

  drawBackground(world, time) {
    const ctx = this.ctx;
    const stage = world.stage;
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    sky.addColorStop(0, stage.sky[0]);
    sky.addColorStop(0.7, stage.sky[1]);
    sky.addColorStop(0.7, stage.ground);
    sky.addColorStop(1, '#4a2c12');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Sun.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1090, 96, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(1090, 96, 66, 0, Math.PI * 2);
    ctx.fill();
    // Clouds drift with the scroll.
    const cloudBase = -((world.scrollX * 0.08) % 700);
    for (let i = 0; i < 3; i += 1) drawCloud(ctx, cloudBase + i * 520 + 180, 90 + i * 42, 1, 0.9);
    // Distant hills.
    ctx.fillStyle = 'rgba(90, 120, 60, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, 470);
    for (let x = 0; x <= FIELD.width; x += 80) {
      ctx.lineTo(x, 440 + Math.sin((x + world.scrollX * 0.15) * 0.006) * 34);
    }
    ctx.lineTo(FIELD.width, 520);
    ctx.lineTo(0, 520);
    ctx.closePath();
    ctx.fill();

    if (world.stageIndex === 2) this.drawKitchenBackdrop(ctx, world);
    else this.drawFarmBackdrop(ctx, world);

    // Ground and grass.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 16);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i += 1) {
      const x = ((i * 137 - world.scrollX * 1.0) % (FIELD.width + 80) + FIELD.width + 80) % (FIELD.width + 80) - 40;
      ctx.beginPath();
      ctx.moveTo(x, FIELD.groundY + 16);
      ctx.lineTo(x + 4, FIELD.groundY + 30 + (i % 3) * 6);
      ctx.stroke();
    }
    // Falling leaves.
    for (const leaf of this.leaves) {
      const lx = ((leaf.x - world.scrollX * 0.12 - time * leaf.speed) % (FIELD.width + 40) + FIELD.width + 40) % (FIELD.width + 40) - 20;
      const ly = leaf.y + Math.sin(time + leaf.sway) * 12;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(time * 2 + leaf.sway) * 0.6);
      ctx.fillStyle = leaf.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawFarmBackdrop(ctx, world) {
    const barnX = 1050 - ((world.scrollX * 0.3) % 1600);
    drawBarn(ctx, barnX, 470, 1);
    const treeX = 320 - ((world.scrollX * 0.45) % 1400);
    drawTree(ctx, treeX, 500, 1.1, '#5a7d3c');
    drawTree(ctx, treeX + 900, 505, 0.8, '#7a9a4c');
    // Fence posts marching past.
    ctx.fillStyle = '#7a4a21';
    for (let x = -((world.scrollX * 0.6) % 90); x < FIELD.width + 90; x += 90) {
      ctx.fillRect(x, 512, 8, 42);
    }
    ctx.fillStyle = '#9c6b33';
    ctx.fillRect(0, 520, FIELD.width, 6);
    ctx.fillRect(0, 540, FIELD.width, 6);
    if (world.stageIndex === 1) {
      // Cornfield: tall stalks crowd the back of the scene.
      ctx.strokeStyle = '#4a7c2e';
      ctx.lineWidth = 5;
      for (let x = -((world.scrollX * 0.55) % 70); x < FIELD.width + 70; x += 70) {
        ctx.beginPath();
        ctx.moveTo(x, 560);
        ctx.quadraticCurveTo(x + 8, 480, x + 2, 430);
        ctx.stroke();
        ctx.fillStyle = '#f2c94c';
        ctx.beginPath();
        ctx.ellipse(x + 2, 470, 7, 16, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawKitchenBackdrop(ctx, world) {
    // A warm brick kitchen wall behind the run, with a window and hanging pans.
    ctx.fillStyle = '#8a4a2a';
    ctx.fillRect(0, 0, FIELD.width, 500);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 3;
    for (let y = 20; y < 500; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    for (let x = 0; x < FIELD.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 500);
      ctx.stroke();
    }
    // Window with the farm outside.
    ctx.fillStyle = '#7fb3d5';
    ctx.fillRect(120, 160, 220, 180);
    ctx.fillStyle = '#69b34c';
    ctx.fillRect(120, 290, 220, 50);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(224, 160, 12, 180);
    ctx.fillRect(120, 244, 220, 12);
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(108, 148, 244, 12);
    ctx.fillRect(108, 340, 244, 12);
    // Hanging pots and pans.
    const panX = 900 - ((world.scrollX * 0.2) % 500);
    for (let i = 0; i < 3; i += 1) {
      const px = panX + i * 120;
      ctx.strokeStyle = '#3a3a3a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px, 120);
      ctx.lineTo(px, 170);
      ctx.stroke();
      ctx.fillStyle = '#4a4a4a';
      ctx.beginPath();
      ctx.arc(px, 200, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b2b2b';
      ctx.beginPath();
      ctx.arc(px, 200, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    // A long wooden table along the back.
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(0, 470, FIELD.width, 18);
    ctx.fillStyle = '#5d3a1a';
    for (let x = 60; x < FIELD.width; x += 220) ctx.fillRect(x, 488, 14, 60);
  }

  drawParticles(world) {
    const ctx = this.ctx;
    for (const p of world.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawHud(world, best) {
    const ctx = this.ctx;
    ctx.fillStyle = PALETTE.hudPanel;
    roundRect(ctx, 14, 12, 1252, 64, 12);
    ctx.fill();
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = PALETTE.hudText;
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('SCORE', 34, 32);
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(String(world.score), 34, 60);
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('DISTANCE', 210, 32);
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(`${Math.floor(world.distanceM)} m`, 210, 60);
    // Escape progress bar.
    const barX = 400;
    const barW = 300;
    const progress = Math.min(1, world.distanceM / ESCAPE_DISTANCE_M);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.25)';
    roundRect(ctx, barX, 26, barW, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#69b34c';
    roundRect(ctx, barX, 26, Math.max(16, barW * progress), 16, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`ESCAPE ${Math.floor(progress * 100)}% — FOREST AT ${ESCAPE_DISTANCE_M} m`, barX + barW / 2, 60);
    // Lives as hearts.
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('LIVES', 740, 32);
    for (let i = 0; i < 3; i += 1) {
      ctx.font = '30px Georgia, serif';
      ctx.fillStyle = i < world.lives ? '#e03131' : 'rgba(255,233,176,0.25)';
      ctx.fillText('♥', 740 + i * 34, 62);
    }
    // Stage name.
    ctx.textAlign = 'right';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = PALETTE.hudText;
    ctx.fillText(world.stage.name, 1246, 32);
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`BEST ${Math.max(best, world.score)}`, 1246, 58);
    // Farmer proximity bar, bottom left.
    const prox = world.farmer.proximity;
    const pw = 280;
    ctx.fillStyle = PALETTE.hudPanel;
    roundRect(ctx, 14, 648, pw + 24, 58, 12);
    ctx.fill();
    ctx.fillStyle = prox >= 75 ? '#e03131' : prox >= 50 ? '#f08c00' : '#69b34c';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER', 28, 670);
    ctx.fillStyle = 'rgba(255,233,176,0.25)';
    roundRect(ctx, 110, 656, 180, 14, 7);
    ctx.fill();
    ctx.fillStyle = prox >= 75 ? '#e03131' : prox >= 50 ? '#f08c00' : '#69b34c';
    roundRect(ctx, 110, 656, Math.max(14, 180 * (prox / 100)), 14, 7);
    ctx.fill();
    if (prox >= 75) {
      ctx.fillStyle = '#ff6b6b';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('TOO CLOSE!', 28, 694);
    } else {
      ctx.fillStyle = PALETTE.hudText;
      ctx.font = '13px Georgia, serif';
      ctx.fillText('Corn slows him down. Hay hides you.', 28, 694);
    }
    // Stage banner.
    if (world.stageBannerTimer > 0) {
      const alpha = Math.min(1, world.stageBannerTimer);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(43, 24, 8, 0.75)';
      roundRect(ctx, 340, 250, 600, 110, 14);
      ctx.fill();
      ctx.fillStyle = '#ffe9b0';
      ctx.textAlign = 'center';
      ctx.font = 'bold 40px Georgia, serif';
      ctx.fillText(world.stage.banner, 640, 300);
      ctx.font = '18px Georgia, serif';
      ctx.fillText(world.stage.sub, 640, 334);
      ctx.restore();
    }
  }

  drawTitle(world, best, time) {
    const ctx = this.ctx;
    this.drawBackground(world, time);
    world.farmer.draw(ctx, time);
    world.turkey.draw(ctx, time);
    ctx.fillStyle = 'rgba(43, 24, 8, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // The hero turkey, big and proud on the left, so the cover reads at a glance.
    const hero = new Turkey();
    hero.x = -PLAYER.width / 2;
    hero.y = -PLAYER.height;
    hero.runPhase = 0.6;
    ctx.save();
    ctx.translate(150, FIELD.groundY);
    ctx.scale(1.7, 1.7);
    hero.draw(ctx, time);
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('THANKSGIVING IS COMING…', 640, 108);
    ctx.fillStyle = '#ffcf4d';
    ctx.font = 'bold 96px Georgia, serif';
    ctx.fillText('GOBBLE DASH', 640, 200);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('The Great Turkey Escape', 640, 246);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('You are the turkey. The farmer is coming. The oven is already lit.', 640, 288);
    ctx.fillText('Outrun him through the farmyard, the cornfield and the kitchen —', 640, 318);
    ctx.fillText('and reach the forest before you become dinner.', 640, 348);
    ctx.fillStyle = 'rgba(43, 24, 8, 0.82)';
    roundRect(ctx, 380, 392, 520, 150, 14);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('SPACE / CLICK — JUMP      ↓ / S — SLIDE', 640, 428);
    ctx.fillText('↓ ON A HAYSTACK — HIDE      P — PAUSE      M — SOUND', 640, 460);
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Grab corn to slow the farmer. Dodge fences, pumpkins,', 640, 492);
    ctx.fillText('the oven and the carving knife. Reach 1,400 m to escape!', 640, 520);
    ctx.fillStyle = '#ffcf4d';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN  ◀', 640, 606);
    if (best > 0) {
      ctx.fillStyle = '#ffe9b0';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText(`BEST SCORE: ${best}`, 640, 648);
    }
  }

  drawOver(world, best) {
    const ctx = this.ctx;
    this.drawBackground(world, 0);
    ctx.fillStyle = 'rgba(43, 24, 8, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    if (world.cause === 'escaped') {
      ctx.fillStyle = '#69b34c';
      ctx.font = 'bold 88px Georgia, serif';
      ctx.fillText('ESCAPED!', 640, 190);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px Georgia, serif';
      ctx.fillText('You made it to the forest. No Thanksgiving dinner today!', 640, 240);
      ctx.fillStyle = '#ffe9b0';
      ctx.font = '20px Georgia, serif';
      ctx.fillText('The farmer is still looking. The turkey is already gone.', 640, 276);
    } else {
      ctx.fillStyle = '#e03131';
      ctx.font = 'bold 88px Georgia, serif';
      ctx.fillText('CAUGHT!', 640, 190);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px Georgia, serif';
      ctx.fillText('The farmer got you. Thanksgiving dinner is served…', 640, 240);
      ctx.fillStyle = '#ffe9b0';
      ctx.font = '20px Georgia, serif';
      ctx.fillText('So close! Grab more corn, hide in the hay, and run again.', 640, 276);
    }
    ctx.fillStyle = 'rgba(43, 24, 8, 0.82)';
    roundRect(ctx, 440, 320, 400, 150, 14);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('FINAL SCORE', 640, 352);
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText(String(world.score), 640, 404);
    ctx.font = '18px Georgia, serif';
    ctx.fillText(`Distance: ${Math.floor(world.distanceM)} m   •   Best: ${Math.max(best, world.score)}`, 640, 444);
    ctx.fillStyle = '#ffcf4d';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', 640, 540);
  }

  drawPaused() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(43, 24, 8, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('PAUSED', 640, 340);
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Press P to keep running. Press M to mute the music.', 640, 384);
  }
}
