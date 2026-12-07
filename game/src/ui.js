// Diegetic brass-and-vellum HUD renderer: engraved location plate, portrait
// dialogue bar with compact branching NPC choices, shaded inventory strip,
// tactile close-up puzzle instruments, field journal, and smart verb cursor.

import { CANVAS_HEIGHT, CANVAS_WIDTH, INVENTORY_Y, ITEM_CATALOG } from './state.js';
import { getRoom, isRoomUnlocked, ROOM_ORDER, ROOMS } from './rooms.js';
import { BELL_SEQUENCE_TARGET, BELL_SPECS, DIAL_CENTER, DIAL_RINGS, PUZZLE_FRAME } from './puzzles.js';
import {
  drawBrassPanel,
  drawRadialGlow,
  drawSculptedBell,
  fillCircle,
  fillPoly,
  fillRoundRect,
  linGrad,
  strokeLines,
} from './brush.js';
import { drawPortraitMedallion } from './characters.js';

export const HUD_LAYOUT = {
  journalBtn: { x: 1004, y: 16, w: 108, h: 34 },
  hintBtn: { x: 1120, y: 16, w: 68, h: 34 },
  muteBtn: { x: 1196, y: 16, w: 68, h: 34 },
  compassRect: { x: 18, y: 616, w: 176, h: 90 },
  slotCount: 7,
  hotspotsBtn: { x: 1114, y: 616, w: 148, h: 90 },
};

const F = 'Georgia, serif';
const txt = (ctx, text, x, y, sz, color, weight = '', align = 'left') => {
  ctx.fillStyle = color;
  ctx.font = `${weight ? `${weight} ` : ''}${sz}px ${F}`;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  if (align !== 'left') ctx.textAlign = 'left';
};

export const getInventorySlotRect = (i) => ({ x: 212 + i * 128, y: 616, w: 118, h: 90 });
export const getCompassButtonRect = (i) => ({ x: 26 + (i % 2) * 82, y: 640 + Math.floor(i / 2) * 30, w: 76, h: 24 });

export function renderHud(ctx, state) {
  drawTopBar(ctx, state);
  drawInventoryStrip(ctx, state);
  if (state.dialogue && !state.activePuzzle && !state.journalOpen && state.mode === 'play') drawDialogueBox(ctx, state);
  if (state.activePuzzle) drawActivePuzzleModal(ctx, state);
  if (state.journalOpen) drawJournalModal(ctx, state);
  if (state.mode === 'title') drawTitleOverlay(ctx, state);
  else if (state.mode === 'epilogue') drawEpilogueOverlay(ctx, state);
  drawSmartCursor(ctx, state);
}

function drawTopBar(ctx, state) {
  const room = getRoom(state.room);
  drawBrassPanel(ctx, 18, 14, 366, 44, 8, 'rgba(11,19,28,0.88)');
  txt(ctx, 'THE SALT BELLS OF VELLUM KEY', 32, 30, 10.5, '#dfb35c', '700');
  txt(ctx, `${room.numeral} · ${room.name}`, 32, 49, 15, '#f6e9cc', '600');

  [state.flags.noteSteamed, state.flags.bellsSolved, state.flags.vaultUnlocked, state.flags.beaconLit].forEach((done, i) => {
    fillCircle(ctx, 318 + i * 15, 36, 4.2, done ? '#ffda78' : 'rgba(130,152,168,0.22)', done ? '#fff4cc' : '#786036', 1.2);
  });

  const btns = [
    [HUD_LAYOUT.journalBtn, '[N] Journal', state.journalOpen, state.unreadJournal],
    [HUD_LAYOUT.hintBtn, '[H] Hint', false, false],
    [HUD_LAYOUT.muteBtn, state.muted ? 'Muted' : 'Sound', !state.muted, false],
  ];
  for (const [r, label, active, badge] of btns) {
    const hov = state.cursor.overUiId === label;
    drawBrassPanel(ctx, r.x, r.y, r.w, r.h, 7, active || hov ? 'rgba(60,44,22,0.94)' : 'rgba(11,19,28,0.88)', hov || active);
    txt(ctx, label, r.x + r.w * 0.5, r.y + 21, 13, '#f5e7c6', '600', 'center');
    if (badge) fillCircle(ctx, r.x + r.w - 4, r.y + 4, 5, '#ffc152', '#18222c', 1.5);
  }
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = linGrad(ctx, 0, INVENTORY_Y, 0, CANVAS_HEIGHT, [[0, '#1e1612'], [0.14, '#151c25'], [1, '#0b1017']]);
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, CANVAS_HEIGHT - INVENTORY_Y);
  ctx.fillStyle = linGrad(ctx, 0, INVENTORY_Y, CANVAS_WIDTH, INVENTORY_Y, [[0, '#9a712e'], [0.5, '#f0c66c'], [1, '#9a712e']]);
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, 3);
  ctx.fillStyle = '#473011';
  ctx.fillRect(0, INVENTORY_Y + 3, CANVAS_WIDTH, 2);

  const cr = HUD_LAYOUT.compassRect;
  drawBrassPanel(ctx, cr.x, cr.y, cr.w, cr.h, 8, 'rgba(18,28,38,0.94)');
  txt(ctx, 'CHAMBER COMPASS', cr.x + 14, cr.y + 17, 10, '#dfb35c', '700');

  ROOM_ORDER.forEach((roomId, idx) => {
    const br = getCompassButtonRect(idx);
    const ok = isRoomUnlocked(state, roomId);
    const cur = state.room === roomId;
    fillRoundRect(ctx, br.x, br.y, br.w, br.h, 5, cur ? '#845d22' : ok ? '#223240' : '#121a22', cur ? '#f8d278' : ok ? '#755c32' : '#2c3640', 1.2);
    txt(ctx, ok ? ROOMS[roomId].name.split(' ').pop() : 'Locked', br.x + 38, br.y + 16, 12, cur ? '#fff6da' : ok ? '#dfd2b6' : '#5e6b76', '600', 'center');
  });

  for (let i = 0; i < HUD_LAYOUT.slotCount; i++) {
    const sr = getInventorySlotRect(i);
    const id = state.inventory[i] ?? null;
    const sel = id && state.selectedItem === id;
    const hov = id && state.cursor.overInventoryId === id;
    fillRoundRect(ctx, sr.x, sr.y, sr.w, sr.h, 8, sel ? 'rgba(104,74,28,0.94)' : hov ? 'rgba(42,54,68,0.95)' : 'rgba(15,23,32,0.94)', sel ? '#ffe48c' : hov ? '#e8bd62' : '#70562c', sel ? 2.5 : 1.4);
    for (const [rx, ry] of [[sr.x + 6, sr.y + 6], [sr.x + 112, sr.y + 6], [sr.x + 6, sr.y + 84], [sr.x + 112, sr.y + 84]]) fillCircle(ctx, rx, ry, 1.7, '#a47e3c');
    txt(ctx, String(i + 1), sr.x + 11, sr.y + 16, 10, 'rgba(218,184,114,0.42)', '700');
    if (id) {
      drawRadialGlow(ctx, sr.x + 59, sr.y + 39, 4, 34, [[0, sel ? 'rgba(255,226,134,0.28)' : 'rgba(216,178,104,0.12)'], [1, 'rgba(216,178,104,0)']]);
      drawItemIllustration(ctx, id, sr.x + 59, sr.y + 39, 1.0, state.time);
      txt(ctx, ITEM_CATALOG[id].shortName, sr.x + 59, sr.y + 79, 12, sel ? '#fff7d4' : '#f0e3c6', '600', 'center');
    }
  }

  const hb = HUD_LAYOUT.hotspotsBtn;
  drawBrassPanel(ctx, hb.x, hb.y, hb.w, hb.h, 8, state.showHotspotHints ? 'rgba(84,60,22,0.94)' : 'rgba(18,28,38,0.94)', state.showHotspotHints);
  txt(ctx, state.selectedItem ? 'HOLDING ITEM' : 'SATCHEL & SIGHT', hb.x + 74, hb.y + 22, 10.5, '#dfb35c', '700', 'center');
  txt(ctx, state.selectedItem ? ITEM_CATALOG[state.selectedItem].shortName : '[Tab] Reveal All', hb.x + 74, hb.y + 47, 13, '#f6e8c8', '600', 'center');
  txt(ctx, state.selectedItem ? 'Right-click to examine' : 'Right-click: inspect', hb.x + 74, hb.y + 70, 11, '#b9c8d2', '', 'center');
}

export function drawItemIllustration(ctx, id, cx, cy, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (id === 'tuning_fork') {
    ctx.rotate(-0.35);
    ctx.strokeStyle = linGrad(ctx, -12, -20, 12, 22, [[0, '#fff2b8'], [0.55, '#e6b754'], [1, '#8c6320']]);
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 22); ctx.lineTo(0, 4);
    ctx.moveTo(-10, -20); ctx.lineTo(-10, -2);
    ctx.quadraticCurveTo(-10, 8, 0, 8); ctx.quadraticCurveTo(10, 8, 10, -2);
    ctx.lineTo(10, -20);
    ctx.stroke();
    fillCircle(ctx, 0, 22, 4.2, '#fff5cc');
  } else if (id === 'waxed_note') {
    ctx.rotate(0.07);
    fillRoundRect(ctx, -22, -16, 44, 32, 3, linGrad(ctx, -22, -16, 22, 16, [[0, '#f4e6c2'], [1, '#cfb98c']]), '#8b6d42', 1.6);
    strokeLines(ctx, [[-22, -14, 0, 2], [0, 2, 22, -14]], '#8b6d42', 1.6);
    fillCircle(ctx, 0, 3, 7.6, linGrad(ctx, -6, -4, 6, 10, [[0, '#df6442'], [1, '#8c2c16']]), '#f5ba88', 1.2);
  } else if (id === 'revealed_stanza') {
    fillRoundRect(ctx, -24, -18, 48, 36, 3, linGrad(ctx, -24, -18, 24, 18, [[0, '#f8e9c4'], [1, '#d8c08e']]), '#d49a3a', 1.8);
    strokeLines(ctx, [-10, -3.5, 3, 9.5].map((y, i) => [-16, y, i === 3 ? 8 : 16, y]), '#b45a16', 2);
  } else if (id === 'iron_pinchers') {
    ctx.rotate(-0.4);
    ctx.strokeStyle = '#a8bac6'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, 18); ctx.quadraticCurveTo(-4, 0, 8, -14); ctx.quadraticCurveTo(16, -22, 20, -10);
    ctx.moveTo(-10, 22); ctx.quadraticCurveTo(2, 4, 14, -8); ctx.quadraticCurveTo(22, -14, 16, -22);
    ctx.stroke();
    fillCircle(ctx, 4, -4, 4.2, '#f0c464');
  } else if (id === 'lens_collar') {
    fillCircle(ctx, 0, 0, 17, null, '#ecc05e', 7);
    fillCircle(ctx, 0, 0, 12, null, '#75521a', 2);
    for (let i = 0; i < 4; i++) fillCircle(ctx, Math.cos((i * Math.PI) / 2) * 19, Math.sin((i * Math.PI) / 2) * 19, 3.2, '#fff0b2');
  } else if (id === 'bell_clapper') {
    ctx.rotate(0.28);
    strokeLines(ctx, [[0, -18, 0, 10]], '#b4873a', 4);
    fillCircle(ctx, 0, 13, 9.6, linGrad(ctx, -6, 6, 8, 22, [[0, '#fff4c8'], [0.6, '#e8ba56'], [1, '#75521a']]));
  } else if (id === 'vault_key') {
    ctx.rotate(-0.32);
    fillCircle(ctx, -14, 0, 9, null, '#f4cc6c', 3.8);
    strokeLines(ctx, [[-5, 0, 22, 0], [12, 0, 12, 9], [17, 0, 17, 11], [22, 0, 22, 8]], '#f4cc6c', 3.8);
  } else {
    drawRadialGlow(ctx, 0, 0, 3, 27, [[0, `rgba(255,244,174,${0.88 * (0.8 + Math.sin(time * 3.5) * 0.18)})`], [1, 'rgba(116,232,206,0)']]);
    if (id === 'mounted_prism') fillCircle(ctx, 0, 0, 19, null, '#ecc05e', 6);
    fillPoly(ctx, [[0, -18], [14, 0], [0, 18], [-14, 0]], linGrad(ctx, -12, -18, 12, 18, [[0, '#fffce0'], [0.5, '#9ef6e6'], [1, '#f4c45c']]), '#ffffff', 1.6);
  }
  ctx.restore();
}

export function getDialogueChoiceRects(state) {
  if (!state.dialogueChoices?.length) return [];
  const n = state.dialogueChoices.length;
  const w = Math.floor((910 - 10 * (n - 1)) / n);
  return state.dialogueChoices.map((choice, i) => ({ id: choice.id, choice, x: 226 + i * (w + 10), y: 550, w, h: 28 }));
}

function drawDialogueBox(ctx, state) {
  const dlg = state.dialogue;
  const hasC = Boolean(state.dialogueChoices?.length);
  const boxH = hasC ? 120 : 94;
  const boxY = 590 - boxH;

  drawBrassPanel(ctx, 122, boxY, 1036, boxH, 12, 'rgba(10,18,27,0.94)');
  drawPortraitMedallion(ctx, dlg.speaker, 176, boxY + boxH * 0.5, 35, state.time);
  const who = dlg.speaker === 'halvor' ? 'OLD HALVOR · HARBOR KEEPER' : dlg.speaker === 'maren' ? 'MAREN KESTREL · BELL-TUNER' : 'VELLUM KEY';
  txt(ctx, who, 226, boxY + 23, 12, dlg.speaker === 'halvor' ? '#f4be66' : '#94dde2', '700');

  ctx.fillStyle = '#f7ecd4';
  ctx.font = `${hasC ? 15 : 16}px ${F}`;
  drawWrappedText(ctx, dlg.fullText.slice(0, Math.floor(dlg.visibleChars)), 226, boxY + 45, 906, 21, hasC ? 2 : 3);

  if (!hasC && dlg.visibleChars >= dlg.fullText.length) {
    txt(ctx, 'Click or press Space to continue ▸', 1136, boxY + boxH - 11, 12, 'rgba(238,198,116,0.80)', 'italic', 'right');
  }
  if (hasC) {
    getDialogueChoiceRects(state).forEach((r, idx) => {
      const hov = state.cursor.x >= r.x && state.cursor.x <= r.x + r.w && state.cursor.y >= r.y && state.cursor.y <= r.y + r.h;
      fillRoundRect(ctx, r.x, r.y, r.w, r.h, 6, hov ? 'rgba(130,92,32,0.96)' : 'rgba(23,36,48,0.94)', hov ? '#ffe38c' : r.choice.asked ? '#566672' : '#c69946', hov ? 1.6 : 1.2);
      txt(ctx, (r.choice.asked ? '✓ ' : `${idx + 1}. `) + r.choice.label, r.x + 11, r.y + 18, 12.5, hov ? '#fff9e0' : r.choice.asked ? '#9aa9b4' : '#f4e7c8', '600');
    });
  }
}

function drawActivePuzzleModal(ctx, state) {
  const f = PUZZLE_FRAME;
  ctx.fillStyle = 'rgba(6,12,18,0.34)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, INVENTORY_Y);
  drawBrassPanel(ctx, f.x, f.y, f.w, f.h, 14, 'rgba(13,22,32,0.95)', true);
  drawBrassPanel(ctx, f.x + f.w - 78, f.y + 14, 62, 34, 7, '#2d2016');
  txt(ctx, 'Close', f.x + f.w - 47, f.y + 36, 13, '#f6e7c4', '700', 'center');

  if (state.activePuzzle === 'bells') drawSaltBellsModal(ctx, state);
  else if (state.activePuzzle === 'dial') drawTideDialModal(ctx, state);
}

function drawSaltBellsModal(ctx, state) {
  const pb = state.puzzles.bells;
  txt(ctx, 'THE THREE SALT BELLS OF VELLUM KEY', 298, 116, 21, '#ecc268', '700');
  txt(ctx, "Strike each bronze bell with Maren's tuning fork [1–3] to lift the acoustic chime-box pins.", 298, 138, 13.5, '#bed0d8', 'italic');

  ctx.fillStyle = linGrad(ctx, 0, 154, 0, 176, [[0, '#624228'], [1, '#342214']]);
  ctx.fillRect(318, 156, 644, 20);
  ctx.strokeStyle = '#c49644';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(318, 156, 644, 20);

  for (const b of BELL_SPECS) {
    const ring = pb.ringTimers[b.id] || 0;
    const hov = Math.hypot(state.cursor.x - b.x, state.cursor.y - (b.y + 38)) <= 68;
    if (ring > 0.02) {
      for (const m of [1.0, 0.65]) fillCircle(ctx, b.x, b.y + 42, 42 + (1 - ring) * 92 * m, null, `rgba(255,228,136,${ring * 0.82 * m})`, 3 * m);
    }
    drawSculptedBell(ctx, b.x, 176, b.scale, Math.sin(state.time * 18) * ring * 0.22, { hovered: hov, label: b.label, glyph: b.glyph, ring });
    txt(ctx, b.subtitle, b.x, 356, 13, '#dfd4bc', '', 'center');
  }

  drawBrassPanel(ctx, 298, 376, 534, 84, 9, 'rgba(20,32,44,0.94)', state.flags.bellsSolved);
  txt(ctx, 'ACOUSTIC CHIME-BOX ESCAPEMENT PINS', 316, 396, 11, '#dfb35c', '700');
  for (let i = 0; i < 4; i++) {
    const sx = 316 + i * 126;
    const note = state.flags.bellsSolved ? BELL_SEQUENCE_TARGET[i] : pb.sequence[i];
    const up = Boolean(note);
    fillRoundRect(ctx, sx, 408, 114, 38, 6, up ? 'rgba(136,98,36,0.88)' : 'rgba(13,21,29,0.92)', up ? '#f8d47a' : '#4a5b69', 1.4);
    fillCircle(ctx, sx + 16, up ? 421 : 431, 4.5, up ? '#fff2b6' : '#2a3640');
    txt(ctx, note ? note.toUpperCase() : `Chime ${i + 1}`, sx + 64, 432, 13.5, up ? '#fff6d8' : '#6c7c8a', '700', 'center');
  }

  fillRoundRect(ctx, 848, 376, 138, 84, 6, '#ede0bc', '#8b6832', 1.6);
  fillCircle(ctx, 917, 384, 4, '#d4a34f');
  txt(ctx, state.flags.noteSteamed ? 'STEAMED STANZA' : 'HARBOR NOTE', 860, 398, 10, '#472f18', '700');
  const lines = state.flags.noteSteamed ? ['1. Ebb · 2. Flood', '3. Slack · 4. Ebb', '"call ships home"'] : ['Wax seal unread.', 'Steam over the', 'parlor kettle!'];
  lines.forEach((ln, i) => txt(ctx, ln, 860, 418 + i * 17, 11.5, '#472f18', 'italic'));

  txt(ctx, pb.lastFeedback, 298, 502, 14, state.flags.bellsSolved ? '#8ef2d0' : '#f4e6c8');
  drawBrassPanel(ctx, 850, 474, 136, 40, 7, '#243442');
  txt(ctx, 'Reset Chimes', 918, 499, 13.5, '#f5e7c4', '600', 'center');
}

function drawTideDialModal(ctx, state) {
  const pd = state.puzzles.dial;
  txt(ctx, 'THREE-RING BRASS TIDE LOCK', 298, 116, 21, '#ecc268', '700');
  txt(ctx, "Click each concentric brass ring to align its glyph beneath the 12 o'clock pointer.", 298, 136, 13.5, '#bed0d8', 'italic');

  ctx.save();
  ctx.translate(DIAL_CENTER.x, DIAL_CENTER.y);
  fillCircle(ctx, 0, 0, 166, '#0d161f', '#9c7534', 4.5);
  strokeLines(ctx, Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return [Math.cos(a) * 156, Math.sin(a) * 156, Math.cos(a) * 164, Math.sin(a) * 164];
  }), 'rgba(232,194,112,0.42)', 1.2);

  DIAL_RINGS.forEach((ring, rIdx) => {
    const angle = pd.ringAngles[rIdx];
    const ok = pd.rings[rIdx] === 0;
    ctx.save();
    ctx.rotate(-angle);
    const rg = ctx.createRadialGradient(0, 0, ring.radius - ring.band, 0, 0, ring.radius + 17);
    rg.addColorStop(0, rIdx === 1 ? '#265250' : '#46341a');
    rg.addColorStop(0.7, rIdx === 1 ? '#3c7a74' : '#7b5c29');
    rg.addColorStop(1, ok ? '#f4cd72' : '#c49644');
    fillCircle(ctx, 0, 0, ring.radius + 17, rg, ok ? '#fff0b2' : '#e6bc62', ok ? 2.6 : 1.8);
    ring.glyphs.forEach((g, gIdx) => {
      const a = -Math.PI / 2 + gIdx * (Math.PI / 2);
      ctx.save();
      ctx.translate(Math.cos(a) * ring.radius, Math.sin(a) * ring.radius);
      ctx.rotate(angle);
      drawMaritimeGlyph(ctx, g.id, gIdx === pd.rings[rIdx] ? '#fff9d8' : '#d6c18f', 10.5);
      ctx.restore();
    });
    ctx.restore();
  });

  fillCircle(ctx, 0, 0, 38, '#24180d', '#f2ca6d', 3);
  fillCircle(ctx, 0, -6, 8.5, '#080c11');
  ctx.fillStyle = '#080c11';
  ctx.fillRect(-4.5, -2, 9, 20);
  fillPoly(ctx, [[0, -152], [-14, -176], [14, -176]], '#ffdc7c');
  ctx.restore();

  fillRoundRect(ctx, 720, 168, 256, 228, 8, '#ede0bc', '#8b6830', 2);
  txt(ctx, "KEEPER'S TIDE VERSE", 738, 194, 13, '#4a3118', '700');
  const verse = state.npcMemory.sawLedger || state.npcMemory.askedCellar
    ? ['"Moon draws the outer ring,', 'Trident rules the middle tide,', 'Compass keeps the inner heart."']
    : ['Inspect the chained Tide Ledger', 'on the Low-Tide Pier—or ask', 'Old Halvor—for the ring order.'];
  verse.forEach((ln, i) => txt(ctx, ln, 738, 222 + i * 22, 13.5, '#4a3118', 'italic'));

  txt(ctx, 'TUMBLER ALIGNMENT:', 738, 308, 12.5, '#332213', '700');
  pd.rings.forEach((gIdx, r) => {
    fillCircle(ctx, 744, 328 + r * 20, 4.2, gIdx === 0 ? '#1d7d5f' : '#7a684e');
    txt(ctx, `${DIAL_RINGS[r].name}: ${DIAL_RINGS[r].glyphs[gIdx].label}`, 756, 333 + r * 20, 13.5, '#2d1e12');
  });

  const hasKey = state.inventory.includes('vault_key');
  drawBrassPanel(ctx, 720, 418, 256, 56, 8, hasKey ? '#8b6020' : '#24323f', hasKey);
  txt(ctx, hasKey ? 'Turn Tide-Vault Key' : 'Need Tide-Vault Key', 848, 452, 15, hasKey ? '#fff8df' : '#9aaab6', '700', 'center');
  txt(ctx, pd.lastFeedback, 298, 520, 13.5, '#f4e6c6');
}

function drawJournalModal(ctx, state) {
  ctx.fillStyle = 'rgba(6,12,18,0.70)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, INVENTORY_Y);
  fillRoundRect(ctx, 236, 72, 808, 480, 12, '#eee3c6', '#755321', 4);
  strokeLines(ctx, [[640, 84, 640, 540]], 'rgba(92,66,36,0.25)', 2);
  txt(ctx, "Maren Kestrel's Field Journal", 274, 114, 22, '#3b2410', '700');
  fillRoundRect(ctx, 962, 84, 58, 32, 6, '#472e18');
  txt(ctx, 'Close', 991, 105, 13, '#f5e8cc', '700', 'center');

  state.journal.slice(-6).forEach((entry, idx) => {
    const ex = 274 + (idx < 3 ? 0 : 392);
    const ey = 148 + (idx % 3) * 126;
    txt(ctx, `✦ ${entry.title}`, ex, ey, 15, '#6b431c', '700');
    ctx.fillStyle = '#2d1e12';
    ctx.font = `14px ${F}`;
    drawWrappedText(ctx, entry.text, ex + 8, ey + 22, 344, 20, 4);
  });
}

function drawTitleOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(6,13,21,0.52)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawBrassPanel(ctx, 324, 148, 632, 348, 16, 'rgba(11,20,30,0.94)', true);
  txt(ctx, 'A HAND-PAINTED COASTAL POINT-AND-CLICK MYSTERY', 640, 196, 13, '#dfb35c', '700', 'center');
  txt(ctx, 'THE SALT BELLS', 640, 252, 42, '#fcf2d8', '700', 'center');
  txt(ctx, 'of Vellum Key', 640, 292, 28, '#f2ca72', 'italic', 'center');
  txt(ctx, 'Four painted chambers · Story-driven puzzles · An old keeper who remembers', 640, 342, 16, '#cedce2', '', 'center');
  txt(ctx, 'Left-click to walk, talk & use · Right-click to inspect · [Tab] reveals hotspots', 640, 370, 16, '#cedce2', '', 'center');
  const hov = state.cursor.x >= 510 && state.cursor.x <= 770 && state.cursor.y >= 404 && state.cursor.y <= 460;
  drawBrassPanel(ctx, 510, 404, 260, 56, 10, hov ? '#b27d28' : '#8a5d1c', true);
  txt(ctx, 'Step Onto the Pier', 640, 439, 19, '#fff9e6', '700', 'center');
}

function drawEpilogueOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(8,15,22,0.30)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, INVENTORY_Y);
  drawBrassPanel(ctx, 276, 252, 728, 316, 16, 'rgba(12,22,32,0.94)', true);
  txt(ctx, 'THE HARBOR BEACON TURNS ONCE MORE', 640, 290, 12.5, '#f4ca6c', '700', 'center');
  txt(ctx, 'Vellum Key Awakens', 640, 330, 30, '#fff6dc', '700', 'center');

  const m = state.npcMemory;
  const mem = [];
  if (state.flags.pierBellRepaired) mem.push('restored the pier mooring bell');
  if (m.sawMural) mem.push("uncovered Elspeth's carved cistern vow");
  if (m.sawSpyglass) mem.push("guided ships past Hesper Shoal's ghost-light");
  const tail = mem.length ? `Along the way, you ${mem.join(', ')}—and Old Halvor remembers every step.` : 'Old Halvor raises his glowing clay pipe on the pier below, watching the golden beam sweep the bay.';

  ctx.fillStyle = '#ebe2cc';
  ctx.font = `15.5px ${F}`;
  drawWrappedText(ctx, `The Mounted Fresnel Prism ignites overhead, slicing storm-dark swells with warm amber light while all three bronze Salt Bells ring in harmony. ${tail}`, 324, 364, 632, 24, 4, 'center');

  drawBrassPanel(ctx, 384, 492, 228, 48, 8, '#8d611e', true);
  txt(ctx, 'Explore Lit Harbor', 498, 522, 15, '#fff8df', '700', 'center');
  drawBrassPanel(ctx, 668, 492, 228, 48, 8, '#233544');
  txt(ctx, 'Play Again', 782, 522, 15, '#f2e4c4', '700', 'center');
}

function drawMaritimeGlyph(ctx, id, color, r = 10.5) {
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = 2.1;
  ctx.lineCap = ctx.lineJoin = 'round';
  if (id === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, -Math.PI * 0.35, Math.PI * 0.35, true);
    ctx.quadraticCurveTo(r * 0.12, 0, Math.cos(-Math.PI * 0.35) * r * 0.85, Math.sin(-Math.PI * 0.35) * r * 0.85);
    ctx.fill();
  } else if (id === 'trident') {
    ctx.beginPath();
    ctx.moveTo(0, r); ctx.lineTo(0, -r * 0.9);
    ctx.moveTo(-r * 0.72, -r * 0.65); ctx.quadraticCurveTo(-r * 0.72, r * 0.15, 0, r * 0.15);
    ctx.quadraticCurveTo(r * 0.72, r * 0.15, r * 0.72, -r * 0.65);
    ctx.stroke();
  } else if (id === 'compass') {
    fillPoly(ctx, [[0, -r], [r * 0.28, -r * 0.28], [r, 0], [r * 0.28, r * 0.28], [0, r], [-r * 0.28, r * 0.28], [-r, 0], [-r * 0.28, -r * 0.28]], color);
  } else if (id === 'anchor') {
    fillCircle(ctx, 0, -r * 0.62, r * 0.24, null, color, 2.1);
    strokeLines(ctx, [[0, -r * 0.38, 0, r * 0.85], [-r * 0.45, -r * 0.12, r * 0.45, -r * 0.12]], color, 2.1);
    ctx.beginPath(); ctx.moveTo(-r * 0.75, r * 0.35); ctx.quadraticCurveTo(0, r * 1.05, r * 0.75, r * 0.35); ctx.stroke();
  } else if (id === 'wave') {
    for (const dy of [-3.5, 3.5]) {
      ctx.beginPath(); ctx.moveTo(-r * 0.85, dy); ctx.quadraticCurveTo(-r * 0.4, dy - 4.5, 0, dy);
      ctx.quadraticCurveTo(r * 0.4, dy + 4.5, r * 0.85, dy); ctx.stroke();
    }
  } else if (id === 'sun') {
    fillCircle(ctx, 0, 0, r * 0.42, color);
    strokeLines(ctx, Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96]; }), color, 2);
  } else if (id === 'bell') {
    ctx.beginPath(); ctx.moveTo(-r * 0.35, -r * 0.75); ctx.quadraticCurveTo(-r * 0.5, 0, -r * 0.78, r * 0.65);
    ctx.lineTo(r * 0.78, r * 0.65); ctx.quadraticCurveTo(r * 0.5, 0, r * 0.35, -r * 0.75); ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, 0, r * 0.75, 0, Math.PI * 1.65); ctx.arc(0, 0, r * 0.35, Math.PI * 1.65, Math.PI * 3.1); ctx.stroke();
  }
  ctx.restore();
}

function drawSmartCursor(ctx, state) {
  const { x, y, label, icon } = state.cursor;
  ctx.save();
  if (state.selectedItem) {
    drawRadialGlow(ctx, x + 22, y + 20, 2, 22, [[0, 'rgba(255,226,134,0.42)'], [1, 'rgba(255,226,134,0)']]);
    drawItemIllustration(ctx, state.selectedItem, x + 22, y + 20, 0.58, state.time);
  }
  ctx.translate(x, y);
  fillPoly(ctx, [[0, 0], [15, 11], [7, 13], [4, 21]], label ? '#fff5cc' : '#f2dfad', '#24180a', 2.2);

  if (label) {
    ctx.font = `700 13px ${F}`;
    const badgeW = icon && icon !== 'walk' ? 20 : 0;
    const pillW = ctx.measureText(label).width + badgeW + 22;
    let px = -pillW * 0.5;
    let py = -36;
    if (x + px < 12) px = 12 - x;
    if (x + px + pillW > CANVAS_WIDTH - 12) px = CANVAS_WIDTH - 12 - pillW - x;
    if (y + py < 12) py = 26;
    fillRoundRect(ctx, px, py, pillW, 26, 6, 'rgba(10,18,27,0.95)', '#ecc060', 1.6);
    if (badgeW > 0) drawCursorVerbGlyph(ctx, icon, px + 17, py + 13);
    txt(ctx, label, px + 11 + badgeW, py + 17, 13, '#fff4d2', '700');
  }
  ctx.restore();
}

function drawCursorVerbGlyph(ctx, icon, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (icon === 'eye') {
    ctx.strokeStyle = '#f5cc70';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(0, -5, 6, 0);
    ctx.quadraticCurveTo(0, 5, -6, 0);
    ctx.stroke();
    fillCircle(ctx, 0, 0, 2, '#f5cc70');
  } else if (icon === 'talk') {
    fillRoundRect(ctx, -6, -5, 12, 8, 3, null, '#f5cc70', 1.5);
    fillPoly(ctx, [[-2, 3], [-4, 6], [1, 3]], '#f5cc70');
  } else if (icon === 'exit') {
    strokeLines(ctx, [[-5, 0, 5, 0], [1, -4, 5, 0], [5, 0, 1, 4]], '#f5cc70', 1.6);
  } else {
    fillPoly(ctx, [[0, -5.5], [4.5, 0], [0, 5.5], [-4.5, 0]], '#f5cc70');
  }
  ctx.restore();
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines, align = 'left') {
  const lines = [];
  let line = '';
  for (const w of text.split(' ')) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length >= maxLines) break;
    } else line = t;
  }
  if (line && lines.length < maxLines) lines.push(line);
  ctx.textAlign = align;
  const dx = align === 'center' ? x + maxWidth * 0.5 : x;
  lines.forEach((l, i) => ctx.fillText(l, dx, y + i * lineHeight));
  ctx.textAlign = 'left';
}
