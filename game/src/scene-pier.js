// Chamber I: Low-Tide Pier — painterly twilight harbor, luminous full moon,
// Hesper Shoal silhouette, dressed stone lighthouse facade, reflective rain-slick
// cobblestones, moored dory, bronze mooring bell, and flickering brazier.

import { CANVAS_WIDTH, SCENE_HEIGHT } from './state.js';
import {
  drawFlameCluster,
  drawLightShaft,
  drawRadialGlow,
  drawSculptedBell,
  drawStoneCourses,
  drawStormCloud,
  fillCircle,
  fillEllipse,
  fillPoly,
  fillRect,
  fillRoundRect,
  linGrad,
  strokeLines,
} from './brush.js';

export function paintPierScene(ctx, state, atmo) {
  const t = state.time;
  const fire = 0.88 + Math.sin(t * 7.2) * 0.09 + Math.sin(t * 13.1) * 0.03;

  // 1. Storm-indigo twilight sky & full luminous moon
  fillRect(ctx, 0, 0, CANVAS_WIDTH, 320, linGrad(ctx, 0, 0, 0, 315, [[0, '#07111e'], [0.34, '#10253a'], [0.68, '#1f4558'], [0.92, '#3a626a'], [1, '#587b7d']]));
  drawRadialGlow(ctx, 206, 78, 12, 224, [[0, 'rgba(244,250,244,0.58)'], [0.30, 'rgba(148,200,208,0.25)'], [0.68, 'rgba(54,98,120,0.08)'], [1, 'rgba(18,38,56,0)']]);
  drawLightShaft(ctx, 206, 86, 44, 118, 324, 185, 'rgba(192,230,236,0.12)', 'rgba(192,230,236,0)');
  drawLightShaft(ctx, 206, 86, 36, 344, 324, 155, 'rgba(176,220,230,0.09)', 'rgba(176,220,230,0)');

  fillCircle(ctx, 206, 78, 22, '#f5faf2');
  fillCircle(ctx, 199, 73, 7, 'rgba(142,174,180,0.28)');
  fillCircle(ctx, 215, 84, 5.2, 'rgba(142,174,180,0.26)');
  for (const s of atmo.stars) fillCircle(ctx, s.x, s.y * 0.86, s.r, `rgba(228,244,248,${0.28 + 0.48 * Math.sin(t * 1.8 + s.phase)})`);

  if (state.flags.beaconLit) {
    ctx.save();
    ctx.translate(1075, 36);
    ctx.rotate(-0.16 + Math.sin(t * 0.9) * 0.24);
    fillPoly(ctx, [[0, -18], [-980, -172], [-980, 126], [0, 18]], linGrad(ctx, 0, 0, -980, 0, [[0, 'rgba(255,234,146,0.68)'], [0.45, 'rgba(255,198,92,0.26)'], [1, 'rgba(255,180,70,0)']]));
    ctx.restore();
  }

  // Seamless painterly storm clouds & gliding gull silhouettes
  drawStormCloud(ctx, 168 + Math.sin(t * 0.12) * 10, 146, 0.92, '#22455a', '#0f2334', 'rgba(194,232,238,0.26)');
  drawStormCloud(ctx, 560 + Math.cos(t * 0.11) * 14, 108, 1.18, '#23475c', '#102436', 'rgba(182,224,234,0.20)');
  drawStormCloud(ctx, 790 + Math.sin(t * 0.14) * 9, 162, 0.88, '#1e3f54', '#0d2030', 'rgba(154,202,216,0.14)');

  ctx.strokeStyle = 'rgba(12,24,36,0.74)';
  ctx.lineWidth = 1.8;
  for (const [gx, gy, s] of [[372, 134, 1.0], [418, 154, 0.72], [682, 118, 0.8]]) {
    const fl = Math.sin(t * 4.2 + gx) * 3.5;
    ctx.beginPath();
    ctx.moveTo(gx - 12 * s, gy + fl);
    ctx.quadraticCurveTo(gx - 5 * s, gy - 6 * s, gx, gy);
    ctx.quadraticCurveTo(gx + 5 * s, gy - 6 * s, gx + 12 * s, gy + fl);
    ctx.stroke();
  }

  // 2. Hesper Shoal craggy headlands, wrecked mast & blinking buoy
  fillPoly(ctx, [[0, 304], [84, 268], [192, 284], [352, 248], [486, 276], [648, 250], [818, 284], [940, 304], [0, 314]], '#1b3a4d');
  fillPoly(ctx, [[0, 306], [132, 264], [276, 284], [430, 244], [590, 290], [754, 270], [940, 302], [940, 336], [0, 336]], '#0e2232');
  strokeLines(ctx, [[418, 262, 432, 224], [416, 238, 438, 242]], '#162d3d', 2.4);

  const buoy = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 2.4)), 4);
  drawRadialGlow(ctx, 434, 254, 1, 26, [[0, `rgba(186,252,228,${0.66 * buoy})`], [1, 'rgba(170,240,220,0)']]);
  fillCircle(ctx, 434, 254, 3.2, `rgba(218,255,242,${buoy})`);
  fillRect(ctx, 0, 276, 920, 50, linGrad(ctx, 0, 276, 0, 326, [[0, 'rgba(130,184,192,0)'], [0.5, 'rgba(130,184,192,0.16)'], [1, 'rgba(130,184,192,0)']]));

  // 3. Rolling harbor water, shimmering moon/amber ribbons & moored dory
  fillRect(ctx, 0, 298, CANVAS_WIDTH, 148, linGrad(ctx, 0, 298, 0, 444, [[0, '#18374a'], [0.45, '#0e2231'], [1, '#07121b']]));
  for (let i = 0; i < 19; i++) {
    const ry = 308 + i * 6.6;
    const wv = Math.sin(t * 1.9 + i * 0.78) * 14;
    ctx.strokeStyle = `rgba(205,236,238,${Math.max(0.03, 0.23 - i * 0.008)})`;
    ctx.lineWidth = 1.6 + (i % 3) * 0.5;
    ctx.beginPath();
    ctx.moveTo(164 + wv - i * 2.2, ry);
    ctx.quadraticCurveTo(212 + wv, ry - 2.2, 260 + wv + i * 2.6, ry);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255,184,86,${Math.max(0.03, (0.28 - i * 0.009) * fire)})`;
    ctx.lineWidth = 1.8 + (i % 2) * 0.7;
    ctx.beginPath();
    ctx.moveTo(760 - wv * 0.7, ry);
    ctx.quadraticCurveTo(845 - wv * 0.4, ry + 2.2, 920 - i * 1.4, ry);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(186,224,232,0.28)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let wx = 0; wx <= 910; wx += 22) {
    const wy = 418 + Math.sin(t * 2.5 + wx * 0.035) * 2.8;
    wx === 0 ? ctx.moveTo(wx, wy) : ctx.lineTo(wx, wy);
  }
  ctx.stroke();

  const bob = Math.sin(t * 1.8) * 3.4;
  ctx.save();
  ctx.translate(92, 372 + bob);
  ctx.rotate(Math.sin(t * 1.5) * 0.032);
  fillEllipse(ctx, 2, 22, 66, 9, 'rgba(4,10,16,0.45)');
  ctx.fillStyle = linGrad(ctx, -72, -10, 72, 18, [[0, '#3a2b22'], [0.55, '#261c17'], [1, '#18120e']]);
  ctx.beginPath();
  ctx.moveTo(-78, -6);
  ctx.lineTo(74, -10);
  ctx.quadraticCurveTo(56, 18, 0, 21);
  ctx.quadraticCurveTo(-56, 18, -78, -6);
  ctx.closePath();
  ctx.fill();
  strokeLines(ctx, [[-74, -5, 70, -9]], '#7e664f', 2.4);
  strokeLines(ctx, [[-42, -11, 44, -4]], '#9c7f60', 3);
  ctx.restore();
  ctx.strokeStyle = '#8b775c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(158, 366 + bob);
  ctx.quadraticCurveTo(146, 396, 128, 408);
  ctx.stroke();

  // 4. Dressed-Limestone Beacon & Bellhouse Tower
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(920, 0);
  ctx.lineTo(1280, 0);
  ctx.lineTo(1280, 480);
  ctx.lineTo(892, 462);
  ctx.closePath();
  ctx.clip();
  fillRect(ctx, 888, 0, 396, 480, linGrad(ctx, 892, 0, 1280, 460, [[0, '#44545f'], [0.35, '#2b3944'], [1, '#121b24']]));
  drawStoneCourses(ctx, 920, 8, 370, 470, 28, 66, [54, 68, 78], state.seed * 19 + 5, -1.6, 0.24);
  for (let q = 0; q < 15; q++) {
    const qx = 918 - q * 1.65;
    fillRect(ctx, qx, 10 + q * 31, q % 2 === 0 ? 36 : 22, 26, q % 2 === 0 ? 'rgba(108,134,148,0.36)' : 'rgba(74,96,108,0.28)');
    fillRect(ctx, qx, 10 + q * 31, 3, 26, 'rgba(205,232,240,0.14)');
  }
  ctx.restore();

  fillRect(ctx, 904, 134, 376, 12, '#384650');
  fillRect(ctx, 904, 134, 376, 2, 'rgba(182,214,224,0.22)');

  // Sconce lamp & upper gallery window
  strokeLines(ctx, [[906, 232, 870, 232], [870, 232, 870, 252]], '#182028', 3.2);
  drawRadialGlow(ctx, 870, 260, 3, 86, [[0, `rgba(255,232,152,${0.92 * fire})`], [0.35, `rgba(248,174,68,${0.34 * fire})`], [1, 'rgba(244,160,52,0)']]);
  fillRect(ctx, 865, 252, 10, 15, '#fff4c2', '#2b241c', 1.6);

  drawRadialGlow(ctx, 1042, 84, 10, 86, [[0, 'rgba(255,214,120,0.48)'], [1, 'rgba(255,175,68,0)']]);
  fillRoundRect(ctx, 1018, 48, 48, 76, [24, 24, 4, 4], state.flags.beaconLit ? '#fff0aa' : '#e6a84c', '#1d252e', 4);
  strokeLines(ctx, [[1018, 86, 1066, 86], [1042, 48, 1042, 124]], '#1d252e', 4);

  // Arched Oak Bellhouse Door
  drawRadialGlow(ctx, 1036, 326, 22, 195, [[0, `rgba(255,198,98,${0.48 * fire})`], [1, 'rgba(255,158,56,0)']]);
  fillRoundRect(ctx, 960, 188, 152, 272, [76, 76, 4, 4], '#53626e', '#1c262e', 2.4);
  for (let a = Math.PI * 1.1; a <= Math.PI * 1.9; a += Math.PI * 0.16) {
    strokeLines(ctx, [[1036 + Math.cos(a) * 60, 264 + Math.sin(a) * 60, 1036 + Math.cos(a) * 76, 264 + Math.sin(a) * 76]], 'rgba(18,26,34,0.55)', 1.6);
  }
  fillRoundRect(ctx, 976, 204, 120, 254, [60, 60, 2, 2], linGrad(ctx, 976, 204, 1096, 460, [[0, '#6c4322'], [0.55, '#422713'], [1, '#241409']]));
  strokeLines(ctx, [998, 1018, 1038, 1058, 1076].map((px) => [px, 214, px, 458]), '#1d1108', 2);
  for (const hy of [328, 404]) {
    fillRect(ctx, 1046, hy, 50, 9, '#1b1e23');
    fillCircle(ctx, 1056, hy + 4.5, 2, '#505a64');
    fillCircle(ctx, 1078, hy + 4.5, 2, '#505a64');
  }
  drawRadialGlow(ctx, 1036, 276, 6, 42, [[0, 'rgba(255,236,162,0.96)'], [0.6, 'rgba(255,190,88,0.35)'], [1, 'rgba(255,170,62,0)']]);
  fillCircle(ctx, 1036, 276, 24, '#ffdf8c', '#312012', 3.5);
  strokeLines(ctx, [[1012, 276, 1060, 276], [1036, 252, 1036, 300]], '#312012', 3.5);
  fillCircle(ctx, 1002, 358, 9.5, null, '#f2c868', 3.6);

  // 5. Wet Flagstone Pier Deck & Props
  fillPoly(ctx, [[0, 428], [1280, 420], [1280, SCENE_HEIGHT], [0, SCENE_HEIGHT]], linGrad(ctx, 0, 418, 0, SCENE_HEIGHT, [[0, '#364552'], [0.28, '#263340'], [1, '#121a22']]));
  fillRect(ctx, 0, 422, 916, 13, '#4a5a68');
  strokeLines(ctx, [[0, 423, 916, 423]], 'rgba(176,214,228,0.38)', 1.6);

  const grid = [];
  for (let row = 0; row < 6; row++) grid.push([0, 446 + row * 26, 1280, 446 + row * 26]);
  for (let i = -2; i <= 14; i++) grid.push([i * 94, 428, i * 116 - 92, SCENE_HEIGHT]);
  strokeLines(ctx, grid, 'rgba(10,17,24,0.52)', 1.5);

  for (const [px, py, rx, ry, col, ph] of [[276, 488, 68, 13, 'rgba(148,198,214,0.24)', t], [976, 496, 84, 15, `rgba(255,194,96,${0.22 * fire})`, t + 1.7]]) {
    fillEllipse(ctx, px, py, rx, ry, col, null, 1, -0.03);
    const p = (ph * 0.9) % 1;
    fillEllipse(ctx, px + 8, py, 4 + p * 22, 1.5 + p * 5.5, null, `rgba(225,244,248,${(1 - p) * 0.30})`, 1.2);
  }
  drawRadialGlow(ctx, 840, 468, 18, 255, [[0, `rgba(255,188,82,${0.46 * fire})`], [0.48, `rgba(228,132,46,${0.18 * fire})`], [1, 'rgba(224,128,46,0)']], 0.26);

  drawDriftwoodCrate(ctx, state.flags.crateOpened);
  drawPierMooringBell(ctx, state, t);
  drawTideLedgerLectern(ctx, fire);
  drawHarborBrazier(ctx, 848, 460, t, fire);
}

function drawDriftwoodCrate(ctx, opened) {
  ctx.save();
  ctx.translate(112, 392);
  fillEllipse(ctx, 58, 82, 68, 11, 'rgba(4,9,15,0.64)');
  fillRect(ctx, 6, -22, 26, 104, linGrad(ctx, 4, 0, 32, 0, [[0, '#3e332a'], [0.55, '#2a211b'], [1, '#191410']]));
  strokeLines(ctx, [10, 17, 24].map((ry) => [4, ry, 34, ry + 5]), '#8b7559', 3.2);
  fillRoundRect(ctx, 14, 22, 96, 58, 4, linGrad(ctx, 14, 22, 110, 80, [[0, '#73563c'], [0.55, '#473323'], [1, '#261a12']]), '#1f140c', 2);
  strokeLines(ctx, [[14, 41, 110, 41], [14, 60, 110, 60]], '#1f140c', 2);
  for (const [bx, by] of [[14, 22], [100, 22], [14, 68], [100, 68]]) fillRect(ctx, bx, by, 10, 12, '#2d353d');
  if (opened) {
    ctx.save();
    ctx.translate(16, 20);
    ctx.rotate(-0.34);
    fillRect(ctx, 0, -10, 94, 12, '#5a412c');
    ctx.restore();
  } else {
    fillRect(ctx, 10, 14, 104, 12, '#795b40');
    fillRect(ctx, 54, 16, 16, 24, '#a86335');
    fillRect(ctx, 56, 24, 12, 12, null, '#f2b768', 2);
  }
  ctx.restore();
}

function drawPierMooringBell(ctx, state, t) {
  const rep = state.flags.pierBellRepaired;
  const sway = rep ? Math.sin(t * 2.3) * 0.09 : Math.sin(t * 0.9) * 0.018;
  ctx.save();
  ctx.translate(322, 444);
  fillEllipse(ctx, 0, 3, 56, 10, 'rgba(4,9,15,0.54)');
  const pg = linGrad(ctx, -48, 0, -30, 0, [[0, '#4f4034'], [1, '#261e18']]);
  fillRect(ctx, -46, -220, 14, 220, pg);
  fillRect(ctx, 32, -220, 14, 220, pg);
  fillRect(ctx, -60, -226, 120, 16, '#5a483a');
  fillRect(ctx, -60, -226, 120, 2, 'rgba(195,222,232,0.22)');
  strokeLines(ctx, [[-36, -182, -10, -214], [36, -182, 10, -214]], '#2d231c', 8);
  drawSculptedBell(ctx, 0, -210, 0.72, sway, { hasClapper: rep });
  if (rep) {
    ctx.strokeStyle = '#ccb07c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(Math.sin(sway) * 88, -118);
    ctx.quadraticCurveTo(10, -76, 4, -38);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTideLedgerLectern(ctx, fire) {
  ctx.save();
  ctx.translate(560, 452);
  fillEllipse(ctx, 0, 4, 42, 9.5, 'rgba(4,9,15,0.62)');
  fillRect(ctx, -10, -72, 20, 72, linGrad(ctx, -12, 0, 12, 0, [[0, '#364654'], [0.55, '#1f2b36'], [1, '#121a22']]));
  fillRoundRect(ctx, -24, -10, 48, 12, 4, '#2f3e4c');
  fillPoly(ctx, [[-42, -68], [42, -78], [48, -56], [-36, -46]], '#4c3420');
  fillPoly(ctx, [[-34, -70], [34, -80], [38, -60], [-30, -51]], '#f0e4c2');
  strokeLines(ctx, [[0, -75, 4, -56], [-24, -64, -6, -67], [-22, -59, -8, -61], [10, -70, 28, -73]], '#5c422c', 1.4);
  strokeLines(ctx, [[4, -56, 8, -46]], '#9e3824', 2);

  ctx.strokeStyle = '#d4a34f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(22, -76);
  ctx.quadraticCurveTo(32, -108, 6, -106);
  ctx.stroke();
  drawRadialGlow(ctx, 4, -84, 3, 76, [[0, `rgba(255,234,156,${0.86 * fire})`], [0.45, `rgba(246,178,76,${0.30 * fire})`], [1, 'rgba(244,174,74,0)']]);
  fillCircle(ctx, 4, -101, 5.2, '#fff5cc');
  ctx.strokeStyle = '#7d8e9a';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(-28, -54);
  ctx.quadraticCurveTo(-24, -26, -8, -32);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawHarborBrazier(ctx, x, y, t, fire) {
  ctx.save();
  ctx.translate(x, y);
  drawRadialGlow(ctx, 0, -64, 8, 186, [[0, `rgba(255,214,118,${0.74 * fire})`], [0.42, `rgba(238,128,40,${0.28 * fire})`], [1, 'rgba(236,100,30,0)']]);
  strokeLines(ctx, [[-22, 4, -8, -56], [22, 4, 8, -56], [0, 6, 0, -56]], '#1b222a', 5);
  fillPoly(ctx, [[-28, -76], [28, -76], [18, -50], [-18, -50]], '#222830');
  drawFlameCluster(ctx, 0, -72, t, 5, 9, 26);
  for (let i = 0; i < 6; i++) {
    const p = (t * 0.72 + i * 0.17) % 1;
    fillCircle(ctx, Math.sin(p * 8 + i * 2.1) * 16 - p * 12, -84 - p * 92, 1.8 * (1 - p * 0.5), `rgba(255,206,102,${(1 - p) * 0.85})`);
  }
  strokeLines(ctx, [-16, -8, 0, 8, 16].map((rx) => [rx, -76, rx * 0.72, -52]), '#171c22', 3);
  ctx.restore();
}
