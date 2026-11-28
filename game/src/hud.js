// Gobble Run — everything drawn on top of the world: the HUD, the
// title screen, the caught and escaped end screens, and the banners
// that tell the player what just happened.

import { PALETTE } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(58,36,18,0.82)';
  ctx.strokeStyle = 'rgba(255,243,214,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, state) {
  const { score, distance, lives, maxLives, stageName, farmerGap, stamina, muted, combo } = state;

  // Score, top left.
  panel(ctx, 18, 16, 250, 64);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 36, 38);
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillText(String(score).padStart(6, '0'), 36, 66);

  // Distance and stage, top centre.
  panel(ctx, 490, 16, 300, 64);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(stageName, 640, 38);
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillText(`${Math.floor(distance)} m`, 640, 66);

  // Lives as hearts, top right.
  panel(ctx, 1012, 16, 250, 64);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText('LIVES', 1030, 38);
  for (let i = 0; i < maxLives; i++) {
    drawHeart(ctx, 1044 + i * 42, 56, i < lives);
  }
  ctx.textAlign = 'right';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = muted ? '#ffb3b3' : PALETTE.cream;
  ctx.fillText(muted ? 'MUTED (M)' : 'SOUND ON (M)', 1244, 38);

  // Farmer proximity: how close the chase is, bottom left.
  const danger = 1 - Math.min(1, farmerGap / 420);
  panel(ctx, 18, 648, 340, 56);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 36, 668);
  const barX = 110;
  const barW = 220;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.roundRect(barX, 656, barW, 16, 8);
  ctx.fill();
  ctx.fillStyle = danger > 0.66 ? '#ff2d2d' : danger > 0.33 ? '#ff9f1a' : '#27ae60';
  ctx.beginPath();
  ctx.roundRect(barX, 656, barW * danger, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(danger > 0.66 ? 'TOO CLOSE!' : danger > 0.33 ? 'HE IS GAINING' : 'KEEP RUNNING', barX + 6, 692);

  // Stamina for dashes, bottom right.
  panel(ctx, 922, 648, 340, 56);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText('DASH  [SHIFT]', 940, 668);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.roundRect(940, 676, 220, 12, 6);
  ctx.fill();
  ctx.fillStyle = stamina >= 35 ? '#ffd23e' : '#8a8a8a';
  ctx.beginPath();
  ctx.roundRect(940, 676, 220 * (stamina / 100), 12, 6);
  ctx.fill();

  if (combo > 1) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    ctx.strokeText(`CORN x${combo}!`, 640, 130);
    ctx.fillText(`CORN x${combo}!`, 640, 130);
    ctx.restore();
  }
}

function drawHeart(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = full ? '#e63946' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-14, -2, -8, -14, 0, -6);
  ctx.bezierCurveTo(8, -14, 14, -2, 0, 10);
  ctx.fill();
  ctx.restore();
}

export function drawBanner(ctx, text, sub, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
  ctx.fillStyle = color;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 8;
  ctx.strokeText(text, 640, 300);
  ctx.fillText(text, 640, 300);
  if (sub) {
    ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#fff';
    ctx.lineWidth = 5;
    ctx.strokeText(sub, 640, 344);
    ctx.fillText(sub, 640, 344);
  }
  ctx.restore();
}

export function drawTitle(ctx, best, time) {
  ctx.save();
  // Warm dusk wash over the scene behind the title.
  ctx.fillStyle = 'rgba(58,36,18,0.45)';
  ctx.fillRect(0, 0, 1280, 720);

  ctx.textAlign = 'center';
  const bob = Math.sin(time * 2) * 6;
  ctx.font = 'bold 92px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 10;
  ctx.strokeText('GOBBLE RUN', 640, 190 + bob);
  ctx.fillText('GOBBLE RUN', 640, 190 + bob);
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fff';
  ctx.lineWidth = 6;
  ctx.strokeText('THE GREAT TURKEY ESCAPE', 640, 244 + bob);
  ctx.fillText('THE GREAT TURKEY ESCAPE', 640, 244 + bob);

  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', 640, 300);
  ctx.fillText('Outrun him from the farmyard, through the barn, past the kitchen —', 640, 330);
  ctx.fillText('and reach the forest gate before you become dinner.', 640, 360);

  // Controls card.
  panel(ctx, 390, 396, 500, 150);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SPACE / ↑ / W  —  jump (twice, mid-air)', 420, 430);
  ctx.fillText('↓ / S near hay  —  slide / hide from the farmer', 420, 460);
  ctx.fillText('SHIFT  —  dash (uses stamina)', 420, 490);
  ctx.fillText('M  —  mute      R  —  restart', 420, 520);

  const pulse = 0.65 + Math.sin(time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.fillText('PRESS SPACE OR CLICK TO RUN', 640, 606);
  ctx.globalAlpha = 1;

  if (best > 0) {
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText(`BEST ESCAPE SO FAR: ${Math.floor(best)} m`, 640, 648);
  }
  ctx.restore();
}

export function drawEnd(ctx, result) {
  // result: { escaped, score, distance, corn, best, reason }
  ctx.save();
  ctx.fillStyle = result.escaped ? 'rgba(38,90,40,0.55)' : 'rgba(90,20,16,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';

  ctx.font = 'bold 84px "Trebuchet MS", sans-serif';
  ctx.fillStyle = result.escaped ? '#7dff8a' : '#ff6b5e';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 10;
  const title = result.escaped ? 'ESCAPED!' : 'CAUGHT!';
  ctx.strokeText(title, 640, 210);
  ctx.fillText(title, 640, 210);

  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fff';
  ctx.lineWidth = 5;
  const line = result.escaped
    ? 'The turkey lives to gobble another day. Dinner is cancelled!'
    : result.reason;
  ctx.strokeText(line, 640, 262);
  ctx.fillText(line, 640, 262);

  // Stats card.
  panel(ctx, 440, 300, 400, 210);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE        ${result.score}`, 480, 344);
  ctx.fillText(`DISTANCE   ${Math.floor(result.distance)} m`, 480, 380);
  ctx.fillText(`CORN         ${result.corn}`, 480, 416);
  ctx.fillText(`BEST         ${Math.floor(result.best)} m`, 480, 452);
  if (result.newBest) {
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('★ NEW BEST ESCAPE! ★', 480, 486);
  }

  ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', 640, 580);
  ctx.restore();
}
