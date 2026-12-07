// Pointer and keyboard controller: exact screen-to-canvas projection, smart
// context verb tooltips, instant-response walk/use dispatch, inventory combine,
// and keyboard shortcuts.

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  INVENTORY_Y,
  ITEM_CATALOG,
  advanceOrCloseDialogue,
  showDialogue,
} from './state.js';
import { hitTestHotspot, isRoomUnlocked, ROOM_ORDER, ROOMS } from './rooms.js';
import { beginRoomTransition, commandWalk } from './walker.js';
import {
  combineInventoryItems,
  getContextualHint,
  handleHalvorTopic,
  interactHotspot,
} from './story.js';
import { BELL_SPECS, closePuzzle, DIAL_CENTER, handlePuzzleClick } from './puzzles.js';
import {
  getCompassButtonRect,
  getDialogueChoiceRects,
  getInventorySlotRect,
  HUD_LAYOUT,
} from './ui.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, state, audio, onReset) {
  let lastClickTime = 0;
  let lastClickHotspot = null;

  function toWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / Math.max(1, rect.width);
    const scaleY = CANVAS_HEIGHT / Math.max(1, rect.height);
    return {
      x: Math.max(0, Math.min(CANVAS_WIDTH, (clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(CANVAS_HEIGHT, (clientY - rect.top) * scaleY)),
    };
  }

  function refreshCursorHover(x, y) {
    state.cursor.x = x;
    state.cursor.y = y;
    state.cursor.hotspotId = null;
    state.cursor.overInventoryId = null;
    state.cursor.overUiId = null;
    state.cursor.label = '';

    if (state.mode !== 'play') return;

    // Top utility buttons
    if (inRect(x, y, HUD_LAYOUT.journalBtn)) {
      state.cursor.overUiId = '[N] Journal';
      state.cursor.label = 'Open Field Journal';
      return;
    }
    if (inRect(x, y, HUD_LAYOUT.hintBtn)) {
      state.cursor.overUiId = '[H] Hint';
      state.cursor.label = 'Story Hint';
      return;
    }
    if (inRect(x, y, HUD_LAYOUT.muteBtn)) {
      state.cursor.overUiId = state.muted ? 'Muted' : 'Sound';
      state.cursor.label = state.muted ? 'Unmute Sound' : 'Mute Sound';
      return;
    }

    // Bottom inventory strip hover
    if (y >= INVENTORY_Y) {
      for (let i = 0; i < ROOM_ORDER.length; i++) {
        if (inRect(x, y, getCompassButtonRect(i))) {
          const rId = ROOM_ORDER[i];
          state.cursor.label = isRoomUnlocked(state, rId)
            ? `Go to · ${ROOMS[rId].name}`
            : 'Locked · Sunken Tide Vault';
          return;
        }
      }
      for (let i = 0; i < HUD_LAYOUT.slotCount; i++) {
        if (inRect(x, y, getInventorySlotRect(i))) {
          const itemId = state.inventory[i];
          if (itemId) {
            state.cursor.overInventoryId = itemId;
            if (state.selectedItem && state.selectedItem !== itemId) {
              state.cursor.label = `Combine · ${ITEM_CATALOG[state.selectedItem].shortName} + ${ITEM_CATALOG[itemId].shortName}`;
            } else {
              state.cursor.label = `${ITEM_CATALOG[itemId].name} (Right-click: inspect)`;
            }
          }
          return;
        }
      }
      if (inRect(x, y, HUD_LAYOUT.hotspotsBtn)) {
        state.cursor.label = state.showHotspotHints ? 'Hide Hotspot Labels' : 'Reveal All Hotspots';
        return;
      }
      return;
    }

    if (state.journalOpen) return;

    if (state.activePuzzle === 'bells') {
      for (const b of BELL_SPECS) {
        if (Math.hypot(x - b.x, y - (b.y + 42)) <= 72) {
          state.cursor.label = `Strike · ${b.label} Bell`;
          return;
        }
      }
      return;
    }

    if (state.activePuzzle === 'dial') {
      const dist = Math.hypot(x - DIAL_CENTER.x, y - DIAL_CENTER.y);
      if (dist <= 44 || (x >= 744 && x <= 996 && y >= 434 && y <= 492)) {
        state.cursor.label = 'Turn Tide-Vault Key';
      } else if (dist <= 84) {
        state.cursor.label = 'Rotate · Inner Ring';
      } else if (dist <= 124) {
        state.cursor.label = 'Rotate · Middle Ring';
      } else if (dist <= 168) {
        state.cursor.label = 'Rotate · Outer Ring';
      }
      return;
    }

    // Dialogue choice hover takes precedence over scene
    if (state.dialogueChoices && state.dialogueChoices.length > 0) {
      for (const r of getDialogueChoiceRects(state)) {
        if (inRect(x, y, r)) {
          state.cursor.label = 'Ask Old Halvor';
          return;
        }
      }
    }

    // World hotspot smart verb hover!
    const hotspot = hitTestHotspot(state, x, y);
    if (hotspot) {
      state.cursor.hotspotId = hotspot.id;
      if (state.selectedItem) {
        const itemShort = ITEM_CATALOG[state.selectedItem].shortName;
        state.cursor.label = `Use ${itemShort} on · ${hotspot.name}`;
      } else {
        const verb = typeof hotspot.verb === 'function' ? hotspot.verb(state) : 'Inspect';
        state.cursor.label = `${verb} · ${hotspot.name}`;
      }
    }
  }

  function handlePrimaryClick(x, y) {
    audio.unlock();
    const now = performance.now();

    if (state.mode === 'title') {
      state.mode = 'play';
      state.npcMemory.metHalvor = true;
      audio.playClick(520);
      showDialogue(
        state,
        'halvor',
        'Twenty winters since the salt bells rang, Maren. Mind the tide ledger before the water takes the pier—and warm that council note indoors if it\'s wax-sealed.'
      );
      return;
    }

    if (state.mode === 'epilogue') {
      if (x >= 384 && x <= 612 && y >= 398 && y <= 446) {
        state.mode = 'play';
        audio.playClick(480);
      } else if (x >= 668 && x <= 896 && y >= 398 && y <= 446) {
        onReset();
      }
      return;
    }

    // Top utility buttons
    if (inRect(x, y, HUD_LAYOUT.journalBtn)) {
      state.journalOpen = !state.journalOpen;
      state.unreadJournal = false;
      state.activePuzzle = null;
      audio.playClick(500);
      return;
    }
    if (inRect(x, y, HUD_LAYOUT.hintBtn)) {
      state.journalOpen = false;
      state.activePuzzle = null;
      audio.playClick(540);
      showDialogue(state, 'maren', getContextualHint(state));
      return;
    }
    if (inRect(x, y, HUD_LAYOUT.muteBtn)) {
      state.muted = audio.toggleMute();
      return;
    }

    // Journal modal click
    if (state.journalOpen) {
      if ((x >= 962 && x <= 1020 && y >= 84 && y <= 116) || x < 236 || x > 1044 || y < 72 || y > 552) {
        state.journalOpen = false;
        audio.playClick(340);
      }
      return;
    }

    // Close-up mechanical puzzle click
    if (state.activePuzzle) {
      handlePuzzleClick(state, x, y, audio);
      return;
    }

    // Bottom inventory & compass bar
    if (y >= INVENTORY_Y) {
      // Chamber Compass fast travel to unlocked rooms
      for (let i = 0; i < ROOM_ORDER.length; i++) {
        if (inRect(x, y, getCompassButtonRect(i))) {
          const target = ROOM_ORDER[i];
          if (isRoomUnlocked(state, target)) {
            state.selectedItem = null;
            beginRoomTransition(state, target, audio);
          } else {
            audio.playClick(200);
            showDialogue(state, 'maren', 'The Sunken Tide Vault is sealed beneath the parlor\'s three-ring brass hatch.');
          }
          return;
        }
      }

      // Inventory slots: select, deselect, or combine!
      for (let i = 0; i < HUD_LAYOUT.slotCount; i++) {
        if (inRect(x, y, getInventorySlotRect(i))) {
          const clickedItem = state.inventory[i];
          if (!clickedItem) {
            state.selectedItem = null;
            return;
          }
          if (!state.selectedItem) {
            state.selectedItem = clickedItem;
            audio.playClick(560);
          } else if (state.selectedItem === clickedItem) {
            state.selectedItem = null;
            audio.playClick(360);
          } else {
            combineInventoryItems(state, state.selectedItem, clickedItem, audio);
          }
          return;
        }
      }

      if (inRect(x, y, HUD_LAYOUT.hotspotsBtn)) {
        state.showHotspotHints = !state.showHotspotHints;
        audio.playClick(460);
        return;
      }
      return;
    }

    // Dialogue choice pills
    if (state.dialogueChoices && state.dialogueChoices.length > 0) {
      for (const r of getDialogueChoiceRects(state)) {
        if (inRect(x, y, r)) {
          handleHalvorTopic(state, r.id, audio);
          return;
        }
      }
    }

    // Clicking active dialogue bar immediately finishes typewriter or dismisses it
    if (state.dialogue && y >= 488) {
      advanceOrCloseDialogue(state);
      return;
    }

    // Scene click! Check hotspot first
    const hotspot = hitTestHotspot(state, x, y);
    if (hotspot) {
      const heldItem = state.selectedItem;
      const isDouble = lastClickHotspot === hotspot.id && now - lastClickTime < 420;
      lastClickTime = now;
      lastClickHotspot = hotspot.id;

      // Double-clicking an unlocked exit transitions at once for snappy pacing!
      const isExit = typeof hotspot.isExit === 'function' ? hotspot.isExit(state) : Boolean(hotspot.isExit);
      if (isExit && !heldItem && isDouble) {
        beginRoomTransition(state, hotspot.targetRoom, audio);
        return;
      }

      state.dialogue = null;
      state.dialogueChoices = null;
      commandWalk(state, hotspot.walkTo.x, hotspot.walkTo.y, () => {
        interactHotspot(state, hotspot, heldItem, audio);
      });
      return;
    }

    // Walking on empty floor cancels held item or active monologue smoothly
    if (state.selectedItem) {
      state.selectedItem = null;
      audio.playClick(320);
    }
    if (state.dialogue && !state.dialogueChoices) {
      state.dialogue = null;
    }
    commandWalk(state, x, y, null);
  }

  function handleSecondaryClick(x, y) {
    audio.unlock();
    if (state.mode !== 'play') return;

    // Right-click inventory item -> instant examine!
    if (y >= INVENTORY_Y) {
      for (let i = 0; i < HUD_LAYOUT.slotCount; i++) {
        if (inRect(x, y, getInventorySlotRect(i))) {
          const itemId = state.inventory[i];
          if (itemId) {
            audio.playClick(500);
            showDialogue(state, 'maren', ITEM_CATALOG[itemId].examine);
          }
          return;
        }
      }
      return;
    }

    if (state.selectedItem) {
      state.selectedItem = null;
      audio.playClick(300);
      return;
    }

    // Right-click scene hotspot -> immediate inspection without walking delay!
    const hotspot = hitTestHotspot(state, x, y);
    if (hotspot) {
      interactHotspot(state, hotspot, null, audio);
    }
  }

  canvas.addEventListener('pointermove', (e) => {
    const pt = toWorld(e.clientX, e.clientY);
    refreshCursorHover(pt.x, pt.y);
  });

  canvas.addEventListener('pointerdown', (e) => {
    const pt = toWorld(e.clientX, e.clientY);
    refreshCursorHover(pt.x, pt.y);
    if (e.button === 2) handleSecondaryClick(pt.x, pt.y);
    else handlePrimaryClick(pt.x, pt.y);
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    audio.unlock();
    if (state.mode === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      handlePrimaryClick(640, 434);
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      state.showHotspotHints = !state.showHotspotHints;
      audio.playClick(460);
      return;
    }
    if (e.key === 'Escape') {
      if (state.activePuzzle) closePuzzle(state, audio);
      else if (state.journalOpen) state.journalOpen = false;
      else if (state.selectedItem) state.selectedItem = null;
      else if (state.dialogue) {
        state.dialogue = null;
        state.dialogueChoices = null;
      }
      return;
    }
    if (e.key === 'n' || e.key === 'N') {
      state.journalOpen = !state.journalOpen;
      state.unreadJournal = false;
      state.activePuzzle = null;
      return;
    }
    if (e.key === 'h' || e.key === 'H') {
      state.journalOpen = false;
      state.activePuzzle = null;
      showDialogue(state, 'maren', getContextualHint(state));
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      state.muted = audio.toggleMute();
      return;
    }
    if ((e.key === ' ' || e.key === 'Enter') && state.dialogue && !state.dialogueChoices) {
      e.preventDefault();
      advanceOrCloseDialogue(state);
      return;
    }
    // Number keys 1-4 answer NPC topics when talking, else 1-7 select inventory items
    if (/^[1-7]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (state.dialogueChoices && state.dialogueChoices[idx]) {
        handleHalvorTopic(state, state.dialogueChoices[idx].id, audio);
        return;
      }
      const itemId = state.inventory[idx];
      if (itemId) {
        if (state.selectedItem && state.selectedItem !== itemId) {
          combineInventoryItems(state, state.selectedItem, itemId, audio);
        } else {
          state.selectedItem = state.selectedItem === itemId ? null : itemId;
          audio.playClick(520);
        }
      }
    }
  });
}
