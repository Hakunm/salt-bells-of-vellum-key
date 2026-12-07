// Chamber II: Bellhouse Parlor — candlelit mahogany workshop, beveled hearth
// & steaming kettle, grandfather tide-clock, coastal sea chart, emerald lamp,
// inlaid brass vault hatch, and moonlit spiral stairs.

import { CANVAS_WIDTH, SCENE_HEIGHT } from './state.js';
import {
  drawFlameCluster,
  drawLightShaft,
  drawRadialGlow,
  drawStoneCourses,
  drawTimberPlanks,
  fillCircle,
  fillEllipse,
  fillPoly,
  fillRect,
  fillRoundRect,
  linGrad,
  strokeLines,
} from './brush.js';

export function paintParlorScene(ctx, state) {
  const t = state.time;
  const fire = 0.89 + Math.sin(t * 6.6) * 0.09;

  // 1. Grained mahogany wainscot walls & rafters
  fillRect(ctx, 0, 0, CANVAS_WIDTH, 448, linGrad(ctx, 0, 0, 0, 444, [[0, '#16100d'], [0.42, '#2c1f17'], [1, '#442e1f']]));
  for (let wx = 34; wx < CANVAS_WIDTH; wx += 90) {
    fillRect(ctx, wx, 114, 74, 318, 'rgba(20,12,8,0.34)', 'rgba(10,6,4,0.62)', 1.4);
    fillRect(ctx, wx + 2, 116, 70, 314, null, 'rgba(128,86,48,0.22)', 1.4);
  }
  fillRect(ctx, 0, 240, CANVAS_WIDTH, 8, '#563924');
  fillRect(ctx, 0, 240, CANVAS_WIDTH, 2, 'rgba(255,206,134,0.14)');
  fillRect(ctx, 0, 0, CANVAS_WIDTH, 46, '#18110e');
  for (let bx = 112; bx < CANVAS_WIDTH; bx += 256) {
    fillRect(ctx, bx, 0, 30, 92, '#1f1510');
    fillRect(ctx, bx + 26, 0, 3, 92, 'rgba(130,88,52,0.18)');
  }

  // Hanging brass marine barometer & framed sea chart
  fillCircle(ctx, 454, 152, 17, '#c89b49');
  fillCircle(ctx, 454, 152, 13, '#efe1be');
  strokeLines(ctx, [[454, 152, 462, 146]], '#332214', 1.6);
  drawFramedSeaChart(ctx, 686, 108);

  // Bell-founder's wall shelf holding bronze molds & green glass phial
  fillRect(ctx, 236, 192, 176, 10, '#543822');
  fillRect(ctx, 236, 192, 176, 2, 'rgba(255,212,138,0.18)');
  for (let i = 0; i < 3; i++) {
    const bx = 270 + i * 44;
    ctx.fillStyle = linGrad(ctx, bx - 12, 168, bx + 12, 192, [[0, i === 1 ? '#4d8277' : '#d8a64c'], [1, i === 1 ? '#23423d' : '#634318']]);
    ctx.beginPath();
    ctx.arc(bx, 180, 10 - i, Math.PI, Math.PI * 2);
    ctx.lineTo(bx + 12 - i, 192);
    ctx.lineTo(bx - 12 + i, 192);
    ctx.closePath();
    ctx.fill();
  }
  fillRoundRect(ctx, 386, 170, 14, 22, 4, '#2d7a64');
  fillRect(ctx, 390, 165, 6, 6, '#c89a45');

  // Plank floor & hearthlight spill
  drawTimberPlanks(ctx, 0, 442, CANVAS_WIDTH, SCENE_HEIGHT - 442, 22, '#21150d', '#342215', '#4b321f', state.seed + 9);
  drawRadialGlow(ctx, 326, 480, 16, 240, [[0, `rgba(255,174,72,${0.28 * fire})`], [1, 'rgba(255,148,42,0)']], 0.34);

  // 2. Left Arched Storm Door back to Pier
  fillRoundRect(ctx, 56, 206, 120, 238, [60, 60, 2, 2], '#1b2b38');
  fillRoundRect(ctx, 66, 218, 100, 226, [50, 50, 2, 2], linGrad(ctx, 66, 218, 166, 444, [[0, '#4f331d'], [1, '#2a1a0e']]));
  drawRadialGlow(ctx, 116, 282, 4, 46, [[0, 'rgba(136,206,224,0.44)'], [1, 'rgba(136,206,224,0)']]);
  fillCircle(ctx, 116, 282, 20, '#8ac4d2', '#23160d', 3);
  fillCircle(ctx, 146, 354, 7.5, null, '#e8ba5c', 3);

  // 3. Stone Hearth & Steaming Copper Brine-Kettle
  drawRadialGlow(ctx, 324, 384, 18, 250, [[0, `rgba(255,182,78,${0.54 * fire})`], [0.52, `rgba(220,116,38,${0.20 * fire})`], [1, 'rgba(218,112,38,0)']]);
  ctx.save();
  ctx.beginPath();
  ctx.rect(238, 256, 174, 190);
  ctx.clip();
  drawStoneCourses(ctx, 238, 256, 174, 190, 24, 44, [66, 70, 76], state.seed + 31);
  ctx.restore();

  fillRect(ctx, 224, 242, 202, 18, '#624530');
  fillRect(ctx, 224, 242, 202, 2.5, 'rgba(255,220,152,0.24)');
  fillRect(ctx, 256, 224, 6, 18, '#e6b856');
  drawRadialGlow(ctx, 259, 218, 2, 26, [[0, `rgba(255,242,176,${0.85 * fire})`], [1, 'rgba(255,180,72,0)']]);
  fillCircle(ctx, 259, 219, 3.8, '#fff3be');

  fillRoundRect(ctx, 268, 308, 114, 138, [54, 54, 0, 0], '#150d0a', 'rgba(255,168,72,0.35)', 2);
  drawFlameCluster(ctx, 325, 438, t, 6, 13, 28);
  strokeLines(ctx, [[324, 308, 324, 354]], '#1b1d22', 3.2);
  const kg = ctx.createRadialGradient(314, 368, 4, 324, 378, 34);
  kg.addColorStop(0, '#ffcf94');
  kg.addColorStop(0.45, '#be6932');
  kg.addColorStop(1, '#482210');
  fillEllipse(ctx, 324, 380, 31, 24, kg);
  ctx.strokeStyle = '#d98444';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(348, 376);
  ctx.quadraticCurveTo(366, 370, 373, 354);
  ctx.stroke();
  ctx.lineCap = 'butt';
  for (let i = 0; i < 11; i++) {
    const p = (t * 0.42 + i * 0.09) % 1;
    fillCircle(ctx, 374 + Math.sin(p * 7.4 + i) * 11 + p * 16, 348 - p * 108, 5 + p * 17, `rgba(${state.flags.noteSteamed ? '255,232,178' : '236,244,248'},${(1 - p) * 0.44})`);
  }

  drawPendulumTideClock(ctx, 556, 444, t);
  drawFounderWorkbench(ctx, 688, 298, state, fire);
  drawParlorFloorHatch(ctx, 642, 468, state.flags.vaultUnlocked);
  drawBelfryStairAlcove(ctx, 1058, 446);
}

function drawFramedSeaChart(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  fillRect(ctx, 4, 6, 194, 122, 'rgba(6,4,3,0.52)');
  fillRect(ctx, 0, 0, 194, 122, linGrad(ctx, 0, 0, 194, 122, [[0, '#6a4726'], [1, '#3b2412']]));
  fillRect(ctx, 4, 4, 186, 114, null, '#c89b49', 1.6);
  fillRect(ctx, 9, 9, 176, 104, linGrad(ctx, 8, 8, 186, 114, [[0, '#efe1bc'], [1, '#d2bc8e']]));
  strokeLines(ctx, [32, 60, 88, 116, 144, 172].map((gx) => [gx, 10, gx, 112]), 'rgba(108,81,52,0.26)', 0.9);
  ctx.fillStyle = 'rgba(148,118,76,0.34)';
  ctx.beginPath();
  ctx.moveTo(18, 96);
  ctx.quadraticCurveTo(54, 44, 102, 54);
  ctx.quadraticCurveTo(136, 60, 166, 28);
  ctx.lineTo(176, 36);
  ctx.lineTo(176, 106);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#62462a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(18, 96);
  ctx.quadraticCurveTo(54, 44, 102, 54);
  ctx.quadraticCurveTo(136, 60, 166, 28);
  ctx.stroke();
  ctx.strokeStyle = '#9e4326';
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(26, 36);
  ctx.quadraticCurveTo(72, 26, 128, 78);
  ctx.stroke();
  ctx.setLineDash([]);
  fillCircle(ctx, 138, 78, 15, null, '#9e4526', 1.4);
  strokeLines(ctx, [[138, 59, 138, 97], [119, 78, 157, 78]], '#9e4526', 1.4);
  ctx.fillStyle = '#4f351a';
  ctx.font = '700 8px Georgia, serif';
  ctx.fillText('VELLUM KEY', 20, 26);
  ctx.restore();
}

function drawPendulumTideClock(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  fillRect(ctx, -56, -310, 118, 310, 'rgba(8,5,3,0.55)');
  const cg = linGrad(ctx, -52, -330, 56, 0, [[0, '#6a3f22'], [0.5, '#422413'], [1, '#231209']]);
  fillRoundRect(ctx, -52, -304, 104, 304, [14, 14, 2, 2], cg);
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(0, -298, 52, Math.PI, Math.PI * 2);
  ctx.fill();
  fillRect(ctx, -44, -214, 88, 198, null, 'rgba(222,174,92,0.36)', 1.5);
  fillCircle(ctx, 0, -356, 8.5, '#f0c45e');
  ctx.fillStyle = '#143044';
  ctx.beginPath();
  ctx.arc(0, -298, 30, Math.PI, Math.PI * 2);
  ctx.fill();
  fillCircle(ctx, 10, -310, 7.5, '#f5d072');

  fillCircle(ctx, 0, -252, 36, '#f4e7c6', '#d4a046', 4);
  strokeLines(ctx, Array.from({ length: 12 }, (_, h) => {
    const a = (h * Math.PI) / 6;
    return [Math.cos(a) * 26, -252 + Math.sin(a) * 26, Math.cos(a) * 32, -252 + Math.sin(a) * 32];
  }), '#47341e', 1.6);
  strokeLines(ctx, [[0, -252, 14, -270], [0, -252, -18, -242]], '#1b1613', 2.6);
  fillRect(ctx, -30, -200, 60, 162, '#140d09', '#a87a34', 2);

  ctx.save();
  ctx.translate(0, -196);
  ctx.rotate(Math.sin(t * 2.1) * 0.22);
  strokeLines(ctx, [[0, 0, 0, 126]], '#dfb054', 2.6);
  const bg = ctx.createRadialGradient(-4, 126, 2, 0, 130, 15);
  bg.addColorStop(0, '#fff5cc');
  bg.addColorStop(0.6, '#e6b54c');
  bg.addColorStop(1, '#785218');
  fillCircle(ctx, 0, 130, 14, bg);
  ctx.restore();
  strokeLines(ctx, [[-22, -192, 22, -138]], 'rgba(255,244,214,0.14)', 6);
  ctx.restore();
}

function drawFounderWorkbench(ctx, x, y, state, fire) {
  ctx.save();
  ctx.translate(x, y);
  drawRadialGlow(ctx, 134, 48, 8, 185, [[0, `rgba(255,232,144,${0.72 * fire})`], [0.45, 'rgba(92,198,148,0.18)'], [1, 'rgba(232,160,62,0)']]);
  fillRect(ctx, 0, 54, 204, 18, linGrad(ctx, 0, 54, 0, 74, [[0, '#6e4a2d'], [1, '#3e2716']]));
  fillRect(ctx, 14, 72, 16, 76, '#321f12');
  fillRect(ctx, 172, 72, 16, 76, '#321f12');
  fillRect(ctx, 24, 114, 154, 10, '#321f12');
  fillRoundRect(ctx, 42, 92, 18, 22, 4, '#d4a34f');
  fillRect(ctx, 108, 100, 36, 14, '#755032');
  fillRect(ctx, 16, 44, 76, 12, '#efe0b8');
  fillRect(ctx, 20, 47, 68, 6, null, '#6b5134', 1.2);
  fillRect(ctx, 136, 24, 8, 30, '#d4a348');
  fillRect(ctx, 124, 50, 32, 5, '#d4a348');
  fillPoly(ctx, [[114, 26], [164, 26], [152, 8], [126, 8]], linGrad(ctx, 112, 8, 164, 26, [[0, '#44b388'], [0.5, '#1d6b50'], [1, '#124634']]), '#d8aa4e', 1.5);
  if (!state.flags.pinchersTaken) {
    strokeLines(ctx, [[64, 48, 108, 42], [66, 52, 106, 52]], '#b4c4d0', 4);
    fillCircle(ctx, 89, 48, 5, null, '#f5d172', 1.6);
  }
  ctx.restore();
}

function drawParlorFloorHatch(ctx, x, y, unlocked) {
  ctx.save();
  ctx.translate(x, y);
  if (unlocked) {
    drawRadialGlow(ctx, 0, 0, 10, 118, [[0, 'rgba(84,224,212,0.72)'], [1, 'rgba(20,78,82,0)']], 0.36);
    fillRoundRect(ctx, -88, -22, 176, 44, 7, '#0c292e', '#d4a34f', 3.4);
    for (let s = 0; s < 3; s++) fillRect(ctx, -70 + s * 14, -14 + s * 10, 140 - s * 28, 7, '#276064');
  } else {
    fillRoundRect(ctx, -92, -22, 184, 44, 7, '#2e1e13', '#ba8e40', 3.4);
    for (const r of [22, 15, 8.5]) fillEllipse(ctx, 0, 0, r * 1.45, r * 0.68, null, '#f2c768', 2.2);
    fillCircle(ctx, 0, 0, 3.2, '#ffdf88');
  }
  ctx.restore();
}

function drawBelfryStairAlcove(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-92, -356, 208, 356, [104, 104, 0, 0]);
  ctx.clip();
  fillRect(ctx, -96, -360, 216, 364, '#14212c');
  drawLightShaft(ctx, 12, -354, 140, -18, 0, 206, 'rgba(142,208,228,0.36)', 'rgba(142,208,228,0)');
  ctx.restore();
  fillRoundRect(ctx, -92, -356, 208, 356, [104, 104, 0, 0], null, '#5a3d24', 4.5);

  fillRect(ctx, -10, -346, 20, 346, '#1e2730');
  ctx.strokeStyle = '#d4a34f';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  for (let i = 0; i < 11; i++) {
    const sx = Math.sin(i * 0.58) * 66 + 18;
    i === 0 ? ctx.moveTo(sx, -42 - i * 30) : ctx.lineTo(sx, -42 - i * 30);
  }
  ctx.stroke();

  for (let i = 0; i < 11; i++) {
    const sy = -22 - i * 30;
    const sw = Math.sin(i * 0.58) * 66;
    fillRoundRect(ctx, Math.min(0, sw) - 12, sy, Math.abs(sw) + 46, 11.5, 3, i % 2 === 0 ? '#323f4b' : '#26313c');
    fillRect(ctx, Math.min(0, sw) - 10, sy, Math.abs(sw) + 42, 2, 'rgba(182,220,232,0.16)');
    const rx = sw + (sw >= 0 ? 30 : -8);
    strokeLines(ctx, [[rx, sy, rx, sy - 29]], '#a8813a', 1.8);
  }
  ctx.restore();
}
