// Master scene compositor: dispatches chamber painters, draws diegetic hotspot
// affordances, walk ripples, discovery sparks, storm weather & paper grain.

import { CANVAS_WIDTH, SCENE_HEIGHT } from './state.js';
import { getRoom } from './rooms.js';
import { createSeededRandom } from './random.js';
import {
  drawRadialGlow,
  drawWatercolorGrainPass,
  fillCircle,
  fillEllipse,
  fillPoly,
  fillRoundRect,
} from './brush.js';
import { drawMaren, drawOldHalvor } from './characters.js';
import { paintPierScene } from './scene-pier.js';
import { paintParlorScene } from './scene-parlor.js';
import { paintBelfryScene } from './scene-belfry.js';
import { paintVaultScene } from './scene-vault.js';

let cachedSeed = null;
let cachedAtmo = null;

function getAtmo(seed) {
  if (cachedSeed === seed && cachedAtmo) return cachedAtmo;
  const rng = createSeededRandom(seed * 31 + 17);
  cachedSeed = seed;
  cachedAtmo = {
    rain: Array.from({ length: 96 }, () => ({ x: rng.range(0, CANVAS_WIDTH), y: rng.range(0, SCENE_HEIGHT), len: rng.range(16, 38), speed: rng.range(430, 620) })),
    stars: Array.from({ length: 48 }, () => ({ x: rng.range(16, CANVAS_WIDTH - 16), y: rng.range(14, 195), r: rng.range(0.8, 2.0), phase: rng.range(0, Math.PI * 2) })),
    motes: Array.from({ length: 40 }, () => ({ x: rng.range(72, CANVAS_WIDTH - 72), y: rng.range(60, SCENE_HEIGHT - 60), r: rng.range(1.2, 3.0), speed: rng.range(6, 18), phase: rng.range(0, Math.PI * 2) })),
  };
  return cachedAtmo;
}

export function renderScene(ctx, state) {
  const atmo = getAtmo(state.seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  ctx.clip();

  if (state.room === 'pier') paintPierScene(ctx, state, atmo);
  else if (state.room === 'parlor') paintParlorScene(ctx, state);
  else if (state.room === 'belfry') paintBelfryScene(ctx, state);
  else paintVaultScene(ctx, state);

  drawHotspotAffordances(ctx, state);
  if (state.walkMarker && state.walkMarker.life > 0) {
    const p = 1 - state.walkMarker.life;
    fillEllipse(ctx, state.walkMarker.x, state.walkMarker.y, 10 + p * 26, 3.5 + p * 8, null, `rgba(248,212,126,${state.walkMarker.life * 0.72})`, 1.8);
  }
  drawOldHalvor(ctx, state);
  drawMaren(ctx, state);
  for (const sp of state.sparks) {
    fillCircle(ctx, sp.x, sp.y, sp.r * sp.life, `rgba(${sp.rgb},${Math.max(0, sp.life)})`);
  }
  drawForegroundAtmosphere(ctx, state, atmo);
  drawWatercolorGrainPass(ctx, CANVAS_WIDTH, SCENE_HEIGHT, state.seed, 0.08);

  if (state.transitionAlpha > 0.005) {
    ctx.fillStyle = `rgba(6,11,17,${Math.min(1, state.transitionAlpha)})`;
    ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  }
  ctx.restore();
}

function drawHotspotAffordances(ctx, state) {
  if (state.activePuzzle || state.journalOpen || state.mode !== 'play') return;
  const t = state.time;

  for (const h of getRoom(state.room).hotspots) {
    const hov = state.cursor.hotspotId === h.id;
    const pulse = 0.55 + 0.45 * Math.sin(t * 3.1 + h.glint.x * 0.02);
    const { x: gx, y: gy } = h.glint;
    const r = hov ? 12 : 6.5 + pulse * 1.8;

    drawRadialGlow(ctx, gx, gy, 1, r * 2.6, [
      [0, hov ? 'rgba(255,242,174,0.96)' : `rgba(248,210,124,${0.42 + pulse * 0.24})`],
      [1, 'rgba(246,196,98,0)'],
    ]);
    fillPoly(
      ctx,
      [[gx, gy - r], [gx + r * 0.24, gy - r * 0.24], [gx + r, gy], [gx + r * 0.24, gy + r * 0.24], [gx, gy + r], [gx - r * 0.24, gy + r * 0.24], [gx - r, gy], [gx - r * 0.24, gy - r * 0.24]],
      hov ? '#fff9dc' : `rgba(255,232,160,${0.68 + pulse * 0.28})`
    );

    if (hov || state.showHotspotHints) {
      const { x, y, w, h: hh } = h.rect;
      const len = 18;
      ctx.save();
      ctx.strokeStyle = hov ? 'rgba(255,228,140,0.92)' : 'rgba(232,194,112,0.54)';
      ctx.lineWidth = hov ? 2.4 : 1.6;
      for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + hh, 1, -1], [x + w, y + hh, -1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * len, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * len);
        ctx.stroke();
      }
      if (state.showHotspotHints && !hov) {
        ctx.font = '600 13px Georgia, serif';
        const tw = ctx.measureText(h.name).width;
        const bx = Math.max(16, Math.min(CANVAS_WIDTH - tw - 32, x + w * 0.5 - tw * 0.5 - 10));
        const by = Math.max(58, y - 28);
        fillRoundRect(ctx, bx, by, tw + 20, 24, 6, 'rgba(11,19,28,0.92)', '#d4a34f', 1.2);
        ctx.fillStyle = '#f6e8c6';
        ctx.fillText(h.name, bx + 10, by + 16);
      }
      ctx.restore();
    }
  }
}

function drawForegroundAtmosphere(ctx, state, atmo) {
  const t = state.time;
  if (state.room === 'pier' || state.room === 'belfry') {
    ctx.strokeStyle = state.room === 'pier' ? 'rgba(186,222,236,0.24)' : 'rgba(186,222,236,0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const d of atmo.rain) {
      const dx = (d.x - t * d.speed * 0.24) % CANVAS_WIDTH;
      const rx = dx < 0 ? dx + CANVAS_WIDTH : dx;
      const ry = (d.y + t * d.speed) % SCENE_HEIGHT;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - d.len * 0.24, ry + d.len);
    }
    ctx.stroke();
  } else {
    for (const m of atmo.motes) {
      const mx = m.x + Math.sin(t * 0.6 + m.phase) * 18;
      const my = (((m.y - t * m.speed) % (SCENE_HEIGHT - 80)) + (SCENE_HEIGHT - 80)) % (SCENE_HEIGHT - 80) + 40;
      const a = 0.28 + 0.24 * Math.sin(t * 2 + m.phase);
      fillCircle(ctx, mx, my, m.r, state.room === 'parlor' ? `rgba(255,218,138,${a})` : `rgba(122,246,222,${a})`);
    }
  }
  const vig = ctx.createRadialGradient(CANVAS_WIDTH * 0.5, SCENE_HEIGHT * 0.46, SCENE_HEIGHT * 0.34, CANVAS_WIDTH * 0.5, SCENE_HEIGHT * 0.5, CANVAS_WIDTH * 0.68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(3,8,14,0.44)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
}
