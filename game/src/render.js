// Rendering for TWINLIGHT ATELIER: HUD, twin frames, rings and screens.
// The painter owns the paintings; this module owns everything the player
// reads — the big "N left" counter, the ticking restoration clock, found
// rings on both twins, the hint quadrant pulse, the mirrored crosshair and
// the magnifier lenses. Buttons are drawn here and hit-tested in main.js
// from the same rectangles, so what you see is exactly what you can click.

import { COLOURS, PANELS, VIEW } from './config.js';
import { paintPanel } from './painter.js';
import { shiftTarget } from './scenes.js';
import { PHASE, remaining } from './world.js';

export const BUTTONS = {
  campaign: { x: 390, y: 468, w: 235, h: 56, label: 'Restore 6 paintings' },
  remix: { x: 655, y: 468, w: 235, h: 56, label: 'Endless remix' },
  next: { x: 522, y: 452, w: 235, h: 56, label: 'Next painting  (N)' },
  retry: { x: 522, y: 452, w: 235, h: 56, label: 'Try again  (R)' },
  again: { x: 522, y: 452, w: 235, h: 56, label: 'Restore again' },
  hint: { x: 952, y: 86, w: 96, h: 40, label: 'Hint (H)' },
  lens: { x: 1058, y: 86, w: 96, h: 40, label: 'Lens (M)' },
  pause: { x: 1164, y: 86, w: 86, h: 40, label: 'Pause' },
};

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "Verdana, Geneva, sans-serif";

function rounded(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(ctx, value, x, y, font, fill, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function drawButton(ctx, button, hot = false) {
  rounded(ctx, button.x, button.y, button.w, button.h, 12, hot ? '#f4c95d' : '#d9a441');
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.w, button.h, 12);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 + 1,
    `bold ${button.h > 48 ? 19 : 15}px ${SANS}`, '#241832', 'center');
}

function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function drawHud(ctx, game, view) {
  // Gallery wall behind everything.
  const wall = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  wall.addColorStop(0, COLOURS.wall);
  wall.addColorStop(1, COLOURS.wallDeep);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(217,164,65,0.10)';
  for (let x = 0; x < VIEW.width; x += 128) ctx.fillRect(x, 0, 2, VIEW.height);

  text(ctx, 'TWINLIGHT ATELIER', 38, 34, `bold 25px ${SERIF}`, COLOURS.brassBright);
  const place = game.mode === 'remix'
    ? `Remix round ${game.remixRound} · ${game.scene.name}`
    : `Painting ${game.sceneIndex + 1} of 6 · ${game.scene.name}`;
  text(ctx, place, 38, 66, `16px ${SANS}`, COLOURS.parchment);
  text(ctx, game.scene.place, 38, 92, `italic 14px ${SERIF}`, COLOURS.parchmentDim);

  // The counter the whole hunt hangs on: huge, central, unmissable.
  const left = remaining(game);
  rounded(ctx, 520, 14, 240, 92, 16, 'rgba(0,0,0,0.38)');
  ctx.beginPath(); ctx.roundRect(520, 14, 240, 92, 16);
  ctx.strokeStyle = COLOURS.brass; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `${left} LEFT`, 640, 48, `bold 44px ${SANS}`, left === 0 ? COLOURS.found : COLOURS.parchment, 'center');
  text(ctx, `${game.found.size} of ${game.scene.shifts.length} shifts ringed`, 640, 86, `14px ${SANS}`, COLOURS.parchmentDim, 'center');

  // Restoration clock: numbers plus a bar that reddens under pressure.
  const fraction = Math.max(0, game.secondsLeft / game.secondsTotal);
  text(ctx, formatClock(game.secondsLeft), 1242, 34, `bold 30px ${SANS}`,
    game.secondsLeft < 30 ? COLOURS.danger : COLOURS.parchment, 'right');
  rounded(ctx, 952, 56, 298, 16, 8, 'rgba(255,255,255,0.14)');
  rounded(ctx, 952, 56, Math.max(10, 298 * fraction), 16, 8,
    game.secondsLeft < 30 ? COLOURS.danger : COLOURS.brassBright);

  text(ctx, `Score ${game.score}`, 38, 122, `bold 17px ${SANS}`, COLOURS.parchment);
  const streak = game.streak > 1 ? `Streak x${game.streak}` : 'Streak —';
  text(ctx, streak, 210, 122, `bold 17px ${SANS}`, game.streak > 1 ? COLOURS.brassBright : COLOURS.parchmentDim);
  text(ctx, `Hints ${'●'.repeat(game.hintsLeft)}${'○'.repeat(Math.max(0, 3 - game.hintsLeft))}`,
    380, 122, `bold 17px ${SANS}`, COLOURS.hint);
  if (view.best > 0) text(ctx, `Best ${view.best}`, 1242, 122, `15px ${SANS}`, COLOURS.parchmentDim, 'right');
  text(ctx, game.message, 640, 122, `italic 15px ${SERIF}`, COLOURS.parchment, 'center');

  if (game.phase === PHASE.PLAY || game.phase === PHASE.PAUSED) {
    drawButton(ctx, { ...BUTTONS.hint, label: `Hint ${game.hintsLeft} (H)` }, view.hotButton === 'hint');
    drawButton(ctx, BUTTONS.lens, view.magnifier || view.hotButton === 'lens');
    drawButton(ctx, { ...BUTTONS.pause, label: game.phase === PHASE.PAUSED ? 'Resume' : 'Pause' }, view.hotButton === 'pause');
  }
}

function drawRings(ctx, game) {
  for (const frame of PANELS) {
    game.scene.shifts.forEach((shift, index) => {
      if (!game.found.has(index)) return;
      const target = shiftTarget(game.scene, shift);
      const x = frame.x + target.x;
      const y = frame.y + target.y;
      ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2);
      ctx.strokeStyle = COLOURS.found; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 41, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(87,230,169,0.45)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 11, y + 1); ctx.lineTo(x - 3, y + 10); ctx.lineTo(x + 13, y - 11);
      ctx.strokeStyle = COLOURS.found; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    });

    for (const mark of game.wrongMarks) {
      const alpha = Math.max(0, 1 - mark.age / 1.1);
      const x = frame.x + mark.x;
      const y = frame.y + mark.y;
      ctx.beginPath();
      ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
      ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15);
      ctx.strokeStyle = `rgba(255,107,107,${alpha})`;
      ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
    }

    if (game.hintPulse) {
      // Pulse the whole quarter of the painting that hides the shift.
      const pulse = 0.16 + 0.13 * Math.sin(game.elapsed * 7);
      const qx = game.hintPulse.x < frame.width / 2 ? frame.x : frame.x + frame.width / 2;
      const qy = game.hintPulse.y < frame.height / 2 ? frame.y : frame.y + frame.height / 2;
      ctx.fillStyle = `rgba(125,215,252,${pulse})`;
      ctx.fillRect(qx, qy, frame.width / 2, frame.height / 2);
      ctx.strokeStyle = 'rgba(125,215,252,0.85)';
      ctx.lineWidth = 3;
      ctx.strokeRect(qx + 3, qy + 3, frame.width / 2 - 6, frame.height / 2 - 6);
    }
  }

  if (game.lastFind && game.lastFind.age < 1.2) {
    const { x, y, points, age } = game.lastFind;
    for (const frame of PANELS) {
      ctx.beginPath();
      ctx.arc(frame.x + x, frame.y + y, 34 + age * 46, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(244,201,93,${Math.max(0, 0.85 - age * 0.7)})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    text(ctx, `+${points}`, PANELS[0].x + x, PANELS[0].y + y - 56 - age * 26,
      `bold 24px ${SANS}`, COLOURS.brassBright, 'center');
  }
}

function drawCrosshair(ctx, view) {
  if (!view.crosshair.active) return;
  for (const frame of PANELS) {
    const x = frame.x + view.crosshair.x;
    const y = frame.y + view.crosshair.y;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 38, y); ctx.lineTo(x - 14, y);
    ctx.moveTo(x + 14, y); ctx.lineTo(x + 38, y);
    ctx.moveTo(x, y - 38); ctx.lineTo(x, y - 14);
    ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 38);
    ctx.strokeStyle = COLOURS.brassBright; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = COLOURS.brassBright; ctx.fill();
  }
}

/** Twin magnifier lenses: the same spot enlarged on both paintings at once. */
function drawMagnifier(ctx, game, view) {
  if (!view.magnifier || !view.hover) return;
  const zoom = 1.9;
  const radius = 118;
  PANELS.forEach((frame, side) => {
    const cx = frame.x + view.hover.x;
    const cy = frame.y + view.hover.y;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.clip();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);
    paintPanel(ctx, game.scene, side, frame);
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = COLOURS.brassBright; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, radius + 7, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 3; ctx.stroke();
    // Little handle so it reads as a restorer's lens, not a bubble.
    ctx.beginPath();
    ctx.moveTo(cx + radius * 0.72, cy + radius * 0.72);
    ctx.lineTo(cx + radius * 1.18, cy + radius * 1.18);
    ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.stroke();
  });
}

function drawCard(ctx, title, lines, button, view) {
  ctx.fillStyle = 'rgba(15,9,26,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  rounded(ctx, 330, 168, 620, 392, 22, 'rgba(36,24,50,0.96)');
  ctx.beginPath(); ctx.roundRect(330, 168, 620, 392, 22);
  ctx.strokeStyle = COLOURS.brass; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, title, 640, 232, `bold 42px ${SERIF}`, COLOURS.brassBright, 'center');
  lines.forEach((line, i) => {
    text(ctx, line, 640, 292 + i * 34, `${i === 0 ? 'italic ' : ''}18px ${i === 0 ? SERIF : SANS}`,
      COLOURS.parchment, 'center');
  });
  if (button) drawButton(ctx, button, view.hotButton === button.key);
}

function drawTitle(ctx, game, view) {
  drawHud(ctx, game, view);
  PANELS.forEach((frame, side) => paintPanel(ctx, game.scene, side, frame));
  ctx.fillStyle = 'rgba(15,9,26,0.55)';
  ctx.fillRect(0, 138, VIEW.width, VIEW.height - 138);
  rounded(ctx, 300, 178, 680, 388, 22, 'rgba(36,24,50,0.94)');
  ctx.beginPath(); ctx.roundRect(300, 178, 680, 388, 22);
  ctx.strokeStyle = COLOURS.brass; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'TWINLIGHT ATELIER', 640, 240, `bold 52px ${SERIF}`, COLOURS.brassBright, 'center');
  text(ctx, 'Two near-identical paintings. Fifty-four quiet lies between them.',
    640, 292, `italic 19px ${SERIF}`, COLOURS.parchment, 'center');
  text(ctx, '6 paired paintings · 54 hidden shifts · magnifier, hints, streaks',
    640, 330, `bold 17px ${SANS}`, COLOURS.parchment, 'center');
  text(ctx, 'and a ticking restoration clock. Click a shift on either twin.',
    640, 358, `16px ${SANS}`, COLOURS.parchmentDim, 'center');
  text(ctx, 'Mouse or WASD/arrows + Enter · H hint · hold M lens · P pause · R restart',
    640, 398, `15px ${SANS}`, COLOURS.hint, 'center');
  if (view.best > 0) {
    text(ctx, `Best restoration: ${view.best} points`, 640, 430, `15px ${SANS}`, COLOURS.parchmentDim, 'center');
  }
  drawButton(ctx, BUTTONS.campaign, view.hotButton === 'campaign');
  drawButton(ctx, BUTTONS.remix, view.hotButton === 'remix');
}

/** Paint the whole frame for the current phase. */
export function render(ctx, game, view) {
  ctx.save();
  if (view.shake > 0) {
    const wobble = Math.sin(game.elapsed * 85) * view.shake;
    ctx.translate(wobble, wobble * 0.6);
  }
  if (game.phase === PHASE.TITLE) {
    drawTitle(ctx, game, view);
    ctx.restore();
    return;
  }

  drawHud(ctx, game, view);
  PANELS.forEach((frame, side) => paintPanel(ctx, game.scene, side, frame));
  drawRings(ctx, game);
  drawCrosshair(ctx, view);
  drawMagnifier(ctx, game, view);
  text(ctx, 'ORIGINAL', PANELS[0].x + PANELS[0].width / 2, 692, `bold 14px ${SANS}`, COLOURS.parchmentDim, 'center');
  text(ctx, 'THE TWIN — spot its shifts', PANELS[1].x + PANELS[1].width / 2, 692, `bold 14px ${SANS}`, COLOURS.brassBright, 'center');

  if (game.phase === PHASE.PAUSED) {
    drawCard(ctx, 'Paused', ['The clock holds its breath.', 'Press P or click Resume to keep hunting.'], null, view);
  } else if (game.phase === PHASE.SCENE_DONE) {
    drawCard(ctx, 'Painting restored', [
      `${game.scene.name} agrees with its twin again.`,
      `Time bonus +${game.timeBonus || 0} · Score ${game.score}`,
      game.mode === 'remix' ? 'The remix deals a fresh hand of shifts.' : 'The next commission waits on the easel.',
    ], { ...BUTTONS.next, key: 'next' }, view);
  } else if (game.phase === PHASE.WIN) {
    drawCard(ctx, 'The atelier glows', [
      'All six paintings restored — 54 shifts ringed.',
      `Final score ${game.score} · best streak x${game.bestStreak}`,
      'Try the endless remix for fresh shifts.',
    ], { ...BUTTONS.again, key: 'again' }, view);
  } else if (game.phase === PHASE.LOSE) {
    drawCard(ctx, 'The clock won', [
      `${remaining(game)} shifts still hide in ${game.scene.name}.`,
      `Score ${game.score} · ${game.found.size} of ${game.scene.shifts.length} ringed`,
      'A hint pulses the right quarter — spend one early.',
    ], { ...BUTTONS.retry, key: 'retry' }, view);
  }
  ctx.restore();
}
