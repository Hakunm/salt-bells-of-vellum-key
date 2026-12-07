// Pointer and keyboard controller: screen-to-canvas projection, smart context
// verb tooltips, instant-response walk/use dispatch, inventory combine, and shortcuts.

import { CANVAS_HEIGHT, CANVAS_WIDTH, INVENTORY_Y, ITEM_CATALOG, advanceOrCloseDialogue, showDialogue } from './state.js';
import { hitTestHotspot, isRoomUnlocked, ROOM_ORDER, ROOMS } from './rooms.js';
import { beginRoomTransition, commandWalk } from './walker.js';
import { combineInventoryItems, getContextualHint, handleHalvorTopic, interactHotspot, openHalvorDialogue } from './story.js';
import { BELL_SPECS, closePuzzle, DIAL_CENTER, handlePuzzleClick, strikeSaltBell } from './puzzles.js';
import { getCompassButtonRect, getDialogueChoiceRects, getInventorySlotRect, HUD_LAYOUT } from './ui.js';

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function findSlotAt(state, x, y) {
  for (let i = 0; i < HUD_LAYOUT.slotCount; i++) {
    if (inRect(x, y, getInventorySlotRect(i))) return state.inventory[i] ?? null;
  }
  return undefined;
}

export function attachInput(canvas, state, audio, onReset) {
  let lastClickTime = 0;
  let lastClickHotspot = null;

  const toWorld = (cx, cy) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(CANVAS_WIDTH, (cx - r.left) * (CANVAS_WIDTH / Math.max(1, r.width)))),
      y: Math.max(0, Math.min(CANVAS_HEIGHT, (cy - r.top) * (CANVAS_HEIGHT / Math.max(1, r.height)))),
    };
  };

  function setHover(label, icon = 'walk', extra = {}) {
    Object.assign(state.cursor, { label, icon }, extra);
  }

  function refreshCursorHover(x, y) {
    Object.assign(state.cursor, { x, y, hotspotId: null, overInventoryId: null, overUiId: null, label: '', icon: 'walk' });
    if (state.mode !== 'play') return;

    if (inRect(x, y, HUD_LAYOUT.journalBtn)) return setHover('Open Field Journal', 'eye', { overUiId: '[N] Journal' });
    if (inRect(x, y, HUD_LAYOUT.hintBtn)) return setHover('Story Hint', 'talk', { overUiId: '[H] Hint' });
    if (inRect(x, y, HUD_LAYOUT.muteBtn)) return setHover(state.muted ? 'Unmute Sound' : 'Mute Sound', 'walk', { overUiId: state.muted ? 'Muted' : 'Sound' });

    if (y >= INVENTORY_Y) {
      for (let i = 0; i < ROOM_ORDER.length; i++) {
        if (inRect(x, y, getCompassButtonRect(i))) {
          const id = ROOM_ORDER[i];
          const ok = isRoomUnlocked(state, id);
          return setHover(ok ? `Go to · ${ROOMS[id].name}` : 'Locked · Sunken Tide Vault', ok ? 'exit' : 'eye');
        }
      }
      const item = findSlotAt(state, x, y);
      if (item) {
        const lbl = state.selectedItem && state.selectedItem !== item
          ? `Combine · ${ITEM_CATALOG[state.selectedItem].shortName} + ${ITEM_CATALOG[item].shortName}`
          : `${ITEM_CATALOG[item].name} (Right-click: inspect)`;
        return setHover(lbl, 'hand', { overInventoryId: item });
      }
      if (inRect(x, y, HUD_LAYOUT.hotspotsBtn)) {
        return setHover(state.showHotspotHints ? 'Hide Hotspot Labels' : 'Reveal All Hotspots', 'eye');
      }
      return;
    }

    if (state.journalOpen) return;
    if (state.activePuzzle === 'bells') {
      const b = BELL_SPECS.find((s) => Math.hypot(x - s.x, y - (s.y + 38)) <= 68);
      if (b) setHover(`Strike · ${b.label} Bell`, 'hand');
      return;
    }
    if (state.activePuzzle === 'dial') {
      const d = Math.hypot(x - DIAL_CENTER.x, y - DIAL_CENTER.y);
      if (d <= 42 || (x >= 720 && x <= 976 && y >= 418 && y <= 474)) setHover('Turn Tide-Vault Key', 'hand');
      else if (d <= 80) setHover('Rotate · Inner Ring', 'hand');
      else if (d <= 118) setHover('Rotate · Middle Ring', 'hand');
      else if (d <= 158) setHover('Rotate · Outer Ring', 'hand');
      return;
    }

    if (state.dialogueChoices?.length) {
      if (getDialogueChoiceRects(state).some((r) => inRect(x, y, r))) return setHover('Ask Old Halvor', 'talk');
    }

    const spot = hitTestHotspot(state, x, y);
    if (spot) {
      if (state.selectedItem) {
        setHover(`Use ${ITEM_CATALOG[state.selectedItem].shortName} on · ${spot.name}`, 'hand', { hotspotId: spot.id });
      } else {
        const verb = typeof spot.verb === 'function' ? spot.verb(state) : 'Inspect';
        const icon = typeof spot.icon === 'function' ? spot.icon(state) : spot.icon || 'eye';
        setHover(`${verb} · ${spot.name}`, icon, { hotspotId: spot.id });
      }
    }
  }

  function handlePrimaryClick(x, y) {
    audio.unlock();
    const now = performance.now();

    if (state.mode === 'title') {
      state.mode = 'play';
      openHalvorDialogue(state, audio);
      return;
    }
    if (state.mode === 'epilogue') {
      if (x >= 384 && x <= 612 && y >= 492 && y <= 540) { state.mode = 'play'; audio.playClick(480); }
      else if (x >= 668 && x <= 896 && y >= 492 && y <= 540) onReset();
      return;
    }

    if (inRect(x, y, HUD_LAYOUT.journalBtn)) {
      state.journalOpen = !state.journalOpen;
      state.unreadJournal = false;
      state.activePuzzle = null;
      return audio.playClick(500);
    }
    if (inRect(x, y, HUD_LAYOUT.hintBtn)) {
      state.journalOpen = false;
      state.activePuzzle = null;
      audio.playClick(540);
      return showDialogue(state, 'maren', getContextualHint(state));
    }
    if (inRect(x, y, HUD_LAYOUT.muteBtn)) { state.muted = audio.toggleMute(); return; }

    if (state.journalOpen) {
      if ((x >= 962 && x <= 1020 && y >= 84 && y <= 116) || x < 236 || x > 1044 || y < 72 || y > 552) {
        state.journalOpen = false;
        audio.playClick(340);
      }
      return;
    }
    if (state.activePuzzle) { handlePuzzleClick(state, x, y, audio); return; }

    if (y >= INVENTORY_Y) {
      for (let i = 0; i < ROOM_ORDER.length; i++) {
        if (inRect(x, y, getCompassButtonRect(i))) {
          const target = ROOM_ORDER[i];
          if (isRoomUnlocked(state, target)) { state.selectedItem = null; beginRoomTransition(state, target, audio); }
          else { audio.playClick(200); showDialogue(state, 'maren', "The Sunken Tide Vault is sealed beneath the parlor's three-ring brass hatch."); }
          return;
        }
      }
      const clicked = findSlotAt(state, x, y);
      if (clicked !== undefined) {
        if (!clicked) state.selectedItem = null;
        else if (!state.selectedItem) { state.selectedItem = clicked; audio.playClick(560); }
        else if (state.selectedItem === clicked) { state.selectedItem = null; audio.playClick(360); }
        else combineInventoryItems(state, state.selectedItem, clicked, audio);
        return;
      }
      if (inRect(x, y, HUD_LAYOUT.hotspotsBtn)) {
        state.showHotspotHints = !state.showHotspotHints;
        audio.playClick(460);
      }
      return;
    }

    if (state.dialogueChoices?.length) {
      const hit = getDialogueChoiceRects(state).find((r) => inRect(x, y, r));
      if (hit) return handleHalvorTopic(state, hit.id, audio);
    }
    if (state.dialogue && y >= 472) { advanceOrCloseDialogue(state); return; }

    const spot = hitTestHotspot(state, x, y);
    if (spot) {
      const held = state.selectedItem;
      const isDouble = lastClickHotspot === spot.id && now - lastClickTime < 420;
      lastClickTime = now;
      lastClickHotspot = spot.id;
      const isExit = typeof spot.isExit === 'function' ? spot.isExit(state) : Boolean(spot.isExit);
      if (isExit && !held && isDouble) return beginRoomTransition(state, spot.targetRoom, audio);

      state.dialogue = null;
      state.dialogueChoices = null;
      commandWalk(state, spot.walkTo.x, spot.walkTo.y, () => interactHotspot(state, spot, held, audio), false);
      return;
    }

    if (state.selectedItem) { state.selectedItem = null; audio.playClick(320); }
    if (state.dialogue && !state.dialogueChoices) state.dialogue = null;
    commandWalk(state, x, y, null, true);
  }

  function handleSecondaryClick(x, y) {
    audio.unlock();
    if (state.mode !== 'play') return;
    if (y >= INVENTORY_Y) {
      const item = findSlotAt(state, x, y);
      if (item) { audio.playClick(500); showDialogue(state, 'maren', ITEM_CATALOG[item].examine); }
      return;
    }
    if (state.selectedItem) { state.selectedItem = null; return audio.playClick(300); }
    const spot = hitTestHotspot(state, x, y);
    if (spot) interactHotspot(state, spot, null, audio);
  }

  canvas.addEventListener('pointermove', (e) => { const pt = toWorld(e.clientX, e.clientY); refreshCursorHover(pt.x, pt.y); });
  canvas.addEventListener('pointerdown', (e) => {
    const pt = toWorld(e.clientX, e.clientY);
    refreshCursorHover(pt.x, pt.y);
    if (e.button === 2) handleSecondaryClick(pt.x, pt.y);
    else handlePrimaryClick(pt.x, pt.y);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    audio.unlock();
    const k = e.key;
    if (state.mode === 'title' && (k === 'Enter' || k === ' ')) { e.preventDefault(); return handlePrimaryClick(640, 432); }
    if (k === 'Tab') { e.preventDefault(); state.showHotspotHints = !state.showHotspotHints; return audio.playClick(460); }
    if (k === 'Escape') {
      if (state.activePuzzle) closePuzzle(state, audio);
      else if (state.journalOpen) state.journalOpen = false;
      else if (state.selectedItem) state.selectedItem = null;
      else if (state.dialogue) { state.dialogue = null; state.dialogueChoices = null; }
      return;
    }
    if (k === 'n' || k === 'N') { state.journalOpen = !state.journalOpen; state.unreadJournal = false; state.activePuzzle = null; return; }
    if (k === 'h' || k === 'H') { state.journalOpen = false; state.activePuzzle = null; return showDialogue(state, 'maren', getContextualHint(state)); }
    if (k === 'm' || k === 'M') { state.muted = audio.toggleMute(); return; }
    if ((k === ' ' || k === 'Enter') && state.dialogue && !state.dialogueChoices) { e.preventDefault(); return advanceOrCloseDialogue(state); }

    if (state.activePuzzle === 'bells') {
      const map = { '1': 'ebb', e: 'ebb', E: 'ebb', '2': 'slack', s: 'slack', S: 'slack', '3': 'flood', f: 'flood', F: 'flood' };
      if (map[k]) return strikeSaltBell(state, map[k], audio);
    }
    if (/^[1-7]$/.test(k)) {
      const idx = Number(k) - 1;
      if (state.dialogueChoices?.[idx]) return handleHalvorTopic(state, state.dialogueChoices[idx].id, audio);
      const item = state.inventory[idx];
      if (item) {
        if (state.selectedItem && state.selectedItem !== item) combineInventoryItems(state, state.selectedItem, item, audio);
        else { state.selectedItem = state.selectedItem === item ? null : item; audio.playClick(520); }
      }
    }
  });
}
