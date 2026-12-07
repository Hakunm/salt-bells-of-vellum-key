// Painterly Canvas 2D scene renderer for all four interconnected chambers of
// Vellum Key: multi-layer twilight lighting, chiaroscuro lantern pools,
// procedural stone/wood/brass textures, carved reliefs, rain/steam/water
// animations, and refined corner-reticle affordances on usable hotspots.

import { CANVAS_WIDTH, SCENE_HEIGHT } from './state.js';
import { getRoom } from './rooms.js';
import { createSeededRandom } from './random.js';
import { drawMaren, drawOldHalvor } from './characters.js';

function buildAtmosphere(seed) {
  const rng = createSeededRandom(seed * 31 + 17);
  const rain = Array.from({ length: 90 }, () => ({
    x: rng.range(0, CANVAS_WIDTH),
    y: rng.range(0, SCENE_HEIGHT),
    len: rng.range(16, 36),
    speed: rng.range(430, 620),
    alpha: rng.range(0.11, 0.28),
  }));
  const stars = Array.from({ length: 44 }, () => ({
    x: rng.range(16, CANVAS_WIDTH - 16),
    y: rng.range(14, 195),
    r: rng.range(0.8, 2.0),
    phase: rng.range(0, Math.PI * 2),
  }));
  const motes = Array.from({ length: 38 }, () => ({
    x: rng.range(80, CANVAS_WIDTH - 80),
    y: rng.range(80, SCENE_HEIGHT - 60),
    r: rng.range(1.2, 3.0),
    speed: rng.range(6, 18),
    phase: rng.range(0, Math.PI * 2),
  }));
  // Precomputed masonry stone tint variance for painterly lighthouse & cistern walls
  const stoneTints = Array.from({ length: 120 }, () => rng.range(-10, 12));
  return { rain, stars, motes, stoneTints };
}

let cachedSeed = null;
let cachedAtmo = null;
function getAtmo(seed) {
  if (cachedSeed !== seed || !cachedAtmo) {
    cachedSeed = seed;
    cachedAtmo = buildAtmosphere(seed);
  }
  return cachedAtmo;
}

export function renderScene(ctx, state) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  ctx.clip();

  if (state.room === 'pier') drawPierRoom(ctx, state);
  else if (state.room === 'parlor') drawParlorRoom(ctx, state);
  else if (state.room === 'belfry') drawBelfryRoom(ctx, state);
  else drawVaultRoom(ctx, state);

  drawHotspotAffordances(ctx, state);
  drawOldHalvor(ctx, state);
  drawMaren(ctx, state);
  drawForegroundAtmosphere(ctx, state);

  if (state.transitionAlpha > 0.005) {
    ctx.fillStyle = `rgba(7, 12, 18, ${Math.min(1, state.transitionAlpha)})`;
    ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  }
  ctx.restore();
}

// ============================================================================
// ROOM I: LOW-TIDE PIER (Painterly Twilight Coastal Masterpiece)
// ============================================================================
function drawPierRoom(ctx, state) {
  const t = state.time;
  const atmo = getAtmo(state.seed);
  const firePulse = 0.88 + Math.sin(t * 7.2) * 0.10 + Math.sin(t * 13.1) * 0.04;

  // 1. Layered stormy sea-glass twilight sky
  const sky = ctx.createLinearGradient(0, 0, 0, 345);
  sky.addColorStop(0, '#091522');
  sky.addColorStop(0.38, '#132b40');
  sky.addColorStop(0.74, '#244b5e');
  sky.addColorStop(1, '#3f636b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 350);

  // Moonlit atmospheric glow & soft sea-mist band along horizon
  const moonHalo = ctx.createRadialGradient(232, 108, 12, 232, 108, 195);
  moonHalo.addColorStop(0, 'rgba(234, 244, 238, 0.48)');
  moonHalo.addColorStop(0.38, 'rgba(136, 186, 194, 0.20)');
  moonHalo.addColorStop(1, 'rgba(20, 42, 62, 0)');
  ctx.fillStyle = moonHalo;
  ctx.fillRect(20, 0, 440, 310);

  ctx.fillStyle = '#ebf3ec';
  ctx.beginPath();
  ctx.arc(232, 108, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(162, 188, 192, 0.25)';
  ctx.beginPath();
  ctx.arc(226, 103, 7, 0, Math.PI * 2);
  ctx.arc(240, 114, 5, 0, Math.PI * 2);
  ctx.fill();

  for (const s of atmo.stars) {
    const twinkle = 0.35 + 0.4 * Math.sin(t * 1.8 + s.phase);
    ctx.fillStyle = `rgba(225, 242, 245, ${twinkle})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sweeping golden lighthouse beam overhead once rekindled!
  if (state.flags.beaconLit) {
    const sweep = Math.sin(t * 0.9) * 0.24;
    ctx.save();
    ctx.translate(1075, 42);
    ctx.rotate(-0.18 + sweep);
    const beam = ctx.createLinearGradient(0, 0, -980, 0);
    beam.addColorStop(0, 'rgba(255, 228, 138, 0.62)');
    beam.addColorStop(0.45, 'rgba(255, 198, 92, 0.24)');
    beam.addColorStop(1, 'rgba(255, 180, 70, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(-980, -170);
    ctx.lineTo(-980, 120);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Painterly multi-puff cloud banks with silver moonlit rims
  drawPaintedCloudBank(ctx, 190 + Math.sin(t * 0.12) * 12, 148, 1.1, 'rgba(15, 34, 50, 0.58)', true);
  drawPaintedCloudBank(ctx, 560 + Math.cos(t * 0.11) * 16, 112, 1.35, 'rgba(19, 41, 58, 0.50)', true);
  drawPaintedCloudBank(ctx, 810 + Math.sin(t * 0.15) * 10, 168, 1.05, 'rgba(16, 36, 52, 0.55)', false);

  // 2. Layered Hesper Shoal craggy headlands + distant harbor spit
  ctx.fillStyle = '#183345';
  ctx.beginPath();
  ctx.moveTo(0, 326);
  ctx.lineTo(96, 294);
  ctx.lineTo(222, 310);
  ctx.lineTo(368, 274);
  ctx.lineTo(506, 296);
  ctx.lineTo(664, 272);
  ctx.lineTo(840, 308);
  ctx.lineTo(940, 328);
  ctx.lineTo(0, 336);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0f2232';
  ctx.beginPath();
  ctx.moveTo(0, 328);
  ctx.lineTo(148, 288);
  ctx.lineTo(290, 306);
  ctx.lineTo(436, 270);
  ctx.lineTo(598, 314);
  ctx.lineTo(760, 294);
  ctx.lineTo(940, 326);
  ctx.lineTo(940, 360);
  ctx.lineTo(0, 360);
  ctx.closePath();
  ctx.fill();

  // Pale blinking Hesper buoy light on distant shoal
  const buoyPulse = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 2.4)), 4);
  ctx.fillStyle = `rgba(195, 245, 224, ${buoyPulse})`;
  ctx.beginPath();
  ctx.arc(434, 282, 3.2, 0, Math.PI * 2);
  ctx.fill();
  const buoyHalo = ctx.createRadialGradient(434, 282, 1, 434, 282, 24);
  buoyHalo.addColorStop(0, `rgba(170, 240, 220, ${0.52 * buoyPulse})`);
  buoyHalo.addColorStop(1, 'rgba(170, 240, 220, 0)');
  ctx.fillStyle = buoyHalo;
  ctx.beginPath();
  ctx.arc(434, 282, 24, 0, Math.PI * 2);
  ctx.fill();

  // 3. Rolling dark harbor water with golden lantern & moon reflections + white surf foam
  const sea = ctx.createLinearGradient(0, 322, 0, 476);
  sea.addColorStop(0, '#142c3e');
  sea.addColorStop(0.5, '#0c1c29');
  sea.addColorStop(1, '#08121b');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 322, CANVAS_WIDTH, 160);

  for (let i = 0; i < 18; i++) {
    const ry = 334 + i * 7.2;
    const waveOffset = Math.sin(t * 1.9 + i * 0.7) * 14;
    ctx.fillStyle = `rgba(196, 226, 228, ${0.15 - i * 0.005})`;
    ctx.fillRect(195 + waveOffset - i * 1.8, ry, 78 + i * 3.5, 2.2);
    ctx.fillStyle = `rgba(248, 178, 86, ${(0.24 - i * 0.007) * firePulse})`;
    ctx.fillRect(775 - waveOffset * 0.7, ry, 150 - i * 2, 2.5);
  }
  // Soft foam edge breaking against pier stonework
  ctx.strokeStyle = 'rgba(182, 218, 224, 0.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let wx = 0; wx <= 900; wx += 28) {
    const wy = 446 + Math.sin(t * 2.4 + wx * 0.03) * 2.5;
    if (wx === 0) ctx.moveTo(wx, wy);
    else ctx.lineTo(wx, wy);
  }
  ctx.stroke();

  // Moored weathered wooden dory with interior ribs, oar & mooring line
  const boatBob = Math.sin(t * 1.8) * 3.5;
  ctx.save();
  ctx.translate(94, 398 + boatBob);
  ctx.rotate(Math.sin(t * 1.5) * 0.035);
  ctx.fillStyle = '#251d19';
  ctx.beginPath();
  ctx.moveTo(-78, -6);
  ctx.lineTo(74, -10);
  ctx.quadraticCurveTo(56, 18, 0, 20);
  ctx.quadraticCurveTo(-56, 18, -78, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6c5846';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-74, -5);
  ctx.lineTo(70, -9);
  ctx.stroke();
  // Oar resting diagonally across gunwale
  ctx.strokeStyle = '#8b7155';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-42, -11);
  ctx.lineTo(44, -4);
  ctx.stroke();
  ctx.restore();
  // Slack hemp mooring rope from dory bow to left harbor piling
  ctx.strokeStyle = '#7e6c54';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(160, 392 + boatBob);
  ctx.quadraticCurveTo(146, 424, 128, 434);
  ctx.stroke();

  // 4. Towering Stone Beacon & Bellhouse Facade (Right architectural anchor!)
  const towerGrad = ctx.createLinearGradient(888, 0, 1280, 480);
  towerGrad.addColorStop(0, '#3e4c56');
  towerGrad.addColorStop(0.32, '#2a3640');
  towerGrad.addColorStop(1, '#141d26');
  ctx.fillStyle = towerGrad;
  ctx.beginPath();
  ctx.moveTo(918, 0);
  ctx.lineTo(1280, 0);
  ctx.lineTo(1280, 505);
  ctx.lineTo(892, 486);
  ctx.closePath();
  ctx.fill();

  // Individual painterly dressed limestone blocks with subtle variation & sea-moss patches
  let tileIdx = 0;
  for (let row = 0; row < 16; row++) {
    const ry = 18 + row * 30;
    const leftEdge = 916 - row * 1.5;
    for (let col = 0; col < 6; col++) {
      const rx = leftEdge + col * 68 - (row % 2) * 28;
      const tint = atmo.stoneTints[tileIdx++ % atmo.stoneTints.length];
      ctx.fillStyle = `rgba(${56 + tint}, ${70 + tint}, ${80 + tint}, 0.22)`;
      ctx.fillRect(Math.max(leftEdge, rx + 1), ry + 1, 64, 27);
    }
    ctx.strokeStyle = 'rgba(10, 17, 24, 0.48)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(leftEdge, ry);
    ctx.lineTo(1280, ry);
    ctx.stroke();
  }
  // Carved stone corner quoins catching moonlight along left tower edge
  for (let q = 0; q < 14; q++) {
    const qy = 22 + q * 32;
    const qx = 915 - q * 1.6;
    ctx.fillStyle = q % 2 === 0 ? 'rgba(92, 114, 126, 0.35)' : 'rgba(68, 86, 98, 0.30)';
    ctx.fillRect(qx, qy, q % 2 === 0 ? 34 : 22, 26);
  }
  // Hanging wrought-iron harbor sconce lamp on left wall beside door
  ctx.strokeStyle = '#1b222a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(906, 250);
  ctx.lineTo(874, 250);
  ctx.lineTo(874, 270);
  ctx.stroke();
  const wallLampGlow = ctx.createRadialGradient(874, 278, 3, 874, 278, 72);
  wallLampGlow.addColorStop(0, `rgba(255, 222, 134, ${0.85 * firePulse})`);
  wallLampGlow.addColorStop(0.4, `rgba(244, 168, 66, ${0.28 * firePulse})`);
  wallLampGlow.addColorStop(1, 'rgba(244, 168, 66, 0)');
  ctx.fillStyle = wallLampGlow;
  ctx.beginPath();
  ctx.arc(874, 278, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff0b8';
  ctx.fillRect(869, 270, 10, 14);

  // Upper gallery window glowing warm amber high on the tower
  const winGlow = ctx.createRadialGradient(1041, 98, 12, 1041, 98, 76);
  winGlow.addColorStop(0, 'rgba(255, 206, 112, 0.42)');
  winGlow.addColorStop(1, 'rgba(255, 180, 72, 0)');
  ctx.fillStyle = winGlow;
  ctx.beginPath();
  ctx.arc(1041, 98, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state.flags.beaconLit ? '#ffea9c' : '#e0a24b';
  ctx.beginPath();
  ctx.roundRect(1018, 62, 46, 74, [23, 23, 4, 4]);
  ctx.fill();
  ctx.strokeStyle = '#1d252e';
  ctx.lineWidth = 4;
  ctx.strokeRect(1018, 98, 46, 38);
  ctx.beginPath();
  ctx.moveTo(1041, 62);
  ctx.lineTo(1041, 136);
  ctx.stroke();

  // Arched Oak Bellhouse Door (Hotspot: bellhouse_door)
  const doorGlow = ctx.createRadialGradient(1036, 344, 18, 1036, 344, 175);
  doorGlow.addColorStop(0, `rgba(255, 194, 94, ${0.46 * firePulse})`);
  doorGlow.addColorStop(1, 'rgba(255, 160, 62, 0)');
  ctx.fillStyle = doorGlow;
  ctx.beginPath();
  ctx.arc(1036, 344, 175, 0, Math.PI * 2);
  ctx.fill();

  // Carved voussoir limestone doorframe arch
  ctx.fillStyle = '#4c5964';
  ctx.beginPath();
  ctx.roundRect(962, 206, 148, 280, [74, 74, 4, 4]);
  ctx.fill();
  ctx.strokeStyle = '#242f38';
  ctx.lineWidth = 2;
  ctx.stroke();

  const oakGrad = ctx.createLinearGradient(976, 220, 1096, 480);
  oakGrad.addColorStop(0, '#623d1f');
  oakGrad.addColorStop(0.6, '#3f2512');
  oakGrad.addColorStop(1, '#26150a');
  ctx.fillStyle = oakGrad;
  ctx.beginPath();
  ctx.roundRect(976, 222, 120, 260, [60, 60, 2, 2]);
  ctx.fill();

  ctx.strokeStyle = '#1f1209';
  ctx.lineWidth = 2;
  for (let px = 998; px <= 1076; px += 20) {
    ctx.beginPath();
    ctx.moveTo(px, 232);
    ctx.lineTo(px, 480);
    ctx.stroke();
  }
  // Wrought-iron strap hinges across oak planks
  ctx.fillStyle = '#1b1d21';
  ctx.fillRect(1048, 346, 48, 8);
  ctx.fillRect(1048, 424, 48, 8);

  // Glowing amber porthole transom window
  ctx.fillStyle = '#ffd47e';
  ctx.beginPath();
  ctx.arc(1036, 294, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#312012';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(1036, 294, 24, 0, Math.PI * 2);
  ctx.moveTo(1012, 294);
  ctx.lineTo(1060, 294);
  ctx.moveTo(1036, 270);
  ctx.lineTo(1036, 318);
  ctx.stroke();
  ctx.strokeStyle = '#ecc060';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(1002, 378, 9, 0, Math.PI * 2);
  ctx.stroke();

  // 5. Wet Flagstone Pier Deck & Reflective Rain Puddles
  const pierGrad = ctx.createLinearGradient(0, 444, 0, SCENE_HEIGHT);
  pierGrad.addColorStop(0, '#323f4b');
  pierGrad.addColorStop(0.35, '#25313c');
  pierGrad.addColorStop(1, '#141c24');
  ctx.fillStyle = pierGrad;
  ctx.beginPath();
  ctx.moveTo(0, 456);
  ctx.lineTo(1280, 446);
  ctx.lineTo(1280, SCENE_HEIGHT);
  ctx.lineTo(0, SCENE_HEIGHT);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#43525e';
  ctx.fillRect(0, 450, 916, 12);
  ctx.strokeStyle = 'rgba(156, 194, 210, 0.30)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 451);
  ctx.lineTo(916, 451);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(11, 18, 25, 0.48)';
  ctx.lineWidth = 1.5;
  for (let row = 0; row < 5; row++) {
    const ry = 472 + row * 28;
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(1280, ry);
    ctx.stroke();
  }
  for (let i = -2; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 96, 454);
    ctx.lineTo(i * 116 - 90, SCENE_HEIGHT);
    ctx.stroke();
  }

  // Glistening rain puddle reflecting moonlight on left pier
  ctx.fillStyle = 'rgba(126, 174, 190, 0.16)';
  ctx.beginPath();
  ctx.ellipse(278, 528, 64, 14, -0.04, 0, Math.PI * 2);
  ctx.fill();

  // Warm amber spill on wet cobblestones from brazier & door
  const brazierPool = ctx.createRadialGradient(838, 492, 16, 838, 492, 248);
  brazierPool.addColorStop(0, `rgba(255, 182, 78, ${0.40 * firePulse})`);
  brazierPool.addColorStop(0.5, `rgba(224, 128, 46, ${0.16 * firePulse})`);
  brazierPool.addColorStop(1, 'rgba(224, 128, 46, 0)');
  ctx.fillStyle = brazierPool;
  ctx.beginPath();
  ctx.ellipse(838, 504, 250, 64, 0, 0, Math.PI * 2);
  ctx.fill();

  drawDriftwoodCrate(ctx, state.flags.crateOpened);
  drawMooringBell(ctx, state, t);
  drawTideLedgerLectern(ctx, t, firePulse);
  drawHarborBrazier(ctx, 846, 488, t, firePulse);
}

function drawPaintedCloudBank(ctx, cx, cy, scale, color, moonRim) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const traceCloud = (dy) => {
    ctx.beginPath();
    ctx.moveTo(-175, 16 + dy);
    ctx.quadraticCurveTo(-150, -8 + dy, -95, -4 + dy);
    ctx.quadraticCurveTo(-55, -34 + dy, 4, -22 + dy);
    ctx.quadraticCurveTo(56, -38 + dy, 108, -10 + dy);
    ctx.quadraticCurveTo(156, -12 + dy, 178, 16 + dy);
    ctx.quadraticCurveTo(60, 26 + dy, -175, 16 + dy);
    ctx.closePath();
  };

  if (moonRim) {
    ctx.fillStyle = 'rgba(182, 218, 224, 0.16)';
    traceCloud(-3);
    ctx.fill();
  }
  ctx.fillStyle = color;
  traceCloud(0);
  ctx.fill();
  ctx.restore();
}

function drawDriftwoodCrate(ctx, opened) {
  ctx.save();
  ctx.translate(114, 428);
  ctx.fillStyle = 'rgba(5, 10, 16, 0.6)';
  ctx.beginPath();
  ctx.ellipse(58, 86, 66, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Harbor piling with coiled mooring rope
  ctx.fillStyle = '#29211b';
  ctx.fillRect(6, -20, 26, 106);
  ctx.strokeStyle = '#7c6951';
  ctx.lineWidth = 3;
  for (let ry = 14; ry <= 28; ry += 7) {
    ctx.beginPath();
    ctx.moveTo(4, ry);
    ctx.lineTo(34, ry + 5);
    ctx.stroke();
  }

  const crateGrad = ctx.createLinearGradient(0, 16, 114, 84);
  crateGrad.addColorStop(0, '#634934');
  crateGrad.addColorStop(0.6, '#412f21');
  crateGrad.addColorStop(1, '#261b13');
  ctx.fillStyle = crateGrad;
  ctx.beginPath();
  ctx.roundRect(14, 24, 96, 60, 4);
  ctx.fill();
  ctx.strokeStyle = '#23170e';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 24, 96, 60);
  ctx.beginPath();
  ctx.moveTo(14, 44);
  ctx.lineTo(110, 44);
  ctx.moveTo(14, 64);
  ctx.lineTo(110, 64);
  ctx.stroke();

  // Iron corner brackets
  ctx.fillStyle = '#2c3238';
  ctx.fillRect(14, 24, 10, 12);
  ctx.fillRect(100, 24, 10, 12);
  ctx.fillRect(14, 72, 10, 12);
  ctx.fillRect(100, 72, 10, 12);

  ctx.save();
  if (opened) {
    ctx.translate(16, 22);
    ctx.rotate(-0.34);
    ctx.fillStyle = '#523b28';
    ctx.fillRect(0, -10, 94, 12);
  } else {
    ctx.fillStyle = '#6d5239';
    ctx.fillRect(10, 16, 104, 12);
    ctx.fillStyle = '#9c5c34';
    ctx.fillRect(54, 18, 16, 24);
    ctx.strokeStyle = '#eba95e';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 26, 12, 12);
  }
  ctx.restore();
  ctx.restore();
}

function drawMooringBell(ctx, state, t) {
  const repaired = state.flags.pierBellRepaired;
  const sway = repaired ? Math.sin(t * 2.3) * 0.09 : Math.sin(t * 0.9) * 0.018;

  ctx.save();
  ctx.translate(322, 468);
  ctx.fillStyle = '#332922';
  ctx.fillRect(-46, -218, 14, 218);
  ctx.fillRect(32, -218, 14, 218);
  ctx.fillStyle = '#47392f';
  ctx.fillRect(-58, -224, 116, 16);
  ctx.strokeStyle = '#2b221c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-36, -182);
  ctx.lineTo(-10, -214);
  ctx.moveTo(36, -182);
  ctx.lineTo(10, -214);
  ctx.stroke();

  ctx.save();
  ctx.translate(0, -208);
  ctx.rotate(sway);
  ctx.fillStyle = '#2b2e33';
  ctx.fillRect(-16, 0, 32, 12);

  const bellGrad = ctx.createLinearGradient(-32, 12, 34, 86);
  bellGrad.addColorStop(0, '#3e6d68');
  bellGrad.addColorStop(0.38, '#7d8f66');
  bellGrad.addColorStop(0.75, '#bf9044');
  bellGrad.addColorStop(1, '#4b3b22');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-14, 12);
  ctx.quadraticCurveTo(-22, 44, -36, 76);
  ctx.quadraticCurveTo(0, 86, 36, 76);
  ctx.quadraticCurveTo(22, 44, 14, 12);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#f2cc7c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, 18);
  ctx.quadraticCurveTo(20, 46, 32, 74);
  ctx.stroke();

  if (repaired) {
    ctx.fillStyle = '#f4c762';
    ctx.beginPath();
    ctx.arc(0, 80, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c4a876';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 88);
    ctx.quadraticCurveTo(8, 126, 4, 162);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function drawTideLedgerLectern(ctx, t, firePulse) {
  ctx.save();
  ctx.translate(560, 476);
  ctx.fillStyle = 'rgba(4, 10, 16, 0.58)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 42, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#202b36';
  ctx.fillRect(-10, -72, 20, 72);
  ctx.fillStyle = '#2e3c4a';
  ctx.beginPath();
  ctx.roundRect(-24, -10, 48, 12, 4);
  ctx.fill();

  ctx.fillStyle = '#47311f';
  ctx.beginPath();
  ctx.moveTo(-42, -68);
  ctx.lineTo(42, -78);
  ctx.lineTo(48, -56);
  ctx.lineTo(-36, -46);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ece0bc';
  ctx.beginPath();
  ctx.moveTo(-34, -70);
  ctx.lineTo(34, -80);
  ctx.lineTo(38, -60);
  ctx.lineTo(-30, -51);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5c422c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -75);
  ctx.lineTo(4, -56);
  ctx.moveTo(-24, -64);
  ctx.lineTo(-6, -67);
  ctx.moveTo(10, -70);
  ctx.lineTo(28, -73);
  ctx.stroke();

  ctx.strokeStyle = '#c89a45';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(22, -76);
  ctx.quadraticCurveTo(32, -108, 6, -106);
  ctx.stroke();
  const sconceGlow = ctx.createRadialGradient(4, -98, 3, 4, -84, 72);
  sconceGlow.addColorStop(0, `rgba(255, 226, 144, ${0.80 * firePulse})`);
  sconceGlow.addColorStop(0.5, `rgba(244, 174, 74, ${0.26 * firePulse})`);
  sconceGlow.addColorStop(1, 'rgba(244, 174, 74, 0)');
  ctx.fillStyle = sconceGlow;
  ctx.beginPath();
  ctx.arc(4, -84, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff2c2';
  ctx.beginPath();
  ctx.arc(4, -101, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#7c8b96';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(-28, -54);
  ctx.quadraticCurveTo(-24, -26, -8, -32);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawHarborBrazier(ctx, x, y, t, firePulse) {
  ctx.save();
  ctx.translate(x, y);
  const aura = ctx.createRadialGradient(0, -68, 8, 0, -62, 176);
  aura.addColorStop(0, `rgba(255, 208, 112, ${0.68 * firePulse})`);
  aura.addColorStop(0.45, `rgba(236, 126, 40, ${0.25 * firePulse})`);
  aura.addColorStop(1, 'rgba(236, 100, 30, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -62, 176, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1c222a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-22, 4);
  ctx.lineTo(-8, -56);
  ctx.moveTo(22, 4);
  ctx.lineTo(8, -56);
  ctx.moveTo(0, 6);
  ctx.lineTo(0, -56);
  ctx.stroke();

  ctx.fillStyle = '#232830';
  ctx.beginPath();
  ctx.moveTo(-28, -76);
  ctx.lineTo(28, -76);
  ctx.lineTo(18, -50);
  ctx.lineTo(-18, -50);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    const sway = Math.sin(t * 7 + i * 1.9) * 5;
    const h = 24 + Math.sin(t * 9.5 + i * 2.1) * 8;
    ctx.fillStyle = i % 2 === 0 ? '#ff9d3b' : '#ffe285';
    ctx.beginPath();
    ctx.moveTo(-16 + i * 10, -72);
    ctx.quadraticCurveTo(-12 + i * 10 + sway, -72 - h, -6 + i * 10, -72);
    ctx.fill();
  }
  ctx.strokeStyle = '#181c22';
  ctx.lineWidth = 3;
  for (let rx = -16; rx <= 16; rx += 8) {
    ctx.beginPath();
    ctx.moveTo(rx, -76);
    ctx.lineTo(rx * 0.72, -52);
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// ROOM II: BELLHOUSE PARLOR (Warm Mahogany Workshop, Chart, Shelf & Clock)
// ============================================================================
function drawParlorRoom(ctx, state) {
  const t = state.time;
  const firePulse = 0.88 + Math.sin(t * 6.5) * 0.1;

  // 1. Deep paneled mahogany walls with wainscoting & ceiling rafters
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 466);
  wallGrad.addColorStop(0, '#191311');
  wallGrad.addColorStop(0.5, '#2d211b');
  wallGrad.addColorStop(1, '#402c20');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 470);

  ctx.strokeStyle = 'rgba(15, 10, 8, 0.55)';
  ctx.lineWidth = 2;
  for (let wx = 40; wx < CANVAS_WIDTH; wx += 92) {
    ctx.strokeRect(wx, 118, 76, 336);
  }
  // Chair rail molding
  ctx.fillStyle = '#4c3322';
  ctx.fillRect(0, 246, CANVAS_WIDTH, 7);
  ctx.fillStyle = '#1b1310';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 48);
  for (let bx = 120; bx < CANVAS_WIDTH; bx += 260) {
    ctx.fillRect(bx, 0, 28, 96);
  }

  // Framed coastal nautical chart of Vellum Key hanging above the workbench!
  ctx.save();
  ctx.translate(698, 134);
  ctx.fillStyle = '#4f351f';
  ctx.fillRect(0, 0, 176, 114);
  ctx.fillStyle = '#e5d4ae';
  ctx.fillRect(8, 8, 160, 98);
  // Hand-drawn island coast & compass rose on chart
  ctx.strokeStyle = '#6c5134';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(20, 78);
  ctx.quadraticCurveTo(56, 36, 98, 52);
  ctx.quadraticCurveTo(126, 62, 152, 34);
  ctx.stroke();
  ctx.strokeStyle = '#9e4d2c';
  ctx.beginPath();
  ctx.arc(128, 76, 14, 0, Math.PI * 2);
  ctx.moveTo(128, 58);
  ctx.lineTo(128, 94);
  ctx.moveTo(110, 76);
  ctx.lineTo(146, 76);
  ctx.stroke();
  ctx.restore();

  // Bell-founder's wall shelf holding 3 bronze sample bells above the hearth!
  ctx.fillStyle = '#4a311e';
  ctx.fillRect(242, 198, 168, 10);
  for (let i = 0; i < 3; i++) {
    const bx = 278 + i * 48;
    ctx.fillStyle = i === 1 ? '#588276' : '#c69948';
    ctx.beginPath();
    ctx.arc(bx, 186, 10 - i, Math.PI, Math.PI * 2);
    ctx.lineTo(bx + 12 - i, 198);
    ctx.lineTo(bx - 12 + i, 198);
    ctx.closePath();
    ctx.fill();
  }

  // Plank timber floor with warm hearth & lamp reflections
  const floorGrad = ctx.createLinearGradient(0, 462, 0, SCENE_HEIGHT);
  floorGrad.addColorStop(0, '#412b1d');
  floorGrad.addColorStop(0.55, '#2d1d13');
  floorGrad.addColorStop(1, '#1a110c');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 462, CANVAS_WIDTH, SCENE_HEIGHT - 462);

  ctx.strokeStyle = 'rgba(14, 9, 6, 0.55)';
  ctx.lineWidth = 1.6;
  for (let fy = 478; fy < SCENE_HEIGHT; fy += 22) {
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(CANVAS_WIDTH, fy);
    ctx.stroke();
  }

  // 2. Left Arched Storm Door back to Pier
  ctx.fillStyle = '#1b2d3b';
  ctx.beginPath();
  ctx.roundRect(58, 222, 118, 248, [58, 58, 2, 2]);
  ctx.fill();
  ctx.fillStyle = '#3a2618';
  ctx.beginPath();
  ctx.roundRect(68, 232, 98, 236, [48, 48, 2, 2]);
  ctx.fill();
  ctx.fillStyle = '#7fb6c4';
  ctx.beginPath();
  ctx.arc(117, 294, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#23160d';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#e2b55a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(146, 368, 7, 0, Math.PI * 2);
  ctx.stroke();

  // 3. Stone Hearth & Steaming Copper Brine-Kettle (hearth_kettle)
  const hearthGlow = ctx.createRadialGradient(324, 396, 18, 324, 396, 230);
  hearthGlow.addColorStop(0, `rgba(255, 178, 76, ${0.48 * firePulse})`);
  hearthGlow.addColorStop(0.55, `rgba(218, 112, 38, ${0.18 * firePulse})`);
  hearthGlow.addColorStop(1, 'rgba(218, 112, 38, 0)');
  ctx.fillStyle = hearthGlow;
  ctx.beginPath();
  ctx.arc(324, 396, 230, 0, Math.PI * 2);
  ctx.fill();

  // Dressed stone hearth masonry
  ctx.fillStyle = '#3d4147';
  ctx.fillRect(240, 268, 170, 198);
  ctx.strokeStyle = 'rgba(18, 20, 24, 0.5)';
  ctx.lineWidth = 1.5;
  for (let sy = 294; sy < 466; sy += 26) {
    ctx.beginPath();
    ctx.moveTo(240, sy);
    ctx.lineTo(410, sy);
    ctx.stroke();
  }
  ctx.fillStyle = '#5a4332';
  ctx.fillRect(226, 252, 198, 20);
  // Brass candlestick on mantelpiece
  ctx.fillStyle = '#e2b454';
  ctx.fillRect(256, 234, 6, 18);
  ctx.fillStyle = '#fff0b2';
  ctx.beginPath();
  ctx.arc(259, 229, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#18100d';
  ctx.beginPath();
  ctx.roundRect(268, 322, 114, 144, [52, 52, 0, 0]);
  ctx.fill();

  for (let i = 0; i < 5; i++) {
    const h = 22 + Math.sin(t * 8.4 + i * 1.7) * 7;
    ctx.fillStyle = i % 2 === 0 ? '#ff8e2b' : '#ffe17d';
    ctx.beginPath();
    ctx.moveTo(286 + i * 16, 456);
    ctx.quadraticCurveTo(294 + i * 16 + Math.sin(t * 6 + i) * 4, 456 - h, 304 + i * 16, 456);
    ctx.fill();
  }

  ctx.strokeStyle = '#1d1d21';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(324, 322);
  ctx.lineTo(324, 368);
  ctx.stroke();
  const kettleGrad = ctx.createRadialGradient(316, 384, 6, 324, 392, 34);
  kettleGrad.addColorStop(0, '#f5b672');
  kettleGrad.addColorStop(0.55, '#ad5d2c');
  kettleGrad.addColorStop(1, '#4c2614');
  ctx.fillStyle = kettleGrad;
  ctx.beginPath();
  ctx.ellipse(324, 394, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#cc793e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(348, 390);
  ctx.quadraticCurveTo(366, 384, 372, 368);
  ctx.stroke();

  // Volumetric curling steam plume rising from spout
  for (let i = 0; i < 9; i++) {
    const p = (t * 0.42 + i * 0.11) % 1;
    const sx = 373 + Math.sin(p * 7 + i) * 10 + p * 14;
    const sy = 362 - p * 98;
    ctx.fillStyle = `rgba(238, 244, 246, ${(1 - p) * 0.48})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 5 + p * 16, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Centerpiece: Ornate Mahogany Pendulum Tide-Clock (tide_clock)
  ctx.save();
  ctx.translate(558, 464);
  const clockGrad = ctx.createLinearGradient(-56, -334, 58, 0);
  clockGrad.addColorStop(0, '#603820');
  clockGrad.addColorStop(0.5, '#3e2212');
  clockGrad.addColorStop(1, '#24120a');
  ctx.fillStyle = clockGrad;
  ctx.beginPath();
  ctx.roundRect(-52, -310, 104, 310, [14, 14, 2, 2]);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -304, 52, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e5b550';
  ctx.beginPath();
  ctx.arc(0, -360, 8, 0, Math.PI * 2);
  ctx.fill();

  // Blue-and-gold lunar tide phase lunette inside pediment
  ctx.fillStyle = '#183345';
  ctx.beginPath();
  ctx.arc(0, -304, 30, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2cc6c';
  ctx.beginPath();
  ctx.arc(10, -315, 7, 0, Math.PI * 2);
  ctx.fill();

  // Clock dial with Roman hour ticks
  ctx.fillStyle = '#f1e3bf';
  ctx.beginPath();
  ctx.arc(0, -258, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8953e';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#47341e';
  ctx.lineWidth = 1.6;
  for (let h = 0; h < 12; h++) {
    const a = (h * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 26, -258 + Math.sin(a) * 26);
    ctx.lineTo(Math.cos(a) * 32, -258 + Math.sin(a) * 32);
    ctx.stroke();
  }
  ctx.strokeStyle = '#1e1916';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -258);
  ctx.lineTo(14, -276);
  ctx.moveTo(0, -258);
  ctx.lineTo(-18, -248);
  ctx.stroke();

  ctx.fillStyle = '#18100c';
  ctx.fillRect(-30, -206, 60, 164);
  ctx.strokeStyle = '#996e2e';
  ctx.lineWidth = 2;
  ctx.strokeRect(-30, -206, 60, 164);
  const swing = Math.sin(t * 2.1) * 0.22;
  ctx.save();
  ctx.translate(0, -202);
  ctx.rotate(swing);
  ctx.strokeStyle = '#d9a74c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 128);
  ctx.stroke();
  ctx.fillStyle = '#f4cb6e';
  ctx.beginPath();
  ctx.arc(0, 132, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // 5. Bell-Founder's Workbench & Banker Lamp (workbench)
  ctx.save();
  ctx.translate(690, 314);
  const lampGlow = ctx.createRadialGradient(132, 26, 8, 120, 62, 175);
  lampGlow.addColorStop(0, `rgba(255, 226, 136, ${0.68 * firePulse})`);
  lampGlow.addColorStop(0.5, 'rgba(232, 160, 62, 0.20)');
  lampGlow.addColorStop(1, 'rgba(232, 160, 62, 0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(120, 62, 175, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#533722';
  ctx.fillRect(0, 58, 198, 18);
  ctx.fillStyle = '#362214';
  ctx.fillRect(14, 76, 16, 78);
  ctx.fillRect(168, 76, 16, 78);
  ctx.fillRect(24, 118, 148, 10);
  // Lower shelf brass oilcan & wood mallet
  ctx.fillStyle = '#c89a47';
  ctx.beginPath();
  ctx.roundRect(42, 96, 18, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#6c492d';
  ctx.fillRect(108, 104, 34, 14);

  // Blueprint scroll, brass calipers & banker's lamp on tabletop
  ctx.fillStyle = '#ebd9b2';
  ctx.fillRect(16, 48, 72, 12);
  ctx.strokeStyle = '#6b5134';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(20, 51, 64, 6);

  ctx.fillStyle = '#c8983e';
  ctx.fillRect(132, 28, 8, 30);
  ctx.fillStyle = '#247359';
  ctx.beginPath();
  ctx.moveTo(112, 28);
  ctx.lineTo(158, 28);
  ctx.lineTo(148, 10);
  ctx.lineTo(122, 10);
  ctx.closePath();
  ctx.fill();

  if (!state.flags.pinchersTaken) {
    ctx.strokeStyle = '#a4b3bf';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(64, 52);
    ctx.lineTo(106, 46);
    ctx.moveTo(66, 56);
    ctx.lineTo(104, 56);
    ctx.stroke();
    ctx.strokeStyle = '#f2cc6c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(88, 52, 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 6. Heavy Brass Tide-Vault Floor Hatch (cellar_hatch)
  ctx.save();
  ctx.translate(636, 532);
  if (state.flags.vaultUnlocked) {
    const vaultGlow = ctx.createRadialGradient(0, 0, 12, 0, 0, 125);
    vaultGlow.addColorStop(0, 'rgba(72, 210, 200, 0.68)');
    vaultGlow.addColorStop(1, 'rgba(20, 78, 82, 0)');
    ctx.fillStyle = vaultGlow;
    ctx.beginPath();
    ctx.ellipse(0, 0, 125, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d2b30';
    ctx.beginPath();
    ctx.roundRect(-94, -26, 188, 52, 8);
    ctx.fill();
    ctx.fillStyle = '#24585c';
    for (let s = 0; s < 3; s++) {
      ctx.fillRect(-76 + s * 14, -18 + s * 12, 152 - s * 28, 8);
    }
    ctx.strokeStyle = '#c89b49';
    ctx.lineWidth = 4;
    ctx.strokeRect(-96, -28, 192, 56);
  } else {
    ctx.fillStyle = '#332216';
    ctx.beginPath();
    ctx.roundRect(-98, -28, 196, 56, 8);
    ctx.fill();
    ctx.strokeStyle = '#9b7434';
    ctx.lineWidth = 4;
    ctx.stroke();
    for (const r of [24, 17, 10]) {
      ctx.strokeStyle = '#ebb85c';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.45, r * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 7. Ornate Wrought-Iron Spiral Staircase to Belfry (belfry_stairs)
  ctx.save();
  ctx.translate(1056, 470);
  // Arched stone stairwell alcove & moonlight shaft from cupola above
  ctx.fillStyle = '#182530';
  ctx.beginPath();
  ctx.roundRect(-92, -372, 210, 372, [96, 96, 0, 0]);
  ctx.fill();
  const stairLight = ctx.createLinearGradient(0, -372, 0, 0);
  stairLight.addColorStop(0, 'rgba(134, 198, 216, 0.36)');
  stairLight.addColorStop(1, 'rgba(134, 198, 216, 0)');
  ctx.fillStyle = stairLight;
  ctx.beginPath();
  ctx.roundRect(-84, -364, 194, 364, [90, 90, 0, 0]);
  ctx.fill();

  ctx.fillStyle = '#202830';
  ctx.fillRect(-10, -364, 20, 364);

  // Curved brass handrail path behind & in front of cast-iron treads
  ctx.strokeStyle = '#c89b49';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let i = 0; i < 11; i++) {
    const sy = -44 - i * 31;
    const sx = Math.sin(i * 0.58) * 68 + 18;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();

  for (let i = 0; i < 11; i++) {
    const sy = -24 - i * 31;
    const sweep = Math.sin(i * 0.58) * 68;
    ctx.fillStyle = i % 2 === 0 ? '#303b46' : '#252f38';
    ctx.beginPath();
    ctx.roundRect(Math.min(0, sweep) - 12, sy, Math.abs(sweep) + 46, 12, 3);
    ctx.fill();
    ctx.strokeStyle = '#9c7838';
    ctx.lineWidth = 1.8;
    const rx = sweep + (sweep >= 0 ? 30 : -8);
    ctx.beginPath();
    ctx.moveTo(rx, sy);
    ctx.lineTo(rx, sy - 30);
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// ROOM III: LANTERN BELFRY (Storm-Lashed Panoramic Cupola & Fresnel Drum)
// ============================================================================
function drawBelfryRoom(ctx, state) {
  const t = state.time;
  const lit = state.flags.beaconLit;
  const warm = lit ? Math.min(1, state.flags.beaconWarmup || 1) : 0;

  const sky = ctx.createLinearGradient(0, 0, 0, 466);
  sky.addColorStop(0, lit ? '#1a3244' : '#0d1f2f');
  sky.addColorStop(0.55, lit ? '#325464' : '#1b3b52');
  sky.addColorStop(1, '#234a5d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 470);

  // Moonlit storm clouds visible behind cupola panes
  drawPaintedCloudBank(ctx, 260, 124, 1.15, 'rgba(14, 34, 48, 0.52)', true);
  drawPaintedCloudBank(ctx, 980, 152, 1.2, 'rgba(16, 38, 52, 0.50)', true);

  // Distant stormy sea & blinking Hesper Shoal buoy
  ctx.fillStyle = '#0e2434';
  ctx.fillRect(0, 340, CANVAS_WIDTH, 130);
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = 'rgba(142, 198, 212, 0.18)';
    ctx.fillRect(((i * 155 + t * 22) % 1360) - 80, 354 + (i % 4) * 20, 114, 2.5);
  }
  const buoy = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 2.4)), 4);
  ctx.fillStyle = `rgba(182, 245, 224, ${buoy})`;
  ctx.beginPath();
  ctx.arc(1078, 356, 4.5, 0, Math.PI * 2);
  ctx.fill();

  if (lit) {
    const angle = Math.sin(t * 1.1) * 0.25;
    ctx.save();
    ctx.translate(690, 232);
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.rotate(angle * dir);
      const beam = ctx.createLinearGradient(0, 0, dir * 680, 0);
      beam.addColorStop(0, `rgba(255, 238, 158, ${0.78 * warm})`);
      beam.addColorStop(0.5, `rgba(255, 194, 78, ${0.28 * warm})`);
      beam.addColorStop(1, 'rgba(255, 170, 50, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(dir * 680, -180);
      ctx.lineTo(dir * 680, 140);
      ctx.lineTo(0, 34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Wrought-iron cupola ribs & arched transoms
  ctx.strokeStyle = '#1b2732';
  ctx.lineWidth = 10;
  for (const mx of [64, 244, 540, 840, 1094, 1230]) {
    ctx.beginPath();
    ctx.moveTo(mx, 0);
    ctx.lineTo(mx, 466);
    ctx.stroke();
  }
  ctx.fillStyle = '#16212b';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 52);
  ctx.fillRect(0, 422, CANVAS_WIDTH, 48);

  const deckGrad = ctx.createLinearGradient(0, 462, 0, SCENE_HEIGHT);
  deckGrad.addColorStop(0, '#2e3c47');
  deckGrad.addColorStop(1, '#141c24');
  ctx.fillStyle = deckGrad;
  ctx.fillRect(0, 462, CANVAS_WIDTH, SCENE_HEIGHT - 462);
  ctx.strokeStyle = 'rgba(130, 168, 184, 0.18)';
  ctx.lineWidth = 1.5;
  for (let gx = 40; gx < CANVAS_WIDTH; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 466);
    ctx.lineTo(gx - 38, SCENE_HEIGHT);
    ctx.stroke();
  }

  // Left stairwell down to Parlor
  ctx.save();
  ctx.translate(158, 466);
  ctx.fillStyle = '#141b22';
  ctx.beginPath();
  ctx.roundRect(-64, -140, 128, 140, [14, 14, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = '#b4873e';
  ctx.lineWidth = 4;
  ctx.strokeRect(-64, -140, 128, 140);
  const belowGlow = ctx.createLinearGradient(0, -10, 0, -110);
  belowGlow.addColorStop(0, 'rgba(246, 176, 84, 0.50)');
  belowGlow.addColorStop(1, 'rgba(246, 176, 84, 0)');
  ctx.fillStyle = belowGlow;
  ctx.fillRect(-58, -134, 116, 130);
  ctx.restore();

  // Three Suspended Salt Bells
  ctx.save();
  ctx.fillStyle = '#473222';
  ctx.fillRect(272, 134, 270, 18);
  const bellSpecs = [
    { id: 'ebb', x: 322, s: 1.04 },
    { id: 'slack', x: 408, s: 0.92 },
    { id: 'flood', x: 492, s: 0.82 },
  ];
  for (const b of bellSpecs) {
    const ring = state.puzzles.bells.ringTimers[b.id] || 0;
    const sway = Math.sin(t * 14) * ring * 0.24 + Math.sin(t * 1.4 + b.x) * 0.015;
    ctx.save();
    ctx.translate(b.x, 152);
    ctx.rotate(sway);
    ctx.scale(b.s, b.s);
    const g = ctx.createLinearGradient(-26, 0, 28, 76);
    g.addColorStop(0, '#4a7f75');
    g.addColorStop(0.5, '#c2994c');
    g.addColorStop(1, '#584122');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.quadraticCurveTo(-20, 42, -32, 74);
    ctx.quadraticCurveTo(0, 84, 32, 74);
    ctx.quadraticCurveTo(20, 42, 12, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f2cc72';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#f2cc72';
    ctx.beginPath();
    ctx.arc(0, 78, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = state.flags.bellsSolved ? '#6c5328' : '#3a2d1b';
  ctx.fillRect(374, 114, 68, 22);
  ctx.strokeStyle = '#d9ac52';
  ctx.lineWidth = 2;
  ctx.strokeRect(374, 114, 68, 22);
  ctx.restore();

  // Monumental Brass Fresnel Lantern Drum
  ctx.save();
  ctx.translate(690, 464);
  const pedGrad = ctx.createLinearGradient(-72, -134, 72, 0);
  pedGrad.addColorStop(0, '#3a4652');
  pedGrad.addColorStop(0.5, '#242e38');
  pedGrad.addColorStop(1, '#141b22');
  ctx.fillStyle = pedGrad;
  ctx.beginPath();
  ctx.moveTo(-58, -138);
  ctx.lineTo(58, -138);
  ctx.lineTo(78, 0);
  ctx.lineTo(-78, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#be8f3d';
  ctx.fillRect(-76, -152, 152, 16);

  const drumHalo = ctx.createRadialGradient(0, -248, 12, 0, -248, lit ? 220 : 135);
  drumHalo.addColorStop(0, lit ? 'rgba(255, 246, 192, 0.96)' : 'rgba(150, 212, 226, 0.30)');
  drumHalo.addColorStop(0.5, lit ? 'rgba(255, 196, 78, 0.45)' : 'rgba(110, 174, 194, 0.10)');
  drumHalo.addColorStop(1, 'rgba(255, 170, 50, 0)');
  ctx.fillStyle = drumHalo;
  ctx.beginPath();
  ctx.arc(0, -248, lit ? 220 : 135, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = lit ? 'rgba(255, 238, 166, 0.88)' : 'rgba(104, 158, 178, 0.42)';
  ctx.beginPath();
  ctx.roundRect(-84, -342, 168, 190, 18);
  ctx.fill();

  ctx.strokeStyle = lit ? '#fff5cc' : '#94c2d0';
  ctx.lineWidth = 2.4;
  for (let ry = -326; ry <= -166; ry += 18) {
    ctx.beginPath();
    ctx.moveTo(-80, ry);
    ctx.lineTo(80, ry);
    ctx.stroke();
  }
  ctx.strokeStyle = '#dfb054';
  ctx.lineWidth = 5;
  ctx.strokeRect(-84, -342, 168, 190);
  for (const bx of [-42, 0, 42]) {
    ctx.beginPath();
    ctx.moveTo(bx, -342);
    ctx.lineTo(bx, -152);
    ctx.stroke();
  }

  if (lit) {
    ctx.fillStyle = '#fff9d6';
    ctx.beginPath();
    ctx.moveTo(0, -288);
    ctx.lineTo(28, -248);
    ctx.lineTo(0, -208);
    ctx.lineTo(-28, -248);
    ctx.closePath();
    ctx.fill();
  } else if (!state.flags.drumUnjammed) {
    ctx.strokeStyle = '#b45128';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-26, -264);
    ctx.lineTo(28, -234);
    ctx.stroke();
    ctx.fillStyle = '#db733e';
    ctx.beginPath();
    ctx.arc(0, -249, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#f2cc6c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -248, 24, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#996e2c';
  ctx.beginPath();
  ctx.arc(0, -342, 82, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Tripod Brass Spyglass
  ctx.save();
  ctx.translate(1008, 466);
  ctx.strokeStyle = '#3b2b1e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.lineTo(0, -144);
  ctx.moveTo(34, 0);
  ctx.lineTo(0, -144);
  ctx.moveTo(-4, 0);
  ctx.lineTo(0, -144);
  ctx.stroke();
  ctx.save();
  ctx.translate(0, -148);
  ctx.rotate(-0.18);
  const scopeGrad = ctx.createLinearGradient(-44, -10, 56, 12);
  scopeGrad.addColorStop(0, '#8d6628');
  scopeGrad.addColorStop(0.5, '#f2ca6e');
  scopeGrad.addColorStop(1, '#75531f');
  ctx.fillStyle = scopeGrad;
  ctx.beginPath();
  ctx.moveTo(-48, -6);
  ctx.lineTo(56, -13);
  ctx.lineTo(56, 13);
  ctx.lineTo(-48, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// ROOM IV: SUNKEN TIDE VAULT (Catacomb Masonry, Bas-Relief Stele & Prism!)
// ============================================================================
function drawVaultRoom(ctx, state) {
  const t = state.time;
  const atmo = getAtmo(state.seed);
  const drain = state.flags.vaultDrainLevel;
  const prismPulse = 0.84 + Math.sin(t * 3.4) * 0.16;

  // 1. Vaulted wet-limestone underground cistern walls with dressed ashlar blocks
  const wallGrad = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wallGrad.addColorStop(0, '#08161b');
  wallGrad.addColorStop(0.45, '#122c34');
  wallGrad.addColorStop(1, '#0a1b22');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);

  // Subtle dressed limestone block courses across back cistern wall
  let idx = 0;
  for (let row = 0; row < 14; row++) {
    const ry = 54 + row * 30;
    for (let col = 0; col < 18; col++) {
      const rx = col * 74 + (row % 2) * 34;
      const tint = atmo.stoneTints[idx++ % atmo.stoneTints.length];
      ctx.fillStyle = `rgba(${22 + tint}, ${52 + tint}, ${60 + tint}, 0.28)`;
      ctx.fillRect(rx + 1, ry + 1, 70, 27);
    }
  }

  // Carved Romanesque stone groin arches with voussoir segments
  for (const ax of [220, 658, 1080]) {
    ctx.strokeStyle = '#1f454d';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(ax, 300, 224, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(102, 198, 190, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ax, 300, 213, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  // Ribbed stone piers with carved capitals
  for (const cx of [14, 424, 872, 1226]) {
    const pg = ctx.createLinearGradient(cx, 0, cx + 46, 0);
    pg.addColorStop(0, '#12282e');
    pg.addColorStop(0.5, '#224a52');
    pg.addColorStop(1, '#0e2126');
    ctx.fillStyle = pg;
    ctx.fillRect(cx, 60, 46, 412);
    ctx.fillStyle = '#2d5c64';
    ctx.fillRect(cx - 8, 286, 62, 16);
  }

  // Glowing bioluminescent moss veins & dripping water streaks
  ctx.strokeStyle = 'rgba(84, 232, 210, 0.34)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(255 + i * 162, 74);
    ctx.quadraticCurveTo(274 + i * 162, 165, 248 + i * 162, 248);
    ctx.stroke();
  }

  // Wet flagstone landing floor with subtle teal & golden prism reflections!
  const floorGrad = ctx.createLinearGradient(0, 456, 0, SCENE_HEIGHT);
  floorGrad.addColorStop(0, '#1f3f46');
  floorGrad.addColorStop(1, '#0d1e24');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 456, CANVAS_WIDTH, SCENE_HEIGHT - 456);
  ctx.strokeStyle = 'rgba(8, 20, 24, 0.55)';
  ctx.lineWidth = 1.5;
  for (let fy = 478; fy < SCENE_HEIGHT; fy += 28) {
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(CANVAS_WIDTH, fy);
    ctx.stroke();
  }
  // Golden floor reflection beneath Reliquary Prism
  if (!state.flags.prismTaken) {
    const refPool = ctx.createRadialGradient(658, 502, 12, 658, 502, 165);
    refPool.addColorStop(0, `rgba(255, 224, 134, ${0.28 * prismPulse})`);
    refPool.addColorStop(0.5, `rgba(92, 224, 204, ${0.14 * prismPulse})`);
    refPool.addColorStop(1, 'rgba(84, 212, 198, 0)');
    ctx.fillStyle = refPool;
    ctx.beginPath();
    ctx.ellipse(658, 502, 168, 42, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Iron Wall Ladder ascending into warm Parlor light (vault_ladder)
  ctx.save();
  ctx.translate(156, 112);
  const topGlow = ctx.createRadialGradient(0, 12, 10, 0, 44, 145);
  topGlow.addColorStop(0, 'rgba(255, 204, 112, 0.62)');
  topGlow.addColorStop(1, 'rgba(255, 180, 82, 0)');
  ctx.fillStyle = topGlow;
  ctx.beginPath();
  ctx.arc(0, 44, 145, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#73858c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.lineTo(-28, 368);
  ctx.moveTo(28, 0);
  ctx.lineTo(28, 368);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let ry = 24; ry <= 344; ry += 32) {
    ctx.beginPath();
    ctx.moveTo(-28, ry);
    ctx.lineTo(28, ry);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Sculpted Limestone Bas-Relief Stele of Elspeth Kestrel (barnacle_mural)
  drawVaultReliefStele(ctx, 384, 274, t);

  // 4. Centerpiece: Fluted Reliquary Arch & Radiant Sea-Glass Prism (reliquary_pedestal)
  ctx.save();
  ctx.translate(658, 468);
  // Deep recessed arched stone niche with warm-emerald chiaroscuro
  const nicheGrad = ctx.createLinearGradient(0, -236, 0, 0);
  nicheGrad.addColorStop(0, '#0d2228');
  nicheGrad.addColorStop(1, '#1a3b42');
  ctx.fillStyle = nicheGrad;
  ctx.beginPath();
  ctx.roundRect(-94, -234, 188, 234, [94, 94, 4, 4]);
  ctx.fill();
  ctx.strokeStyle = '#4e9191';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = '#c89b49';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-84, -224, 168, 220, [84, 84, 4, 4]);
  ctx.stroke();

  // Wet carved stone steps & fluted limestone altar plinth
  ctx.fillStyle = '#25484e';
  ctx.fillRect(-74, -22, 148, 22);
  ctx.fillStyle = '#305960';
  ctx.fillRect(-58, -44, 116, 22);
  ctx.fillStyle = '#3d6c72';
  ctx.fillRect(-40, -124, 80, 82);
  // Fluted vertical column grooves on pedestal
  ctx.strokeStyle = 'rgba(14, 34, 40, 0.45)';
  ctx.lineWidth = 2;
  for (const fx of [-24, -8, 8, 24]) {
    ctx.beginPath();
    ctx.moveTo(fx, -116);
    ctx.lineTo(fx, -48);
    ctx.stroke();
  }
  ctx.fillStyle = '#53868a';
  ctx.fillRect(-48, -134, 96, 14);
  // Sculpted brass cradle prongs atop pedestal
  ctx.strokeStyle = '#e5b85c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, -134);
  ctx.quadraticCurveTo(-24, -150, -14, -156);
  ctx.moveTo(22, -134);
  ctx.quadraticCurveTo(24, -150, 14, -156);
  ctx.stroke();

  if (!state.flags.prismTaken) {
    const hoverY = Math.sin(t * 2.8) * 3;
    const pGlow = ctx.createRadialGradient(0, -172 + hoverY, 8, 0, -172 + hoverY, 154);
    pGlow.addColorStop(0, `rgba(255, 246, 178, ${0.96 * prismPulse})`);
    pGlow.addColorStop(0.38, `rgba(116, 236, 210, ${0.46 * prismPulse})`);
    pGlow.addColorStop(1, 'rgba(84, 212, 198, 0)');
    ctx.fillStyle = pGlow;
    ctx.beginPath();
    ctx.arc(0, -172 + hoverY, 154, 0, Math.PI * 2);
    ctx.fill();

    // Multi-faceted crystalline prism with internal specular facets
    const crysGrad = ctx.createLinearGradient(-26, -214, 28, -132);
    crysGrad.addColorStop(0, '#fffce0');
    crysGrad.addColorStop(0.45, '#a4f5e4');
    crysGrad.addColorStop(1, '#f4c45c');
    ctx.fillStyle = crysGrad;
    ctx.beginPath();
    ctx.moveTo(0, -216 + hoverY);
    ctx.lineTo(30, -172 + hoverY);
    ctx.lineTo(0, -134 + hoverY);
    ctx.lineTo(-30, -172 + hoverY);
    ctx.closePath();
    ctx.fill();
    // Internal diamond facet lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -216 + hoverY);
    ctx.lineTo(10, -172 + hoverY);
    ctx.lineTo(0, -134 + hoverY);
    ctx.moveTo(-30, -172 + hoverY);
    ctx.lineTo(30, -172 + hoverY);
    ctx.stroke();
  }
  ctx.restore();

  // Dynamic emerald tidewater level (drains dramatically when wheel turns!)
  if (drain > 0.02) {
    const waterY = 342 + (1 - drain) * 140;
    const waterGrad = ctx.createLinearGradient(0, waterY, 0, 520);
    waterGrad.addColorStop(0, `rgba(38, 136, 134, ${0.65 * drain})`);
    waterGrad.addColorStop(1, `rgba(9, 44, 52, ${0.88 * drain})`);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(468, waterY, 396, Math.max(0, 492 - waterY));
    ctx.strokeStyle = `rgba(148, 245, 228, ${0.68 * drain})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let wx = 468; wx <= 864; wx += 16) {
      const wy = waterY + Math.sin(t * 3 + wx * 0.04) * 3;
      if (wx === 468) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();
  }

  // 5. Heavy Riveted Brass Sluice Wheel & Pipe Manifold (sluice_wheel)
  ctx.save();
  ctx.translate(1004, 356);
  // Vertical iron drainpipe & bolted collar
  ctx.fillStyle = '#20363b';
  ctx.fillRect(36, -120, 32, 234);
  ctx.fillStyle = '#2e4d52';
  ctx.fillRect(-16, -24, 88, 48);
  ctx.strokeStyle = '#6f8e92';
  ctx.lineWidth = 2;
  ctx.strokeRect(-16, -24, 88, 48);
  // Small brass pressure gauge above manifold
  ctx.fillStyle = '#e7d9b8';
  ctx.beginPath();
  ctx.arc(52, -46, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c89b49';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#9c3220';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, -46);
  ctx.lineTo(52 + (state.flags.vaultDrained ? -7 : 7), -53);
  ctx.stroke();

  const wheelRot = state.flags.vaultDrained ? Math.PI * 1.35 : 0;
  ctx.rotate(wheelRot);
  // Drop shadow behind wheel
  ctx.strokeStyle = 'rgba(5, 14, 18, 0.55)';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(4, 4, 56, 0, Math.PI * 2);
  ctx.stroke();
  // Shaded brass rim & spokes
  ctx.strokeStyle = '#d9a64c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#f8d984';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 59, -Math.PI * 0.8, Math.PI * 0.1);
  ctx.stroke();
  ctx.strokeStyle = '#c4923e';
  ctx.lineWidth = 6;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
    ctx.stroke();
  }
  ctx.fillStyle = '#f2cc70';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawVaultReliefStele(ctx, cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy);

  // Carved stone stele tablet with arched pediment & chiseled bevel
  const steleGrad = ctx.createLinearGradient(-112, -110, 112, 110);
  steleGrad.addColorStop(0, '#2a4d54');
  steleGrad.addColorStop(0.5, '#1d3a41');
  steleGrad.addColorStop(1, '#13272d');
  ctx.fillStyle = steleGrad;
  ctx.beginPath();
  ctx.roundRect(-114, -108, 228, 216, [54, 54, 10, 10]);
  ctx.fill();
  ctx.strokeStyle = '#5bb3a8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(13, 30, 36, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-104, -98, 208, 196, [46, 46, 6, 6]);
  ctx.stroke();

  // Top carved frieze: three sculpted bronze-patina bells on a carved lintel
  ctx.strokeStyle = '#6ec2b6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-76, -68);
  ctx.lineTo(76, -68);
  ctx.stroke();
  for (const bx of [-44, 0, 44]) {
    ctx.fillStyle = '#89d4c8';
    ctx.beginPath();
    ctx.moveTo(bx - 6, -68);
    ctx.quadraticCurveTo(bx - 9, -56, bx - 14, -46);
    ctx.lineTo(bx + 14, -46);
    ctx.quadraticCurveTo(bx + 9, -56, bx + 6, -68);
    ctx.closePath();
    ctx.fill();
  }

  // Sculpted classical relief of Elspeth Kestrel in hooded storm cloak!
  ctx.fillStyle = '#73b9b0';
  ctx.beginPath();
  ctx.moveTo(-42, -26);
  ctx.quadraticCurveTo(-56, -24, -60, -8);
  ctx.quadraticCurveTo(-68, 22, -74, 58);
  ctx.lineTo(-16, 58);
  ctx.quadraticCurveTo(-20, 20, -24, -6);
  ctx.quadraticCurveTo(-28, -24, -42, -26);
  ctx.closePath();
  ctx.fill();
  // Carved drapery fold shadows inside cloak
  ctx.strokeStyle = '#1b383f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-48, -6);
  ctx.quadraticCurveTo(-52, 24, -56, 54);
  ctx.moveTo(-36, -4);
  ctx.quadraticCurveTo(-36, 26, -34, 54);
  ctx.stroke();
  // Outstretched sculpted relief hand lowering the radiant Sea-Glass Prism!
  ctx.fillStyle = '#8ad0c5';
  ctx.beginPath();
  ctx.moveTo(-26, 2);
  ctx.lineTo(14, -4);
  ctx.lineTo(14, 6);
  ctx.lineTo(-24, 12);
  ctx.closePath();
  ctx.fill();

  // Gilded carved diamond prism & radiating chisel sunbeams
  const shimmer = 0.78 + Math.sin(t * 2.5) * 0.18;
  ctx.strokeStyle = `rgba(248, 214, 120, ${0.42 * shimmer})`;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(42 + Math.cos(a) * 24, 4 + Math.sin(a) * 24);
    ctx.lineTo(42 + Math.cos(a) * 40, 4 + Math.sin(a) * 40);
    ctx.stroke();
  }
  ctx.fillStyle = '#f2cc70';
  ctx.beginPath();
  ctx.moveTo(42, -28);
  ctx.lineTo(64, 4);
  ctx.lineTo(42, 36);
  ctx.lineTo(20, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff5cc';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Carved undulating sea-waves along bottom band + inscribed initials "E. K."
  ctx.strokeStyle = '#5eb6ab';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let wx = -88; wx <= 88; wx += 16) {
    const wy = 70 + Math.sin(wx * 0.14) * 4;
    if (wx === -88) ctx.moveTo(wx, wy);
    else ctx.lineTo(wx, wy);
  }
  ctx.stroke();
  ctx.fillStyle = '#a5e0d4';
  ctx.font = '700 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('E · K   ·   VELLUM KEY', 0, 90);
  ctx.textAlign = 'left';

  // Clusters of pale barnacles clinging to the wet lower corners
  ctx.fillStyle = '#4e7e80';
  for (const [bx, by, br] of [[-96, 86, 6], [-86, 92, 5], [94, 84, 6], [85, 91, 4]]) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ============================================================================
// REFINED DIEGETIC HOTSPOT AFFORDANCES (Brass Sparkle + Corner Reticle!)
// ============================================================================
function drawHotspotAffordances(ctx, state) {
  if (state.activePuzzle || state.journalOpen || state.mode !== 'play') return;
  const room = getRoom(state.room);
  const t = state.time;

  for (const h of room.hotspots) {
    const isHovered = state.cursor.hotspotId === h.id;
    const pulse = 0.55 + 0.45 * Math.sin(t * 3.1 + h.glint.x * 0.02);

    const gx = h.glint.x;
    const gy = h.glint.y;
    const r = isHovered ? 12 : 7 + pulse * 2;
    const glow = ctx.createRadialGradient(gx, gy, 1, gx, gy, r * 2.5);
    glow.addColorStop(0, isHovered ? 'rgba(255, 238, 162, 0.94)' : `rgba(246, 206, 118, ${0.44 + pulse * 0.24})`);
    glow.addColorStop(1, 'rgba(246, 196, 98, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(gx, gy, r * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isHovered ? '#fff8d6' : `rgba(255, 228, 152, ${0.70 + pulse * 0.28})`;
    ctx.beginPath();
    ctx.moveTo(gx, gy - r);
    ctx.lineTo(gx + r * 0.25, gy - r * 0.25);
    ctx.lineTo(gx + r, gy);
    ctx.lineTo(gx + r * 0.25, gy + r * 0.25);
    ctx.lineTo(gx, gy + r);
    ctx.lineTo(gx - r * 0.25, gy + r * 0.25);
    ctx.lineTo(gx - r, gy);
    ctx.lineTo(gx - r * 0.25, gy - r * 0.25);
    ctx.closePath();
    ctx.fill();

    // Refined brass corner-bracket reticle on hover (much classier than a harsh box!)
    if (isHovered || state.showHotspotHints) {
      const rect = h.rect;
      const len = 18;
      ctx.save();
      ctx.strokeStyle = isHovered ? 'rgba(255, 224, 134, 0.90)' : 'rgba(232, 192, 108, 0.52)';
      ctx.lineWidth = isHovered ? 2.4 : 1.6;
      const corners = [
        [rect.x, rect.y, 1, 1],
        [rect.x + rect.w, rect.y, -1, 1],
        [rect.x, rect.y + rect.h, 1, -1],
        [rect.x + rect.w, rect.y + rect.h, -1, -1],
      ];
      for (const [cx, cy, dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * len, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * len);
        ctx.stroke();
      }

      if (state.showHotspotHints && !isHovered) {
        ctx.font = '600 13px Georgia, serif';
        const tw = ctx.measureText(h.name).width;
        const bx = Math.max(16, Math.min(CANVAS_WIDTH - tw - 32, rect.x + rect.w * 0.5 - tw * 0.5 - 10));
        const by = Math.max(58, rect.y - 28);
        ctx.fillStyle = 'rgba(13, 21, 30, 0.90)';
        ctx.beginPath();
        ctx.roundRect(bx, by, tw + 20, 24, 6);
        ctx.fill();
        ctx.strokeStyle = '#c89b49';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#f4e5c0';
        ctx.fillText(h.name, bx + 10, by + 16);
      }
      ctx.restore();
    }
  }
}

function drawForegroundAtmosphere(ctx, state) {
  const t = state.time;
  const atmo = getAtmo(state.seed);

  if (state.room === 'pier' || state.room === 'belfry') {
    ctx.strokeStyle = state.room === 'pier' ? 'rgba(182, 218, 232, 0.22)' : 'rgba(182, 218, 232, 0.15)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const drop of atmo.rain) {
      const dx = (drop.x - t * drop.speed * 0.24) % CANVAS_WIDTH;
      const rx = dx < 0 ? dx + CANVAS_WIDTH : dx;
      const ry = (drop.y + t * drop.speed) % SCENE_HEIGHT;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - drop.len * 0.24, ry + drop.len);
    }
    ctx.stroke();
  } else {
    for (const m of atmo.motes) {
      const mx = m.x + Math.sin(t * 0.6 + m.phase) * 18;
      const my = ((m.y - t * m.speed) % (SCENE_HEIGHT - 80) + (SCENE_HEIGHT - 80)) % (SCENE_HEIGHT - 80) + 40;
      const a = 0.26 + 0.22 * Math.sin(t * 2 + m.phase);
      ctx.fillStyle = state.room === 'parlor' ? `rgba(255, 214, 134, ${a})` : `rgba(116, 240, 218, ${a})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const vig = ctx.createRadialGradient(
    CANVAS_WIDTH * 0.5,
    SCENE_HEIGHT * 0.48,
    SCENE_HEIGHT * 0.36,
    CANVAS_WIDTH * 0.5,
    SCENE_HEIGHT * 0.5,
    CANVAS_WIDTH * 0.68
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(4, 9, 15, 0.40)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
}
