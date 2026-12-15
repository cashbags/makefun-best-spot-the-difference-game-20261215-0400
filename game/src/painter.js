// Procedural painting for TWINLIGHT ATELIER.
// Both twins come out of this one painter: the left panel paints the scene
// as catalogued, the right panel paints the same scene with its shifts
// applied. Backdrops are layered (sky/wall, dressing, floor, grain) and
// seeded from the scene id, so the twins share every star and rain streak
// except where a shift deliberately disagrees.

import { hashText, makeRng } from './random.js';
import { shiftedObject } from './scenes.js';

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function box(ctx, x, y, w, h, fill, radius = 4) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function stroke(ctx, colour, width, draw) {
  ctx.beginPath();
  draw();
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amount);
  const g = clamp(((n >> 8) & 255) + amount);
  const b = clamp((n & 255) + amount);
  return `rgb(${r},${g},${b})`;
}

/** Layered backdrop: gradient, themed dressing, floor, vignette, grain. */
export function paintBackdrop(ctx, scene, w, h) {
  const p = scene.palette;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, p.sky);
  grad.addColorStop(0.72, p.skyLow);
  grad.addColorStop(1, p.floor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const rng = makeRng(hashText(scene.id));
  const floorY = h - 78;

  if (scene.backdrop === 'observatory' || scene.backdrop === 'desert') {
    for (let i = 0; i < 90; i += 1) {
      const x = rng() * w;
      const y = rng() * h * 0.55;
      circle(ctx, x, y, 0.8 + rng() * 1.8, `rgba(255,240,200,${0.35 + rng() * 0.6})`);
    }
  }
  if (scene.backdrop === 'observatory') {
    tri(ctx, -20, floorY, 150, 250, 330, floorY, 'rgba(24,38,66,0.85)');
    tri(ctx, 240, floorY, 430, 225, 620, floorY, 'rgba(18,30,54,0.9)');
    tri(ctx, 118, 282, 150, 250, 184, 282, 'rgba(240,248,255,0.9)');
    tri(ctx, 396, 258, 430, 225, 466, 258, 'rgba(240,248,255,0.85)');
  }
  if (scene.backdrop === 'desert') {
    ellipse(ctx, 90, floorY + 30, 260, 70, 'rgba(233,180,105,0.75)');
    ellipse(ctx, 510, floorY + 42, 280, 78, 'rgba(219,160,84,0.8)');
    ellipse(ctx, 295, 250, 46, 46, 'rgba(255,190,110,0.35)');
  }
  if (scene.backdrop === 'workshop' || scene.backdrop === 'bakery') {
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    for (let x = 0; x < w; x += 74) ctx.fillRect(x, 0, 2, floorY);
    for (let y = 36; y < floorY; y += 74) ctx.fillRect(0, y, w, 2);
    // Bunting strung across the top of the room.
    const flags = ['#e4572e', '#2e9a8a', '#f4c95d', '#7a4a8a', '#c94f4f'];
    for (let i = 0; i < 11; i += 1) {
      const x = 24 + i * 54;
      const sag = Math.sin((i / 10) * Math.PI) * 22;
      tri(ctx, x, 14 + sag, x + 34, 14 + sag, x + 17, 46 + sag, flags[i % flags.length]);
    }
  }
  if (scene.backdrop === 'train') {
    box(ctx, 0, 0, w, 44, 'rgba(20,16,36,0.85)', 0);
    for (let x = 30; x < w; x += 92) circle(ctx, x, 22, 7, 'rgba(255,217,138,0.95)');
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let x = 0; x < w; x += 118) ctx.fillRect(x, 44, 3, floorY - 44);
  }
  if (scene.backdrop === 'bookshop') {
    // Rain slants past the glass; shelves silhouette the side walls.
    stroke(ctx, 'rgba(190,220,240,0.35)', 2, () => {
      for (let i = 0; i < 70; i += 1) {
        const x = rng() * w;
        const y = rng() * floorY;
        ctx.moveTo(x, y);
        ctx.lineTo(x - 7, y + 22);
      }
    });
    ctx.fillStyle = 'rgba(24,18,14,0.35)';
    ctx.fillRect(0, 0, 26, floorY);
    ctx.fillRect(w - 26, 0, 26, floorY);
  }

  // Floor boards and a skirting line ground every interior.
  ctx.fillStyle = p.floor;
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let x = 0; x < w; x += 58) ctx.fillRect(x, floorY, 2, h - floorY);
  ctx.fillRect(0, floorY, w, 5);
  ellipse(ctx, w / 2, h - 34, w * 0.36, 26, 'rgba(0,0,0,0.16)');

  // Warm pool of light from above, then grain so flat colour never reads flat.
  const glow = ctx.createRadialGradient(w / 2, 90, 30, w / 2, 90, 430);
  glow.addColorStop(0, 'rgba(255,233,176,0.20)');
  glow.addColorStop(1, 'rgba(255,233,176,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  const grain = makeRng(hashText(scene.id) ^ 0x9e3779b9);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 260; i += 1) ctx.fillRect(grain() * w, grain() * h, 1.6, 1.6);
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let i = 0; i < 200; i += 1) ctx.fillRect(grain() * w, grain() * h, 1.6, 1.6);
}

/** One studyable object, drawn around its centre at its catalogued size. */
export function paintObject(ctx, object) {
  const s = object.size;
  const half = s / 2;
  const c = object.colour;
  const a = object.accent;
  ctx.save();
  ctx.translate(object.x, object.y);
  ctx.scale(object.flip || 1, 1);
  // Soft contact shadow first: objects sit in the painting, not on it.
  ellipse(ctx, 0, half * 0.92, half * 0.85, half * 0.16, 'rgba(0,0,0,0.18)');

  switch (object.kind) {
    case 'dome':
      ctx.beginPath(); ctx.arc(0, half * 0.55, half, Math.PI, 0); ctx.fillStyle = c; ctx.fill();
      box(ctx, -half, half * 0.5, s, half * 0.55, shade(c, -28), 3);
      box(ctx, -half * 0.18, -half * 0.98, half * 0.36, half * 0.9, shade(c, 34), 6);
      for (let i = -2; i <= 2; i += 1) box(ctx, i * half * 0.36 - 7, half * 0.62, 14, 20, a, 3);
      break;
    case 'telescope':
      ctx.save(); ctx.rotate(-0.62);
      box(ctx, -half, -half * 0.22, s, half * 0.44, c, 8);
      box(ctx, half * 0.55, -half * 0.3, half * 0.45, half * 0.6, a, 6);
      circle(ctx, -half * 0.92, 0, half * 0.2, '#bfe3f2');
      ctx.restore();
      stroke(ctx, a, 7, () => { ctx.moveTo(0, 0); ctx.lineTo(-half * 0.7, half); ctx.moveTo(0, 0); ctx.lineTo(half * 0.7, half); ctx.moveTo(0, 0); ctx.lineTo(0, half); });
      break;
    case 'poster':
      box(ctx, -half, -half, s, s * 1.12, c, 3);
      box(ctx, -half, -half, s, 10, a, 2);
      circle(ctx, -half * 0.35, -half * 0.2, half * 0.3, a);
      circle(ctx, half * 0.4, half * 0.25, half * 0.2, shade(a, 40));
      stroke(ctx, a, 3, () => { ctx.moveTo(-half * 0.7, half * 0.7); ctx.lineTo(half * 0.7, half * 0.7); ctx.moveTo(-half * 0.7, half * 0.88); ctx.lineTo(half * 0.35, half * 0.88); });
      break;
    case 'lantern': case 'lamp':
      circle(ctx, 0, 0, half * 1.25, 'rgba(255,200,90,0.22)');
      box(ctx, -half * 0.55, -half * 0.75, s * 0.55, s * 1.15, c, 10);
      box(ctx, -half * 0.75, -half, s * 0.75, 12, a, 5);
      circle(ctx, 0, -half * 0.1, half * 0.34, '#fff3c4');
      break;
    case 'globe':
      circle(ctx, 0, -half * 0.15, half * 0.82, c);
      ellipse(ctx, -half * 0.3, -half * 0.4, half * 0.34, half * 0.22, a);
      ellipse(ctx, half * 0.35, half * 0.1, half * 0.3, half * 0.4, a);
      stroke(ctx, '#8a5a3a', 6, () => { ctx.moveTo(0, half * 0.6); ctx.lineTo(0, half); ctx.moveTo(-half * 0.5, half); ctx.lineTo(half * 0.5, half); });
      break;
    case 'clock':
      circle(ctx, 0, 0, half, c);
      ctx.beginPath(); ctx.arc(0, 0, half, 0, Math.PI * 2); ctx.strokeStyle = a; ctx.lineWidth = 7; ctx.stroke();
      stroke(ctx, a, 5, () => { ctx.moveTo(0, 0); ctx.lineTo(0, -half * 0.62); ctx.moveTo(0, 0); ctx.lineTo(half * 0.48, half * 0.3); });
      circle(ctx, 0, 0, 5, a);
      break;
    case 'plant':
      tri(ctx, -half * 0.55, half * 0.25, half * 0.55, half * 0.25, half * 0.38, half, a);
      for (let i = -2; i <= 2; i += 1) {
        ctx.save(); ctx.rotate(i * 0.42);
        ellipse(ctx, 0, -half * 0.55, half * 0.2, half * 0.55, shade(c, i * 14));
        ctx.restore();
      }
      break;
    case 'books': case 'shelf': {
      const rows = object.kind === 'shelf' ? 3 : 1;
      if (object.kind === 'shelf') box(ctx, -half, -half, s, s * 1.25, c, 4);
      const spine = ['#8a3b4f', '#33526e', '#2e7a4a', '#d9a441', '#7a4a8a', '#b5542d'];
      for (let row = 0; row < rows; row += 1) {
        const baseY = object.kind === 'shelf' ? -half + row * s * 0.42 + s * 0.34 : half * 0.85;
        let x = -half * 0.88;
        let i = row * 3;
        while (x < half * 0.72) {
          const bw = 11 + ((i * 7) % 9);
          const bh = s * (object.kind === 'shelf' ? 0.3 : 0.72) - ((i * 5) % 12);
          box(ctx, x, baseY - bh, bw, bh, spine[i % spine.length], 2);
          box(ctx, x + 2, baseY - bh + 6, bw - 4, 4, 'rgba(243,229,195,0.8)', 1);
          x += bw + 3; i += 1;
        }
        if (object.kind === 'shelf') box(ctx, -half, baseY, s, 7, shade(c, -30), 2);
      }
      break;
    }
    case 'mug':
      box(ctx, -half * 0.7, -half * 0.7, s * 0.72, s * 1.05, c, 8);
      ctx.beginPath(); ctx.arc(half * 0.62, 0, half * 0.42, -1.2, 1.2); ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.stroke();
      ellipse(ctx, -half * 0.05, -half * 0.7, half * 0.62, half * 0.16, '#6e4a2e');
      circle(ctx, -half * 0.05, half * 0.05, half * 0.24, a);
      break;
    case 'hat':
      ellipse(ctx, 0, half * 0.45, half, half * 0.28, c);
      box(ctx, -half * 0.58, -half * 0.75, s * 0.58, s * 0.62, c, 10);
      box(ctx, -half * 0.58, half * 0.18, s * 0.58, half * 0.3, a, 3);
      break;
    case 'orb':
      circle(ctx, 0, 0, half * 1.3, 'rgba(255,220,130,0.20)');
      circle(ctx, 0, 0, half * 0.78, c);
      circle(ctx, -half * 0.28, -half * 0.3, half * 0.24, a);
      break;
    case 'moon': {
      // A true crescent path, so the moon works over any backdrop colour
      // instead of painting a sky-coloured disc over the scene.
      ctx.beginPath();
      ctx.arc(0, 0, half * 0.85, Math.PI * 0.32, Math.PI * 1.68);
      ctx.arc(half * 0.42, -half * 0.12, half * 0.7, Math.PI * 1.62, Math.PI * 0.38, true);
      ctx.closePath();
      ctx.fillStyle = c;
      ctx.fill();
      circle(ctx, half * 0.78, half * 0.55, 5, a);
      circle(ctx, half * 0.95, -half * 0.35, 3.5, a);
      break;
    }
    case 'jar': case 'bottle':
      box(ctx, -half * 0.55, -half * 0.55, s * 0.55, s * 1.1, c, 12);
      box(ctx, -half * 0.32, -half, s * 0.32, half * 0.5, shade(c, -30), 4);
      box(ctx, -half * 0.4, -half * 0.1, s * 0.4, half * 0.55, a, 4);
      break;
    case 'chair':
      box(ctx, -half * 0.8, -half, s * 0.8, s * 0.95, c, 12);
      box(ctx, -half * 0.62, -half * 0.8, s * 0.62, s * 0.6, shade(c, 26), 10);
      box(ctx, -half * 0.9, half * 0.05, s * 0.9, half * 0.42, shade(c, -18), 8);
      stroke(ctx, a, 7, () => { ctx.moveTo(-half * 0.7, half * 0.45); ctx.lineTo(-half * 0.7, half); ctx.moveTo(half * 0.7, half * 0.45); ctx.lineTo(half * 0.7, half); });
      break;
    case 'candle': case 'fire':
      if (object.kind === 'candle') box(ctx, -half * 0.42, -half * 0.25, s * 0.42, s * 0.95, c, 6);
      ellipse(ctx, 0, -half * 0.55, half * 0.34, half * 0.62, a);
      ellipse(ctx, 0, -half * 0.42, half * 0.18, half * 0.38, '#fff3c4');
      if (object.kind === 'fire') {
        ellipse(ctx, -half * 0.45, -half * 0.3, half * 0.26, half * 0.48, '#ff7a3d');
        ellipse(ctx, half * 0.45, -half * 0.3, half * 0.26, half * 0.48, '#ff7a3d');
        stroke(ctx, '#6e4a2e', 9, () => { ctx.moveTo(-half * 0.8, half * 0.75); ctx.lineTo(half * 0.8, half * 0.45); ctx.moveTo(-half * 0.8, half * 0.45); ctx.lineTo(half * 0.8, half * 0.75); });
      }
      break;
    case 'key':
      circle(ctx, -half * 0.45, 0, half * 0.45, c);
      circle(ctx, -half * 0.45, 0, half * 0.22, 'rgba(30,20,40,0.85)');
      box(ctx, -half * 0.1, -6, s * 0.62, 12, c, 5);
      box(ctx, half * 0.55, 0, 11, half * 0.5, c, 3);
      box(ctx, half * 0.82, 0, 11, half * 0.36, c, 3);
      break;
    case 'glasses':
      circle(ctx, -half * 0.5, 0, half * 0.44, 'rgba(190,227,242,0.55)');
      circle(ctx, half * 0.5, 0, half * 0.44, 'rgba(190,227,242,0.55)');
      stroke(ctx, c, 5, () => { ctx.arc(-half * 0.5, 0, half * 0.44, 0, Math.PI * 2); ctx.arc(half * 0.5, 0, half * 0.44, 0, Math.PI * 2); ctx.moveTo(-half * 0.08, -4); ctx.lineTo(half * 0.08, -4); });
      break;
    case 'box': case 'bag':
      box(ctx, -half * 0.85, -half * 0.55, s * 0.85, s * 1.05, c, 8);
      box(ctx, -half * 0.85, -half * 0.55, s * 0.85, half * 0.34, shade(c, -26), 8);
      box(ctx, -7, -half * 0.55, 14, s * 1.05, a, 3);
      if (object.kind === 'bag') stroke(ctx, a, 7, () => ctx.arc(0, -half * 0.55, half * 0.45, Math.PI, 0));
      break;
    case 'bird':
      ellipse(ctx, 0, 0, half * 0.85, half * 0.58, c);
      circle(ctx, half * 0.62, -half * 0.42, half * 0.4, shade(c, 24));
      tri(ctx, half * 0.95, -half * 0.45, half * 1.3, -half * 0.3, half * 0.95, -half * 0.18, '#f4c95d');
      circle(ctx, half * 0.7, -half * 0.5, 4.5, '#1d1428');
      ellipse(ctx, -half * 0.15, -half * 0.05, half * 0.48, half * 0.3, a);
      tri(ctx, -half * 0.75, 0, -half * 1.25, -half * 0.4, -half * 1.15, half * 0.3, shade(c, -30));
      break;
    case 'flag':
      stroke(ctx, '#5b4636', 6, () => { ctx.moveTo(-half * 0.6, -half); ctx.lineTo(-half * 0.6, half); });
      tri(ctx, -half * 0.6, -half, half * 0.95, -half * 0.62, -half * 0.6, -half * 0.22, c);
      circle(ctx, -half * 0.1, -half * 0.62, half * 0.18, a);
      break;
    case 'teapot':
      ellipse(ctx, 0, half * 0.15, half * 0.85, half * 0.62, c);
      tri(ctx, half * 0.7, -half * 0.1, half * 1.25, -half * 0.55, half * 0.85, half * 0.35, c);
      ctx.beginPath(); ctx.arc(-half * 0.85, 0, half * 0.42, 1.1, 5.2); ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.stroke();
      circle(ctx, 0, -half * 0.55, half * 0.2, a);
      break;
    case 'umbrella':
      ctx.beginPath(); ctx.arc(0, half * 0.25, half, Math.PI, 0); ctx.fillStyle = c; ctx.fill();
      for (let i = -1; i <= 1; i += 1) tri(ctx, i * half * 0.62 - 8, -half * 0.55, i * half * 0.62 + 8, -half * 0.55, i * half * 0.62, half * 0.22, a);
      stroke(ctx, '#5b4636', 6, () => { ctx.moveTo(0, -half * 0.75); ctx.lineTo(0, half * 0.8); ctx.arc(half * 0.22, half * 0.8, half * 0.22, Math.PI, 0, true); });
      break;
    case 'sign':
      box(ctx, -half, -half * 0.72, s, s * 0.78, c, 6);
      stroke(ctx, a, 4, () => { ctx.moveTo(-half * 0.65, -half * 0.35); ctx.lineTo(half * 0.65, -half * 0.35); ctx.moveTo(-half * 0.65, -half * 0.02); ctx.lineTo(half * 0.3, -half * 0.02); });
      stroke(ctx, '#5b4636', 7, () => { ctx.moveTo(0, half * 0.1); ctx.lineTo(0, half); });
      break;
    case 'kite':
      tri(ctx, 0, -half, half * 0.78, 0, 0, half * 0.55, c);
      tri(ctx, 0, -half, -half * 0.78, 0, 0, half * 0.55, shade(c, 38));
      tri(ctx, -half * 0.78, 0, half * 0.78, 0, 0, half, a);
      stroke(ctx, 'rgba(60,40,30,0.75)', 3, () => { ctx.moveTo(0, half); ctx.quadraticCurveTo(half * 0.5, half * 1.35, 0, half * 1.6); });
      for (let i = 0; i < 3; i += 1) tri(ctx, -9, half * (1.08 + i * 0.2), 9, half * (1.08 + i * 0.2), 0, half * (1.22 + i * 0.2), i % 2 ? c : a);
      break;
    case 'spool':
      box(ctx, -half * 0.62, -half * 0.85, s * 0.62, half * 0.34, '#a67c3a', 5);
      box(ctx, -half * 0.62, half * 0.52, s * 0.62, half * 0.34, '#a67c3a', 5);
      box(ctx, -half * 0.48, -half * 0.52, s * 0.48, s * 0.52, c, 4);
      stroke(ctx, a, 4, () => { for (let i = 0; i < 4; i += 1) { ctx.moveTo(-half * 0.48, -half * 0.35 + i * half * 0.24); ctx.lineTo(half * 0.48, -half * 0.35 + i * half * 0.24); } });
      break;
    case 'table':
      box(ctx, -half, -half * 0.35, s, half * 0.3, c, 6);
      box(ctx, -half, -half * 0.35, s, 8, shade(c, 36), 4);
      stroke(ctx, a, 10, () => { ctx.moveTo(-half * 0.82, -half * 0.05); ctx.lineTo(-half * 0.82, half * 0.85); ctx.moveTo(half * 0.82, -half * 0.05); ctx.lineTo(half * 0.82, half * 0.85); });
      break;
    case 'window':
      box(ctx, -half, -half, s, s * 1.18, a, 8);
      box(ctx, -half * 0.86, -half * 0.86, s * 0.86, s * 1.02, c, 5);
      circle(ctx, half * 0.42, -half * 0.5, half * 0.2, '#f3e5c3');
      tri(ctx, -half * 0.86, half * 0.55, -half * 0.1, -half * 0.05, half * 0.86, half * 0.55, 'rgba(16,28,52,0.75)');
      stroke(ctx, a, 6, () => { ctx.moveTo(0, -half * 0.86); ctx.lineTo(0, half * 0.66); ctx.moveTo(-half * 0.86, -half * 0.1); ctx.lineTo(half * 0.86, -half * 0.1); });
      break;
    case 'cat':
      ellipse(ctx, 0, half * 0.35, half * 0.82, half * 0.55, c);
      circle(ctx, half * 0.55, -half * 0.28, half * 0.46, c);
      tri(ctx, half * 0.28, -half * 0.62, half * 0.4, -half * 1.0, half * 0.58, -half * 0.66, c);
      tri(ctx, half * 0.66, -half * 0.66, half * 0.88, -half * 0.98, half * 0.92, -half * 0.55, c);
      circle(ctx, half * 0.44, -half * 0.32, 4.5, a);
      circle(ctx, half * 0.7, -half * 0.32, 4.5, a);
      stroke(ctx, c, 9, () => { ctx.moveTo(-half * 0.75, half * 0.45); ctx.quadraticCurveTo(-half * 1.25, half * 0.1, -half * 1.05, -half * 0.55); });
      break;
    case 'oven':
      box(ctx, -half, -half * 0.8, s, s * 1.05, c, 12);
      box(ctx, -half * 0.68, -half * 0.42, s * 0.68, s * 0.62, '#2b1a14', 10);
      ellipse(ctx, 0, half * 0.28, half * 0.42, half * 0.3, a);
      ellipse(ctx, 0, half * 0.36, half * 0.24, half * 0.18, '#ffe0a3');
      for (let i = -1; i <= 1; i += 1) circle(ctx, i * half * 0.5, -half * 0.62, 8, '#d9a441');
      break;
    case 'bread':
      ellipse(ctx, 0, half * 0.12, half * 0.95, half * 0.58, c);
      stroke(ctx, a, 6, () => { for (let i = -1; i <= 1; i += 1) { ctx.moveTo(i * half * 0.45 - 12, -half * 0.28); ctx.lineTo(i * half * 0.45 + 12, -half * 0.02); } });
      break;
    case 'cake':
      box(ctx, -half * 0.88, -half * 0.05, s * 0.88, s * 0.55, c, 8);
      box(ctx, -half * 0.68, -half * 0.55, s * 0.68, s * 0.5, shade(c, 22), 8);
      for (let i = -2; i <= 2; i += 1) circle(ctx, i * half * 0.34, -half * 0.68, half * 0.15, a);
      ellipse(ctx, 0, half * 0.72, half, half * 0.16, '#e8dcc0');
      break;
    case 'tent':
      tri(ctx, -half, half * 0.85, 0, -half * 0.9, half, half * 0.85, c);
      tri(ctx, -half * 0.34, half * 0.85, 0, -half * 0.08, half * 0.34, half * 0.85, a);
      tri(ctx, 0, -half * 0.9, half * 0.34, -half * 0.72, 0, -half * 0.52, '#f4c95d');
      stroke(ctx, shade(c, -36), 4, () => { ctx.moveTo(-half, half * 0.85); ctx.lineTo(0, -half * 0.9); ctx.lineTo(half, half * 0.85); });
      break;
    case 'camel':
      ellipse(ctx, -half * 0.1, 0, half * 0.78, half * 0.42, c);
      ellipse(ctx, -half * 0.28, -half * 0.42, half * 0.3, half * 0.3, shade(c, 18));
      stroke(ctx, c, 15, () => { ctx.moveTo(half * 0.55, -half * 0.2); ctx.quadraticCurveTo(half * 0.85, -half * 0.75, half * 1.02, -half * 0.62); });
      ellipse(ctx, half * 1.05, -half * 0.6, half * 0.24, half * 0.17, c);
      circle(ctx, half * 1.08, -half * 0.66, 4, '#1d1428');
      box(ctx, -half * 0.52, -half * 0.72, s * 0.42, half * 0.34, '#8a3b4f', 6);
      stroke(ctx, shade(c, -24), 11, () => {
        ctx.moveTo(-half * 0.55, half * 0.3); ctx.lineTo(-half * 0.6, half * 0.95);
        ctx.moveTo(-half * 0.25, half * 0.35); ctx.lineTo(-half * 0.18, half * 0.95);
        ctx.moveTo(half * 0.35, half * 0.35); ctx.lineTo(half * 0.42, half * 0.95);
        ctx.moveTo(half * 0.62, half * 0.28); ctx.lineTo(half * 0.58, half * 0.95);
      });
      break;
    case 'palm':
      stroke(ctx, a, 13, () => { ctx.moveTo(0, half); ctx.quadraticCurveTo(half * 0.18, 0, half * 0.05, -half * 0.72); });
      for (let i = 0; i < 6; i += 1) {
        const angle = Math.PI * (0.08 + i * 0.17);
        stroke(ctx, shade(c, i * 9), 9, () => {
          ctx.moveTo(half * 0.05, -half * 0.72);
          ctx.quadraticCurveTo(Math.cos(angle) * half * 0.75, -half * 0.72 - Math.sin(angle) * half * 0.55,
            Math.cos(angle) * half * 1.05, -half * 0.55 - Math.sin(angle) * half * 0.3);
        });
      }
      circle(ctx, half * 0.12, -half * 0.62, 9, '#8a5a2e');
      break;
    case 'barrel':
      box(ctx, -half * 0.72, -half * 0.85, s * 0.72, s * 1.25, c, 16);
      box(ctx, -half * 0.72, -half * 0.45, s * 0.72, 10, a, 3);
      box(ctx, -half * 0.72, half * 0.35, s * 0.72, 10, a, 3);
      ellipse(ctx, 0, -half * 0.85, half * 0.72, half * 0.18, shade(c, 30));
      break;
    case 'rug':
      box(ctx, -half, -half * 0.3, s, s * 0.34, c, 6);
      box(ctx, -half * 0.82, -half * 0.18, s * 0.82, s * 0.22, a, 4);
      for (let i = -2; i <= 2; i += 1) tri(ctx, i * half * 0.34 - 10, half * 0.02, i * half * 0.34 + 10, half * 0.02, i * half * 0.34, -half * 0.14, c);
      break;
    case 'wheel':
      ctx.beginPath(); ctx.arc(0, 0, half * 0.9, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 11; ctx.stroke();
      stroke(ctx, a, 6, () => { for (let i = 0; i < 4; i += 1) { const t = i * Math.PI / 4; ctx.moveTo(-Math.cos(t) * half * 0.85, -Math.sin(t) * half * 0.85); ctx.lineTo(Math.cos(t) * half * 0.85, Math.sin(t) * half * 0.85); } });
      circle(ctx, 0, 0, 10, a);
      break;
    default:
      circle(ctx, 0, 0, half * 0.8, c);
      circle(ctx, -half * 0.25, -half * 0.25, half * 0.25, a);
  }

  // A count shift adds small companions around the object on the twin.
  if (object.extra) {
    for (let i = 0; i < object.extra; i += 1) {
      const x = (i - (object.extra - 1) / 2) * half * 0.85;
      circle(ctx, x, -half * 1.12, half * 0.2, '#f4c95d');
      circle(ctx, x - 3, -half * 1.18, half * 0.07, '#fff3c4');
    }
  }
  ctx.restore();
}

/**
 * Paint one framed twin. side 0 is the catalogue original, side 1 carries
 * the shifts. Objects paint back-to-front in catalogue order.
 */
export function paintPanel(ctx, scene, side, frame) {
  ctx.save();
  ctx.translate(frame.x, frame.y);
  ctx.beginPath();
  ctx.roundRect(0, 0, frame.width, frame.height, 14);
  ctx.clip();
  paintBackdrop(ctx, scene, frame.width, frame.height);
  const shiftByIndex = new Map(scene.shifts.map((shift) => [shift.index, shift]));
  scene.objects.forEach((object, index) => {
    const shown = side === 1 ? shiftedObject(object, shiftByIndex.get(index)) : object;
    if (shown) paintObject(ctx, shown);
  });
  // Inner shadow so the painting sits inside its frame.
  const shadeGrad = ctx.createLinearGradient(0, 0, 0, frame.height);
  shadeGrad.addColorStop(0, 'rgba(0,0,0,0.20)');
  shadeGrad.addColorStop(0.12, 'rgba(0,0,0,0)');
  shadeGrad.addColorStop(0.9, 'rgba(0,0,0,0)');
  shadeGrad.addColorStop(1, 'rgba(0,0,0,0.24)');
  ctx.fillStyle = shadeGrad;
  ctx.fillRect(0, 0, frame.width, frame.height);
  ctx.restore();

  // Brass frame with a darker inner lip.
  ctx.beginPath();
  ctx.roundRect(frame.x - 5, frame.y - 5, frame.width + 10, frame.height + 10, 18);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(frame.x + 2, frame.y + 2, frame.width - 4, frame.height - 4, 12);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();
}
