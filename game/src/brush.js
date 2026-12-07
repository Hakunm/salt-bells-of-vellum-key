// Procedural painterly brush, canvas geometry helpers, watercolor linen grain,
// chiaroscuro lighting, and maritime brass craft utilities (zero external assets).

import { createSeededRandom } from './random.js';

let cachedGrain = null;

export function linGrad(ctx, x1, y1, x2, y2, stops) {
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

export function fillRect(ctx, x, y, w, h, fill, stroke = null, lw = 1.5) {
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); }
}

export function fillCircle(ctx, x, y, r, fill, stroke = null, lw = 1.5) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function fillEllipse(ctx, x, y, rx, ry, fill, stroke = null, lw = 1.5, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function fillRoundRect(ctx, x, y, w, h, r, fill, stroke = null, lw = 1.5) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function fillPoly(ctx, pts, fill, stroke = null, lw = 1.5) {
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function strokeLines(ctx, segs, color, lw = 1.5) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of segs) { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
  ctx.stroke();
}

export function getPaperGrainPattern(ctx, seed = 7) {
  if (cachedGrain) return cachedGrain;
  const size = 128;
  const off = document.createElement('canvas');
  off.width = off.height = size;
  const g = off.getContext('2d');
  const rng = createSeededRandom(seed * 97 + 13);

  fillRect(g, 0, 0, size, size, 'rgb(128,128,128)');
  for (let y = 0; y < size; y += 2) {
    const t = 122 + Math.floor(rng.range(0, 14));
    fillRect(g, 0, y, size, 1, `rgba(${t},${t - 2},${t - 5},0.35)`);
  }
  for (let x = 0; x < size; x += 3) {
    const t = 120 + Math.floor(rng.range(0, 16));
    fillRect(g, x, 0, 1, size, `rgba(${t - 3},${t},${t + 2},0.24)`);
  }
  for (let i = 0; i < 620; i++) {
    const r = rng.range(0.6, 2.2);
    fillRect(g, rng.range(0, size), rng.range(0, size), r, r, rng.next() > 0.5 ? 'rgba(246,238,218,0.16)' : 'rgba(18,26,34,0.18)');
  }
  cachedGrain = ctx.createPattern(off, 'repeat');
  return cachedGrain;
}

export function drawRadialGlow(ctx, x, y, rInner, rOuter, stops, scaleY = 1) {
  ctx.save();
  ctx.translate(x, y);
  if (scaleY !== 1) ctx.scale(1, scaleY);
  const grad = ctx.createRadialGradient(0, 0, rInner, 0, 0, rOuter);
  for (const [pos, col] of stops) grad.addColorStop(pos, col);
  fillCircle(ctx, 0, 0, rOuter, grad);
  ctx.restore();
}

export function drawLightShaft(ctx, x1, y1, w1, x2, y2, w2, topColor, bottomColor) {
  fillPoly(
    ctx,
    [[x1 - w1 * 0.5, y1], [x1 + w1 * 0.5, y1], [x2 + w2 * 0.5, y2], [x2 - w2 * 0.5, y2]],
    linGrad(ctx, x1, y1, x2, y2, [[0, topColor], [1, bottomColor]])
  );
}

// Unified seamless painterly storm cloud silhouette
export function drawStormCloud(ctx, cx, cy, scale, topCol, bottomCol, rimCol) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const trace = (dy) => {
    ctx.beginPath();
    ctx.moveTo(-170, 22 + dy);
    ctx.bezierCurveTo(-182, 4 + dy, -148, -12 + dy, -112, -8 + dy);
    ctx.bezierCurveTo(-96, -34 + dy, -52, -40 + dy, -22, -24 + dy);
    ctx.bezierCurveTo(6, -54 + dy, 66, -48 + dy, 92, -16 + dy);
    ctx.bezierCurveTo(126, -24 + dy, 168, -6 + dy, 174, 18 + dy);
    ctx.bezierCurveTo(130, 32 + dy, -122, 34 + dy, -170, 22 + dy);
    ctx.closePath();
  };
  if (rimCol) { trace(-3.5); ctx.fillStyle = rimCol; ctx.fill(); }
  trace(0);
  ctx.fillStyle = linGrad(ctx, 0, -48, 0, 30, [[0, topCol], [1, bottomCol]]);
  ctx.fill();
  ctx.restore();
}

export function drawStoneCourses(ctx, x, y, w, h, rowH, colW, baseRgb, rngSeed, slant = 0, mossAlpha = 0) {
  const rng = createSeededRandom(rngSeed);
  const rows = Math.ceil(h / rowH);
  const cols = Math.ceil(w / colW) + 2;
  const cl = (v) => Math.max(0, Math.min(255, v));

  for (let r = 0; r < rows; r++) {
    const ry = y + r * rowH;
    const left = x + r * slant;
    const off = (r % 2) * (colW * 0.48);
    for (let c = -1; c < cols; c++) {
      const bw = colW * rng.range(0.84, 1.12);
      const bx = left + c * colW + off;
      const cx = Math.max(left, bx);
      const cw = Math.min(x + w, bx + bw) - cx;
      if (cw < 6) continue;
      const d = Math.round(rng.range(-12, 14));
      fillRect(ctx, cx + 1, ry + 1, cw - 2, rowH - 2, `rgb(${cl(baseRgb[0] + d)},${cl(baseRgb[1] + d)},${cl(baseRgb[2] + d + 2)})`);
      fillRect(ctx, cx + 1, ry + 1, cw - 2, 2, 'rgba(218,238,245,0.08)');
      fillRect(ctx, cx + 1, ry + rowH - 3, cw - 2, 2, 'rgba(5,10,16,0.34)');
      if (mossAlpha > 0 && rng.next() < 0.22) {
        fillEllipse(ctx, cx + cw * rng.range(0.25, 0.75), ry + rowH - 2, rng.range(6, 14), rng.range(2, 4), `rgba(68,178,156,${mossAlpha * rng.range(0.45, 1)})`);
      }
    }
    strokeLines(ctx, [[left, ry, x + w, ry]], 'rgba(6,12,18,0.56)', 1.4);
  }
}

export function drawTimberPlanks(ctx, x, y, w, h, plankH, darkCol, midCol, lightCol, seed = 41) {
  const rng = createSeededRandom(seed);
  for (let i = 0; i < Math.ceil(h / plankH); i++) {
    const py = y + i * plankH;
    const ph = Math.min(plankH, y + h - py);
    fillRect(ctx, x, py, w, ph, linGrad(ctx, 0, py, 0, py + ph, [[0, lightCol], [0.26, midCol], [1, darkCol]]));
    ctx.strokeStyle = 'rgba(18,10,5,0.22)';
    ctx.lineWidth = 1;
    for (let s = 0; s < 3; s++) {
      const gy = py + rng.range(3, Math.max(4, ph - 3));
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.quadraticCurveTo(x + w * 0.5, gy + rng.range(-2.2, 2.2), x + w, gy);
      ctx.stroke();
    }
    const j = x + ((i * 257 + 140) % Math.max(120, w - 80));
    strokeLines(ctx, [[x, py, x + w, py], [j, py, j, py + ph]], 'rgba(10,6,4,0.62)', 1.4);
    fillRect(ctx, j - 5, py + 4, 2, 2, 'rgba(16,12,10,0.55)');
    fillRect(ctx, j + 4, py + ph - 6, 2, 2, 'rgba(16,12,10,0.55)');
  }
}

export function drawSculptedBell(ctx, x, y, scale, sway, opts = {}) {
  const { hovered = false, label = '', glyph = '', ring = 0, hasClapper = true } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.scale(scale, scale);

  fillRoundRect(ctx, -20, 0, 40, 15, 4, linGrad(ctx, -20, 0, 20, 15, [[0, '#3e4852'], [0.5, '#1e262e'], [1, '#4c5761']]));
  fillCircle(ctx, -12, 7.5, 2.2, '#d4a652');
  fillCircle(ctx, 12, 7.5, 2.2, '#d4a652');
  fillEllipse(ctx, 0, 118, 46, 11, '#18110a');

  const g = linGrad(ctx, -48, 22, 52, 116, [
    [0, hovered ? '#558e83' : '#35615c'],
    [0.24, hovered ? '#88a36f' : '#657a55'],
    [0.54, hovered ? '#f4cd74' : '#d2a14b'],
    [0.78, hovered ? '#fff0b2' : '#ebc268'],
    [1, '#4e3616'],
  ]);
  ctx.beginPath();
  ctx.moveTo(-18, 14);
  ctx.bezierCurveTo(-24, 52, -32, 86, -50, 116);
  ctx.quadraticCurveTo(0, 132, 50, 116);
  ctx.bezierCurveTo(32, 86, 24, 52, 18, 14);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = ring > 0.05 || hovered ? '#fff0b2' : '#c99842';
  ctx.lineWidth = hovered ? 2.6 : 1.7;
  ctx.stroke();

  ctx.strokeStyle = hovered ? 'rgba(255,250,224,0.92)' : 'rgba(255,236,174,0.65)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(11, 20);
  ctx.bezierCurveTo(17, 54, 24, 84, 38, 112);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(42,26,10,0.55)';
  ctx.lineWidth = 1.6;
  for (const [by, bw] of [[34, 21], [74, 34], [108, 46]]) {
    ctx.beginPath();
    ctx.moveTo(-bw, by);
    ctx.quadraticCurveTo(0, by + 6, bw, by);
    ctx.stroke();
  }
  if (glyph) {
    fillCircle(ctx, 0, 56, 13, 'rgba(32,22,10,0.70)', '#f2cc72', 1.4);
    ctx.fillStyle = '#ffeab0';
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(glyph, 0, 61);
  }
  if (label) {
    ctx.fillStyle = '#1f150b';
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, 96);
    ctx.textAlign = 'left';
  }
  if (hasClapper) {
    const cg = ctx.createRadialGradient(-3, 121, 1, 0, 124, 11);
    cg.addColorStop(0, '#fff4c8');
    cg.addColorStop(0.55, '#e6b34e');
    cg.addColorStop(1, '#664517');
    fillCircle(ctx, 0, 124, 10.5, cg);
  }
  ctx.restore();
}

export function drawBrassPanel(ctx, x, y, w, h, radius = 10, fillStyle = 'rgba(11,19,28,0.93)', bright = false) {
  fillRoundRect(ctx, x + 2, y + 4, w, h, radius, 'rgba(3,7,12,0.52)');
  const border = linGrad(ctx, x, y, x + w, y + h, [[0, bright ? '#ffea9e' : '#e6be68'], [0.5, '#a67b32'], [1, bright ? '#f7d176' : '#d6a84f']]);
  fillRoundRect(ctx, x, y, w, h, radius, fillStyle, border, bright ? 2.4 : 1.9);
  fillRoundRect(ctx, x + 4, y + 4, w - 8, h - 8, Math.max(3, radius - 3), null, 'rgba(232,192,108,0.24)', 1);
  if (w >= 260 && h >= 72) {
    for (const [rx, ry] of [[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]]) fillCircle(ctx, rx, ry, 1.8, '#d9ae58');
  }
}

export function drawFlameCluster(ctx, x, y, t, count = 5, spread = 14, baseH = 26) {
  for (let i = 0; i < count; i++) {
    const ox = (i - (count - 1) * 0.5) * spread;
    const sw = Math.sin(t * 7.4 + i * 1.9) * 5;
    const h = baseH + Math.sin(t * 10.2 + i * 2.3) * (baseH * 0.28);
    const w = spread * 0.72;
    ctx.fillStyle = linGrad(ctx, x + ox, y, x + ox + sw, y - h, [[0, '#ff731c'], [0.55, '#ffb742'], [1, '#fff2b0']]);
    ctx.beginPath();
    ctx.moveTo(x + ox - w, y);
    ctx.quadraticCurveTo(x + ox - w * 0.35, y - h * 0.58, x + ox + sw, y - h);
    ctx.quadraticCurveTo(x + ox + w * 0.55, y - h * 0.48, x + ox + w, y);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawWatercolorGrainPass(ctx, width, height, seed = 7, alpha = 0.08) {
  const pat = getPaperGrainPattern(ctx, seed);
  if (!pat) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'overlay';
  fillRect(ctx, 0, 0, width, height, pat);
  ctx.restore();
}
