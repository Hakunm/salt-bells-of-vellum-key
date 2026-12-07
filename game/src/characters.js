// Silhouette-first painterly character & expressive portrait renderers for
// Maren Kestrel (harbor bell-tuner) and Old Halvor the Keeper (memory-aware NPC).

import { getCharacterScale } from './rooms.js';
import {
  drawRadialGlow,
  fillCircle,
  fillEllipse,
  fillPoly,
  fillRect,
  fillRoundRect,
  linGrad,
  strokeLines,
} from './brush.js';

export function drawMaren(ctx, state) {
  const p = state.player;
  const scale = getCharacterScale(state.room, p.y) * 1.09;
  const bob = p.walking ? Math.abs(Math.sin(p.walkPhase)) * 5.2 : Math.sin(state.time * 2.1) * 1.2;
  const stride = p.walking ? Math.sin(p.walkPhase) : 0;
  const reach = p.reachTimer > 0 ? Math.sin((p.reachTimer / 0.42) * Math.PI) : 0;
  const glow = 0.9 + Math.sin(state.time * 6.4) * 0.08;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(scale, scale);

  drawRadialGlow(ctx, p.facing * 20, -2, 8, 148, [[0, `rgba(255,206,114,${0.34 * glow})`], [0.45, `rgba(232,146,58,${0.14 * glow})`], [1, 'rgba(232,146,58,0)']], 0.26);
  fillEllipse(ctx, 0, 2, 34, 9.5, 'rgba(4,9,15,0.62)');

  ctx.scale(p.facing, 1);
  ctx.translate(0, -bob);
  drawBoot(ctx, -6 - stride * 11, -38, -stride * 0.34, '#18212c', '#0e141c', false);
  drawBoot(ctx, 6 + stride * 11, -38, stride * 0.36, '#233142', '#141c26', true);

  // Flowing knitted sea-teal wool scarf
  const wind = Math.sin(state.time * 4.2 + stride) * 6.5;
  ctx.fillStyle = linGrad(ctx, -10, -114, -64, -76, [[0, '#347d8e'], [0.55, '#225969'], [1, '#143945']]);
  ctx.beginPath();
  ctx.moveTo(-9, -115);
  ctx.bezierCurveTo(-28, -112, -46, -100 + wind * 0.6, -62, -84 + wind);
  ctx.quadraticCurveTo(-50, -72 + wind, -36, -80 + wind * 0.7);
  ctx.quadraticCurveTo(-22, -88, -11, -98);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8ad3d8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-14, -109);
  ctx.quadraticCurveTo(-38, -100 + wind * 0.5, -56, -84 + wind);
  ctx.stroke();
  strokeLines(ctx, [0, 1, 2].map((i) => [-58 + i * 3, -83 + wind + i * 2, -66 + i * 3, -76 + wind + i * 3]), '#e5b864', 1.2);

  // Tailored waxed-ochre storm coat with pleats & shoulder capelet
  ctx.fillStyle = linGrad(ctx, -28, -120, 32, -24, [[0, '#7c4816'], [0.32, '#c57f24'], [0.75, '#e9b044'], [1, '#945a1a']]);
  ctx.beginPath();
  ctx.moveTo(-15, -116);
  ctx.lineTo(13, -116);
  ctx.bezierCurveTo(20, -90, 26, -58, 32 + stride * 3, -27);
  ctx.quadraticCurveTo(2, -19, -35 - stride * 3, -27);
  ctx.bezierCurveTo(-28, -58, -22, -88, -15, -116);
  ctx.closePath();
  ctx.fill();

  for (const [col, ax, bx, cx, dx, ex] of [
    ['rgba(28,15,6,0.34)', -9, -20, -31, -14, -3],
    ['rgba(255,224,148,0.24)', 4, 15, 24, 14, 1],
  ]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(ax, -112);
    ctx.quadraticCurveTo(bx, -72, cx, -27);
    ctx.lineTo(dx, -24);
    ctx.quadraticCurveTo((dx + ex) * 0.5, -68, ex, -112);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = linGrad(ctx, -20, -114, 22, -84, [[0, '#8d5216'], [0.65, '#ca8628'], [1, '#f1c260']]);
  ctx.beginPath();
  ctx.moveTo(-19, -112);
  ctx.quadraticCurveTo(-25, -94, -18, -85);
  ctx.quadraticCurveTo(0, -80, 19, -87);
  ctx.quadraticCurveTo(22, -102, 14, -114);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,232,168,0.78)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(14, -113);
  ctx.bezierCurveTo(21, -84, 26, -56, 31 + stride * 3, -28);
  ctx.stroke();

  // Belt, satchel, hip tuning fork, buttons, collar & face
  fillRect(ctx, -19, -77, 39, 7, '#311d11');
  fillRect(ctx, 4, -77.5, 8, 8, null, '#ebc060', 1.8);
  fillRoundRect(ctx, -23, -72, 16, 19, 3, '#4e3019', '#9e7036', 1.1);
  strokeLines(ctx, [[-9, -70, -13, -55], [-13, -55, -17, -44], [-13, -55, -9, -43]], '#f6d174', 2);
  for (let i = 0; i < 3; i++) fillCircle(ctx, 8, -101 + i * 11, 2.2, '#f8d782');

  fillPoly(ctx, [[-18, -112], [-12, -126], [15, -126], [19, -112]], '#8b5115');
  fillRoundRect(ctx, -14, -121, 29, 10, 5, '#2d6f80');

  ctx.fillStyle = linGrad(ctx, -8, -148, 16, -124, [[0, '#c8946e'], [0.55, '#efd0ae'], [1, '#ffe4c4']]);
  ctx.beginPath();
  ctx.moveTo(-8, -144);
  ctx.quadraticCurveTo(10, -150, 14, -138);
  ctx.lineTo(17.5, -133.5);
  ctx.lineTo(14, -131);
  ctx.quadraticCurveTo(13, -124, 5, -122);
  ctx.quadraticCurveTo(-8, -123, -10, -134);
  ctx.closePath();
  ctx.fill();
  fillCircle(ctx, 8, -131, 4, 'rgba(208,118,92,0.25)');
  strokeLines(ctx, [[6.5, -140.5, 13, -140.2]], '#222029', 1.5);
  fillEllipse(ctx, 10, -137, 2.2, 2.5, '#181c24');
  fillCircle(ctx, 10.8, -137.8, 0.8, '#fff5db');
  strokeLines(ctx, [[10.5, -127.5, 14, -127.6]], '#9e624c', 1.2);

  // Windswept maritime hair
  ctx.fillStyle = linGrad(ctx, -16, -154, 14, -124, [[0, '#111620'], [0.6, '#1f2838'], [1, '#394658']]);
  ctx.beginPath();
  ctx.moveTo(-12, -134);
  ctx.bezierCurveTo(-18, -154, 2, -158, 14, -148);
  ctx.quadraticCurveTo(18, -144, 14, -140);
  ctx.quadraticCurveTo(5, -145, -1, -136);
  ctx.quadraticCurveTo(-5, -124, -18, -122 + Math.sin(state.time * 4) * 1.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,224,152,0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-2, -152);
  ctx.quadraticCurveTo(9, -152, 14.5, -143);
  ctx.stroke();

  // Raised arm & glowing storm lantern
  const arm = -0.25 - reach * 0.42 + stride * 0.14;
  ctx.save();
  ctx.translate(10, -104);
  ctx.rotate(arm);
  fillRoundRect(ctx, -4, -5.5, 32, 11.5, 5, linGrad(ctx, -4, -5, 28, 6, [[0, '#b57420'], [1, '#e8b24c']]));
  fillCircle(ctx, 28, 1, 5.2, '#2a1e16');
  ctx.translate(29, 4);
  ctx.rotate(Math.sin(state.time * 3.4 + stride * 2) * 0.12 - arm * 0.6);
  drawRadialGlow(ctx, 0, 18, 2, 62, [[0, `rgba(255,244,192,${0.92 * glow})`], [0.32, `rgba(255,186,78,${0.42 * glow})`], [1, 'rgba(255,148,42,0)']]);
  ctx.strokeStyle = '#d4a652';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 4, 4.2, Math.PI, 0);
  ctx.stroke();
  fillPoly(ctx, [[-9, 9], [0, 3], [9, 9]], '#5c3f16');
  fillRect(ctx, -6.5, 9, 13, 15, '#fff6ca', '#755321', 1.6);
  fillCircle(ctx, 0, 16, 3.2, '#ffffff');
  strokeLines(ctx, [[0, 9, 0, 24]], '#755321', 1.4);
  fillRect(ctx, -8.5, 24, 17, 4, '#5c3f16');
  ctx.restore();
  ctx.restore();
}

function drawBoot(ctx, tx, ty, rot, legCol, bootCol, hasBuckle) {
  ctx.save();
  ctx.translate(tx, ty);
  ctx.rotate(rot);
  fillRoundRect(ctx, -6.5, 0, 13, 33, 4, legCol);
  fillPoly(ctx, [[-7.5, 26], [14, 29], [16, 38], [-8.5, 38]], bootCol);
  if (hasBuckle) fillRect(ctx, -4.5, 18, 7.5, 3, '#dfb155');
  ctx.restore();
}

export function drawOldHalvor(ctx, state) {
  if (state.room !== 'pier') return;
  const talking = state.halvorTalkTimer > 0;
  const fire = 0.88 + Math.sin(state.time * 7.8) * 0.12;

  ctx.save();
  ctx.translate(750, 464);
  ctx.scale(1.06, 1.06);
  fillEllipse(ctx, 0, 4, 52, 12, 'rgba(4,9,15,0.66)');

  // Oak barrel, oilskin trousers & sea boots
  ctx.fillStyle = linGrad(ctx, -32, -54, 34, 0, [[0, '#241a14'], [0.55, '#4b3524'], [0.88, '#8d5e34'], [1, '#bc8144']]);
  ctx.beginPath();
  ctx.moveTo(-26, -54);
  ctx.quadraticCurveTo(-32, -26, -24, 0);
  ctx.lineTo(24, 0);
  ctx.quadraticCurveTo(32, -26, 26, -54);
  ctx.closePath();
  ctx.fill();
  strokeLines(ctx, [[-28, -42, 28, -42], [-28, -14, 28, -14]], '#1b2026', 3.2);
  fillRoundRect(ctx, -34, -52, 22, 42, 6, '#1a2430');
  fillRoundRect(ctx, -12, -48, 22, 40, 6, '#1a2430');
  fillRoundRect(ctx, -42, -16, 26, 16, 5, '#0e141c');
  fillRoundRect(ctx, -18, -13, 27, 14, 5, '#0e141c');

  // Ribbed seafarer's gansey & warm brazier rim light
  ctx.translate(0, -Math.sin(state.time * 1.7) * 1.3);
  ctx.fillStyle = linGrad(ctx, -32, -118, 36, -46, [[0, '#22303c'], [0.55, '#3b5162'], [0.85, '#86623d'], [1, '#cf9450']]);
  ctx.beginPath();
  ctx.moveTo(-24, -112);
  ctx.quadraticCurveTo(6, -124, 28, -104);
  ctx.quadraticCurveTo(35, -74, 24, -46);
  ctx.lineTo(-28, -48);
  ctx.quadraticCurveTo(-36, -80, -24, -112);
  ctx.closePath();
  ctx.fill();
  strokeLines(ctx, [-18, -11, -4, 3, 10].map((rx) => [rx, -104, rx - 2, -52]), 'rgba(15,22,30,0.36)', 1.5);
  fillEllipse(ctx, -4, -112, 16, 8.5, '#d4cbb8', null, 1, -0.1);
  ctx.strokeStyle = `rgba(255,198,102,${0.86 * fire})`;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(14, -116);
  ctx.quadraticCurveTo(31, -94, 26, -52);
  ctx.stroke();

  // Head, silver beard & peaked mariner's cap
  ctx.save();
  ctx.translate(-8, -128 + (talking ? Math.sin(state.time * 9.5) * 0.9 : 0));
  fillEllipse(ctx, 0, 0, 14, 15.5, linGrad(ctx, -14, -12, 14, 12, [[0, '#e3b68d'], [0.65, '#c7926b'], [1, '#f0ba78']]));
  fillPoly(ctx, [[-12, -4], [-17, 1], [-12, 3]], '#d49d74');
  ctx.fillStyle = linGrad(ctx, -16, -2, 16, 28, [[0, '#f4f0e6'], [0.65, '#b8bec5'], [1, '#77828d']]);
  ctx.beginPath();
  ctx.moveTo(-14, 1);
  ctx.bezierCurveTo(-18, 18, -12, 28, -3, 31 + (talking ? 2 : 0));
  ctx.bezierCurveTo(8, 28, 14, 16, 13, 5);
  ctx.closePath();
  ctx.fill();
  fillRoundRect(ctx, -14, -8.5, 12, 3.6, 1.5, '#f0ece0');
  fillCircle(ctx, -8.5, -2.5, 2.2, '#151d26');
  fillCircle(ctx, -9.2, -3.2, 0.7, '#ffeec8');
  ctx.fillStyle = '#18222e';
  ctx.beginPath();
  ctx.ellipse(2, -13, 18.5, 9.5, -0.14, Math.PI, Math.PI * 2);
  ctx.lineTo(20, -9);
  ctx.lineTo(-19, -8);
  ctx.closePath();
  ctx.fill();
  fillPoly(ctx, [[-12, -11], [-29, -6.5], [-10, -4.5]], '#0f161f');
  strokeLines(ctx, [[-15, -10.5, 18, -11.5]], '#c89b49', 1.4);
  ctx.restore();

  // Gesturing forearm & glowing clay pipe
  ctx.save();
  ctx.translate(-16, -92);
  ctx.rotate(talking ? Math.sin(state.time * 5.2) * 0.2 : Math.sin(state.time * 1.4) * 0.04);
  fillRoundRect(ctx, -30, -5.5, 32, 12.5, 5, '#314554');
  fillCircle(ctx, -30, 1, 5.5, '#d4a37a');
  ctx.strokeStyle = '#dfd1bc';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.quadraticCurveTo(-44, 2, -48, -6);
  ctx.stroke();
  fillRect(ctx, -52, -13, 7, 10, '#ede0c8');
  drawRadialGlow(ctx, -48.5, -12, 1, 14, [[0, `rgba(255,168,68,${0.95 * fire})`], [1, 'rgba(255,120,32,0)']]);
  for (let i = 0; i < 4; i++) {
    const ph = (state.time * 0.52 + i * 0.25) % 1;
    fillCircle(ctx, -49 - ph * 16 + Math.sin(ph * 6.5 + i) * 4.5, -16 - ph * 40, 2.5 + ph * 6.5, `rgba(210,228,236,${(1 - ph) * 0.34})`);
  }
  ctx.restore();
  ctx.restore();
}

export function drawPortraitMedallion(ctx, speaker, cx, cy, r, time) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const bg = ctx.createRadialGradient(cx + 10, cy - 8, 4, cx, cy, r * 1.1);
  const stops = speaker === 'halvor' ? ['#805024', '#2b3944', '#0f1822'] : ['#467486', '#1e3646', '#0b1520'];
  bg.addColorStop(0, stops[0]);
  bg.addColorStop(0.55, stops[1]);
  bg.addColorStop(1, stops[2]);
  fillRect(ctx, cx - r, cy - r, r * 2, r * 2, bg);

  if (speaker === 'halvor') {
    fillEllipse(ctx, cx, cy + r * 0.94, r * 0.82, r * 0.58, '#2d4150');
    fillEllipse(ctx, cx, cy + r * 0.44, r * 0.34, r * 0.14, '#d4cab6');
    fillEllipse(ctx, cx, cy - 2, r * 0.34, r * 0.41, linGrad(ctx, cx - 14, cy - 12, cx + 14, cy + 12, [[0, '#c6936c'], [0.65, '#e5b991'], [1, '#f7cd94']]));
    ctx.fillStyle = linGrad(ctx, cx - 14, cy, cx + 14, cy + 24, [[0, '#f3efe5'], [1, '#9ca6b0']]);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.38, cy + 1);
    ctx.quadraticCurveTo(cx, cy + r * 0.78, cx + r * 0.38, cy + 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#17222e';
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.34, r * 0.47, r * 0.25, -0.05, Math.PI, Math.PI * 2);
    ctx.fill();
    fillRect(ctx, cx - r * 0.52, cy - r * 0.38, r, 6, '#0e151e');
    fillRect(ctx, cx - r * 0.42, cy - r * 0.41, r * 0.84, 2, '#d4a34f');
    fillRect(ctx, cx - 11, cy - 10, 8, 2.6, '#eee8dc');
    fillRect(ctx, cx + 3, cy - 10, 8, 2.6, '#eee8dc');
    for (const dx of [-6.5, 6.5]) { fillCircle(ctx, cx + dx, cy - 5, 2.1, '#141c24'); fillCircle(ctx, cx + dx + 0.7, cy - 5.7, 0.7, '#fff3d4'); }
    strokeLines(ctx, [[cx + 5, cy + 8, cx + 16, cy + 13]], '#dfd0b8', 2);
    fillCircle(ctx, cx + 17, cy + 12, 3.2, `rgba(255,168,62,${0.76 + Math.sin(time * 6) * 0.22})`);
  } else {
    fillEllipse(ctx, cx, cy + r * 0.94, r * 0.78, r * 0.56, linGrad(ctx, cx - 24, cy + 12, cx + 24, cy + 36, [[0, '#965a18'], [0.65, '#d99630'], [1, '#f4c668']]));
    fillRoundRect(ctx, cx - r * 0.46, cy + r * 0.25, r * 0.92, r * 0.26, 7, '#2d6f80');
    strokeLines(ctx, [[cx - r * 0.36, cy + r * 0.38, cx + r * 0.36, cy + r * 0.38]], '#8ad3d8', 1.2);
    fillEllipse(ctx, cx, cy - 2, r * 0.32, r * 0.39, linGrad(ctx, cx - 12, cy - 14, cx + 12, cy + 10, [[0, '#d29e78'], [0.6, '#f2d2b0'], [1, '#ffe8cb']]));
    ctx.fillStyle = '#181e2b';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.44, cy + 13);
    ctx.quadraticCurveTo(cx - r * 0.48, cy - r * 0.58, cx, cy - r * 0.52);
    ctx.quadraticCurveTo(cx + r * 0.49, cy - r * 0.48, cx + r * 0.40, cy + 11);
    ctx.quadraticCurveTo(cx + r * 0.24, cy - r * 0.22, cx - r * 0.14, cy - r * 0.22);
    ctx.closePath();
    ctx.fill();
    strokeLines(ctx, [[cx - 10, cy - 8, cx - 3.5, cy - 8.5], [cx + 3.5, cy - 8.5, cx + 10, cy - 8]], '#20222e', 1.4);
    for (const dx of [-6.5, 6.5]) { fillCircle(ctx, cx + dx, cy - 3.5, 2.2, '#18202c'); fillCircle(ctx, cx + dx + 0.7, cy - 4.2, 0.8, '#fff5db'); }
    ctx.strokeStyle = '#a4654f';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 3.5, cy + 5);
    ctx.quadraticCurveTo(cx, cy + 7.2, cx + 4, cy + 5);
    ctx.stroke();
  }
  ctx.restore();

  fillCircle(ctx, cx, cy, r, null, linGrad(ctx, cx - r, cy - r, cx + r, cy + r, [[0, '#ffe89c'], [0.5, '#b68636'], [1, '#f4ca6c']]), 3.2);
  fillCircle(ctx, cx, cy, r - 3, null, '#473010', 1.2);
}
