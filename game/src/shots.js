// Gobble Run — staged screenshots.
// ?shot=start | play | kitchen | end (with optional &seed=) puts the game
// in a fixed, readable state and renders one frame, so the screenshots
// the entry hands in are real renders of the game's own code.
// With no ?shot, the game plays normally.

import { GROUND_Y, TUNING } from './config.js';
import { createObstacle, createPickup } from './obstacles.js';
import { mulberry32 } from './config.js';

export function applyShot(game, query) {
  const shot = query.get('shot');
  if (!shot) return false;
  const seed = Number(query.get('seed') || 7);
  const rng = mulberry32(seed);

  if (shot === 'start') {
    game.stage(({ g, world, turkey, farmer }) => {
      g.state = 'title';
      g.time = 2.4;
      world.reset();
      world.distancePx = 3 * 50;
      turkey.reset();
      farmer.reset(420); // fully off-screen behind the title wash
      farmer.shout = 'MY DINNER!';
      farmer.shoutTimer = 99;
    });
    return true;
  }

  if (shot === 'play') {
    game.stage(({ g, world, turkey, farmer, showBanner }) => {
      g.state = 'playing';
      g.time = 6.0;
      g.score = 1840;
      g.corn = 9;
      g.combo = 3;
      g.comboTimer = 2.0;
      g.lives = 3;
      world.reset();
      world.distancePx = 212 * 50; // farmyard, mid-run
      world.obstacles = [
        createObstacle('fence', 640, rng),
        createObstacle('haybale', 880, rng),
        createObstacle('haystack', 1080, rng),
      ];
      world.pickups = [
        createPickup('corn', 560, GROUND_Y - 150),
        createPickup('corn', 600, GROUND_Y - 150),
        createPickup('corn', 700, GROUND_Y - 190),
        createPickup('feather', 980, GROUND_Y - 170),
      ];
      turkey.reset();
      turkey.y = GROUND_Y - 150; // mid-jump over the fence
      turkey.vy = -300;
      turkey.onGround = false;
      turkey.jumps = 1;
      turkey.gobbleBubble = 99;
      farmer.reset(120); // close behind — the chase is on
      farmer.shout = 'COME BACK HERE!';
      farmer.shoutTimer = 99;
      g.stageAnnounced = 'THE FARMYARD';
      showBanner('THE FARMYARD', 'The farmer is right behind you!', '#ffd23e', 99);
      g.bannerTimer = 99;
    });
    return true;
  }

  if (shot === 'kitchen') {
    game.stage(({ g, world, turkey, farmer }) => {
      g.state = 'playing';
      g.time = 3.0;
      g.score = 9720;
      g.corn = 24;
      g.combo = 0;
      g.lives = 2;
      world.reset();
      world.distancePx = 1140 * 50; // deep in the kitchen
      const oven = createObstacle('oven', 700, rng);
      oven.seed = 0; // flame jet hot at the staged time below
      const knife = createObstacle('knife', 980, rng);
      knife.seed = 0.4;
      world.obstacles = [oven, knife, createObstacle('crate', 1160, rng)];
      world.pickups = [
        createPickup('corn', 560, GROUND_Y - 130),
        createPickup('corn', 600, GROUND_Y - 130),
        createPickup('feather', 830, GROUND_Y - 200),
      ];
      turkey.reset();
      turkey.y = GROUND_Y - 60;
      turkey.onGround = false;
      turkey.vy = -500;
      turkey.jumps = 1;
      farmer.reset(70); // nearly caught — danger!
      farmer.state = 'lunge';
      farmer.lungeWarn = 99;
      farmer.stateTimer = 99;
      farmer.shout = 'GOTCHA... ALMOST!';
      farmer.shoutTimer = 99;
      g.stageAnnounced = 'THE KITCHEN';
    });
    return true;
  }

  if (shot === 'end') {
    game.stage(({ g, world, turkey, farmer, endRun }) => {
      g.state = 'playing';
      g.time = 1.0;
      world.reset();
      world.distancePx = TUNING.escapeDistance * 50;
      turkey.reset();
      farmer.reset(380);
      g.score = 15420;
      g.corn = 31;
      g.lives = 2;
      g.best = 1100; // beaten by this 1500 m escape: shows NEW BEST
      endRun(true, '');
    });
    return true;
  }

  return false;
}
