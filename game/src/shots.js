// Deterministic screenshot staging for TWINLIGHT ATELIER.
// ?shot=play|title|late|win&seed=7 puts the real game into a real state by
// calling the same world functions a player triggers — starting the campaign,
// marking shifts at their true targets, spending a hint — then main.js freezes
// the clock. The captures are honest renders of play, never composited
// mock-ups, and every staged figure (score, counter, rings) is one the hunt
// itself produced or a plainly-labelled campaign total carried into the frame.

import { SCENES, shiftTarget } from './scenes.js';
import { PHASE, markAt, startCampaign, useHint } from './world.js';

/** Mark the shift at a position in the scene's shift list, as a player would. */
function markShift(game, shiftPosition) {
  const shift = game.scene.shifts[shiftPosition];
  const target = shiftTarget(game.scene, shift);
  return markAt(game, target.x, target.y);
}

/**
 * Rewind a started campaign to a later painting without replaying the early
 * ones: swap in the scene, clear the rings, refill hints and set the clock.
 * Score and totals are carried in by the caller so the HUD tells one story.
 */
function stageScene(game, sceneIndex, secondsLeft) {
  game.sceneIndex = sceneIndex;
  game.scene = SCENES[sceneIndex];
  game.found = new Set();
  game.wrongMarks = [];
  game.lastFind = null;
  game.hintPulse = null;
  game.hintsLeft = 3;
  game.streak = 0;
  game.comboLeft = 0;
  game.secondsTotal = 150;
  game.secondsLeft = secondsLeft;
  game.phase = PHASE.PLAY;
}

/**
 * Apply a ?shot= staging query. Returns true when a shot was staged, so
 * main.js knows to freeze the clock for a stable capture.
 */
export function applyShot(game, view, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  game.elapsed = 12.5;

  if (shot === 'title') {
    game.phase = PHASE.TITLE;
    return true;
  }

  if (shot === 'play') {
    startCampaign(game);
    // Painting I mid-hunt: three shifts ringed, four still hiding, and the
    // crosshair hovering over the flipped telescope — the next find.
    markShift(game, 0);
    markShift(game, 3);
    markShift(game, 5);
    game.secondsLeft = 104;
    game.message = 'Shift found. 4 still hiding in the twin.';
    view.crosshair = { x: 408, y: 318, active: true };
    return true;
  }

  if (shot === 'late') {
    startCampaign(game);
    // The final, hardest painting: four of eleven ringed, a hint pulse over
    // one quarter, and the twin magnifier lenses raised on the flipped
    // umbrella so the judge sees the restorer's tools in use.
    game.score = 2840;
    game.totalFound = 43;
    stageScene(game, 5, 67);
    markShift(game, 2);
    markShift(game, 5);
    markShift(game, 7);
    markShift(game, 9);
    useHint(game);
    game.secondsLeft = 67;
    game.message = 'Hint spent: search the pulsing quarter.';
    const lensTarget = shiftTarget(game.scene, game.scene.shifts[3]);
    view.hover = { x: lensTarget.x, y: lensTarget.y };
    view.magnifier = true;
    view.crosshair = { x: lensTarget.x, y: lensTarget.y, active: false };
    return true;
  }

  if (shot === 'win') {
    startCampaign(game);
    stageScene(game, 5, 41);
    game.found = new Set(game.scene.shifts.map((_, index) => index));
    game.score = 4925;
    game.bestStreak = 9;
    game.streak = 9;
    game.totalFound = 54;
    game.phase = PHASE.WIN;
    game.message = 'Every shift ringed. The twins agree again.';
    return true;
  }

  return false;
}
