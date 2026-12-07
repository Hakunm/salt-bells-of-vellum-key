// Silhouette-first painterly character & portrait renderers for Maren Kestrel
// (protagonist) and Old Halvor the Keeper (memory-aware NPC).

import { getCharacterScale } from './rooms.js';

export function drawMaren(ctx, state) {
  const p = state.player;
  const scale = getCharacterScale(state.room, p.y) * 1.08;
  const walkBob = p.walking ? Math.abs(Math.sin(p.walkPhase)) * 5.5 : Math.sin(state.time * 2.1) * 1.4;
  const stride = p.walking ? Math.sin(p.walkPhase) : 0;
  const reach = p.reachTimer > 0 ? Math.sin((p.reachTimer / 0.42) * Math.PI) : 0;
  const lanternGlow = 0.88 + Math.sin(state.time * 6.4) * 0.08;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(scale, scale);

  // Soft warm amber lantern pool cast onto wet stones/planks beneath Maren
  const floorPool = ctx.createRadialGradient(p.facing * 26, -6, 6, p.facing * 12, -2, 152);
  floorPool.addColorStop(0, `rgba(255, 200, 108, ${0.30 * lanternGlow})`);
  floorPool.addColorStop(0.5, `rgba(232, 146, 62, ${0.12 * lanternGlow})`);
  floorPool.addColorStop(1, 'rgba(232, 146, 62, 0)');
  ctx.fillStyle = floorPool;
  ctx.beginPath();
  ctx.ellipse(p.facing * 14, 0, 142, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Grounded contact shadow
  ctx.fillStyle = 'rgba(5, 10, 16, 0.58)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 36, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(p.facing, 1);
  ctx.translate(0, -walkBob);

  // Back leg & buckled storm boot
  ctx.save();
  ctx.translate(-5 - stride * 11, -38);
  ctx.rotate(-stride * 0.34);
  ctx.fillStyle = '#1b2430';
  ctx.beginPath();
  ctx.roundRect(-7, 0, 14, 34, 4);
  ctx.fill();
  ctx.fillStyle = '#111720';
  ctx.beginPath();
  ctx.moveTo(-8, 28);
  ctx.lineTo(14, 30);
  ctx.lineTo(16, 38);
  ctx.lineTo(-9, 38);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Front leg & buckled storm boot
  ctx.save();
  ctx.translate(6 + stride * 11, -38);
  ctx.rotate(stride * 0.36);
  ctx.fillStyle = '#253344';
  ctx.beginPath();
  ctx.roundRect(-7, 0, 14, 34, 4);
  ctx.fill();
  ctx.fillStyle = '#161e29';
  ctx.beginPath();
  ctx.moveTo(-8, 28);
  ctx.lineTo(15, 30);
  ctx.lineTo(17, 38);
  ctx.lineTo(-9, 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d4a34f';
  ctx.fillRect(-5, 16, 8, 3);
  ctx.restore();

  // Billowing knitted teal-slate wool scarf streaming behind in sea breeze
  const windWave = Math.sin(state.time * 4.2 + stride) * 7;
  ctx.fillStyle = '#275c6e';
  ctx.beginPath();
  ctx.moveTo(-10, -114);
  ctx.quadraticCurveTo(-38, -106 + windWave * 0.5, -56, -88 + windWave);
  ctx.quadraticCurveTo(-44, -74 + windWave, -14, -95);
  ctx.closePath();
  ctx.fill();
  // Scarf knit stripe & tassels
  ctx.strokeStyle = '#75bcc5';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-14, -107);
  ctx.quadraticCurveTo(-36, -100 + windWave * 0.5, -51, -87 + windWave);
  ctx.stroke();

  // Flared waxed-ochre storm coat with rich cloth drapery folds
  const coatGrad = ctx.createLinearGradient(-28, -120, 30, -24);
  coatGrad.addColorStop(0, '#e3a83f');
  coatGrad.addColorStop(0.45, '#c17d24');
  coatGrad.addColorStop(1, '#6c3e12');
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(-15, -116);
  ctx.lineTo(14, -116);
  ctx.quadraticCurveTo(23, -78, 31 + stride * 3, -28);
  ctx.quadraticCurveTo(0, -20, -34 - stride * 3, -28);
  ctx.quadraticCurveTo(-24, -76, -15, -116);
  ctx.closePath();
  ctx.fill();

  // Deep painted coat shadow pleat & oilskin highlight edge
  ctx.fillStyle = 'rgba(28, 16, 8, 0.30)';
  ctx.beginPath();
  ctx.moveTo(-6, -110);
  ctx.quadraticCurveTo(-18, -72, -27, -29);
  ctx.lineTo(-9, -26);
  ctx.quadraticCurveTo(-5, -68, -2, -110);
  ctx.closePath();
  ctx.fill();

  // Oilskin storm shoulder capelet (distinctive maritime silhouette!)
  ctx.fillStyle = '#b4711d';
  ctx.beginPath();
  ctx.moveTo(-19, -112);
  ctx.quadraticCurveTo(-24, -94, -18, -86);
  ctx.quadraticCurveTo(0, -82, 18, -88);
  ctx.quadraticCurveTo(21, -102, 14, -114);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 226, 150, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, -114);
  ctx.quadraticCurveTo(22, -78, 30 + stride * 3, -30);
  ctx.stroke();

  // Leather harbor belt, satchel pouch & heirloom Brass Tuning Fork at hip
  ctx.fillStyle = '#332014';
  ctx.fillRect(-19, -76, 39, 7);
  ctx.fillStyle = '#e7b856';
  ctx.fillRect(4, -77, 7, 9);
  ctx.fillStyle = '#4a2e19';
  ctx.beginPath();
  ctx.roundRect(-22, -72, 15, 18, 3);
  ctx.fill();
  ctx.strokeStyle = '#f2cc6c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, -70);
  ctx.lineTo(-13, -55);
  ctx.moveTo(-13, -55);
  ctx.lineTo(-17, -45);
  ctx.moveTo(-13, -55);
  ctx.lineTo(-9, -44);
  ctx.stroke();

  // Coat brass buttons
  ctx.fillStyle = '#f5cf74';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(8, -101 + i * 11, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Upturned storm collar & knit neck-wrap
  ctx.fillStyle = '#995c16';
  ctx.beginPath();
  ctx.moveTo(-18, -112);
  ctx.lineTo(-12, -125);
  ctx.lineTo(15, -125);
  ctx.lineTo(19, -112);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2d6a7b';
  ctx.beginPath();
  ctx.roundRect(-14, -120, 29, 10, 5);
  ctx.fill();

  // Head & expressive sunlit profile
  ctx.fillStyle = '#edc7a2';
  ctx.beginPath();
  ctx.ellipse(2, -135, 12.5, 14.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9ab84';
  ctx.beginPath();
  ctx.moveTo(13, -136);
  ctx.lineTo(17.5, -132);
  ctx.lineTo(13, -129.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1b1d24';
  ctx.beginPath();
  ctx.arc(9.5, -136.5, 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Windswept dark maritime bob + glowing warm rim-light
  ctx.fillStyle = '#1a1e29';
  ctx.beginPath();
  ctx.moveTo(-12, -133);
  ctx.quadraticCurveTo(-16, -155, 4, -153);
  ctx.quadraticCurveTo(18, -150, 15, -140);
  ctx.quadraticCurveTo(5, -144, -2, -135);
  ctx.quadraticCurveTo(-7, -123, -17, -124);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 218, 144, 0.58)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-4, -151);
  ctx.quadraticCurveTo(8, -151, 14, -142);
  ctx.stroke();

  // Raised arm holding brass storm lantern
  const armAngle = -0.25 - reach * 0.42 + stride * 0.14;
  ctx.save();
  ctx.translate(10, -104);
  ctx.rotate(armAngle);
  ctx.fillStyle = '#ca892c';
  ctx.beginPath();
  ctx.roundRect(-4, -5, 32, 11, 5);
  ctx.fill();
  ctx.fillStyle = '#2d231b';
  ctx.beginPath();
  ctx.arc(28, 1, 5.2, 0, Math.PI * 2);
  ctx.fill();

  const swing = Math.sin(state.time * 3.4 + stride * 2) * 0.12 - armAngle * 0.6;
  ctx.translate(29, 4);
  ctx.rotate(swing);
  const halo = ctx.createRadialGradient(0, 18, 2, 0, 18, 56);
  halo.addColorStop(0, `rgba(255, 234, 168, ${0.88 * lanternGlow})`);
  halo.addColorStop(0.35, `rgba(255, 178, 72, ${0.38 * lanternGlow})`);
  halo.addColorStop(1, 'rgba(255, 150, 42, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 18, 56, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#c89a45';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 4, 4, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#5e431a';
  ctx.fillRect(-8, 7, 16, 4);
  ctx.fillStyle = '#fff2bc';
  ctx.fillRect(-6, 11, 12, 14);
  ctx.strokeStyle = '#755321';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-6, 11, 12, 14);
  ctx.fillStyle = '#5e431a';
  ctx.fillRect(-8, 25, 16, 4);
  ctx.restore();

  ctx.restore();
}

export function drawOldHalvor(ctx, state) {
  if (state.room !== 'pier') return;
  const x = 752;
  const y = 496;
  const breathe = Math.sin(state.time * 1.7) * 1.5;
  const talking = state.halvorTalkTimer > 0;
  const talkNod = talking ? Math.sin(state.time * 9.5) * 2.5 : 0;
  const pipeWave = talking ? Math.sin(state.time * 5.2) * 0.22 : Math.sin(state.time * 1.4) * 0.04;
  const fireGlow = 0.85 + Math.sin(state.time * 7.8) * 0.14;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.06, 1.06);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(4, 9, 15, 0.64)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 52, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Weathered oak dock barrel Halvor sits upon
  const barrelGrad = ctx.createLinearGradient(-34, -56, 34, 0);
  barrelGrad.addColorStop(0, '#2c211a');
  barrelGrad.addColorStop(0.6, '#4b3626');
  barrelGrad.addColorStop(1, '#845934');
  ctx.fillStyle = barrelGrad;
  ctx.beginPath();
  ctx.moveTo(-26, -54);
  ctx.quadraticCurveTo(-32, -26, -24, 0);
  ctx.lineTo(24, 0);
  ctx.quadraticCurveTo(32, -26, 26, -54);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1f2329';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-28, -42);
  ctx.lineTo(28, -42);
  ctx.moveTo(-28, -14);
  ctx.lineTo(28, -14);
  ctx.stroke();

  // Seated oilskin trousers & tall fisherman boots
  ctx.fillStyle = '#1c2632';
  ctx.beginPath();
  ctx.roundRect(-34, -52, 22, 42, 6);
  ctx.roundRect(-12, -48, 22, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#11171f';
  ctx.beginPath();
  ctx.roundRect(-42, -16, 26, 16, 5);
  ctx.roundRect(-18, -13, 27, 14, 5);
  ctx.fill();

  // Broad hunched shoulders in cable-knit fisherman sweater & salt-worn vest
  ctx.translate(0, -breathe);
  const torsoGrad = ctx.createLinearGradient(-30, -118, 36, -46);
  torsoGrad.addColorStop(0, '#273542');
  torsoGrad.addColorStop(0.55, '#3b5060');
  torsoGrad.addColorStop(1, '#967046');
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(-24, -112);
  ctx.quadraticCurveTo(6, -124, 28, -104);
  ctx.quadraticCurveTo(34, -74, 24, -46);
  ctx.lineTo(-28, -48);
  ctx.quadraticCurveTo(-36, -80, -24, -112);
  ctx.closePath();
  ctx.fill();

  // Subtle ribbed wool vest seams & brass coat clasp
  ctx.strokeStyle = 'rgba(18, 26, 34, 0.38)';
  ctx.lineWidth = 1.6;
  for (let rx = -18; rx <= 14; rx += 8) {
    ctx.beginPath();
    ctx.moveTo(rx, -104);
    ctx.lineTo(rx - 2, -52);
    ctx.stroke();
  }
  ctx.fillStyle = '#cfc7b6';
  ctx.beginPath();
  ctx.ellipse(-4, -112, 16, 9, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Warm brazier firelight rim along Halvor's back
  ctx.strokeStyle = `rgba(255, 190, 96, ${0.78 * fireGlow})`;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(14, -116);
  ctx.quadraticCurveTo(30, -96, 26, -54);
  ctx.stroke();

  // Head & sculpted silver-white beard (facing left toward Maren)
  ctx.save();
  ctx.translate(-8, -128 + talkNod * 0.4);
  ctx.fillStyle = '#dcb089';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const beardGrad = ctx.createLinearGradient(-16, -2, 16, 26);
  beardGrad.addColorStop(0, '#f0ece2');
  beardGrad.addColorStop(0.7, '#b5bbc2');
  beardGrad.addColorStop(1, '#7c8691');
  ctx.fillStyle = beardGrad;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-18, 22, -4, 30 + (talking ? 2 : 0));
  ctx.quadraticCurveTo(10, 26, 13, 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ece7dc';
  ctx.fillRect(-13, -7, 12, 3.2);
  ctx.fillStyle = '#182028';
  ctx.beginPath();
  ctx.arc(-8, -2.5, 2, 0, Math.PI * 2);
  ctx.fill();

  // Peaked oilskin mariner's cap
  ctx.fillStyle = '#1a2430';
  ctx.beginPath();
  ctx.ellipse(2, -13, 18, 9, -0.14, Math.PI, Math.PI * 2);
  ctx.lineTo(20, -10);
  ctx.lineTo(-19, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#111820';
  ctx.beginPath();
  ctx.moveTo(-12, -11);
  ctx.lineTo(-28, -7);
  ctx.lineTo(-10, -5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 202, 118, 0.58)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(4, -21);
  ctx.quadraticCurveTo(16, -20, 19, -11);
  ctx.stroke();
  ctx.restore();

  // Gesture arm & glowing clay pipe
  ctx.save();
  ctx.translate(-16, -92);
  ctx.rotate(pipeWave);
  ctx.fillStyle = '#334654';
  ctx.beginPath();
  ctx.roundRect(-30, -5, 32, 12, 5);
  ctx.fill();
  ctx.fillStyle = '#d3a47d';
  ctx.beginPath();
  ctx.arc(-30, 1, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d0c0a8';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.quadraticCurveTo(-44, 2, -48, -6);
  ctx.stroke();
  ctx.fillStyle = '#e8d9c0';
  ctx.fillRect(-52, -12, 7, 9);
  ctx.fillStyle = `rgba(255, 140, 48, ${0.92 * fireGlow})`;
  ctx.beginPath();
  ctx.arc(-48.5, -12, 3.2, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 3; i++) {
    const phase = (state.time * 0.55 + i * 0.33) % 1;
    const sx = -49 - phase * 14 + Math.sin(phase * 6 + i) * 4;
    const sy = -16 - phase * 36;
    ctx.fillStyle = `rgba(205, 222, 232, ${(1 - phase) * 0.30})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 3 + phase * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

export function drawPortraitMedallion(ctx, speaker, cx, cy, radius, time) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  const bg = ctx.createRadialGradient(cx + 8, cy - 8, 4, cx, cy, radius);
  if (speaker === 'halvor') {
    bg.addColorStop(0, '#623f20');
    bg.addColorStop(1, '#15202b');
  } else {
    bg.addColorStop(0, '#3a5d70');
    bg.addColorStop(1, '#101b26');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  if (speaker === 'halvor') {
    ctx.fillStyle = '#324554';
    ctx.beginPath();
    ctx.ellipse(cx, cy + radius * 0.92, radius * 0.78, radius * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dcb089';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 1, radius * 0.34, radius * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eae6dc';
    ctx.beginPath();
    ctx.moveTo(cx - radius * 0.36, cy + 1);
    ctx.quadraticCurveTo(cx, cy + radius * 0.74, cx + radius * 0.36, cy + 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#182330';
    ctx.beginPath();
    ctx.ellipse(cx, cy - radius * 0.35, radius * 0.45, radius * 0.24, -0.06, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e151e';
    ctx.fillRect(cx - radius * 0.52, cy - radius * 0.38, radius * 0.98, 6);
    ctx.fillStyle = '#182028';
    ctx.beginPath();
    ctx.arc(cx - 6, cy - 5, 2, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy - 5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 160, 62, ${0.7 + Math.sin(time * 6) * 0.25})`;
    ctx.beginPath();
    ctx.arc(cx + 15, cy + 12, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#cb892a';
    ctx.beginPath();
    ctx.ellipse(cx, cy + radius * 0.92, radius * 0.75, radius * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d6a7b';
    ctx.beginPath();
    ctx.roundRect(cx - radius * 0.44, cy + radius * 0.26, radius * 0.88, radius * 0.24, 6);
    ctx.fill();
    ctx.fillStyle = '#ecc6a0';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 2, radius * 0.32, radius * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c202c';
    ctx.beginPath();
    ctx.moveTo(cx - radius * 0.42, cy + 12);
    ctx.quadraticCurveTo(cx - radius * 0.46, cy - radius * 0.56, cx, cy - radius * 0.5);
    ctx.quadraticCurveTo(cx + radius * 0.48, cy - radius * 0.48, cx + radius * 0.38, cy + 10);
    ctx.quadraticCurveTo(cx + radius * 0.24, cy - radius * 0.24, cx - radius * 0.16, cy - radius * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a202c';
    ctx.beginPath();
    ctx.arc(cx - 6, cy - 3, 2, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy - 3, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = '#d4a34f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#5e4318';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 3, 0, Math.PI * 2);
  ctx.stroke();
}
