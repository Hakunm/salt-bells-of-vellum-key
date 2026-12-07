// Diegetic brass-and-vellum HUD renderer: top location plate, portrait dialogue
// panel with branching NPC choices, illustrated inventory strip, close-up puzzle
// interfaces, field notebook, title/epilogue overlays, and smart context cursor.

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  INVENTORY_Y,
  ITEM_CATALOG,
} from './state.js';
import { getRoom, isRoomUnlocked, ROOM_ORDER, ROOMS } from './rooms.js';
import { BELL_SEQUENCE_TARGET, BELL_SPECS, DIAL_CENTER, DIAL_RINGS } from './puzzles.js';
import { drawPortraitMedallion } from './characters.js';

export const HUD_LAYOUT = {
  journalBtn: { x: 1006, y: 16, w: 106, h: 34 },
  hintBtn: { x: 1120, y: 16, w: 68, h: 34 },
  muteBtn: { x: 1196, y: 16, w: 68, h: 34 },
  compassRect: { x: 18, y: 616, w: 176, h: 90 },
  slotStartX: 212,
  slotY: 616,
  slotW: 118,
  slotH: 90,
  slotGap: 10,
  slotCount: 7,
  hotspotsBtn: { x: 1114, y: 616, w: 148, h: 90 },
};

export function getInventorySlotRect(index) {
  return {
    x: HUD_LAYOUT.slotStartX + index * (HUD_LAYOUT.slotW + HUD_LAYOUT.slotGap),
    y: HUD_LAYOUT.slotY,
    w: HUD_LAYOUT.slotW,
    h: HUD_LAYOUT.slotH,
  };
}

export function getCompassButtonRect(index) {
  const col = index % 2;
  const row = Math.floor(index / 2);
  return {
    x: HUD_LAYOUT.compassRect.x + 8 + col * 82,
    y: HUD_LAYOUT.compassRect.y + 24 + row * 30,
    w: 76,
    h: 24,
  };
}

export function renderHud(ctx, state) {
  drawTopBar(ctx, state);
  drawInventoryStrip(ctx, state);

  if (state.dialogue && !state.activePuzzle && !state.journalOpen && state.mode === 'play') {
    drawDialogueBox(ctx, state);
  }
  if (state.activePuzzle) {
    drawActivePuzzleModal(ctx, state);
  }
  if (state.journalOpen) {
    drawJournalModal(ctx, state);
  }
  if (state.mode === 'title') {
    drawTitleOverlay(ctx, state);
  } else if (state.mode === 'epilogue') {
    drawEpilogueOverlay(ctx, state);
  }

  // Always draw custom smart diegetic cursor on top!
  drawSmartCursor(ctx, state);
}

// ============================================================================
// TOP LOCATION PLATE & TACTILE BRASS UTILITY BUTTONS
// ============================================================================
function drawTopBar(ctx, state) {
  const room = getRoom(state.room);

  // Left engraved brass-and-slate location plate
  ctx.save();
  ctx.fillStyle = 'rgba(12, 20, 29, 0.86)';
  ctx.beginPath();
  ctx.roundRect(18, 14, 344, 42, 8);
  ctx.fill();
  ctx.strokeStyle = '#c89b49';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#d9ae58';
  ctx.font = '700 11px Georgia, serif';
  ctx.fillText('THE SALT BELLS OF VELLUM KEY', 32, 30);

  ctx.fillStyle = '#f4e7c8';
  ctx.font = '600 15px Georgia, serif';
  ctx.fillText(`${room.numeral} · ${room.name}`, 32, 49);

  // Right utility buttons: Journal, Hint, Sound
  const buttons = [
    { rect: HUD_LAYOUT.journalBtn, label: '[N] Journal', active: state.journalOpen, badge: state.unreadJournal },
    { rect: HUD_LAYOUT.hintBtn, label: '[H] Hint', active: false, badge: false },
    { rect: HUD_LAYOUT.muteBtn, label: state.muted ? 'Muted' : 'Sound', active: !state.muted, badge: false },
  ];

  for (const b of buttons) {
    const hovered = state.cursor.overUiId === b.label;
    ctx.fillStyle = b.active || hovered ? 'rgba(54, 41, 22, 0.92)' : 'rgba(12, 20, 29, 0.86)';
    ctx.beginPath();
    ctx.roundRect(b.rect.x, b.rect.y, b.rect.w, b.rect.h, 7);
    ctx.fill();
    ctx.strokeStyle = hovered || b.active ? '#f1c76b' : '#9c7838';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#f2e3c2';
    ctx.font = '600 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.rect.x + b.rect.w * 0.5, b.rect.y + 21);

    if (b.badge) {
      ctx.fillStyle = '#ffbe4d';
      ctx.beginPath();
      ctx.arc(b.rect.x + b.rect.w - 4, b.rect.y + 4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#18222c';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  ctx.textAlign = 'left';
  ctx.restore();
}

// ============================================================================
// BOTTOM RIVETED BRASS-AND-MAHOGANY INVENTORY STRIP
// ============================================================================
function drawInventoryStrip(ctx, state) {
  ctx.save();
  // Rich dark wood & hammered brass tray backing
  const trayGrad = ctx.createLinearGradient(0, INVENTORY_Y, 0, CANVAS_HEIGHT);
  trayGrad.addColorStop(0, '#1c1512');
  trayGrad.addColorStop(0.15, '#161b23');
  trayGrad.addColorStop(1, '#0c1118');
  ctx.fillStyle = trayGrad;
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, CANVAS_HEIGHT - INVENTORY_Y);

  // Double brass trim bar separating scene from inventory tray
  ctx.fillStyle = '#c89a47';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, 3);
  ctx.fillStyle = '#5c4119';
  ctx.fillRect(0, INVENTORY_Y + 3, CANVAS_WIDTH, 2);

  // 1. Left Fast Compass Map (4 chambers)
  const cr = HUD_LAYOUT.compassRect;
  ctx.fillStyle = 'rgba(20, 30, 40, 0.9)';
  ctx.beginPath();
  ctx.roundRect(cr.x, cr.y, cr.w, cr.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#8b6a32';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#d4a652';
  ctx.font = '700 10px Georgia, serif';
  ctx.fillText('CHAMBER COMPASS', cr.x + 12, cr.y + 16);

  ROOM_ORDER.forEach((roomId, idx) => {
    const br = getCompassButtonRect(idx);
    const unlocked = isRoomUnlocked(state, roomId);
    const current = state.room === roomId;
    ctx.fillStyle = current ? '#7e5921' : unlocked ? '#22313f' : '#131b23';
    ctx.beginPath();
    ctx.roundRect(br.x, br.y, br.w, br.h, 5);
    ctx.fill();
    ctx.strokeStyle = current ? '#f4cc72' : unlocked ? '#6d5730' : '#2d3741';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = current ? '#fff4d4' : unlocked ? '#d8ccb2' : '#5e6b76';
    ctx.font = '600 12px Georgia, serif';
    ctx.textAlign = 'center';
    const shortName = ROOMS[roomId].name.split(' ').pop();
    ctx.fillText(unlocked ? shortName : 'Locked', br.x + br.w * 0.5, br.y + 16);
  });
  ctx.textAlign = 'left';

  // 2. Center 7 Riveted Brass Inventory Slots with Custom Hand-Painted Item Icons!
  for (let i = 0; i < HUD_LAYOUT.slotCount; i++) {
    const sr = getInventorySlotRect(i);
    const itemId = state.inventory[i] ?? null;
    const isSelected = itemId && state.selectedItem === itemId;
    const isHovered = itemId && state.cursor.overInventoryId === itemId;

    // Slot recess
    ctx.fillStyle = isSelected
      ? 'rgba(98, 70, 26, 0.92)'
      : isHovered
      ? 'rgba(44, 54, 66, 0.95)'
      : 'rgba(16, 24, 33, 0.92)';
    ctx.beginPath();
    ctx.roundRect(sr.x, sr.y, sr.w, sr.h, 8);
    ctx.fill();

    ctx.strokeStyle = isSelected ? '#ffe082' : isHovered ? '#e2b55c' : '#6c542b';
    ctx.lineWidth = isSelected ? 2.6 : 1.4;
    ctx.stroke();

    // Corner brass rivets
    ctx.fillStyle = '#9c7838';
    for (const [rx, ry] of [
      [sr.x + 6, sr.y + 6],
      [sr.x + sr.w - 6, sr.y + 6],
      [sr.x + 6, sr.y + sr.h - 6],
      [sr.x + sr.w - 6, sr.y + sr.h - 6],
    ]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Slot shortcut numeral
    ctx.fillStyle = 'rgba(212, 178, 108, 0.42)';
    ctx.font = '700 10px Georgia, serif';
    ctx.fillText(String(i + 1), sr.x + 11, sr.y + 16);

    if (itemId) {
      drawItemIllustration(ctx, itemId, sr.x + sr.w * 0.5, sr.y + 39, 1.0, state.time);
      ctx.fillStyle = isSelected ? '#fff5cf' : '#ede0c2';
      ctx.font = '600 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_CATALOG[itemId].shortName, sr.x + sr.w * 0.5, sr.y + 79);
      ctx.textAlign = 'left';
    }
  }

  // 3. Right Held-Action / Reveal Hotspots Brass Plaque
  const hb = HUD_LAYOUT.hotspotsBtn;
  ctx.fillStyle = state.showHotspotHints ? 'rgba(84, 60, 22, 0.92)' : 'rgba(20, 30, 40, 0.92)';
  ctx.beginPath();
  ctx.roundRect(hb.x, hb.y, hb.w, hb.h, 8);
  ctx.fill();
  ctx.strokeStyle = state.showHotspotHints ? '#f5cd74' : '#8b6a32';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#d9ae58';
  ctx.font = '700 11px Georgia, serif';
  ctx.fillText(state.selectedItem ? 'HOLDING ITEM' : 'SATCHEL & SIGHT', hb.x + hb.w * 0.5, hb.y + 22);

  ctx.fillStyle = '#f4e6c6';
  ctx.font = '600 13px Georgia, serif';
  if (state.selectedItem) {
    ctx.fillText(ITEM_CATALOG[state.selectedItem].shortName, hb.x + hb.w * 0.5, hb.y + 47);
    ctx.fillStyle = '#b9c6cf';
    ctx.font = '11px Georgia, serif';
    ctx.fillText('Right-click to examine', hb.x + hb.w * 0.5, hb.y + 70);
  } else {
    ctx.fillText('[Tab] Reveal All', hb.x + hb.w * 0.5, hb.y + 47);
    ctx.fillStyle = '#b9c6cf';
    ctx.font = '11px Georgia, serif';
    ctx.fillText('Right-click: inspect', hb.x + hb.w * 0.5, hb.y + 70);
  }
  ctx.textAlign = 'left';
  ctx.restore();
}

// ============================================================================
// CUSTOM HAND-DRAWN ILLUSTRATIONS FOR ALL 9 INVENTORY ITEMS
// ============================================================================
export function drawItemIllustration(ctx, itemId, cx, cy, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (itemId === 'tuning_fork') {
    ctx.rotate(-0.35);
    ctx.strokeStyle = '#f2c96b';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(0, 4);
    ctx.moveTo(-10, -20);
    ctx.lineTo(-10, -2);
    ctx.quadraticCurveTo(-10, 8, 0, 8);
    ctx.quadraticCurveTo(10, 8, 10, -2);
    ctx.lineTo(10, -20);
    ctx.stroke();
    ctx.fillStyle = '#fff0b8';
    ctx.beginPath();
    ctx.arc(0, 22, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'waxed_note') {
    ctx.rotate(0.08);
    ctx.fillStyle = '#e7d6af';
    ctx.beginPath();
    ctx.roundRect(-22, -16, 44, 32, 3);
    ctx.fill();
    ctx.strokeStyle = '#8b6f47';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Fold lines
    ctx.beginPath();
    ctx.moveTo(-22, -14);
    ctx.lineTo(0, 2);
    ctx.lineTo(22, -14);
    ctx.stroke();
    // Red-amber tallow wax seal
    ctx.fillStyle = '#b4482a';
    ctx.beginPath();
    ctx.arc(0, 3, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2b182';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else if (itemId === 'revealed_stanza') {
    ctx.fillStyle = '#f2e1b8';
    ctx.beginPath();
    ctx.roundRect(-24, -18, 48, 36, 3);
    ctx.fill();
    ctx.strokeStyle = '#d49a3a';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Glowing amber brine-ink stanza lines
    ctx.strokeStyle = '#b8621b';
    ctx.lineWidth = 2;
    for (let y = -10; y <= 10; y += 6.5) {
      ctx.beginPath();
      ctx.moveTo(-16, y);
      ctx.lineTo(16 - (y === 10 ? 8 : 0), y);
      ctx.stroke();
    }
  } else if (itemId === 'iron_pinchers') {
    ctx.rotate(-0.4);
    ctx.strokeStyle = '#9aaab6';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, 18);
    ctx.quadraticCurveTo(-4, 0, 8, -14);
    ctx.quadraticCurveTo(16, -22, 20, -10);
    ctx.moveTo(-10, 22);
    ctx.quadraticCurveTo(2, 4, 14, -8);
    ctx.quadraticCurveTo(22, -14, 16, -22);
    ctx.stroke();
    ctx.fillStyle = '#e5b95d';
    ctx.beginPath();
    ctx.arc(4, -4, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'lens_collar') {
    ctx.strokeStyle = '#e8ba58';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#7c591e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
    // Mounting lugs
    ctx.fillStyle = '#f5d47e';
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 19, Math.sin(a) * 19, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (itemId === 'bell_clapper') {
    ctx.rotate(0.28);
    ctx.strokeStyle = '#b4873a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 10);
    ctx.stroke();
    ctx.fillStyle = '#f2c766';
    ctx.beginPath();
    ctx.arc(0, 13, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#75531c';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (itemId === 'vault_key') {
    ctx.rotate(-0.32);
    ctx.strokeStyle = '#f2c868';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(-14, 0, 9, 0, Math.PI * 2);
    ctx.moveTo(-5, 0);
    ctx.lineTo(20, 0);
    // Trident key teeth!
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 9);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 11);
    ctx.moveTo(22, 0);
    ctx.lineTo(22, 8);
    ctx.stroke();
  } else if (itemId === 'sea_glass_prism' || itemId === 'mounted_prism') {
    const glow = 0.78 + Math.sin(time * 3.5) * 0.2;
    const aura = ctx.createRadialGradient(0, 0, 3, 0, 0, 26);
    aura.addColorStop(0, `rgba(255, 240, 165, ${0.85 * glow})`);
    aura.addColorStop(1, 'rgba(116, 232, 206, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    if (itemId === 'mounted_prism') {
      ctx.strokeStyle = '#e7b958';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.stroke();
    }
    const cg = ctx.createLinearGradient(-12, -18, 12, 18);
    cg.addColorStop(0, '#fff9d6');
    cg.addColorStop(0.5, '#9af2e2');
    cg.addColorStop(1, '#f4c45c');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(14, 0);
    ctx.lineTo(0, 18);
    ctx.lineTo(-14, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// PORTRAIT DIALOGUE BAR & BRANCHING MEMORY-AWARE TOPIC CHOICES
// ============================================================================
export function getDialogueChoiceRects(state) {
  if (!state.dialogueChoices || state.dialogueChoices.length === 0) return [];
  const count = state.dialogueChoices.length;
  const cols = count > 2 ? 2 : count;
  const rows = Math.ceil(count / cols);
  const panelTop = rows > 1 ? 416 : 450;
  const startY = panelTop + 90;
  const rects = [];
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const w = cols === 2 ? 430 : 872;
    rects.push({
      id: state.dialogueChoices[i].id,
      choice: state.dialogueChoices[i],
      x: 242 + col * 442,
      y: startY + row * 34,
      w,
      h: 28,
    });
  }
  return rects;
}

function drawDialogueBox(ctx, state) {
  const dlg = state.dialogue;
  const choices = state.dialogueChoices;
  const hasChoices = choices && choices.length > 0;
  const rows = hasChoices ? Math.ceil(choices.length / (choices.length > 2 ? 2 : choices.length)) : 0;

  const boxX = 122;
  const boxW = 1036;
  const boxH = hasChoices ? (rows > 1 ? 166 : 132) : 96;
  const boxY = 588 - boxH;

  ctx.save();
  // Translucent dark navy-parchment dialogue card
  ctx.fillStyle = 'rgba(11, 19, 28, 0.93)';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = '#d4a34f';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(212, 163, 79, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(boxX + 5, boxY + 5, boxW - 10, boxH - 10, 8);
  ctx.stroke();

  // Illustrated speaker portrait medallion
  const portraitCx = boxX + 54;
  const portraitCy = boxY + 48;
  drawPortraitMedallion(ctx, dlg.speaker, portraitCx, portraitCy, 34, state.time);

  // Speaker name header
  const speakerName =
    dlg.speaker === 'halvor' ? 'OLD HALVOR · HARBOR KEEPER' : dlg.speaker === 'maren' ? 'MAREN KESTREL · BELL-TUNER' : 'VELLUM KEY';
  ctx.fillStyle = dlg.speaker === 'halvor' ? '#f2ba63' : '#8ed6dc';
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText(speakerName, boxX + 104, boxY + 25);

  // Wrapped dialogue body text
  const shown = dlg.fullText.slice(0, Math.floor(dlg.visibleChars));
  ctx.fillStyle = '#f5ead2';
  ctx.font = '16px Georgia, serif';
  drawWrappedText(ctx, shown, boxX + 104, boxY + 48, boxW - 134, 22, 3);

  // Continue prompt glyph when no choices are open
  if (!hasChoices && dlg.visibleChars >= dlg.fullText.length) {
    ctx.fillStyle = 'rgba(235, 196, 114, 0.78)';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Click or press Space to continue ▸', boxX + boxW - 22, boxY + boxH - 12);
    ctx.textAlign = 'left';
  }

  // Branching NPC conversation choice pills
  if (hasChoices) {
    const rects = getDialogueChoiceRects(state);
    rects.forEach((r, idx) => {
      const hovered =
        state.cursor.x >= r.x &&
        state.cursor.x <= r.x + r.w &&
        state.cursor.y >= r.y &&
        state.cursor.y <= r.y + r.h;
      ctx.fillStyle = hovered ? 'rgba(122, 86, 30, 0.95)' : 'rgba(24, 37, 49, 0.92)';
      ctx.beginPath();
      ctx.roundRect(r.x, r.y, r.w, r.h, 6);
      ctx.fill();
      ctx.strokeStyle = hovered ? '#ffdf86' : r.choice.asked ? '#566470' : '#b88d42';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = hovered ? '#fff8de' : r.choice.asked ? '#9aa9b4' : '#f2e4c4';
      ctx.font = '13px Georgia, serif';
      const prefix = r.choice.asked ? '✓ ' : `${idx + 1}. `;
      ctx.fillText(prefix + r.choice.label, r.x + 12, r.y + 18);
    });
  }

  ctx.restore();
}

// ============================================================================
// CLOSE-UP MECHANICAL PUZZLE MODALS (Salt Bells & 3-Ring Brass Tide Lock)
// ============================================================================
function drawActivePuzzleModal(ctx, state) {
  ctx.save();
  // Softly dim backdrop while keeping the hand-painted chamber visible around the frame
  ctx.fillStyle = 'rgba(6, 12, 18, 0.44)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, INVENTORY_Y);

  // Brass-bound workbench modal frame
  ctx.fillStyle = 'rgba(14, 24, 34, 0.96)';
  ctx.beginPath();
  ctx.roundRect(236, 64, 808, 498, 14);
  ctx.fill();
  ctx.strokeStyle = '#d4a34f';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Close [X] medallion button
  ctx.fillStyle = '#2d2017';
  ctx.beginPath();
  ctx.roundRect(962, 76, 58, 36, 7);
  ctx.fill();
  ctx.strokeStyle = '#d4a34f';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#f5e4be';
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Close', 991, 99);
  ctx.textAlign = 'left';

  if (state.activePuzzle === 'bells') {
    drawSaltBellsModal(ctx, state);
  } else if (state.activePuzzle === 'dial') {
    drawTideDialModal(ctx, state);
  }
  ctx.restore();
}

function drawSaltBellsModal(ctx, state) {
  const pb = state.puzzles.bells;
  const t = state.time;

  ctx.fillStyle = '#e7bd65';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('THE THREE SALT BELLS OF VELLUM KEY', 274, 106);

  ctx.fillStyle = '#b9cdd4';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Strike each bronze bell with Maren\'s tuning fork to open the acoustic chime-box.', 274, 129);

  // Carved oak suspension beam
  ctx.fillStyle = '#47301e';
  ctx.fillRect(306, 152, 668, 22);
  ctx.strokeStyle = '#8e6b35';
  ctx.lineWidth = 2;
  ctx.strokeRect(306, 152, 668, 22);

  // Draw the three large interactive bronze bells!
  for (const b of BELL_SPECS) {
    const ring = pb.ringTimers[b.id] || 0;
    const sway = Math.sin(t * 18) * ring * 0.22;
    const hovered = Math.hypot(state.cursor.x - b.x, state.cursor.y - (b.y + 42)) <= 72;

    // Expanding bronze acoustic soundwave rings when struck!
    if (ring > 0.02) {
      const r = 46 + (1 - ring) * 90;
      ctx.strokeStyle = `rgba(255, 224, 128, ${ring * 0.78})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.x, b.y + 46, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(b.x, 174);
    ctx.rotate(sway);
    ctx.scale(b.scale, b.scale);

    // Iron hanging crown
    ctx.fillStyle = '#2c343d';
    ctx.fillRect(-18, 0, 36, 16);

    // Sculpted bronze bell silhouette
    const g = ctx.createLinearGradient(-44, 16, 48, 128);
    g.addColorStop(0, hovered ? '#5c9a8d' : '#3e6e67');
    g.addColorStop(0.45, hovered ? '#e8bc62' : '#be9244');
    g.addColorStop(1, '#583f1c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-18, 16);
    ctx.quadraticCurveTo(-28, 66, -50, 118);
    ctx.quadraticCurveTo(0, 134, 50, 118);
    ctx.quadraticCurveTo(28, 66, 18, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hovered ? '#fff0b2' : '#e0b35a';
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.stroke();

    // Engraved nameplate on bell skirt
    ctx.fillStyle = '#1b140d';
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, 0, 96);

    // Clapper ball
    ctx.fillStyle = '#f8d47a';
    ctx.beginPath();
    ctx.arc(0, 126, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Subtitle beneath each bell
    ctx.fillStyle = '#dcd2ba';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.subtitle, b.x, 368);
  }
  ctx.textAlign = 'left';

  // Sequence slots showing 4-chime progress
  ctx.fillStyle = 'rgba(22, 34, 46, 0.9)';
  ctx.beginPath();
  ctx.roundRect(274, 392, 578, 80, 10);
  ctx.fill();
  ctx.strokeStyle = state.flags.bellsSolved ? '#6ce0b8' : '#8d6c35';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#d4a652';
  ctx.font = '700 11px Georgia, serif';
  ctx.fillText('ACOUSTIC CHIME-BOX SEQUENCE', 292, 412);

  for (let i = 0; i < 4; i++) {
    const sx = 294 + i * 136;
    const note = state.flags.bellsSolved ? BELL_SEQUENCE_TARGET[i] : pb.sequence[i];
    ctx.fillStyle = note ? 'rgba(130, 94, 34, 0.85)' : 'rgba(14, 22, 30, 0.9)';
    ctx.beginPath();
    ctx.roundRect(sx, 422, 122, 36, 6);
    ctx.fill();
    ctx.strokeStyle = note ? '#f4cd72' : '#4a5a68';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = note ? '#fff5d4' : '#657582';
    ctx.font = '700 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(note ? note.toUpperCase() : `Chime ${i + 1}`, sx + 61, 445);
  }
  ctx.textAlign = 'left';

  // Pinned Vellum Story Clue card on right side!
  ctx.fillStyle = '#e7d7b2';
  ctx.beginPath();
  ctx.roundRect(870, 392, 136, 80, 6);
  ctx.fill();
  ctx.strokeStyle = '#8b6832';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#472f18';
  ctx.font = '700 10px Georgia, serif';
  ctx.fillText(state.flags.noteSteamed ? 'STEAMED STANZA' : 'HARBOR NOTE', 882, 410);
  ctx.font = 'italic 11px Georgia, serif';
  if (state.flags.noteSteamed) {
    ctx.fillText('1. Ebb · 2. Flood', 882, 430);
    ctx.fillText('3. Slack · 4. Ebb', 882, 448);
    ctx.fillText('"to call ships home"', 882, 464);
  } else {
    ctx.fillText('Waxed seal unread.', 882, 432);
    ctx.fillText('Steam over the', 882, 448);
    ctx.fillText('parlor kettle first!', 882, 464);
  }

  // Feedback bar & Reset button
  ctx.fillStyle = state.flags.bellsSolved ? '#8ef0ce' : '#f1e3c4';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(pb.lastFeedback, 274, 515);

  ctx.fillStyle = '#253442';
  ctx.beginPath();
  ctx.roundRect(870, 488, 134, 42, 7);
  ctx.fill();
  ctx.strokeStyle = '#c89b49';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#f4e5c0';
  ctx.font = '600 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Reset Chimes', 937, 514);
  ctx.textAlign = 'left';
}

function drawTideDialModal(ctx, state) {
  const pd = state.puzzles.dial;

  ctx.fillStyle = '#e7bd65';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('THREE-RING BRASS TIDE LOCK', 274, 106);

  ctx.fillStyle = '#b9cdd4';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Click each engraved brass ring to rotate its nautical glyph beneath the 12 o\'clock pointer.', 274, 122);

  // Draw concentric brass astrolabe rings
  ctx.save();
  ctx.translate(DIAL_CENTER.x, DIAL_CENTER.y);

  // Recessed iron housing
  ctx.fillStyle = '#0e1720';
  ctx.beginPath();
  ctx.arc(0, 0, 174, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8b6830';
  ctx.lineWidth = 5;
  ctx.stroke();

  DIAL_RINGS.forEach((ring, rIdx) => {
    const angle = pd.ringAngles[rIdx];
    ctx.save();
    ctx.rotate(-angle);

    // Ring brass disk
    const rg = ctx.createRadialGradient(0, 0, ring.radius - ring.band, 0, 0, ring.radius + 18);
    rg.addColorStop(0, rIdx === 1 ? '#295754' : '#4a381d');
    rg.addColorStop(0.7, rIdx === 1 ? '#3c7a74' : '#7b5c29');
    rg.addColorStop(1, '#c89a47');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, ring.radius + 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f0c86d';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // 4 custom hand-engraved vector maritime glyphs around the ring (zero OS emoji!)
    ring.glyphs.forEach((g, gIdx) => {
      const a = -Math.PI / 2 + gIdx * (Math.PI / 2);
      const gx = Math.cos(a) * ring.radius;
      const gy = Math.sin(a) * ring.radius;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(angle);
      drawMaritimeGlyph(ctx, g.id, gIdx === pd.rings[rIdx] ? '#fff8d4' : '#d6c18f', 11);
      ctx.restore();
    });
    ctx.restore();
  });

  // Center keyhole spindle
  ctx.fillStyle = '#251a0f';
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2ca6d';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#090d12';
  ctx.beginPath();
  ctx.arc(0, -6, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-5, -2, 10, 22);

  // 12 o'clock brass alignment pointer triangle
  ctx.fillStyle = '#ffda78';
  ctx.beginPath();
  ctx.moveTo(0, -162);
  ctx.lineTo(-14, -188);
  ctx.lineTo(14, -188);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Right-side Ledger Clue Card & Turn Key Button
  ctx.fillStyle = '#e8d8b5';
  ctx.beginPath();
  ctx.roundRect(744, 174, 252, 236, 8);
  ctx.fill();
  ctx.strokeStyle = '#8b6830';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#4a3118';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('KEEPER\'S TIDE VERSE', 762, 202);
  ctx.font = 'italic 14px Georgia, serif';
  const verse = state.npcMemory.sawLedger || state.npcMemory.askedCellar
    ? [
        '"Moon draws the outer ring (☽),',
        'Trident rules the middle tide (♆),',
        'Compass keeps the inner heart (✦)."',
      ]
    : [
        'Inspect the chained Tide Ledger',
        'on the Low-Tide Pier—or ask',
        'Old Halvor—for the ring order.',
      ];
  verse.forEach((line, i) => ctx.fillText(line, 762, 232 + i * 24));

  ctx.fillStyle = '#332213';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('CURRENT ALIGNMENT:', 762, 326);
  ctx.font = '14px Georgia, serif';
  pd.rings.forEach((gIdx, r) => {
    const g = DIAL_RINGS[r].glyphs[gIdx];
    ctx.fillText(`${DIAL_RINGS[r].name}: ${g.label}`, 762, 350 + r * 20);
  });

  // Action button: Turn Tide-Vault Key
  const hasKey = state.inventory.includes('vault_key');
  ctx.fillStyle = hasKey ? '#8b6020' : '#26333f';
  ctx.beginPath();
  ctx.roundRect(744, 434, 252, 58, 8);
  ctx.fill();
  ctx.strokeStyle = hasKey ? '#ffe082' : '#637484';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = hasKey ? '#fff8df' : '#9aaab6';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(hasKey ? 'Turn Tide-Vault Key' : 'Need Tide-Vault Key', 870, 469);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#f2e4c2';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(pd.lastFeedback, 274, 534);
}

// ============================================================================
// FIELD NOTEBOOK MODAL (Accumulated Story Clues)
// ============================================================================
function drawJournalModal(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 12, 18, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, INVENTORY_Y);

  ctx.fillStyle = '#ebe0c4';
  ctx.beginPath();
  ctx.roundRect(236, 72, 808, 480, 12);
  ctx.fill();
  ctx.strokeStyle = '#755321';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Center book spine crease
  ctx.strokeStyle = 'rgba(92, 66, 36, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(640, 84);
  ctx.lineTo(640, 540);
  ctx.stroke();

  ctx.fillStyle = '#3b2410';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('Maren Kestrel\'s Field Journal', 274, 114);

  // Close button
  ctx.fillStyle = '#472e18';
  ctx.beginPath();
  ctx.roundRect(962, 84, 58, 32, 6);
  ctx.fill();
  ctx.fillStyle = '#f5e8cc';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Close', 991, 105);
  ctx.textAlign = 'left';

  const entries = state.journal.slice(-6);
  entries.forEach((entry, idx) => {
    const col = idx < 3 ? 0 : 1;
    const row = idx % 3;
    const ex = 274 + col * 392;
    const ey = 148 + row * 126;
    ctx.fillStyle = '#6b431c';
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(`✦ ${entry.title}`, ex, ey);
    ctx.fillStyle = '#2d1e12';
    ctx.font = '14px Georgia, serif';
    drawWrappedText(ctx, entry.text, ex + 8, ey + 22, 344, 20, 4);
  });
  ctx.restore();
}

// ============================================================================
// TITLE OVERLAY & MEMORY-AWARE EPILOGUE CARD
// ============================================================================
function drawTitleOverlay(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 14, 22, 0.56)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = 'rgba(13, 22, 32, 0.92)';
  ctx.beginPath();
  ctx.roundRect(330, 152, 620, 344, 16);
  ctx.fill();
  ctx.strokeStyle = '#d8a64d';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#d9ae58';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('A HAND-PAINTED COASTAL POINT-AND-CLICK MYSTERY', 640, 198);

  ctx.fillStyle = '#faf0d6';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText('THE SALT BELLS', 640, 254);
  ctx.font = 'italic 28px Georgia, serif';
  ctx.fillStyle = '#f0c872';
  ctx.fillText('of Vellum Key', 640, 294);

  ctx.fillStyle = '#ccd9df';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Four chambers · Story-driven puzzles · An old keeper who remembers', 640, 344);
  ctx.fillText('Left-click to walk, talk & use · Right-click to inspect · [Tab] reveals hotspots', 640, 372);

  // Glowing brass start button
  const btnHover = state.cursor.x >= 510 && state.cursor.x <= 770 && state.cursor.y >= 406 && state.cursor.y <= 462;
  ctx.fillStyle = btnHover ? '#b07b28' : '#8a5d1c';
  ctx.beginPath();
  ctx.roundRect(510, 406, 260, 56, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffe28d';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#fff9e6';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('Step Onto the Pier', 640, 441);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawEpilogueOverlay(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 15, 22, 0.52)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, INVENTORY_Y);

  ctx.fillStyle = 'rgba(13, 23, 33, 0.94)';
  ctx.beginPath();
  ctx.roundRect(280, 114, 720, 366, 16);
  ctx.fill();
  ctx.strokeStyle = '#f2c868';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2c868';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('THE HARBOR BEACON TURNS ONCE MORE', 640, 158);

  ctx.fillStyle = '#fff5d8';
  ctx.font = '700 32px Georgia, serif';
  ctx.fillText('Vellum Key Awakens', 640, 202);

  const m = state.npcMemory;
  const f = state.flags;
  const memories = [];
  if (f.pierBellRepaired) memories.push('restored the pier mooring bell');
  if (m.sawMural) memories.push('uncovered Elspeth\'s carved cistern vow');
  if (m.sawSpyglass) memories.push('guided ships past Hesper Shoal\'s ghost-light');
  const tail =
    memories.length > 0
      ? `Along the way, you ${memories.join(', ')}—and Old Halvor remembers every step.`
      : 'Old Halvor raises his glowing clay pipe on the pier below, watching the golden beam sweep the bay.';

  ctx.fillStyle = '#e7dec8';
  ctx.font = '16px Georgia, serif';
  drawWrappedText(
    ctx,
    `The Mounted Fresnel Prism ignites overhead, slicing storm-dark swells with warm amber light while all three bronze Salt Bells ring in harmony. ${tail}`,
    330,
    244,
    620,
    25,
    5,
    'center'
  );

  // Two clean centered buttons: Explore Lit Harbor | Play Again
  ctx.fillStyle = '#8b5f1e';
  ctx.beginPath();
  ctx.roundRect(384, 398, 228, 48, 8);
  ctx.fill();
  ctx.strokeStyle = '#ffe082';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff8df';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('Explore Lit Harbor', 498, 428);

  ctx.fillStyle = '#233544';
  ctx.beginPath();
  ctx.roundRect(668, 398, 228, 48, 8);
  ctx.fill();
  ctx.strokeStyle = '#c89b49';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#f2e4c4';
  ctx.fillText('Play Again', 782, 428);

  ctx.textAlign = 'left';
  ctx.restore();
}

function drawMaritimeGlyph(ctx, glyphId, color, r = 11) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (glyphId === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, -Math.PI * 0.35, Math.PI * 0.35, true);
    ctx.quadraticCurveTo(r * 0.12, 0, Math.cos(-Math.PI * 0.35) * r * 0.85, Math.sin(-Math.PI * 0.35) * r * 0.85);
    ctx.fill();
  } else if (glyphId === 'trident') {
    ctx.beginPath();
    ctx.moveTo(0, r);
    ctx.lineTo(0, -r * 0.9);
    ctx.moveTo(-r * 0.72, -r * 0.65);
    ctx.quadraticCurveTo(-r * 0.72, r * 0.15, 0, r * 0.15);
    ctx.quadraticCurveTo(r * 0.72, r * 0.15, r * 0.72, -r * 0.65);
    ctx.stroke();
  } else if (glyphId === 'compass') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.28, -r * 0.28);
    ctx.lineTo(r, 0);
    ctx.lineTo(r * 0.28, r * 0.28);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.28, r * 0.28);
    ctx.lineTo(-r, 0);
    ctx.lineTo(-r * 0.28, -r * 0.28);
    ctx.closePath();
    ctx.fill();
  } else if (glyphId === 'anchor') {
    ctx.beginPath();
    ctx.arc(0, -r * 0.62, r * 0.24, 0, Math.PI * 2);
    ctx.moveTo(0, -r * 0.38);
    ctx.lineTo(0, r * 0.85);
    ctx.moveTo(-r * 0.45, -r * 0.12);
    ctx.lineTo(r * 0.45, -r * 0.12);
    ctx.moveTo(-r * 0.75, r * 0.35);
    ctx.quadraticCurveTo(0, r * 1.05, r * 0.75, r * 0.35);
    ctx.stroke();
  } else if (glyphId === 'wave') {
    for (const dy of [-3.5, 3.5]) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, dy);
      ctx.quadraticCurveTo(-r * 0.4, dy - 4.5, 0, dy);
      ctx.quadraticCurveTo(r * 0.4, dy + 4.5, r * 0.85, dy);
      ctx.stroke();
    }
  } else if (glyphId === 'sun') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
      ctx.lineTo(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96);
      ctx.stroke();
    }
  } else if (glyphId === 'bell') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.35, -r * 0.75);
    ctx.quadraticCurveTo(-r * 0.5, 0, -r * 0.78, r * 0.65);
    ctx.lineTo(r * 0.78, r * 0.65);
    ctx.quadraticCurveTo(r * 0.5, 0, r * 0.35, -r * 0.75);
    ctx.closePath();
    ctx.fill();
  } else {
    // Nautilus shell spiral
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.75, 0, Math.PI * 1.65);
    ctx.arc(0, 0, r * 0.35, Math.PI * 1.65, Math.PI * 3.1);
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// CUSTOM DIEGETIC BRASS-COMPASS SMART CURSOR (Criterion 3: answers back!)
// ============================================================================
function drawSmartCursor(ctx, state) {
  const { x, y, label } = state.cursor;
  ctx.save();

  // Miniature held item floating neatly beside cursor when carrying an item!
  if (state.selectedItem) {
    drawItemIllustration(ctx, state.selectedItem, x + 22, y + 20, 0.58, state.time);
  }

  // Handcrafted brass compass-needle pointer
  ctx.translate(x, y);
  ctx.fillStyle = '#fff4cc';
  ctx.strokeStyle = '#261a0c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(15, 11);
  ctx.lineTo(7, 13);
  ctx.lineTo(4, 21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Diegetic verb-and-target pill tooltip centered cleanly above pointer
  if (label) {
    ctx.font = '700 13px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const padX = 12;
    const pillW = tw + padX * 2;
    const pillH = 26;
    let px = -pillW * 0.5;
    let py = -36;
    if (x + px < 12) px = 12 - x;
    if (x + px + pillW > CANVAS_WIDTH - 12) px = CANVAS_WIDTH - 12 - pillW - x;
    if (y + py < 12) py = 26;

    ctx.fillStyle = 'rgba(11, 19, 28, 0.94)';
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 6);
    ctx.fill();
    ctx.strokeStyle = '#e7b95c';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#fff2ce';
    ctx.fillText(label, px + padX, py + 17);
  }

  ctx.restore();
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines, align = 'left') {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);

  ctx.textAlign = align;
  const drawX = align === 'center' ? x + maxWidth * 0.5 : x;
  lines.forEach((l, i) => ctx.fillText(l, drawX, y + i * lineHeight));
  ctx.textAlign = 'left';
}
