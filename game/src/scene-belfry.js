// Chamber III: Lantern Belfry — panoramic storm cupola, Hesper Shoal surf,
// Three Suspended Salt Bells, catadioptric Fresnel Lantern Drum, and spyglass.

import { CANVAS_WIDTH, SCENE_HEIGHT } from './state.js';
import {
  drawRadialGlow,
  drawSculptedBell,
  drawStormCloud,
  fillCircle,
  fillPoly,
  fillRect,
  fillRoundRect,
  linGrad,
  strokeLines,
} from './brush.js';

export function paintBelfryScene(ctx, state) {
  const t = state.time;
  const lit = state.flags.beaconLit;
  const warm = lit ? Math.min(1, state.flags.beaconWarmup || 1) : 0;

  fillRect(ctx, 0, 0, CANVAS_WIDTH, 452, linGrad(ctx, 0, 0, 0, 448, [[0, lit ? '#1c3448' : '#0a1826'], [0.5, lit ? '#365a6c' : '#18374d'], [1, '#264d60']]));
  drawRadialGlow(ctx, 210, 118, 12, 180, [[0, 'rgba(176,224,236,0.28)'], [1, 'rgba(20,48,68,0)']]);
  drawStormCloud(ctx, 240, 124, 1.0, '#1e4054', '#0d2030', 'rgba(178,222,234,0.20)');
  drawStormCloud(ctx, 986, 148, 1.12, '#1f4156', '#0e2232', 'rgba(164,210,224,0.16)');

  fillRect(ctx, 0, 326, CANVAS_WIDTH, 126, linGrad(ctx, 0, 326, 0, 452, [[0, '#132d3f'], [1, '#091926']]));
  for (let i = 0; i < 14; i++) fillRect(ctx, ((i * 145 + t * 20) % 1360) - 80, 340 + (i % 4) * 20, 112, 2.4, 'rgba(154,210,224,0.20)');
  const buoy = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 2.4)), 4);
  drawRadialGlow(ctx, 1084, 342, 1, 24, [[0, `rgba(182,250,228,${0.65 * buoy})`], [1, 'rgba(182,250,228,0)']]);
  fillCircle(ctx, 1084, 342, 4, `rgba(218,255,242,${buoy})`);

  if (lit) {
    const a = Math.sin(t * 1.05) * 0.24;
    ctx.save();
    ctx.translate(690, 220);
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.rotate(a * dir);
      fillPoly(ctx, [[0, -34], [dir * 680, -186], [dir * 680, 148], [0, 34]], linGrad(ctx, 0, 0, dir * 680, 0, [[0, `rgba(255,244,174,${0.86 * warm})`], [0.45, `rgba(255,198,82,${0.34 * warm})`], [1, 'rgba(255,170,50,0)']]));
      ctx.restore();
    }
    ctx.restore();
  }

  strokeLines(ctx, [150, 390, 960, 1160].map((gx) => [gx, 46, gx - 42, 412]), 'rgba(182,226,238,0.08)', 14);
  strokeLines(ctx, [62, 242, 540, 840, 1094, 1230].map((mx) => [mx, 0, mx, 448]), '#18232e', 10);
  strokeLines(ctx, [62, 242, 540, 840, 1094, 1230].map((mx) => [mx + 4, 48, mx + 4, 412]), 'rgba(148,192,206,0.14)', 1.6);

  fillRect(ctx, 0, 0, CANVAS_WIDTH, 48, '#141e28');
  fillRect(ctx, 0, 410, CANVAS_WIDTH, 44, '#141e28');
  fillRect(ctx, 0, 408, CANVAS_WIDTH, 3, '#a87d38');

  fillRect(ctx, 0, 448, CANVAS_WIDTH, SCENE_HEIGHT - 448, linGrad(ctx, 0, 448, 0, SCENE_HEIGHT, [[0, lit ? '#414946' : '#2e3c48'], [1, '#121922']]));
  strokeLines(ctx, Array.from({ length: 20 }, (_, i) => [40 + i * 64, 452, 2 + i * 64, SCENE_HEIGHT]), 'rgba(136,174,190,0.18)', 1.5);

  ctx.save();
  ctx.translate(158, 452);
  fillRoundRect(ctx, -64, -138, 128, 138, [14, 14, 0, 0], '#121920', '#c49444', 3.6);
  fillRect(ctx, -58, -132, 116, 128, linGrad(ctx, 0, -6, 0, -118, [[0, 'rgba(248,178,84,0.56)'], [1, 'rgba(248,178,84,0)']]));
  ctx.restore();

  fillRect(ctx, 268, 120, 276, 18, '#4c3420', '#c89b49', 1.6);
  for (const [id, x, s] of [['ebb', 320, 0.78], ['slack', 406, 0.68], ['flood', 492, 0.60]]) {
    const ring = state.puzzles.bells.ringTimers[id] || 0;
    drawSculptedBell(ctx, x, 138, s, Math.sin(t * 14) * ring * 0.24 + Math.sin(t * 1.4 + x) * 0.015, { ring });
  }
  fillRect(ctx, 372, 98, 68, 22, state.flags.bellsSolved ? '#7c5d28' : '#3a2b18', '#e5b85c', 2);

  drawFresnelDrum(ctx, 690, 452, state, lit);

  ctx.save();
  ctx.translate(1008, 452);
  strokeLines(ctx, [[-36, 0, 0, -142], [34, 0, 0, -142], [-4, 0, 0, -142]], '#3c2b1e', 5);
  ctx.translate(0, -146);
  ctx.rotate(-0.18);
  fillPoly(ctx, [[-48, -6], [58, -13], [58, 13], [-48, 6]], linGrad(ctx, -44, -10, 56, 12, [[0, '#8d6628'], [0.5, '#f5d074'], [1, '#75531f']]));
  fillRect(ctx, -16, -8, 34, 16, '#3b2416');
  ctx.restore();
}

function drawFresnelDrum(ctx, x, y, state, lit) {
  ctx.save();
  ctx.translate(x, y);
  fillPoly(ctx, [[-58, -136], [58, -136], [78, 0], [-78, 0]], linGrad(ctx, -76, -136, 76, 0, [[0, '#3e4c58'], [0.5, '#25313c'], [1, '#121922']]));
  fillRect(ctx, -40, -112, 80, 68, null, '#a87d36', 2);
  fillRect(ctx, -78, -150, 156, 16, '#c89842');
  drawRadialGlow(ctx, 0, -242, 12, lit ? 236 : 140, [[0, lit ? 'rgba(255,248,200,0.96)' : 'rgba(154,218,232,0.34)'], [0.48, lit ? 'rgba(255,198,82,0.48)' : 'rgba(110,174,194,0.12)'], [1, 'rgba(255,170,50,0)']]);

  fillRoundRect(ctx, -84, -336, 168, 188, 18, lit ? 'rgba(255,242,178,0.90)' : 'rgba(104,162,182,0.42)');
  strokeLines(ctx, Array.from({ length: 10 }, (_, i) => [-80, -320 + i * 16, 80, -320 + i * 16]), lit ? '#fff8d4' : '#9ccad8', 2.2);
  fillRect(ctx, -84, -336, 168, 188, null, '#e6b858', 5);
  strokeLines(ctx, [[-42, -336, -42, -148], [0, -336, 0, -148], [42, -336, 42, -148]], '#e6b858', 5);

  if (lit) fillPoly(ctx, [[0, -284], [30, -242], [0, -200], [-30, -242]], '#fffbe0');
  else if (!state.flags.drumUnjammed) { strokeLines(ctx, [[-26, -258, 28, -228]], '#b45128', 8); fillCircle(ctx, 0, -243, 10, '#e07a42'); }
  else fillCircle(ctx, 0, -242, 24, null, '#f5d072', 3.2);

  ctx.fillStyle = linGrad(ctx, -82, -396, 82, -336, [[0, '#4f7a72'], [0.55, '#a87d36'], [1, '#583e16']]);
  ctx.beginPath();
  ctx.arc(0, -336, 82, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
