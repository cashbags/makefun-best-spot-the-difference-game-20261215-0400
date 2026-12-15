// Mouse and keyboard for TWINLIGHT ATELIER.
// Clicks land on either twin and are converted to panel-local coordinates;
// the keyboard drives a mirrored crosshair that hovers over both panels at
// once, so a keyboard player compares the same spot in both paintings.

import { PANELS, VIEW } from './config.js';

/** Convert a browser event point into logical 1280x720 canvas coordinates. */
export function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW.width,
    y: ((clientY - rect.top) / rect.height) * VIEW.height,
  };
}

/** Which twin (0 left, 1 right) a logical point is over, and where inside it. */
export function panelPoint(point) {
  for (let side = 0; side < PANELS.length; side += 1) {
    const frame = PANELS[side];
    if (point.x >= frame.x && point.x <= frame.x + frame.width
      && point.y >= frame.y && point.y <= frame.y + frame.height) {
      return { side, x: point.x - frame.x, y: point.y - frame.y };
    }
  }
  return null;
}

/**
 * Wire pointer + keyboard into handler callbacks:
 * onMark(x, y) panel-local, onMove(point|null), onKey(action).
 * Actions: hint, magnifier-on/off, pause, restart, confirm, mute, next.
 */
export function attachInput(canvas, handlers) {
  const crosshair = { x: 295, y: 260, active: false };
  let magnifierHeld = false;

  canvas.addEventListener('pointermove', (event) => {
    const point = toLogical(canvas, event.clientX, event.clientY);
    handlers.onMove(point, panelPoint(point));
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(canvas, event.clientX, event.clientY);
    const inside = panelPoint(point);
    if (inside) {
      crosshair.x = inside.x;
      crosshair.y = inside.y;
      handlers.onMark(inside.x, inside.y, point);
    } else {
      handlers.onMark(null, null, point);
    }
  });
  canvas.addEventListener('pointerleave', () => handlers.onMove(null, null));

  const step = (dx, dy, fast) => {
    const amount = fast ? 34 : 14;
    crosshair.x = Math.max(8, Math.min(PANELS[0].width - 8, crosshair.x + dx * amount));
    crosshair.y = Math.max(8, Math.min(PANELS[0].height - 8, crosshair.y + dy * amount));
    crosshair.active = true;
    handlers.onCrosshair(crosshair);
  };

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const fast = event.shiftKey;
    if (key === 'arrowleft' || key === 'a') { step(-1, 0, fast); event.preventDefault(); }
    else if (key === 'arrowright' || key === 'd') { step(1, 0, fast); event.preventDefault(); }
    else if (key === 'arrowup' || key === 'w') { step(0, -1, fast); event.preventDefault(); }
    else if (key === 'arrowdown' || key === 's') { step(0, 1, fast); event.preventDefault(); }
    else if (key === 'enter' || key === ' ') {
      crosshair.active = true;
      handlers.onKey('confirm', crosshair);
      event.preventDefault();
    } else if (key === 'h') handlers.onKey('hint', crosshair);
    else if (key === 'm' && !magnifierHeld) { magnifierHeld = true; handlers.onKey('magnifier-on', crosshair); }
    else if (key === 'p' || key === 'escape') handlers.onKey('pause', crosshair);
    else if (key === 'r') handlers.onKey('restart', crosshair);
    else if (key === 'n') handlers.onKey('next', crosshair);
    else if (key === 'x') handlers.onKey('mute', crosshair);
  });
  window.addEventListener('keyup', (event) => {
    if (event.key.toLowerCase() === 'm') {
      magnifierHeld = false;
      handlers.onKey('magnifier-off', crosshair);
    }
  });

  return { crosshair };
}
