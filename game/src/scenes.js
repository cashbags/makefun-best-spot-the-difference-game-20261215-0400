// The six paired paintings of TWINLIGHT ATELIER, as data.
// Each scene is a list of studyable objects in panel-local coordinates plus a
// list of "shifts": the ways the right-hand twin quietly disagrees with the
// left. A shift names an object by index and a kind — missing, colour,
// moved, resized, flipped or count — and the painter applies it only to the
// right panel, so both panels are always painted by the same code path and
// can never drift apart anywhere else.

import { makeRng, rngShuffle } from './random.js';

// Object tuple helper: kind, centre x/y, size, main colour, accent colour.
function o(kind, x, y, size, colour, accent = '#f3e5c3', flip = 1) {
  return { kind, x, y, size, colour, accent, flip };
}

// Shift tuple helper: object index, kind, and the kind's parameter
// (alt colour, [dx, dy], scale factor, or extra count).
function d(index, kind, param = null) {
  return { index, kind, param };
}

export const SHIFT_KINDS = ['missing', 'colour', 'moved', 'resized', 'flipped', 'count'];

export const SCENES = [
  {
    id: 'alpine-observatory',
    name: 'The Alpine Observatory',
    place: 'Painting I · a dome above the snowline',
    backdrop: 'observatory',
    palette: { sky: '#16264d', skyLow: '#3d5a80', floor: '#5b4636', trim: '#d9a441', glow: '#ffe9b0' },
    objects: [
      o('dome', 295, 140, 175, '#2e6f73', '#9fd8d2'),
      o('telescope', 408, 318, 98, '#c98f2e', '#7a4a1f'),
      o('poster', 105, 158, 96, '#e8dcc0', '#33526e'),
      o('lantern', 85, 332, 62, '#ffb84d', '#8a4b16'),
      o('globe', 505, 322, 80, '#3d7ea6', '#7fc46a'),
      o('clock', 505, 148, 74, '#e8dcc0', '#5b4636'),
      o('plant', 70, 458, 72, '#4e9a51', '#a65a3a'),
      o('books', 178, 462, 82, '#8a3b4f', '#d9a441'),
      o('mug', 288, 468, 54, '#c94f4f', '#f3e5c3'),
      o('hat', 398, 462, 70, '#7a4a8a', '#f4c95d'),
      o('orb', 172, 78, 46, '#f4c95d', '#fff3c4'),
      o('moon', 458, 72, 54, '#f3e5c3', '#d9c48f'),
      o('jar', 238, 338, 56, '#7fc4bd', '#2e6f73'),
      o('bottle', 322, 348, 60, '#4e7a9a', '#cfe8f5'),
      o('chair', 152, 348, 78, '#8a5a3a', '#5b3a22'),
      o('candle', 468, 448, 48, '#f3e5c3', '#ff9a3d'),
      o('key', 352, 152, 50, '#d9a441', '#8a5a16'),
      o('glasses', 252, 182, 56, '#2b2b3a', '#9fd8d2'),
      o('box', 542, 452, 64, '#a65a3a', '#d9a441'),
      o('bird', 122, 258, 52, '#e07a5f', '#f3e5c3'),
      o('flag', 295, 48, 58, '#c94f4f', '#f3e5c3'),
      o('teapot', 428, 218, 60, '#5b7fa6', '#dbe9f5'),
      o('umbrella', 540, 232, 66, '#7a4a8a', '#f4c95d'),
      o('bag', 222, 252, 58, '#a67c3a', '#5b4636'),
      o('orb', 362, 248, 48, '#9a6ac9', '#e6d5ff'),
      o('sign', 520, 408, 54, '#5b4636', '#f3e5c3'),
    ],
    shifts: [
      d(20, 'missing'),
      d(1, 'flipped'),
      d(5, 'resized', 0.7),
      d(3, 'colour', '#7dd7fc'),
      d(4, 'moved', [-34, 18]),
      d(7, 'count', 2),
      d(9, 'colour', '#2e9a8a'),
    ],
  },
  {
    id: 'paper-kite-workshop',
    name: 'The Paper-Kite Workshop',
    place: 'Painting II · string, glue and bright paper',
    backdrop: 'workshop',
    palette: { sky: '#f2d8a7', skyLow: '#e8b07d', floor: '#8a5a3a', trim: '#b5542d', glow: '#fff0c9' },
    objects: [
      o('kite', 120, 130, 104, '#e4572e', '#f4c95d'),
      o('kite', 295, 105, 92, '#2e9a8a', '#f3e5c3'),
      o('kite', 468, 132, 100, '#7a4a8a', '#ff9ecb'),
      o('spool', 90, 300, 64, '#c94f4f', '#f3e5c3'),
      o('spool', 205, 285, 56, '#33526e', '#9fd8d2'),
      o('lamp', 330, 290, 76, '#f4c95d', '#8a5a16'),
      o('poster', 455, 285, 88, '#e8dcc0', '#b5542d'),
      o('clock', 545, 120, 62, '#e8dcc0', '#5b4636'),
      o('table', 295, 420, 150, '#8a5a3a', '#5b3a22'),
      o('chair', 110, 440, 82, '#5b7fa6', '#33526e'),
      o('plant', 520, 452, 76, '#4e9a51', '#a65a3a'),
      o('books', 430, 462, 80, '#33526e', '#e4572e'),
      o('mug', 235, 385, 50, '#2e9a8a', '#f3e5c3'),
      o('jar', 345, 382, 54, '#e8a2c0', '#a64a72'),
      o('hat', 150, 205, 62, '#f4c95d', '#b5542d'),
      o('bag', 520, 360, 60, '#a67c3a', '#5b4636'),
      o('bird', 380, 180, 50, '#5b7fa6', '#f3e5c3'),
      o('flag', 60, 70, 54, '#2e9a8a', '#f3e5c3'),
      o('orb', 215, 180, 44, '#e4572e', '#ffe9b0'),
      o('candle', 70, 395, 46, '#f3e5c3', '#ff9a3d'),
      o('teapot', 455, 395, 56, '#b5542d', '#f3e5c3'),
      o('globe', 160, 470, 62, '#3d7ea6', '#7fc46a'),
      o('sign', 545, 225, 52, '#5b4636', '#f3e5c3'),
      o('umbrella', 60, 185, 62, '#c94f4f', '#f4c95d'),
      o('key', 300, 205, 48, '#d9a441', '#8a5a16'),
      o('box', 360, 468, 66, '#a65a3a', '#d9a441'),
    ],
    shifts: [
      d(0, 'colour', '#33526e'),
      d(4, 'missing'),
      d(7, 'moved', [0, 34]),
      d(10, 'resized', 1.35),
      d(12, 'colour', '#e4572e'),
      d(16, 'flipped'),
      d(18, 'count', 2),
      d(21, 'moved', [-36, -10]),
    ],
  },
  {
    id: 'night-train-carriage',
    name: 'The Night-Train Carriage',
    place: 'Painting III · lamplight over sleeping fields',
    backdrop: 'train',
    palette: { sky: '#1c2340', skyLow: '#3a4470', floor: '#4a3049', trim: '#c98f2e', glow: '#ffd98a' },
    objects: [
      o('window', 110, 150, 118, '#22355e', '#f3e5c3'),
      o('window', 295, 150, 118, '#22355e', '#f3e5c3'),
      o('window', 480, 150, 118, '#22355e', '#f3e5c3'),
      o('chair', 110, 385, 104, '#7a2e3f', '#c98f2e'),
      o('chair', 295, 385, 104, '#7a2e3f', '#c98f2e'),
      o('chair', 480, 385, 104, '#7a2e3f', '#c98f2e'),
      o('lantern', 202, 262, 54, '#ffb84d', '#8a4b16'),
      o('lantern', 388, 262, 54, '#ffb84d', '#8a4b16'),
      o('bag', 110, 478, 66, '#a67c3a', '#5b4636'),
      o('box', 295, 482, 72, '#6a4a7a', '#d9a441'),
      o('bag', 480, 478, 66, '#3d6a6e', '#f3e5c3'),
      o('clock', 295, 62, 58, '#e8dcc0', '#5b4636'),
      o('poster', 62, 262, 62, '#e8dcc0', '#7a2e3f'),
      o('mug', 240, 330, 46, '#c94f4f', '#f3e5c3'),
      o('hat', 350, 330, 60, '#33526e', '#f4c95d'),
      o('books', 180, 478, 64, '#33526e', '#d9a441'),
      o('teapot', 415, 478, 56, '#5b7fa6', '#dbe9f5'),
      o('glasses', 150, 330, 52, '#2b2b3a', '#9fd8d2'),
      o('key', 445, 330, 46, '#d9a441', '#8a5a16'),
      o('umbrella', 545, 300, 60, '#7a4a8a', '#f4c95d'),
      o('sign', 545, 90, 52, '#5b4636', '#f3e5c3'),
      o('moon', 60, 70, 50, '#f3e5c3', '#d9c48f'),
      o('orb', 530, 190, 42, '#f4c95d', '#fff3c4'),
      o('bottle', 62, 420, 54, '#4e7a9a', '#cfe8f5'),
      o('jar', 535, 420, 52, '#7fc4bd', '#2e6f73'),
      o('cat', 205, 430, 62, '#3a3a4a', '#f4c95d'),
    ],
    shifts: [
      d(1, 'colour', '#4a2e5e'),
      d(6, 'missing'),
      d(11, 'resized', 1.3),
      d(13, 'moved', [38, 6]),
      d(17, 'flipped'),
      d(20, 'colour', '#2e9a8a'),
      d(22, 'count', 2),
      d(25, 'colour', '#c97a3a'),
    ],
  },
  {
    id: 'dawn-bakery',
    name: 'The Dawn Bakery',
    place: 'Painting IV · first loaves, still warm',
    backdrop: 'bakery',
    palette: { sky: '#f7e3bd', skyLow: '#eec27f', floor: '#9a6a42', trim: '#b5542d', glow: '#fff3d0' },
    objects: [
      o('oven', 120, 330, 150, '#6e4a3a', '#ff9a3d'),
      o('bread', 285, 180, 84, '#d99a4e', '#a66a2e'),
      o('bread', 395, 180, 84, '#e0aa5e', '#a66a2e'),
      o('cake', 500, 185, 88, '#f2c4d8', '#c94f7a'),
      o('poster', 110, 150, 92, '#e8dcc0', '#b5542d'),
      o('clock', 295, 70, 60, '#e8dcc0', '#5b4636'),
      o('lamp', 480, 80, 64, '#f4c95d', '#8a5a16'),
      o('jar', 250, 300, 56, '#e8a2c0', '#a64a72'),
      o('jar', 330, 300, 56, '#9fd8a9', '#2e7a4a'),
      o('bottle', 410, 300, 58, '#f4c95d', '#a66a2e'),
      o('table', 360, 440, 170, '#8a5a3a', '#5b3a22'),
      o('chair', 540, 440, 80, '#5b7fa6', '#33526e'),
      o('plant', 60, 470, 70, '#4e9a51', '#a65a3a'),
      o('mug', 300, 398, 48, '#c94f4f', '#f3e5c3'),
      o('teapot', 420, 398, 56, '#b5542d', '#f3e5c3'),
      o('books', 180, 478, 70, '#8a3b4f', '#d9a441'),
      o('sign', 520, 300, 58, '#5b4636', '#f3e5c3'),
      o('candle', 200, 300, 46, '#f3e5c3', '#ff9a3d'),
      o('hat', 60, 250, 60, '#f4c95d', '#b5542d'),
      o('bag', 500, 478, 62, '#a67c3a', '#5b4636'),
      o('orb', 185, 90, 44, '#e4572e', '#ffe9b0'),
      o('window', 405, 78, 76, '#bfe3f2', '#8a5a3a'),
      o('flag', 60, 70, 54, '#c94f4f', '#f3e5c3'),
      o('box', 265, 478, 64, '#a65a3a', '#d9a441'),
      o('bird', 545, 150, 50, '#5b7fa6', '#f3e5c3'),
      o('cat', 130, 460, 60, '#c97a3a', '#f3e5c3'),
    ],
    shifts: [
      d(3, 'colour', '#9fd8d2'),
      d(5, 'moved', [36, 0]),
      d(7, 'missing'),
      d(9, 'resized', 0.72),
      d(13, 'colour', '#2e9a8a'),
      d(16, 'flipped'),
      d(18, 'moved', [0, 36]),
      d(20, 'count', 2),
      d(24, 'flipped'),
      d(25, 'colour', '#3a3a4a'),
    ],
  },
  {
    id: 'desert-caravan-camp',
    name: 'The Desert Caravan Camp',
    place: 'Painting V · tents under a violet dusk',
    backdrop: 'desert',
    palette: { sky: '#3a2a5e', skyLow: '#c96a4a', floor: '#d9a05e', trim: '#7a3a2e', glow: '#ffe0a3' },
    objects: [
      o('tent', 150, 330, 170, '#c96a4a', '#7a3a2e'),
      o('tent', 450, 320, 150, '#a65a7a', '#5e2e4a'),
      o('camel', 300, 405, 130, '#c98f4e', '#8a5a2e'),
      o('palm', 65, 250, 130, '#3e8a5a', '#8a5a3a'),
      o('palm', 535, 240, 120, '#3e8a5a', '#8a5a3a'),
      o('fire', 300, 300, 72, '#ff9a3d', '#c94f2e'),
      o('barrel', 90, 462, 66, '#8a5a3a', '#5b3a22'),
      o('box', 185, 478, 66, '#a65a3a', '#d9a441'),
      o('bag', 420, 478, 64, '#a67c3a', '#5b4636'),
      o('lantern', 505, 450, 56, '#ffb84d', '#8a4b16'),
      o('moon', 105, 85, 62, '#f3e5c3', '#d9c48f'),
      o('orb', 230, 95, 44, '#f4c95d', '#fff3c4'),
      o('orb', 360, 70, 38, '#ffe9b0', '#f4c95d'),
      o('rug', 300, 492, 150, '#8a3b4f', '#d9a441'),
      o('teapot', 235, 355, 54, '#5b7fa6', '#dbe9f5'),
      o('mug', 370, 355, 48, '#c94f4f', '#f3e5c3'),
      o('hat', 160, 205, 60, '#f4c95d', '#b5542d'),
      o('bottle', 455, 205, 56, '#4e7a9a', '#cfe8f5'),
      o('jar', 525, 350, 54, '#7fc4bd', '#2e6f73'),
      o('flag', 300, 180, 58, '#c94f4f', '#f3e5c3'),
      o('bird', 430, 110, 50, '#3a3a4a', '#f3e5c3'),
      o('wheel', 65, 380, 62, '#8a5a3a', '#5b3a22'),
      o('sign', 540, 130, 52, '#5b4636', '#f3e5c3'),
      o('plant', 250, 470, 60, '#4e9a51', '#2e7a4a'),
      o('umbrella', 355, 205, 62, '#7a4a8a', '#f4c95d'),
      o('globe', 130, 120, 56, '#3d7ea6', '#7fc46a'),
    ],
    shifts: [
      d(2, 'flipped'),
      d(5, 'resized', 1.4),
      d(9, 'colour', '#7dd7fc'),
      d(10, 'moved', [40, 14]),
      d(12, 'count', 2),
      d(15, 'missing'),
      d(18, 'colour', '#e8a2c0'),
      d(19, 'colour', '#2e9a8a'),
      d(21, 'resized', 0.72),
      d(24, 'moved', [-38, 10]),
    ],
  },
  {
    id: 'rainy-bookshop',
    name: 'The Rainy Bookshop',
    place: 'Painting VI · wet glass, dry stories',
    backdrop: 'bookshop',
    palette: { sky: '#2e3a4a', skyLow: '#4a5a6e', floor: '#5b4636', trim: '#d9a441', glow: '#ffe9b0' },
    objects: [
      o('shelf', 110, 260, 190, '#6e4a3a', '#d9a441'),
      o('shelf', 480, 260, 190, '#6e4a3a', '#d9a441'),
      o('window', 295, 165, 150, '#7a9ab5', '#5b4636'),
      o('lamp', 295, 330, 78, '#f4c95d', '#8a5a16'),
      o('chair', 185, 450, 92, '#7a2e3f', '#c98f2e'),
      o('cat', 300, 462, 68, '#3a3a4a', '#f4c95d'),
      o('umbrella', 425, 455, 76, '#c94f4f', '#f4c95d'),
      o('clock', 295, 62, 58, '#e8dcc0', '#5b4636'),
      o('poster', 70, 95, 76, '#e8dcc0', '#33526e'),
      o('plant', 530, 462, 72, '#4e9a51', '#a65a3a'),
      o('mug', 240, 395, 48, '#2e9a8a', '#f3e5c3'),
      o('teapot', 355, 395, 56, '#b5542d', '#f3e5c3'),
      o('glasses', 295, 420, 54, '#2b2b3a', '#9fd8d2'),
      o('candle', 90, 455, 46, '#f3e5c3', '#ff9a3d'),
      o('box', 480, 478, 64, '#a65a3a', '#d9a441'),
      o('bag', 110, 478, 60, '#a67c3a', '#5b4636'),
      o('hat', 520, 95, 62, '#7a4a8a', '#f4c95d'),
      o('sign', 295, 262, 60, '#5b4636', '#f3e5c3'),
      o('jar', 205, 330, 52, '#7fc4bd', '#2e6f73'),
      o('bottle', 390, 330, 54, '#4e7a9a', '#cfe8f5'),
      o('key', 160, 150, 48, '#d9a441', '#8a5a16'),
      o('orb', 435, 150, 44, '#f4c95d', '#fff3c4'),
      o('bird', 70, 180, 50, '#e07a5f', '#f3e5c3'),
      o('books', 350, 478, 68, '#33526e', '#e4572e'),
      o('globe', 455, 395, 60, '#3d7ea6', '#7fc46a'),
      o('flag', 160, 70, 54, '#2e9a8a', '#f3e5c3'),
    ],
    shifts: [
      d(2, 'colour', '#5e7a9a'),
      d(3, 'resized', 0.74),
      d(5, 'colour', '#e8e0d0'),
      d(6, 'flipped'),
      d(8, 'moved', [34, 18]),
      d(10, 'missing'),
      d(13, 'count', 2),
      d(16, 'colour', '#2e9a8a'),
      d(19, 'moved', [-36, 8]),
      d(21, 'count', 2),
      d(24, 'resized', 1.32),
    ],
  },
];

export const TOTAL_SHIFTS = SCENES.reduce((sum, scene) => sum + scene.shifts.length, 0);

/**
 * The right-panel version of one object under one shift.
 * Returns null when the shift removes the object entirely.
 */
export function shiftedObject(object, shift) {
  if (!shift) return object;
  const copy = { ...object };
  if (shift.kind === 'missing') return null;
  if (shift.kind === 'colour') copy.colour = shift.param;
  if (shift.kind === 'moved') {
    copy.x += shift.param[0];
    copy.y += shift.param[1];
  }
  if (shift.kind === 'resized') copy.size = Math.round(object.size * shift.param);
  if (shift.kind === 'flipped') copy.flip = -object.flip;
  if (shift.kind === 'count') copy.extra = shift.param;
  return copy;
}

/** Where a player should click (panel-local) to claim a shift. */
export function shiftTarget(scene, shift) {
  const object = scene.objects[shift.index];
  const shifted = shiftedObject(object, shift);
  if (!shifted) return { x: object.x, y: object.y };
  // A moved object is claimable at either home: both spots look "wrong".
  return { x: (object.x + shifted.x) / 2, y: (object.y + shifted.y) / 2 };
}

/** How generous the click ring is for a shift, by object size. */
export function shiftRadius(scene, shift) {
  const object = scene.objects[shift.index];
  return Math.max(34, Math.min(58, object.size * 0.52));
}

/**
 * Endless remix: keep a painting, deal a fresh hand of shifts from its
 * objects with a seeded rng. Kinds cycle so every remix mixes the flavours,
 * and no object is shifted twice.
 */
export function remixScene(scene, seed, count) {
  const rng = makeRng(seed);
  const candidates = rngShuffle(rng, scene.objects.map((_, index) => index));
  const palette = ['#c94f4f', '#2e9a8a', '#7a4a8a', '#e4572e', '#33526e', '#f4c95d'];
  const shifts = candidates.slice(0, count).map((index, turn) => {
    const kind = SHIFT_KINDS[turn % SHIFT_KINDS.length];
    if (kind === 'colour') return d(index, kind, palette[Math.floor(rng() * palette.length)]);
    if (kind === 'moved') return d(index, kind, [rng() > 0.5 ? 36 : -36, rng() > 0.5 ? 14 : -14]);
    if (kind === 'resized') return d(index, kind, rng() > 0.5 ? 1.32 : 0.72);
    if (kind === 'count') return d(index, kind, 2);
    return d(index, kind);
  });
  return { ...scene, id: `${scene.id}-remix-${seed}`, shifts };
}
