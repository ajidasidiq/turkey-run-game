// Gobble Run — tuning, palette and stage definitions.
// One place for every number the rest of the game reads, so balancing
// never means hunting through the draw code.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 604;
export const GRAVITY = 2600;
export const PX_PER_METER = 50;

// Autumn palette: the whole game is painted from these colours.
export const PALETTE = {
  skyTop: '#f7c873',
  skyMid: '#f2a65a',
  skyLow: '#e07840',
  sun: '#ffe9a8',
  cloud: '#fff3d6',
  hillFar: '#b4763a',
  hillNear: '#8a5a28',
  ground: '#7a4a21',
  groundTop: '#a06a33',
  grass: '#c98a3d',
  leaf: '#d97b2f',
  barnRed: '#a83c2a',
  barnDark: '#7e2a1e',
  wood: '#6b4423',
  woodLight: '#8a5f36',
  cream: '#fff3d6',
  ink: '#3a2412',
  turkeyBody: '#8a5a2e',
  turkeyDark: '#5f3c1c',
  turkeyFeather: '#b4763a',
  turkeyRed: '#c0392b',
  farmerShirt: '#4a7a3a',
  farmerPants: '#3a4a6b',
  farmerSkin: '#e8b98a',
  oven: '#4a4a55',
  ovenFire: '#ff7a1a',
  knife: '#dfe6ea',
  corn: '#ffd23e',
  feather: '#fff0b8',
  danger: '#d63031',
  ok: '#27ae60',
};

export const TUNING = {
  turkeyX: 300,
  baseSpeed: 430,
  maxSpeed: 640,
  speedPerMeter: 0.09,
  jumpVelocity: -980,
  doubleJumpVelocity: -820,
  slideTime: 0.55,
  dashSpeed: 900,
  dashTime: 0.45,
  dashCooldown: 2.2,
  staminaMax: 100,
  dashStaminaCost: 35,
  staminaRegen: 22,
  startLives: 3,
  farmerStartGap: 260,
  farmerCatchGap: 0,
  hideTime: 2.0,
  escapeDistance: 1500,
  cornScore: 50,
  featherScore: 150,
  invulnerableTime: 1.2,
};

// Stages grow harder from the farmyard to the kitchen, then the forest gate.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    from: 0,
    to: 400,
    sky: ['#f7c873', '#f2a65a', '#e07840'],
    spawnGap: [420, 700],
    hazards: ['fence', 'haybale', 'puddle'],
    pickups: ['corn', 'corn', 'feather'],
    hideSpots: true,
    farmerAggression: 0.55,
  },
  {
    name: 'THE BARN',
    from: 400,
    to: 900,
    sky: ['#e8a04c', '#d97b2f', '#a83c2a'],
    spawnGap: [360, 580],
    hazards: ['crate', 'pitchfork', 'haybale', 'fence'],
    pickups: ['corn', 'corn', 'corn', 'feather'],
    hideSpots: true,
    farmerAggression: 0.75,
  },
  {
    name: 'THE KITCHEN',
    from: 900,
    to: 1400,
    sky: ['#c96a3a', '#a83c2a', '#6e1f16'],
    spawnGap: [320, 520],
    hazards: ['oven', 'knife', 'pan', 'crate'],
    pickups: ['corn', 'feather'],
    hideSpots: false,
    farmerAggression: 1.0,
  },
  {
    name: 'THE FOREST GATE',
    from: 1400,
    to: 1500,
    sky: ['#8a9a4b', '#5f7a3a', '#3a5a28'],
    spawnGap: [500, 800],
    hazards: ['fence'],
    pickups: ['corn'],
    hideSpots: false,
    farmerAggression: 0.8,
  },
];

export function stageFor(distanceMeters) {
  for (const s of STAGES) if (distanceMeters < s.to) return s;
  return STAGES[STAGES.length - 1];
}

// Small deterministic RNG so staged screenshots look the same every run.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
