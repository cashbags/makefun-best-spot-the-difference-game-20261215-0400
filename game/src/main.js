// TWINLIGHT ATELIER — entry point.
// Wires the pure hunt (world.js) to the canvas: input in, sound out, one
// requestAnimationFrame loop that ticks the restoration clock and renders.
// Buttons are hit-tested against the same rectangles render.js draws.

import { STORAGE_KEY, VIEW } from './config.js';
import { attachInput } from './input.js';
import { BUTTONS, render } from './render.js';
import { applyShot } from './shots.js';
import {
  PHASE, createGame, markAt, nextScene, retryScene, startCampaign,
  startRemix, tick, togglePause, useHint,
} from './world.js';
import {
  isMuted, playClick, playFind, playHint, playLose, playSceneDone,
  playWrong, toggleMute, unlockAudio,
} from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7) || 7;
const game = createGame(seed);
const view = {
  pointer: null,
  hover: null,
  crosshair: { x: 295, y: 260, active: false },
  magnifier: false,
  shake: 0,
  hotButton: null,
  best: Number(window.localStorage.getItem(STORAGE_KEY) || 0) || 0,
};
const staged = applyShot(game, view, params);

function announce() {
  status.textContent = `${game.scene.name}. ${game.message} Score ${game.score}.`;
}

function rememberBest() {
  if ((game.phase === PHASE.WIN || game.phase === PHASE.LOSE) && game.score > view.best) {
    view.best = game.score;
    window.localStorage.setItem(STORAGE_KEY, String(view.best));
  }
}

function afterMark(result) {
  if (result === 'found') {
    playFind(game.streak);
    if (game.phase === PHASE.SCENE_DONE || game.phase === PHASE.WIN) playSceneDone();
  } else if (result === 'wrong') {
    playWrong();
    view.shake = 7;
    if (game.phase === PHASE.LOSE) playLose();
  }
  rememberBest();
  announce();
}

function spendHint() {
  if (useHint(game)) {
    playHint();
    announce();
  }
}

function hitButton(point) {
  const visible = [];
  if (game.phase === PHASE.TITLE) visible.push('campaign', 'remix');
  if (game.phase === PHASE.SCENE_DONE) visible.push('next');
  if (game.phase === PHASE.LOSE) visible.push('retry');
  if (game.phase === PHASE.WIN) visible.push('again');
  if (game.phase === PHASE.PLAY || game.phase === PHASE.PAUSED) visible.push('hint', 'lens', 'pause');
  for (const key of visible) {
    const b = BUTTONS[key];
    if (point && point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h) return key;
  }
  return null;
}

function pressButton(key) {
  unlockAudio();
  playClick();
  if (key === 'campaign' || key === 'again') startCampaign(game);
  else if (key === 'remix') startRemix(game);
  else if (key === 'next') nextScene(game);
  else if (key === 'retry') retryScene(game);
  else if (key === 'hint') spendHint();
  else if (key === 'lens') view.magnifier = !view.magnifier;
  else if (key === 'pause') togglePause(game);
  announce();
}

attachInput(canvas, {
  onMove(point, inside) {
    view.pointer = point;
    // Leaving both paintings lowers the lenses instead of freezing them
    // mid-canvas; re-entering a panel raises them at the new spot.
    view.hover = inside ? { x: inside.x, y: inside.y } : null;
    view.hotButton = hitButton(point);
    canvas.style.cursor = view.hotButton ? 'pointer' : inside ? 'crosshair' : 'default';
  },
  onMark(x, y, point) {
    unlockAudio();
    const button = hitButton(point);
    if (button) {
      pressButton(button);
      return;
    }
    if (x === null) {
      if (game.phase === PHASE.TITLE) return;
      return;
    }
    view.crosshair = { x, y, active: false };
    afterMark(markAt(game, x, y));
  },
  onCrosshair(crosshair) {
    view.crosshair = { ...crosshair };
    view.hover = { x: crosshair.x, y: crosshair.y };
  },
  onKey(action, crosshair) {
    unlockAudio();
    if (action === 'confirm') {
      if (game.phase === PHASE.TITLE) pressButton('campaign');
      else if (game.phase === PHASE.SCENE_DONE) pressButton('next');
      else if (game.phase === PHASE.LOSE) pressButton('retry');
      else if (game.phase === PHASE.WIN) pressButton('again');
      else afterMark(markAt(game, crosshair.x, crosshair.y));
    } else if (action === 'hint') spendHint();
    else if (action === 'magnifier-on') {
      view.magnifier = true;
      view.hover = { x: crosshair.x, y: crosshair.y };
    } else if (action === 'magnifier-off') view.magnifier = false;
    else if (action === 'pause') togglePause(game);
    else if (action === 'restart') {
      if (game.phase === PHASE.TITLE) startCampaign(game);
      else retryScene(game);
    } else if (action === 'next') {
      if (game.phase === PHASE.SCENE_DONE) nextScene(game);
    } else if (action === 'mute') {
      game.message = toggleMute() ? 'Sound off (X to restore).' : 'Sound on.';
      void isMuted;
    }
    announce();
  },
});

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
announce();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!staged) {
    const wasPlaying = game.phase === PHASE.PLAY;
    tick(game, dt);
    if (wasPlaying && game.phase === PHASE.LOSE) {
      playLose();
      rememberBest();
      announce();
    }
  }
  if (view.shake > 0) view.shake = Math.max(0, view.shake - dt * 26);
  render(ctx, game, view);
  window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);
