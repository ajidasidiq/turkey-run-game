// Gobble Run — the farmer: a chasing AI with three moods.
// CHASE: runs behind the turkey, closing the gap whenever the turkey
// stumbles. SEARCH: the turkey hid, so the farmer stops, scratches his
// head and looks around. LUNGE: in the kitchen he telegraphs a sudden
// grab — jump or dash away, or the gap collapses.

import { GROUND_Y, PALETTE } from './config.js';

const SHOUTS = ['HEY! COME BACK!', 'MY DINNER!', 'GET BACK HERE!', 'THAT TURKEY IS MINE!', 'STOP RIGHT THERE!'];

export function createFarmer() {
  const f = {
    gap: 260, // px behind the turkey; 0 means caught
    y: GROUND_Y,
    state: 'chase',
    stateTimer: 0,
    runCycle: 0,
    shout: '',
    shoutTimer: 0,
    lungeWarn: 0,
    searchTimer: 0,
    speedBoost: 0,
  };

  f.reset = function (gap) {
    f.gap = gap;
    f.state = 'chase';
    f.stateTimer = 0;
    f.shout = '';
    f.shoutTimer = 0;
    f.lungeWarn = 0;
    f.searchTimer = 0;
    f.speedBoost = 0;
  };

  f.shoutRandom = function () {
    f.shout = SHOUTS[Math.floor(Math.random() * SHOUTS.length)];
    f.shoutTimer = 1.6;
  };

  // turkeyStumbling: the turkey just hit something (gap closes fast).
  // turkeyHidden: the turkey is in a haystack (farmer searches).
  // aggression: stage difficulty 0.55..1.0. dt seconds.
  f.update = function (dt, turkeySpeed, turkeyStumbling, turkeyHidden, aggression, audio) {
    if (f.shoutTimer > 0) f.shoutTimer -= dt;
    if (f.lungeWarn > 0) f.lungeWarn -= dt;
    f.runCycle += dt * 9;

    if (f.state === 'search') {
      f.searchTimer -= dt;
      // Searching buys the turkey distance: the gap grows.
      f.gap += 26 * dt;
      if (f.searchTimer <= 0) {
        f.state = 'chase';
        f.shoutRandom();
        audio.spotted();
      }
      return;
    }

    if (turkeyHidden && f.state === 'chase') {
      f.state = 'search';
      f.searchTimer = 2.0;
      f.shout = 'WHERE DID IT GO?!';
      f.shoutTimer = 1.8;
      return;
    }

    if (f.state === 'lunge') {
      // Telegraph first, then a burst forward.
      if (f.lungeWarn > 0) {
        f.gap -= 6 * dt;
      } else {
        f.gap -= 180 * dt; // a burst, not a guarantee: dash away while he winds up
        if (f.stateTimer <= 0) {
          f.state = 'chase';
          f.speedBoost = 0;
        }
      }
      f.stateTimer -= dt;
      return;
    }

    // Chase: clean running GAINS ground early (the gap grows), the farmer
    // only gains when the turkey stumbles or dawdles; in the kitchen the
    // pressure is real. A narrow escape stays fair: one stumble costs
    // about a third of the starting gap, not the whole run.
    const baseClose = (aggression - 0.85) * 50;
    let close = baseClose;
    if (turkeyStumbling) close += 90;
    if (turkeySpeed < 380) close += 26;
    if (turkeySpeed > 560) close -= 34;
    f.gap -= close * dt;
    f.gap = Math.max(-10, Math.min(420, f.gap));

    // Kitchen lunges: the farmer smells dinner and rushes.
    if (aggression >= 1.0 && Math.random() < dt * 0.22 && f.gap < 320) {
      f.state = 'lunge';
      f.lungeWarn = 0.7;
      f.stateTimer = 0.85;
      f.shout = 'GOTCHA... ALMOST!';
      f.shoutTimer = 1.4;
      audio.spotted();
    }

    // Occasional shouting keeps the chase comic.
    if (Math.random() < dt * 0.12) f.shoutRandom();
  };

  // The farmer only catches the turkey when the gap is gone.
  f.caughtTurkey = function () {
    return f.gap <= 0;
  };

  f.draw = function (ctx, turkeyX, time) {
    const x = turkeyX - f.gap - 70;
    if (x < -160) return; // far behind, off screen
    ctx.save();
    ctx.translate(x, f.y);
    const searching = f.state === 'search';
    const lunging = f.state === 'lunge' && f.lungeWarn <= 0;
    const legSwing = searching ? 0 : Math.sin(f.runCycle * 2) * 16;
    const lean = lunging ? 0.35 : searching ? -0.05 : 0.18;

    ctx.rotate(lean);

    // Legs: blue overalls, pumping.
    ctx.strokeStyle = PALETTE.farmerPants;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -34);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -34);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();
    // Boots.
    ctx.fillStyle = '#5f3c1c';
    ctx.beginPath();
    ctx.ellipse(-6 + legSwing, -2, 9, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(6 - legSwing, -2, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body: green shirt, big belly, red suspenders.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.beginPath();
    ctx.ellipse(0, -58, 26, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, -84);
    ctx.lineTo(-8, -36);
    ctx.moveTo(12, -84);
    ctx.lineTo(8, -36);
    ctx.stroke();

    // Arms: reaching forward, grabbing at the turkey.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 8;
    const reach = lunging ? 26 : 16;
    const armSwing = searching ? Math.sin(time * 3) * 6 : Math.sin(f.runCycle * 2) * 8;
    ctx.beginPath();
    ctx.moveTo(14, -72);
    ctx.lineTo(34 + reach, -58 + armSwing);
    ctx.moveTo(12, -60);
    ctx.lineTo(30 + reach, -44 - armSwing);
    ctx.stroke();
    // Hands.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(36 + reach, -58 + armSwing, 6, 0, Math.PI * 2);
    ctx.arc(32 + reach, -44 - armSwing, 6, 0, Math.PI * 2);
    ctx.fill();

    // Head: red face, moustache, straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(8, -102, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(16, -96, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Angry eyes.
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(13, -105, 2, 0, Math.PI * 2);
    ctx.arc(20, -105, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, -110);
    ctx.lineTo(16, -108);
    ctx.moveTo(18, -108);
    ctx.lineTo(24, -110);
    ctx.stroke();
    // Straw hat.
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath();
    ctx.ellipse(8, -112, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8, -116, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-6, -116, 28, 4);

    // Searching: a big question mark above his head.
    if (searching) {
      ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.fillText('?', 8, -146);
    }
    // Lunge warning: a red exclamation.
    if (f.state === 'lunge' && f.lungeWarn > 0) {
      ctx.font = 'bold 40px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff2d2d';
      ctx.fillText('!', 8, -146);
    }

    ctx.restore();

    // Shout bubble.
    if (f.shout && f.shoutTimer > 0) {
      ctx.save();
      ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      const w = ctx.measureText(f.shout).width + 26;
      const bx = x + 10;
      const by = f.y - 178;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx - w / 2, by - 18, w, 30, 12);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 10, by + 11);
      ctx.lineTo(bx - 22, by + 26);
      ctx.lineTo(bx + 6, by + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText(f.shout, bx, by + 4);
      ctx.restore();
    }
  };

  return f;
}
