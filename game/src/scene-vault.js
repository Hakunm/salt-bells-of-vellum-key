// Chamber IV: Sunken Tide Vault — bioluminescent limestone catacomb, dancing
// emerald water caustics, sculpted bas-relief stele of Elspeth Kestrel, radiant
// faceted Sea-Glass Prism shrine, reflection pool, and brass sluice wheel.

import { CANVAS_WIDTH, SCENE_HEIGHT } from './state.js';
import {
  drawLightShaft,
  drawRadialGlow,
  drawStoneCourses,
  fillCircle,
  fillEllipse,
  fillPoly,
  fillRect,
  fillRoundRect,
  linGrad,
  strokeLines,
} from './brush.js';

export function paintVaultScene(ctx, state) {
  const t = state.time;
  const drain = state.flags.vaultDrainLevel;
  const pulse = 0.86 + Math.sin(t * 3.4) * 0.14;

  // 1. Subterranean sea-emerald masonry & volumetric shafts
  fillRect(ctx, 0, 0, CANVAS_WIDTH, SCENE_HEIGHT, linGrad(ctx, 0, 0, 0, SCENE_HEIGHT, [[0, '#061217'], [0.45, '#102931'], [1, '#08181f']]));
  drawStoneCourses(ctx, 0, 48, CANVAS_WIDTH, 412, 28, 72, [22, 52, 60], state.seed * 23 + 7, 0, 0.34);
  drawLightShaft(ctx, 160, 0, 96, 190, 460, 170, 'rgba(255,208,122,0.16)', 'rgba(255,198,108,0)');
  drawLightShaft(ctx, 658, 10, 140, 658, 460, 260, 'rgba(92,224,206,0.13)', 'rgba(92,224,206,0)');

  for (const ax of [220, 658, 1080]) {
    ctx.strokeStyle = '#183a42';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(ax, 294, 224, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(116,228,214,0.28)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(ax, 294, 212, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  for (const cx of [14, 424, 872, 1226]) {
    fillRect(ctx, cx, 54, 48, 404, linGrad(ctx, cx, 0, cx + 48, 0, [[0, '#0e2228'], [0.45, '#25525b'], [0.85, '#183840'], [1, '#0b1a1f']]));
    fillRect(ctx, cx - 8, 280, 64, 16, '#32666e');
    fillRect(ctx, cx - 8, 280, 64, 2.5, 'rgba(132,238,222,0.20)');
  }

  ctx.strokeStyle = 'rgba(96,240,220,0.26)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const kx = 252 + i * 162;
    const sw = Math.sin(t * 1.4 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(kx, 64);
    ctx.quadraticCurveTo(kx + 18 + sw, 152, kx - 6 + sw * 0.6, 236);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    fillEllipse(ctx, 180 + i * 132 + Math.sin(t * 1.6 + i) * 14, 112 + (i % 3) * 44, 34, 8, null, 'rgba(110,244,226,0.14)', 1.5, Math.sin(i) * 0.2);
  }

  // Wet catacomb floor & shallow emerald reflection pool
  fillRect(ctx, 0, 452, CANVAS_WIDTH, SCENE_HEIGHT - 452, linGrad(ctx, 0, 452, 0, SCENE_HEIGHT, [[0, '#1c3c44'], [0.42, '#112a32'], [1, '#08151a']]));
  fillEllipse(ctx, 658, 484, 210, 24, 'rgba(12,52,58,0.72)', 'rgba(116,238,220,0.28)', 1.6);

  if (!state.flags.prismTaken) {
    drawRadialGlow(ctx, 658, 484, 8, 148, [[0, `rgba(255,230,142,${0.42 * pulse})`], [0.45, `rgba(98,236,216,${0.22 * pulse})`], [1, 'rgba(84,212,198,0)']], 0.22);
    for (let i = 0; i < 5; i++) {
      const rw = 44 - i * 6;
      fillRect(ctx, 658 + Math.sin(t * 2.8 + i) * 5 - rw * 0.5, 470 + i * 5.5, rw, 2.2, `rgba(255,242,186,${(0.42 - i * 0.06) * pulse})`);
    }
  }

  // 2. Iron Wall Ladder
  ctx.save();
  ctx.translate(156, 106);
  drawRadialGlow(ctx, 0, 38, 10, 148, [[0, 'rgba(255,206,114,0.64)'], [1, 'rgba(255,180,82,0)']]);
  strokeLines(ctx, [[-28, 0, -28, 366], [28, 0, 28, 366]], '#7e9098', 6);
  strokeLines(ctx, Array.from({ length: 11 }, (_, i) => [-28, 24 + i * 32, 28, 24 + i * 32]), '#7e9098', 4);
  ctx.restore();

  drawVaultReliefStele(ctx, 384, 268, t);
  drawReliquaryShrine(ctx, 658, 462, state, t, pulse);

  if (drain > 0.02) {
    const wy0 = 334 + (1 - drain) * 140;
    fillRect(ctx, 468, wy0, 396, Math.max(0, 486 - wy0), linGrad(ctx, 0, wy0, 0, 505, [[0, `rgba(42,148,144,${0.68 * drain})`], [1, `rgba(9,44,52,${0.90 * drain})`]]));
    ctx.strokeStyle = `rgba(156,250,234,${0.72 * drain})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let wx = 468; wx <= 864; wx += 14) {
      const wy = wy0 + Math.sin(t * 3 + wx * 0.04) * 3;
      wx === 468 ? ctx.moveTo(wx, wy) : ctx.lineTo(wx, wy);
    }
    ctx.stroke();
  }

  drawSluiceWheelAssembly(ctx, 1004, 348, state.flags.vaultDrained);
}

function drawVaultReliefStele(ctx, cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy);
  fillRoundRect(ctx, -112, -106, 232, 222, [56, 56, 10, 10], 'rgba(4,12,16,0.56)');
  fillRoundRect(ctx, -114, -110, 228, 218, [56, 56, 10, 10], linGrad(ctx, -114, -112, 114, 112, [[0, '#325a62'], [0.5, '#1d3c44'], [1, '#10242a']]), '#6cc6ba', 2.8);
  fillRoundRect(ctx, -102, -98, 204, 194, [46, 46, 6, 6], null, 'rgba(10,26,32,0.72)', 2);

  strokeLines(ctx, [[-76, -66, 76, -66]], '#7ed4c8', 1.8);
  for (const bx of [-44, 0, 44]) {
    ctx.fillStyle = '#92ded2';
    ctx.beginPath();
    ctx.moveTo(bx - 5, -66);
    ctx.quadraticCurveTo(bx - 8, -55, bx - 13, -46);
    ctx.lineTo(bx + 13, -46);
    ctx.quadraticCurveTo(bx + 8, -55, bx + 5, -66);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = linGrad(ctx, -74, -34, -16, 58, [[0, '#9ce4d8'], [0.55, '#68afa6'], [1, '#39706e']]);
  ctx.beginPath();
  ctx.moveTo(-46, -34);
  ctx.bezierCurveTo(-60, -34, -66, -18, -64, -2);
  ctx.bezierCurveTo(-72, 20, -76, 40, -78, 58);
  ctx.lineTo(-16, 58);
  ctx.bezierCurveTo(-20, 32, -22, 8, -26, -8);
  ctx.bezierCurveTo(-28, -24, -34, -34, -46, -34);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#254c54';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-44, -28);
  ctx.quadraticCurveTo(-56, -16, -50, 2);
  ctx.moveTo(-42, -26);
  ctx.quadraticCurveTo(-34, -22, -33, -15);
  ctx.lineTo(-30, -12);
  ctx.lineTo(-34, -10);
  for (const [x1, x2] of [[-56, -64], [-44, -48], [-32, -30]]) {
    ctx.moveTo(x1, 0);
    ctx.quadraticCurveTo((x1 + x2) * 0.5, 28, x2, 55);
  }
  ctx.stroke();

  ctx.fillStyle = '#8ad6ca';
  ctx.beginPath();
  ctx.moveTo(-30, -2);
  ctx.quadraticCurveTo(-8, -6, 12, -4);
  ctx.lineTo(14, 4);
  ctx.quadraticCurveTo(-8, 12, -28, 14);
  ctx.closePath();
  ctx.fill();

  const sh = 0.8 + Math.sin(t * 2.5) * 0.18;
  strokeLines(ctx, Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return [42 + Math.cos(a) * 23, 2 + Math.sin(a) * 23, 42 + Math.cos(a) * 40, 2 + Math.sin(a) * 40];
  }), `rgba(252,220,128,${0.46 * sh})`, 1.6);
  fillPoly(ctx, [[42, -28], [64, 2], [42, 34], [20, 2]], linGrad(ctx, 20, -28, 64, 34, [[0, '#fff7cc'], [0.55, '#f2c764'], [1, '#a87828']]), '#fff5d0', 1.4);

  ctx.strokeStyle = '#6ec6ba';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let wx = -88; wx <= 88; wx += 14) wx === -88 ? ctx.moveTo(wx, 68 + Math.sin(wx * 0.15) * 3.8) : ctx.lineTo(wx, 68 + Math.sin(wx * 0.15) * 3.8);
  ctx.stroke();
  ctx.fillStyle = '#b4ede2';
  ctx.font = '700 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('E · K   ·   VELLUM KEY', 0, 88);
  ctx.textAlign = 'left';

  for (const [bx, by, br] of [[-96, 84, 6], [-86, 91, 4.5], [94, 82, 6], [84, 90, 4.2]]) {
    fillCircle(ctx, bx, by, br, '#4e888a');
    fillCircle(ctx, bx - 1, by - 1, br * 0.38, 'rgba(130,250,232,0.55)');
  }
  ctx.restore();
}

function drawReliquaryShrine(ctx, x, y, state, t, pulse) {
  ctx.save();
  ctx.translate(x, y);
  fillRoundRect(ctx, -94, -232, 188, 232, [94, 94, 4, 4], linGrad(ctx, 0, -236, 0, 0, [[0, '#0a1e24'], [1, '#1a3e46']]), '#58a3a0', 5);
  fillRoundRect(ctx, -84, -222, 168, 218, [84, 84, 4, 4], null, '#d9ac52', 1.8);
  fillRect(ctx, -74, -20, 148, 20, '#244a50');
  fillRect(ctx, -58, -40, 116, 20, '#315f66');
  fillRect(ctx, -40, -122, 80, 82, linGrad(ctx, -42, -124, 42, -40, [[0, '#50858a'], [0.5, '#3b6a70'], [1, '#23444a']]));
  strokeLines(ctx, [-24, -8, 8, 24].map((fx) => [fx, -114, fx, -44]), 'rgba(10,26,32,0.52)', 2);
  fillRect(ctx, -48, -132, 96, 13, '#5e969a');
  ctx.strokeStyle = '#f2c868';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-22, -132);
  ctx.quadraticCurveTo(-24, -148, -14, -154);
  ctx.moveTo(22, -132);
  ctx.quadraticCurveTo(24, -148, 14, -154);
  ctx.stroke();

  if (!state.flags.prismTaken) {
    const hy = Math.sin(t * 2.8) * 3;
    drawRadialGlow(ctx, 0, -170 + hy, 6, 168, [[0, `rgba(255,250,196,${0.98 * pulse})`], [0.34, `rgba(116,242,218,${0.52 * pulse})`], [0.72, `rgba(62,186,178,${0.16 * pulse})`], [1, 'rgba(84,212,198,0)']]);
    fillPoly(ctx, [[0, -216 + hy], [31, -170 + hy], [0, -132 + hy], [-31, -170 + hy]], linGrad(ctx, -28, -214, 30, -130, [[0, '#ffffe6'], [0.42, '#a8f8e8'], [0.76, '#f6cc68'], [1, '#d89836']]), 'rgba(255,255,255,0.9)', 1.8);
    fillPoly(ctx, [[0, -216 + hy], [11, -170 + hy], [-31, -170 + hy]], 'rgba(255,255,255,0.42)');
    strokeLines(ctx, [[0, -216 + hy, 11, -170 + hy], [11, -170 + hy, 0, -132 + hy], [-31, -170 + hy, 31, -170 + hy]], 'rgba(255,255,255,0.88)', 1.6);
  }
  ctx.restore();
}

function drawSluiceWheelAssembly(ctx, x, y, drained) {
  ctx.save();
  ctx.translate(x, y);
  fillRect(ctx, 34, -120, 34, 232, linGrad(ctx, 34, 0, 68, 0, [[0, '#182b30'], [0.45, '#345860'], [1, '#142328']]));
  fillRect(ctx, -16, -24, 90, 48, '#2d4d54', '#7ea0a4', 2);
  fillCircle(ctx, 52, -46, 13.5, '#efe0bc', '#d4a34f', 3);
  strokeLines(ctx, [[52, -46, 52 + (drained ? -7 : 7), -53]], '#a83420', 2);

  ctx.rotate(drained ? Math.PI * 1.35 : 0);
  fillCircle(ctx, 4, 4, 56, null, 'rgba(4,12,16,0.58)', 12);
  fillCircle(ctx, 0, 0, 56, null, linGrad(ctx, -56, -56, 56, 56, [[0, '#ffe28e'], [0.5, '#d49e44'], [1, '#7a551c']]), 10);
  strokeLines(ctx, Array.from({ length: 6 }, (_, i) => [0, 0, Math.cos((i * Math.PI) / 3) * 56, Math.sin((i * Math.PI) / 3) * 56]), '#c4923e', 6);
  fillCircle(ctx, 0, 0, 14, '#f5d074', '#6c4a18', 2);
  ctx.restore();
}
