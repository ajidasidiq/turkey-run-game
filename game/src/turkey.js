// Gobble Run — the turkey: physics, states and its hand-drawn art.
// The turkey is drawn entirely in canvas paths: a fanned tail, a round
// body, a wobbling wattle and two legs that cycle while it runs.

import { GRAVITY, GROUND_Y, TUNING, PALETTE } from './config.js';

export function createTurkey() {
  const t = {
    x: TUNING.turkeyX,
    y: GROUND_Y,
    vy: 0,
    width: 64,
    height: 72,
    onGround: true,
    jumps: 0,
    sliding: false,
    slideTimer: 0,
    dashing: false,
    dashTimer: 0,
    dashCooldown: 0,
    stamina: TUNING.staminaMax,
    hidden: false,
    hideTimer: 0,
    stumbleTimer: 0,
    invulnerableTimer: 0,
    runCycle: 0,
    gobbleBubble: 0,
    facing: 1,
  };

  t.reset = function () {
    t.y = GROUND_Y;
    t.vy = 0;
    t.onGround = true;
    t.jumps = 0;
    t.sliding = false;
    t.dashing = false;
    t.stamina = TUNING.staminaMax;
    t.hidden = false;
    t.hideTimer = 0;
    t.stumbleTimer = 0;
    t.invulnerableTimer = 0;
  };

  t.jump = function (audio) {
    if (t.hidden) return;
    if (t.onGround) {
      t.vy = TUNING.jumpVelocity;
      t.onGround = false;
      t.jumps = 1;
      t.sliding = false;
      audio.jump();
    } else if (t.jumps < 2) {
      // A second flap mid-air: the turkey's double jump.
      t.vy = TUNING.doubleJumpVelocity;
      t.jumps = 2;
      audio.jump();
      if (Math.random() < 0.5) t.gobbleBubble = 1.1;
    }
  };

  t.startSlide = function (audio) {
    if (!t.onGround || t.hidden) return;
    if (!t.sliding) audio.slide();
    t.sliding = true;
    t.slideTimer = TUNING.slideTime;
  };

  t.tryDash = function (audio) {
    if (t.dashing || t.dashCooldown > 0 || t.stamina < TUNING.dashStaminaCost || t.hidden) return false;
    t.dashing = true;
    t.dashTimer = TUNING.dashTime;
    t.dashCooldown = TUNING.dashCooldown;
    t.stamina -= TUNING.dashStaminaCost;
    audio.dash();
    return true;
  };

  t.startHide = function () {
    if (!t.onGround) return false;
    t.hidden = true;
    t.hideTimer = TUNING.hideTime;
    return true;
  };

  t.stumble = function () {
    t.stumbleTimer = 0.55;
    t.invulnerableTimer = TUNING.invulnerableTime;
    t.vy = -320;
    t.onGround = false;
  };

  t.update = function (dt, speed) {
    if (t.dashCooldown > 0) t.dashCooldown -= dt;
    if (t.invulnerableTimer > 0) t.invulnerableTimer -= dt;
    if (t.stumbleTimer > 0) t.stumbleTimer -= dt;
    if (t.gobbleBubble > 0) t.gobbleBubble -= dt;
    t.stamina = Math.min(TUNING.staminaMax, t.stamina + TUNING.staminaRegen * dt);

    if (t.hidden) {
      t.hideTimer -= dt;
      if (t.hideTimer <= 0) t.hidden = false;
      return;
    }

    if (t.dashing) {
      t.dashTimer -= dt;
      if (t.dashTimer <= 0) t.dashing = false;
    }

    if (t.sliding) {
      t.slideTimer -= dt;
      if (t.slideTimer <= 0) t.sliding = false;
    }

    if (!t.onGround) {
      t.vy += GRAVITY * dt;
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y) {
        t.y = GROUND_Y;
        t.vy = 0;
        t.onGround = true;
        t.jumps = 0;
      }
    }
    t.runCycle += dt * (speed / 38);
  };

  // Collision box: smaller than the art, so near-misses feel fair.
  t.hitbox = function () {
    if (t.hidden) return { x: t.x - 20, y: GROUND_Y - 34, w: 44, h: 34 };
    if (t.sliding) return { x: t.x - 30, y: GROUND_Y - 30, w: 66, h: 30 };
    return { x: t.x - 24, y: t.y - 66, w: 48, h: 66 };
  };

  t.draw = function (ctx, time) {
    if (t.hidden) return; // tucked inside the haystack, invisible
    if (t.invulnerableTimer > 0 && Math.floor(time * 14) % 2 === 0) return; // blink

    ctx.save();
    ctx.translate(t.x, t.y);
    const stumble = t.stumbleTimer > 0 ? Math.sin(time * 40) * 0.12 : 0;
    ctx.rotate(stumble);
    const squash = t.sliding ? 0.55 : 1;
    const stretch = !t.onGround ? 1.08 : 1;
    ctx.scale(1, squash * stretch);

    const legSwing = t.onGround && !t.sliding ? Math.sin(t.runCycle * 2) * 14 : 0;
    const flap = !t.onGround ? Math.sin(time * 22) * 0.5 : 0;

    // Tail fan: five feathers fanned behind the body.
    ctx.fillStyle = PALETTE.turkeyFeather;
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(-26, -34);
      ctx.rotate(-0.5 + i * 0.32 + flap * 0.1);
      ctx.beginPath();
      ctx.ellipse(-16, 0, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? PALETTE.turkeyDark : PALETTE.turkeyFeather;
      ctx.beginPath();
      ctx.ellipse(-34, 0, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.turkeyFeather;
      ctx.restore();
    }

    // Legs: two orange sticks cycling while running.
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -8);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    // Body: a plump brown ellipse.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, -36, 30, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(-4, -28, 22, 18, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Wing, flapping a little in the air.
    ctx.fillStyle = PALETTE.turkeyFeather;
    ctx.save();
    ctx.translate(2, -38);
    ctx.rotate(-0.5 - flap);
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Neck and head, always looking right — towards freedom.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(24, -62, 9, 16, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(30, -76, 13, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.moveTo(40, -80);
    ctx.lineTo(54, -75);
    ctx.lineTo(40, -71);
    ctx.closePath();
    ctx.fill();
    // Wattle, wobbling as it runs.
    const wob = Math.sin(time * 12) * 2;
    ctx.fillStyle = PALETTE.turkeyRed;
    ctx.beginPath();
    ctx.ellipse(38, -66 + wob, 4, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Eye, wide with panic.
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(33, -80, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(34.5, -80, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Comic gobble bubble after a double jump.
    if (t.gobbleBubble > 0) {
      ctx.save();
      ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      const bx = t.x + 66;
      const by = t.y - 118;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      const w = 92;
      ctx.beginPath();
      ctx.roundRect(bx - w / 2, by - 18, w, 30, 12);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 18, by + 11);
      ctx.lineTo(bx - 30, by + 24);
      ctx.lineTo(bx - 4, by + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText('GOBBLE!', bx, by + 4);
      ctx.restore();
    }
  };

  return t;
}
