// Gobble Run — the world: stages, scenery and spawning.
// The world scrolls past the turkey; distance decides the stage, the
// stage decides the palette and what spawns, and the scenery is drawn
// in parallax layers so the farmyard feels deep.

import { GROUND_Y, PALETTE, PX_PER_METER, STAGES, stageFor, mulberry32 } from './config.js';
import { createObstacle, createPickup } from './obstacles.js';

export function createWorld(seed = 7) {
  const rng = mulberry32(seed);
  const w = {
    distancePx: 0,
    obstacles: [],
    pickups: [],
    nextSpawnX: 900,
    nextHideX: 1500,
    time: 0,
    // Decorative scatter, seeded once so the scene is stable.
    trees: [],
    clouds: [],
    leaves: [],
  };

  for (let i = 0; i < 14; i++) {
    w.trees.push({ x: rng() * 2600, s: 0.7 + rng() * 0.7, kind: Math.floor(rng() * 3) });
  }
  for (let i = 0; i < 7; i++) {
    w.clouds.push({ x: rng() * 2600, y: 50 + rng() * 130, s: 0.7 + rng() * 0.9, v: 6 + rng() * 10 });
  }
  for (let i = 0; i < 40; i++) {
    w.leaves.push({ x: rng() * 2600, y: rng() * 620, s: 2 + rng() * 4, v: 20 + rng() * 40, ph: rng() * 6 });
  }

  w.distanceMeters = function () {
    return w.distancePx / PX_PER_METER;
  };

  w.stage = function () {
    return stageFor(w.distanceMeters());
  };

  w.reset = function () {
    w.distancePx = 0;
    w.obstacles = [];
    w.pickups = [];
    w.nextSpawnX = 900;
    w.nextHideX = 1500;
    w.time = 0;
  };

  function spawnAt(x) {
    const stage = w.stage();
    const kinds = stage.hazards;
    const kind = kinds[Math.floor(rng() * kinds.length)];
    const o = createObstacle(kind, x, rng);
    w.obstacles.push(o);
    // Sometimes a row of corn floats above the hazard as a reward.
    if (rng() < 0.55) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        w.pickups.push(createPickup('corn', x + 10 + i * 34, GROUND_Y - 130));
      }
    } else if (rng() < 0.3) {
      w.pickups.push(createPickup('feather', x + 20, GROUND_Y - 150));
    }
    // A haystack to hide in, only where the stage allows it.
    if (stage.hideSpots && w.distancePx > 6000 && x > w.nextHideX) {
      w.obstacles.push(createObstacle('haystack', x + 260, rng));
      w.nextHideX = x + 9000 + rng() * 6000;
    }
  }

  w.update = function (dt, speed) {
    w.time += dt;
    const dx = speed * dt;
    w.distancePx += dx;
    for (const c of w.clouds) c.x += c.v * dt;
    for (const l of w.leaves) {
      l.y += l.v * dt;
      l.x -= dx * 0.25 + Math.sin(w.time + l.ph) * 12 * dt;
      if (l.y > 640) {
        l.y = -10;
        l.x = 1300 + rng() * 400;
      }
    }

    for (const o of w.obstacles) o.x -= dx;
    for (const p of w.pickups) p.x -= dx;
    w.obstacles = w.obstacles.filter((o) => o.x + o.w > -200);
    w.pickups = w.pickups.filter((p) => p.x > -60 && !p.taken);

    w.nextSpawnX -= dx;
    if (w.nextSpawnX <= 0) {
      const stage = w.stage();
      const [lo, hi] = stage.spawnGap;
      spawnAt(1280 + rng() * 120);
      w.nextSpawnX = lo + rng() * (hi - lo);
    }
  };

  w.nearestHaystack = function (turkeyX) {
    let best = null;
    for (const o of w.obstacles) {
      if (o.kind !== 'haystack') continue;
      const d = Math.abs(o.x + o.w / 2 - turkeyX);
      if (d < 110 && (!best || d < best.d)) best = { o, d };
    }
    return best ? best.o : null;
  };

  return w;
}

// Draw the farm, the barn and the kitchen the turkey runs through.
// scrollPx is the world's distance, so near layers move faster.
export function drawScenery(ctx, world, stage, time) {
  const sky = stage.sky;
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, sky[0]);
  grad.addColorStop(0.55, sky[1]);
  grad.addColorStop(1, sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, GROUND_Y);

  // Sun.
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(1080, 96, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.35)';
  ctx.beginPath();
  ctx.arc(1080, 96, 62, 0, Math.PI * 2);
  ctx.fill();

  // Clouds, drifting slowly.
  ctx.fillStyle = PALETTE.cloud;
  for (const c of world.clouds) {
    const cx = ((c.x % 2600) + 2600) % 2600 - 640;
    ctx.beginPath();
    ctx.ellipse(cx, c.y, 52 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * c.s, c.y + 6, 36 * c.s, 13 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 36 * c.s, c.y + 7, 32 * c.s, 12 * c.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far hills.
  const off1 = (world.distancePx * 0.15) % 1280;
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(-off1, GROUND_Y);
  for (let x = -off1; x <= 1280 + 320; x += 320) {
    ctx.quadraticCurveTo(x + 160, GROUND_Y - 150, x + 320, GROUND_Y);
  }
  ctx.lineTo(1280, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Stage landmarks on the far layer.
  const off2 = (world.distancePx * 0.35) % 1280;
  if (stage.name === 'THE FARMYARD' || stage.name === 'THE FOREST GATE') {
    drawBarn(ctx, 900 - off2, GROUND_Y);
    drawBarn(ctx, 900 - off2 + 1280, GROUND_Y);
  } else if (stage.name === 'THE BARN') {
    drawBarn(ctx, 300 - off2, GROUND_Y, 1.2);
    drawBarn(ctx, 300 - off2 + 1280, GROUND_Y, 1.2);
    drawWindmill(ctx, 1000 - off2, GROUND_Y);
  } else {
    // Kitchen: a farmhouse with a smoking chimney.
    drawHouse(ctx, 700 - off2, GROUND_Y);
    drawHouse(ctx, 700 - off2 + 1280, GROUND_Y);
  }

  // Near trees, passing faster.
  const off3 = (world.distancePx * 0.6) % 2600;
  for (const tr of world.trees) {
    const tx = ((tr.x - off3) % 2600 + 2600) % 2600 - 640;
    drawTree(ctx, tx, GROUND_Y, tr.s, tr.kind, time);
  }

  // Ground.
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, GROUND_Y, 1280, 720 - GROUND_Y);
  ctx.fillStyle = PALETTE.groundTop;
  ctx.fillRect(0, GROUND_Y, 1280, 12);
  // Dirt texture: dashed darker line scrolling with the world.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  ctx.setLineDash([26, 34]);
  ctx.lineDashOffset = -(world.distancePx % 60);
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 46);
  ctx.lineTo(1280, GROUND_Y + 46);
  ctx.moveTo(0, GROUND_Y + 84);
  ctx.lineTo(1280, GROUND_Y + 84);
  ctx.stroke();
  ctx.setLineDash([]);

  // Falling leaves: autumn is everywhere.
  ctx.fillStyle = PALETTE.leaf;
  for (const l of world.leaves) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(Math.sin(time * 2 + l.ph) * 0.8);
    ctx.beginPath();
    ctx.ellipse(0, 0, l.s, l.s * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBarn(ctx, x, groundY, s = 1) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(s, s);
  ctx.fillStyle = PALETTE.barnRed;
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(-70, -90);
  ctx.quadraticCurveTo(0, -150, 70, -90);
  ctx.lineTo(70, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.barnDark;
  ctx.fillRect(-26, -58, 52, 58);
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-26, -58);
  ctx.lineTo(26, 0);
  ctx.moveTo(26, -58);
  ctx.lineTo(-26, 0);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(0, -104, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWindmill(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#8a5f36';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-8, -150);
  ctx.lineTo(8, -150);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 7;
  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2) + 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -150);
    ctx.lineTo(Math.cos(a) * 52, -150 + Math.sin(a) * 52);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHouse(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#7e6a55';
  ctx.fillRect(-80, -96, 160, 96);
  ctx.fillStyle = '#6e1f16';
  ctx.beginPath();
  ctx.moveTo(-94, -96);
  ctx.lineTo(0, -150);
  ctx.lineTo(94, -96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(56, -150, 18, 54);
  // Chimney smoke curling up.
  ctx.fillStyle = 'rgba(255,243,214,0.5)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(66 + i * 8, -164 - i * 18, 8 + i * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(-58, -72, 26, 26);
  ctx.fillRect(32, -72, 26, 26);
  ctx.restore();
}

function drawTree(ctx, x, groundY, s, kind, time) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(s, s);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-6, -64, 12, 64);
  if (kind === 0) {
    ctx.fillStyle = '#c96a1e';
    ctx.beginPath();
    ctx.arc(0, -84, 34, 0, Math.PI * 2);
    ctx.arc(-26, -62, 22, 0, Math.PI * 2);
    ctx.arc(26, -62, 22, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 1) {
    ctx.fillStyle = '#d97b2f';
    ctx.beginPath();
    ctx.moveTo(0, -132);
    ctx.lineTo(30, -60);
    ctx.lineTo(-30, -60);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#a83c2a';
    ctx.beginPath();
    ctx.ellipse(0, -84, 30, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    // A few pumpkins at the base.
    ctx.fillStyle = '#e07840';
    ctx.beginPath();
    ctx.arc(-24, -8, 10, 0, Math.PI * 2);
    ctx.arc(22, -6, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
