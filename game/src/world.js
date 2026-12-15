// The restoration hunt itself: pure game state for TWINLIGHT ATELIER.
// No canvas, no DOM, no clock of its own — main.js feeds it seconds and
// clicks, render.js reads it, and the node test script drives it directly.
// That split is what lets find-all, wrong-mark and timer-expiry be proven
// without a browser.

import { CAMPAIGN, RULES } from './config.js';
import { SCENES, remixScene, shiftRadius, shiftTarget } from './scenes.js';

export const PHASE = {
  TITLE: 'title',
  PLAY: 'play',
  PAUSED: 'paused',
  SCENE_DONE: 'scene-done',
  WIN: 'win',
  LOSE: 'lose',
};

/** A fresh atelier: title screen up, nothing restored yet. */
export function createGame(seed = 7) {
  return {
    seed,
    phase: PHASE.TITLE,
    mode: 'campaign', // or 'remix'
    sceneIndex: 0,
    scene: SCENES[0],
    found: new Set(),
    secondsLeft: CAMPAIGN[0].seconds,
    secondsTotal: CAMPAIGN[0].seconds,
    score: 0,
    streak: 0,
    bestStreak: 0,
    comboLeft: 0,
    hintsLeft: RULES.hintsPerScene,
    hintPulse: null, // {x, y, until} quadrant pulse, never an exact pin
    wrongMarks: [], // {x, y, age} fading red crosses
    lastFind: null, // {x, y, points, age} for the satisfying ring burst
    message: '',
    elapsed: 0,
    remixRound: 0,
    totalFound: 0,
    totalShifts: SCENES.reduce((sum, s) => sum + s.shifts.length, 0),
  };
}

/** Begin (or restart) the six-painting campaign from painting one. */
export function startCampaign(game) {
  game.mode = 'campaign';
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.totalFound = 0;
  game.remixRound = 0;
  openScene(game, 0);
  return game;
}

/** Seeded endless remix: same paintings, a fresh hand of shifts each round. */
export function startRemix(game) {
  game.mode = 'remix';
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.totalFound = 0;
  game.remixRound = 1;
  openRemixRound(game);
  return game;
}

function openScene(game, index) {
  game.sceneIndex = index;
  game.scene = SCENES[index];
  game.found = new Set();
  // A streak is a run within one painting: it never leaks across commissions,
  // so bestStreak always describes a single canvas, not the whole campaign.
  game.streak = 0;
  game.lastMark = null;
  game.secondsTotal = CAMPAIGN[index].seconds;
  game.secondsLeft = game.secondsTotal;
  game.hintsLeft = RULES.hintsPerScene;
  game.hintPulse = null;
  game.wrongMarks = [];
  game.lastFind = null;
  game.comboLeft = 0;
  game.phase = PHASE.PLAY;
  game.message = `${game.scene.name} — ${game.scene.shifts.length} shifts hide in the twin.`;
}

function openRemixRound(game) {
  const base = SCENES[(game.remixRound - 1) % SCENES.length];
  const count = Math.min(11, 6 + game.remixRound);
  game.sceneIndex = (game.remixRound - 1) % SCENES.length;
  game.scene = remixScene(base, game.seed * 1000 + game.remixRound * 77, count);
  game.found = new Set();
  game.streak = 0;
  game.lastMark = null;
  game.secondsTotal = Math.max(90, 160 - game.remixRound * 8);
  game.secondsLeft = game.secondsTotal;
  game.hintsLeft = RULES.hintsPerScene;
  game.hintPulse = null;
  game.wrongMarks = [];
  game.lastFind = null;
  game.comboLeft = 0;
  game.phase = PHASE.PLAY;
  game.message = `Remix ${game.remixRound}: ${game.scene.name}, ${count} fresh shifts.`;
}

/** How many shifts still hide in the current twin. */
export function remaining(game) {
  return game.scene.shifts.length - game.found.size;
}

/**
 * Mark a panel-local point. Returns 'found', 'already', 'wrong' or 'ignored'.
 * Either panel counts: a shift looks wrong from both sides of the frame.
 */
export function markAt(game, x, y) {
  if (game.phase !== PHASE.PLAY) return 'ignored';
  game.lastMark = { x, y };
  let nearest = -1;
  let nearestDistance = Infinity;
  game.scene.shifts.forEach((shift, index) => {
    const target = shiftTarget(game.scene, shift);
    const distance = Math.hypot(x - target.x, y - target.y);
    if (distance < shiftRadius(game.scene, shift) && distance < nearestDistance) {
      nearest = index;
      nearestDistance = distance;
    }
  });

  if (nearest === -1) {
    game.streak = 0;
    game.comboLeft = 0;
    game.score = Math.max(0, game.score - RULES.wrongScorePenalty);
    game.secondsLeft = Math.max(0, game.secondsLeft - RULES.wrongPenaltySeconds);
    game.wrongMarks.push({ x, y, age: 0 });
    game.message = `No shift there — the clock loses ${RULES.wrongPenaltySeconds} seconds.`;
    if (game.secondsLeft <= 0) loseScene(game);
    return 'wrong';
  }

  if (game.found.has(nearest)) {
    game.message = 'That shift is already ringed in green.';
    return 'already';
  }

  game.found.add(nearest);
  game.totalFound += 1;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.comboLeft = RULES.comboWindowSeconds;
  const points = RULES.findBase + RULES.streakStep * Math.min(game.streak - 1, RULES.streakCap);
  game.score += points;
  const target = shiftTarget(game.scene, game.scene.shifts[nearest]);
  game.lastFind = { x: target.x, y: target.y, points, age: 0 };
  game.hintPulse = null;
  game.message = remaining(game) === 0
    ? 'Every shift ringed. The twins agree again.'
    : `Shift found (+${points}). ${remaining(game)} still hiding.`;

  if (remaining(game) === 0) completeScene(game);
  return 'found';
}

/**
 * Spend a hint: score and seconds for a pulsing quadrant around one unfound
 * shift. It narrows the search; it never rings the answer for you.
 */
export function useHint(game) {
  if (game.phase !== PHASE.PLAY || game.hintsLeft <= 0) return null;
  const unfound = game.scene.shifts
    .map((shift, index) => ({ shift, index, target: shiftTarget(game.scene, shift) }))
    .filter(({ index }) => !game.found.has(index));
  if (unfound.length === 0) return null;
  // Aim the pulse at the unfound shift nearest where the player last marked:
  // a hint should deepen the search they are already making, not teleport
  // their eyes to the far corner of the canvas.
  const anchor = game.lastMark || { x: 295, y: 260 };
  unfound.sort((a, b) => Math.hypot(a.target.x - anchor.x, a.target.y - anchor.y)
    - Math.hypot(b.target.x - anchor.x, b.target.y - anchor.y));
  const target = unfound[0].target;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - RULES.hintScoreCost);
  game.secondsLeft = Math.max(1, game.secondsLeft - RULES.hintSecondsCost);
  game.hintPulse = { x: target.x, y: target.y, age: 0, life: 3.2 };
  game.message = `Hint spent: search the pulsing quarter (−${RULES.hintScoreCost} pts, −${RULES.hintSecondsCost}s).`;
  return game.hintPulse;
}

function completeScene(game) {
  const bonus = Math.round(game.secondsLeft) * RULES.timeBonusPerSecond;
  game.score += bonus;
  game.timeBonus = bonus;
  const lastCampaignScene = game.mode === 'campaign' && game.sceneIndex >= SCENES.length - 1;
  game.phase = lastCampaignScene ? PHASE.WIN : PHASE.SCENE_DONE;
}

function loseScene(game) {
  game.secondsLeft = 0;
  game.phase = PHASE.LOSE;
  game.message = 'The restoration clock ran out with shifts still hiding.';
}

/** Advance from a completed painting to the next commission / remix round. */
export function nextScene(game) {
  if (game.phase !== PHASE.SCENE_DONE) return game;
  if (game.mode === 'remix') {
    game.remixRound += 1;
    openRemixRound(game);
  } else {
    openScene(game, game.sceneIndex + 1);
  }
  return game;
}

/** Retry the current painting after a loss, keeping the campaign score. */
export function retryScene(game) {
  if (game.mode === 'remix') openRemixRound(game);
  else openScene(game, game.sceneIndex);
  return game;
}

export function togglePause(game) {
  if (game.phase === PHASE.PLAY) game.phase = PHASE.PAUSED;
  else if (game.phase === PHASE.PAUSED) game.phase = PHASE.PLAY;
  return game.phase;
}

/**
 * Feed the hunt some seconds. The clock only runs during play; combo streaks
 * cool down, wrong crosses fade, and expiry loses the painting.
 */
export function tick(game, dt) {
  game.elapsed += dt;
  for (const mark of game.wrongMarks) mark.age += dt;
  game.wrongMarks = game.wrongMarks.filter((mark) => mark.age < 1.1);
  if (game.lastFind) game.lastFind.age += dt;
  if (game.hintPulse) {
    game.hintPulse.age += dt;
    if (game.hintPulse.age > game.hintPulse.life) game.hintPulse = null;
  }
  if (game.phase !== PHASE.PLAY) return game;
  game.secondsLeft -= dt;
  if (game.comboLeft > 0) {
    game.comboLeft -= dt;
    if (game.comboLeft <= 0) game.streak = 0;
  }
  if (game.secondsLeft <= 0) loseScene(game);
  return game;
}
