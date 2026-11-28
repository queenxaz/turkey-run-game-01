// Gobble Dash — tuning, stages and palettes. One file, one job: every number
// the game balances on lives here so the rest of the code reads as rules.
export const FIELD = { width: 1280, height: 720, groundY: 600 };
export const STEP = 1 / 60;

// How far the turkey must run to reach the forest and be free.
export const ESCAPE_DISTANCE_M = 1400;
export const PX_PER_M = 10;

export const PLAYER = {
  x: 340,
  width: 92,
  height: 96,
  slideHeight: 54,
  jumpVelocity: -900,
  gravity: 2400,
  slideSeconds: 0.45,
  invulnerableSeconds: 1.5,
  hiddenSeconds: 1.2,
};

export const FARMER = {
  startProximity: 30,
  caughtAt: 100,
  driftPerSecond: 0.6,
  hitPenalty: 22,
  mudPenalty: 8,
  cornRelief: 2,
  hideRelief: 25,
};

export const GAME = {
  startLives: 3,
  baseSpeed: 300,
  maxSpeed: 470,
  speedGainPerMetre: 0.12,
  spawnGapMin: 260,
  spawnGapMax: 520,
  cornScore: 25,
  wishboneScore: 150,
  metreScore: 1,
};

// The run crosses three stages; each one is a new backdrop, a new danger and a
// new line of stage text, so the run visibly grows harder from farmyard to kitchen.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    fromM: 0,
    toM: 400,
    sky: ['#ffd98a', '#ffb347'],
    ground: '#8a5a2b',
    grass: '#7fae4c',
    banner: 'STAGE 1 — THE FARMYARD',
    sub: 'Jump the fences. Grab the corn. Do not stop.',
    kinds: ['fence', 'mud', 'haystack', 'corn', 'corn', 'corn'],
  },
  {
    name: 'THE CORNFIELD',
    fromM: 400,
    toM: 900,
    sky: ['#ffe6a3', '#f6a93c'],
    ground: '#6e4a22',
    grass: '#c9a227',
    banner: 'STAGE 2 — THE CORNFIELD',
    sub: 'Pumpkins roll. The scarecrow watches. Keep running.',
    kinds: ['fence', 'pumpkin', 'scarecrow', 'mud', 'haystack', 'corn', 'corn'],
  },
  {
    name: 'THE KITCHEN',
    fromM: 900,
    toM: 1400,
    sky: ['#f7c873', '#e07b39'],
    ground: '#7a4a26',
    grass: '#c97b4a',
    banner: 'STAGE 3 — THE KITCHEN',
    sub: 'The oven is lit. The carving knife is out. RUN.',
    kinds: ['oven', 'knife', 'pot', 'fence', 'knife', 'corn', 'pie'],
  },
];

export const PALETTE = {
  turkeyBody: '#8b5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#c97b4a',
  turkeyBeak: '#e8a33d',
  turkeyWattle: '#d43d2a',
  turkeyFeather: '#5a3a1c',
  farmerOveralls: '#3b5bdb',
  farmerShirt: '#e03131',
  farmerHat: '#f1c40f',
  farmerSkin: '#f2c89b',
  hudPanel: 'rgba(43, 24, 8, 0.82)',
  hudText: '#ffe9b0',
  danger: '#e03131',
  safe: '#69b34c',
};
