// Gobble Run — the game itself: state machine, main loop, scoring and
// the rules that decide whether the turkey is caught or escapes.
// States: title → playing → caught | escaped, with restart from any end.

import { VIEW_W, VIEW_H, GROUND_Y, TUNING, PALETTE, stageFor } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createWorld, drawScenery } from './world.js';
import { drawObstacle, drawPickup, obstacleHitbox, overlaps, ovenIsHot } from './obstacles.js';
import { drawHud, drawBanner, drawTitle, drawEnd } from './hud.js';

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const input = createInput(canvas);
  const audio = createAudio();
  const turkey = createTurkey();
  const farmer = createFarmer();
  const world = createWorld(7);

  const g = {
    state: 'title', // title | playing | caught | escaped
    score: 0,
    corn: 0,
    combo: 0,
    comboTimer: 0,
    lives: TUNING.startLives,
    best: 0,
    newBest: false,
    time: 0,
    speed: TUNING.baseSpeed,
    slowTimer: 0, // a puddle splash slows the run briefly
    shake: 0,
    banner: null,
    bannerTimer: 0,
    endResult: null,
    heartbeatTimer: 0,
    stageAnnounced: '',
    demo: false, // set by shots.js: render a staged frame, no input
  };

  try {
    g.best = Number(localStorage.getItem('gobble-run-best') || 0);
  } catch (e) {
    g.best = 0;
  }

  function saveBest() {
    try {
      localStorage.setItem('gobble-run-best', String(Math.floor(g.best)));
    } catch (e) {
      /* best distance is a nice-to-have */
    }
  }

  function startRun() {
    world.reset();
    turkey.reset();
    farmer.reset(TUNING.farmerStartGap);
    g.score = 0;
    g.corn = 0;
    g.combo = 0;
    g.lives = TUNING.startLives;
    g.speed = TUNING.baseSpeed;
    g.newBest = false;
    g.state = 'playing';
    g.stageAnnounced = '';
    g.shake = 0;
    g.banner = null;
    audio.unlock();
    audio.gobble();
    farmer.shoutRandom();
  }

  function endRun(escaped, reason) {
    const distance = world.distanceMeters();
    g.newBest = distance > g.best;
    if (g.newBest) {
      g.best = distance;
      saveBest();
    }
    g.endResult = {
      escaped,
      score: g.score,
      distance,
      corn: g.corn,
      best: g.best,
      newBest: g.newBest,
      reason,
    };
    g.state = escaped ? 'escaped' : 'caught';
    if (escaped) audio.escaped();
    else audio.caught();
  }

  function loseLife(reason) {
    g.lives -= 1;
    g.combo = 0;
    turkey.stumble();
    farmer.gap = Math.max(0, farmer.gap - 55); // a stumble costs ground, not the run
    g.shake = 14;
    audio.thud();
    if (g.lives <= 0) {
      endRun(false, reason || 'The farmer finally grabbed the turkey. Dinner is served.');
    }
  }

  function showBanner(text, sub, color, dur = 1.6) {
    g.banner = { text, sub, color };
    g.bannerTimer = dur;
  }

  // One fixed step of play. dt is seconds.
  function step(dt) {
    g.time += dt;
    if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 40);
    if (g.bannerTimer > 0) g.bannerTimer -= dt;
    if (g.comboTimer > 0) {
      g.comboTimer -= dt;
      if (g.comboTimer <= 0) g.combo = 0;
    }

    if (g.state === 'title') {
      world.update(dt, 160); // gentle scroll behind the title
      if (input.startPressed()) startRun();
      return;
    }

    if (g.state === 'caught' || g.state === 'escaped') {
      if (input.restartPressed() || input.startPressed()) startRun();
      return;
    }

    // ---- playing ----
    const distance = world.distanceMeters();
    const stage = stageFor(distance);
    if (stage.name !== g.stageAnnounced) {
      g.stageAnnounced = stage.name;
      showBanner(stage.name, stage.name === 'THE KITCHEN' ? 'Dodge the oven and the carving knife!' : 'The farmer is right behind you!', '#ffd23e', 2.0);
      if (stage.name === 'THE KITCHEN') audio.sizzle();
    }

    // Speed grows with distance; dashing bursts past it; a puddle slows it.
    g.speed = Math.min(
      TUNING.maxSpeed,
      TUNING.baseSpeed + distance * TUNING.speedPerMeter + (turkey.dashing ? TUNING.dashSpeed - TUNING.baseSpeed : 0),
    );
    if (g.slowTimer > 0) {
      g.slowTimer -= dt;
      g.speed = Math.max(300, g.speed * 0.65);
    }

    if (input.jumpPressed()) turkey.jump(audio);
    if (input.slideHeld() && turkey.onGround) turkey.startSlide(audio);
    if (input.dashPressed()) turkey.tryDash(audio);
    if (input.mutePressed()) audio.toggleMute();

    // Hiding: only beside a haystack, only on the ground.
    const hay = world.nearestHaystack(turkey.x);
    if (hay && input.hidePressed() && !turkey.hidden && turkey.onGround) {
      if (turkey.startHide()) {
        showBanner('HIDDEN!', 'The farmer lost your trail...', '#7dff8a', 1.2);
        audio.gobble();
      }
    }

    turkey.update(dt, g.speed);
    world.update(dt, g.speed);
    farmer.update(dt, g.speed, turkey.stumbleTimer > 0, turkey.hidden, stage.farmerAggression, audio);

    // Score ticks up with distance; corn is worth more.
    g.score += Math.floor(g.speed * dt * 0.12);

    // Heartbeat when the farmer is breathing down the turkey's neck.
    if (farmer.gap < 90) {
      g.heartbeatTimer -= dt;
      if (g.heartbeatTimer <= 0) {
        g.heartbeatTimer = 0.55;
        audio.heartbeat();
      }
    }

    // Collisions with hazards.
    const tb = turkey.hitbox();
    for (const o of world.obstacles) {
      if (o.hit || o.kind === 'haystack') continue;
      const hb = obstacleHitbox(o, g.time);
      if (!hb) continue;
      // The turkey's own box, in world coordinates (obstacles already scrolled).
      if (!overlaps(tb, hb)) continue;
      if (o.kind === 'puddle') {
        // A puddle never costs a life: it splashes the turkey, slows the
        // run for a moment and lets the farmer gain a little ground.
        if (turkey.onGround && turkey.invulnerableTimer <= 0) {
          o.hit = true;
          g.slowTimer = 0.9;
          farmer.gap = Math.max(0, farmer.gap - 20);
          turkey.invulnerableTimer = 0.5;
          showBanner('SPLASH!', 'Muddy feathers — the farmer gains!', '#7fb3d5', 1.0);
          audio.slide();
        }
        continue;
      }
      if (turkey.invulnerableTimer <= 0 && !turkey.hidden) {
        o.hit = true;
        const what = o.kind === 'oven' ? 'The oven got you — roasted!' :
          o.kind === 'knife' ? 'The carving knife caught you!' :
          o.kind === 'pan' ? 'Bonked by a frying pan!' :
          o.kind === 'pitchfork' ? 'Stepped on a pitchfork!' :
          'Tripped and tumbled!';
        loseLife(what);
        if (g.state !== 'playing') return;
      }
      if (!o.passed && o.x + o.w < turkey.x) {
        o.passed = true;
        g.score += 15; // survived a hazard
      }
    }

    // Pickups.
    for (const p of world.pickups) {
      if (p.taken) continue;
      const pb = { x: p.x - 16, y: p.y - 22, w: 32, h: 44 };
      if (overlaps(tb, pb)) {
        p.taken = true;
        if (p.kind === 'corn') {
          g.corn += 1;
          g.combo += 1;
          g.comboTimer = 2.5;
          g.score += TUNING.cornScore + g.combo * 5;
          audio.pickup();
        } else {
          g.lives = Math.min(TUNING.startLives, g.lives + 1);
          g.score += TUNING.featherScore;
          showBanner('+1 LIFE!', 'A golden feather!', '#ffd23e', 1.2);
          audio.feather();
        }
      }
    }

    // Caught? Or escaped through the forest gate?
    if (farmer.caughtTurkey()) {
      endRun(false, 'The farmer grabbed the turkey. Dinner is served.');
      return;
    }
    if (distance >= TUNING.escapeDistance) {
      endRun(true, '');
    }
  }

  function draw() {
    ctx.save();
    if (g.shake > 0) {
      ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
    }
    const stage = stageFor(world.distanceMeters());
    drawScenery(ctx, world, stage, g.time);

    // World objects, back to front.
    for (const o of world.obstacles) drawObstacle(ctx, o, g.time);
    for (const p of world.pickups) if (!p.taken) drawPickup(ctx, p, g.time);

    turkey.draw(ctx, g.time);
    farmer.draw(ctx, turkey.x, g.time);

    if (g.state === 'playing') {
      drawHud(ctx, {
        score: g.score,
        distance: world.distanceMeters(),
        lives: g.lives,
        maxLives: TUNING.startLives,
        stageName: stage.name,
        farmerGap: farmer.gap,
        stamina: turkey.stamina,
        muted: audio.muted,
        combo: g.combo,
      });
      if (g.banner && g.bannerTimer > 0) {
        drawBanner(ctx, g.banner.text, g.banner.sub, g.banner.color);
      }
      // "SPOTTED!" flash when the farmer lunges.
      if (farmer.state === 'lunge') {
        ctx.save();
        ctx.globalAlpha = 0.5 + Math.sin(g.time * 20) * 0.3;
        ctx.fillStyle = '#ff2d2d';
        ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SPOTTED!', 640, 120);
        ctx.restore();
      }
    } else if (g.state === 'title') {
      drawTitle(ctx, g.best, g.time);
    } else if (g.endResult) {
      drawEnd(ctx, g.endResult);
    }
    ctx.restore();
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!g.demo) step(dt);
    draw();
    if (!g.demo) input.endFrame();
    requestAnimationFrame(frame);
  }

  return {
    start() {
      requestAnimationFrame(frame);
    },
    // Exposed for shots.js: put the game in a staged state and render it.
    stage(setup) {
      g.demo = true;
      setup({ g, world, turkey, farmer, startRun, endRun, showBanner, audio });
      draw();
    },
    state() {
      return g.state;
    },
    // Debug hook for play-testing: live numbers, no internals leaked.
    debug() {
      return {
        state: g.state,
        score: g.score,
        distance: Math.floor(world.distanceMeters()),
        lives: g.lives,
        farmerGap: Math.floor(farmer.gap),
        speed: Math.floor(g.speed),
        stage: stageFor(world.distanceMeters()).name,
        // Nearest hazards ahead, for the play-test bot to react to.
        ahead: world.obstacles.slice(0, 4).map((o) => ({ kind: o.kind, x: Math.floor(o.x) })),
        turkeyY: Math.floor(turkey.y),
      };
    },
  };
}
