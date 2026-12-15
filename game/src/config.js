// TWINLIGHT ATELIER — shared constants for the paired-painting restoration hunt.
// The whole game is drawn on one 1280x720 canvas: a brass HUD band on top and
// two framed panels underneath. Every other module reads its geometry from
// here so the painter, the click maths and the keyboard crosshair can never
// disagree about where a panel starts.

export const VIEW = { width: 1280, height: 720 };

// Panel-local coordinates are the game's native space: scene objects live in a
// 590x520 box, and the left/right frames merely translate that box.
export const PANEL = { width: 590, height: 520, top: 150 };
export const LEFT_PANEL = { x: 35, y: PANEL.top, width: PANEL.width, height: PANEL.height };
export const RIGHT_PANEL = { x: 655, y: PANEL.top, width: PANEL.width, height: PANEL.height };
export const PANELS = [LEFT_PANEL, RIGHT_PANEL];

// Scoring and pressure. A find is worth more while a streak is alive, a wrong
// mark burns five seconds off the restoration clock, and a hint is a real
// purchase: score and seconds, in exchange for a quadrant pulse (never a pin).
export const RULES = {
  findBase: 120,
  streakStep: 25,
  streakCap: 8,
  wrongPenaltySeconds: 5,
  wrongScorePenalty: 40,
  hintScoreCost: 150,
  hintSecondsCost: 8,
  hintsPerScene: 3,
  timeBonusPerSecond: 4,
  markRadius: 40,
  comboWindowSeconds: 14,
};

export const COLOURS = {
  ink: '#1d1428',
  wall: '#241832',
  wallDeep: '#170f24',
  brass: '#d9a441',
  brassBright: '#f4c95d',
  parchment: '#f3e5c3',
  parchmentDim: '#cbb98f',
  found: '#57e6a9',
  danger: '#ff6b6b',
  hint: '#7dd7fc',
};

// The six commissions, in campaign order. Difference counts climb 7 -> 11
// while the clock tightens, so later paintings ask for faster eyes.
export const CAMPAIGN = [
  { scene: 0, seconds: 150 },
  { scene: 1, seconds: 145 },
  { scene: 2, seconds: 150 },
  { scene: 3, seconds: 140 },
  { scene: 4, seconds: 140 },
  { scene: 5, seconds: 150 },
];

export const STORAGE_KEY = 'twinlight-atelier-best-v1';
