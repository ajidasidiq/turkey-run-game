// Gobble Run — bootstrap: create the game, stage a screenshot if the
// URL asks for one, otherwise start the loop and let the player play.

import { createGame } from './game.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const game = createGame(canvas);
// A ?shot= URL stages one frozen frame for screenshots; otherwise live play.
applyShot(game, new URLSearchParams(location.search));
game.start();
// Debug hook for play-testing: window.__gobbleRun.state()
window.__gobbleRun = game;
