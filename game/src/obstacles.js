// Gobble Run — hazards and pickups.
// Every thing the turkey can hit, jump, slide under, hide in or eat is
// one object here: its size, its collision box, its timing and its art.

import { GROUND_Y, PALETTE } from './config.js';

function box(x, y, w, h) {
  return { x, y, w, h };
}

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Factory: one obstacle of a kind, placed at world-x.
export function createObstacle(kind, x, rng) {
  const o = { kind, x, passed: false, hit: false, t: rng() * 10, seed: rng() };
  switch (kind) {
    case 'fence':
      o.w = 46; o.h = 78; o.y = GROUND_Y - 78; break;
    case 'haybale':
      o.w = 78; o.h = 62; o.y = GROUND_Y - 62; break;
    case 'puddle':
      o.w = 110; o.h = 14; o.y = GROUND_Y - 8; break;
    case 'crate':
      o.w = 66; o.h = 66; o.y = GROUND_Y - 66; break;
    case 'pitchfork':
      o.w = 60; o.h = 26; o.y = GROUND_Y - 26; break;
    case 'oven':
      o.w = 96; o.h = 110; o.y = GROUND_Y - 110; break;
    case 'knife':
      o.w = 30; o.h = 150; o.y = GROUND_Y - 150; break;
    case 'pan':
      o.w = 70; o.h = 46; o.y = GROUND_Y - 150; break;
    case 'haystack':
      o.w = 120; o.h = 84; o.y = GROUND_Y - 84; break;
    default:
      o.w = 50; o.h = 60; o.y = GROUND_Y - 60;
  }
  return o;
}

export function createPickup(kind, x, y) {
  return { kind, x, y, taken: false, bob: Math.random() * 6 };
}

// The oven's fire jet cycles: hot, then cool. Only hot burns.
export function ovenIsHot(o, time) {
  const phase = (time + o.seed * 7) % 2.4;
  return phase < 1.3;
}

export function obstacleHitbox(o, time) {
  switch (o.kind) {
    case 'puddle':
      return box(o.x + 6, o.y - 4, o.w - 12, 12);
    case 'oven':
      if (!ovenIsHot(o, time)) return box(o.x + 8, o.y, o.w - 16, o.h);
      return box(o.x - 8, o.y - 96, o.w + 16, o.h + 96); // flame column
    case 'knife': {
      const swing = Math.sin(time * 2.2 + o.seed * 9) * 0.55;
      const tipX = o.x + Math.sin(swing) * 95;
      const tipY = GROUND_Y - 150 + (1 - Math.cos(swing)) * 95;
      return box(Math.min(o.x, tipX) - 8, Math.min(o.y, tipY), 26, Math.abs(tipY - o.y) + 60);
    }
    case 'pan': {
      const swing = Math.sin(time * 1.9 + o.seed * 6) * 0.5;
      const px = o.x + Math.sin(swing) * 80;
      return box(px - 10, GROUND_Y - 70, 60, 70);
    }
    case 'haystack':
      return null; // never hurts; it hides the turkey
    default:
      return box(o.x + 4, o.y + 4, o.w - 8, o.h - 4);
  }
}

export function drawObstacle(ctx, o, time) {
  ctx.save();
  switch (o.kind) {
    case 'fence': {
      ctx.fillStyle = PALETTE.wood;
      ctx.fillRect(o.x, o.y, 8, o.h);
      ctx.fillRect(o.x + o.w - 8, o.y, 8, o.h);
      ctx.fillStyle = PALETTE.woodLight;
      ctx.fillRect(o.x - 4, o.y + 14, o.w + 8, 10);
      ctx.fillRect(o.x - 4, o.y + 44, o.w + 8, 10);
      break;
    }
    case 'haybale': {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a87c22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2 - 10, o.h / 2 - 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(o.x + 10, o.y + 12);
      ctx.lineTo(o.x + o.w - 10, o.y + o.h - 12);
      ctx.moveTo(o.x + o.w - 10, o.y + 12);
      ctx.lineTo(o.x + 10, o.y + o.h - 12);
      ctx.stroke();
      break;
    }
    case 'puddle': {
      ctx.fillStyle = '#7fb3d5';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, GROUND_Y - 2, o.w / 2, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2 - 18, GROUND_Y - 3, 16, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'crate': {
      ctx.fillStyle = PALETTE.woodLight;
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.strokeStyle = PALETTE.wood;
      ctx.lineWidth = 4;
      ctx.strokeRect(o.x + 2, o.y + 2, o.w - 4, o.h - 4);
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(o.x + o.w, o.y + o.h);
      ctx.moveTo(o.x + o.w, o.y);
      ctx.lineTo(o.x, o.y + o.h);
      ctx.stroke();
      break;
    }
    case 'pitchfork': {
      ctx.strokeStyle = '#8a8a8a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(o.x + 4, o.y + 20);
      ctx.lineTo(o.x + o.w - 4, o.y + 20);
      ctx.moveTo(o.x + 14, o.y + 20);
      ctx.lineTo(o.x + 10, o.y + 2);
      ctx.moveTo(o.x + 30, o.y + 20);
      ctx.lineTo(o.x + 30, o.y);
      ctx.moveTo(o.x + 46, o.y + 20);
      ctx.lineTo(o.x + 50, o.y + 2);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.wood;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(o.x + 30, o.y + 20);
      ctx.lineTo(o.x + 30, o.y + 26);
      ctx.stroke();
      break;
    }
    case 'oven': {
      const hot = ovenIsHot(o, time);
      ctx.fillStyle = PALETTE.oven;
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.fillStyle = '#2c2c34';
      ctx.beginPath();
      ctx.roundRect(o.x + 10, o.y + 34, o.w - 20, 52, 6);
      ctx.fill();
      ctx.fillStyle = hot ? PALETTE.ovenFire : '#5a3a1a';
      ctx.beginPath();
      ctx.roundRect(o.x + 16, o.y + 40, o.w - 32, 40, 4);
      ctx.fill();
      // Dials and a "HOT!" sign.
      ctx.fillStyle = '#dfe6ea';
      ctx.beginPath();
      ctx.arc(o.x + 24, o.y + 16, 5, 0, Math.PI * 2);
      ctx.arc(o.x + 48, o.y + 16, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = hot ? '#ff5a1a' : '#ccc';
      ctx.fillText(hot ? 'HOT!' : 'cool...', o.x + o.w / 2, o.y - 8);
      // Flame jet from the top when hot.
      if (hot) {
        const flick = Math.sin(time * 18 + o.seed * 10) * 8;
        ctx.fillStyle = 'rgba(255,122,26,0.9)';
        ctx.beginPath();
        ctx.moveTo(o.x + 14, o.y);
        ctx.quadraticCurveTo(o.x + o.w / 2 + flick, o.y - 96, o.x + o.w - 14, o.y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,220,80,0.9)';
        ctx.beginPath();
        ctx.moveTo(o.x + 28, o.y);
        ctx.quadraticCurveTo(o.x + o.w / 2 - flick, o.y - 58, o.x + o.w - 28, o.y);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'knife': {
      const swing = Math.sin(time * 2.2 + o.seed * 9) * 0.55;
      const pivotX = o.x + 15;
      const pivotY = GROUND_Y - 150;
      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(swing);
      // Rope from the ceiling hook.
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 0);
      ctx.stroke();
      // The carving knife: a big shiny blade, swinging like a pendulum.
      ctx.fillStyle = PALETTE.knife;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.lineTo(10, 96);
      ctx.quadraticCurveTo(0, 122, -12, 96);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9aa5ab';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#3a2412';
      ctx.fillRect(-8, -22, 16, 24);
      ctx.restore();
      // Ceiling hook.
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(pivotX - 12, pivotY - 14, 24, 8);
      break;
    }
    case 'pan': {
      const swing = Math.sin(time * 1.9 + o.seed * 6) * 0.5;
      const pivotX = o.x + 35;
      const pivotY = GROUND_Y - 150;
      const px = pivotX + Math.sin(swing) * 80;
      const py = pivotY + (1 - Math.cos(swing)) * 80;
      ctx.strokeStyle = '#5f3c1c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.fillStyle = '#2c2c34';
      ctx.beginPath();
      ctx.ellipse(px, py + 18, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a8a8a';
      ctx.beginPath();
      ctx.ellipse(px, py + 15, 28, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(pivotX - 12, pivotY - 14, 24, 8);
      break;
    }
    case 'haystack': {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.moveTo(o.x, o.y + o.h);
      ctx.quadraticCurveTo(o.x + o.w / 2, o.y - 26, o.x + o.w, o.y + o.h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#a87c22';
      ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(o.x + o.w / 2 + i * 18, o.y + o.h - 6);
        ctx.quadraticCurveTo(o.x + o.w / 2 + i * 22, o.y + 26, o.x + o.w / 2 + i * 14, o.y + 8);
        ctx.stroke();
      }
      // A little "HIDE!" hint above the stack.
      ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3;
      ctx.strokeText('HIDE! ↓', o.x + o.w / 2, o.y - 12);
      ctx.fillText('HIDE! ↓', o.x + o.w / 2, o.y - 12);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

export function drawPickup(ctx, p, time) {
  ctx.save();
  const bobY = Math.sin(time * 3 + p.bob) * 5;
  if (p.kind === 'corn') {
    ctx.translate(p.x, p.y + bobY);
    ctx.rotate(0.4);
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c99a1a';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 5, -14);
      ctx.lineTo(i * 5, 14);
      ctx.stroke();
    }
    ctx.fillStyle = '#4a7a3a';
    ctx.beginPath();
    ctx.ellipse(0, -18, 10, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Golden feather: rare, worth a life.
    ctx.translate(p.x, p.y + bobY);
    ctx.rotate(Math.sin(time * 2 + p.bob) * 0.3);
    ctx.fillStyle = PALETTE.feather;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 20);
    ctx.stroke();
  }
  ctx.restore();
}
