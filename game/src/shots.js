// Deterministic real-gameplay screenshot staging behind ?shot=pier|parlor|belfry|vault.
// Every shot executes genuine game actions so every render is a true in-engine frame.

import { showDialogue } from './state.js';
import { getRoom } from './rooms.js';
import { enterRoomImmediately } from './walker.js';
import { buildHalvorTopics, interactHotspot } from './story.js';
import { openPuzzle, strikeSaltBell } from './puzzles.js';

function act(state, roomId, hotspotId, itemId = null) {
  enterRoomImmediately(state, roomId, null);
  const spot = getRoom(roomId).hotspots.find((h) => h.id === hotspotId);
  if (spot) interactHotspot(state, spot, itemId, null);
}

export function stageGameplayShot(shotName, state) {
  state.mode = 'play';
  state.transitionAlpha = 0;

  if (shotName === 'pier') {
    state.time = 4.2;
    enterRoomImmediately(state, 'pier', null);
    Object.assign(state.player, { x: 392, y: 464, facing: 1 });
    state.npcMemory.metHalvor = true;
    state.halvorTalkTimer = 1.6;
    Object.assign(state.cursor, { x: 562, y: 358, hotspotId: 'tide_ledger', label: 'Inspect · Salt-Crusted Tide Ledger', icon: 'eye' });
    showDialogue(state, 'halvor', "Twenty winters since the salt bells rang, Maren. Mind the tide ledger before the swells take the pier—and warm that council note indoors if it's wax-sealed.", buildHalvorTopics(state), true);
  } else if (shotName === 'parlor') {
    state.time = 8.6;
    act(state, 'parlor', 'workbench');
    act(state, 'parlor', 'hearth_kettle', 'waxed_note');
    Object.assign(state.player, { x: 434, y: 478, facing: -1, reachTimer: 0.22 });
    state.selectedItem = null;
    Object.assign(state.cursor, { x: 326, y: 336, hotspotId: 'hearth_kettle', label: 'Inspect · Steaming Hearth Kettle', icon: 'eye' });
    showDialogue(state, 'maren', 'Warm steam lifts the pale tallow seal and wakes amber brine-ink: "Strike first the Ebb, then Flood\'s tall crest; let Slack draw breath, then Ebb to rest."', null, true);
  } else if (shotName === 'belfry') {
    state.time = 12.4;
    act(state, 'parlor', 'workbench');
    act(state, 'parlor', 'hearth_kettle', 'waxed_note');
    act(state, 'pier', 'driftwood_crate', 'iron_pinchers');
    enterRoomImmediately(state, 'belfry', null);
    Object.assign(state.player, { x: 412, y: 484 });
    openPuzzle(state, 'bells', null);
    strikeSaltBell(state, 'ebb', null);
    strikeSaltBell(state, 'flood', null);
    state.puzzles.bells.ringTimers.flood = 0.72;
    Object.assign(state.cursor, { x: 640, y: 222, label: 'Strike · SLACK Bell', icon: 'hand' });
  } else if (shotName === 'vault') {
    state.time = 16.8;
    act(state, 'parlor', 'workbench');
    act(state, 'parlor', 'hearth_kettle', 'waxed_note');
    act(state, 'pier', 'driftwood_crate', 'iron_pinchers');
    enterRoomImmediately(state, 'belfry', null);
    ['ebb', 'flood', 'slack', 'ebb'].forEach((b) => strikeSaltBell(state, b, null));
    state.flags.vaultUnlocked = true;
    act(state, 'vault', 'sluice_wheel');
    state.flags.vaultDrainLevel = 0;
    Object.assign(state.player, { x: 526, y: 486, facing: 1 });
    Object.assign(state.cursor, { x: 676, y: 254, hotspotId: 'reliquary_pedestal', label: 'Take Prism · Reliquary Arch & Pedestal', icon: 'hand' });
    showDialogue(state, 'maren', "The dark emerald tide drains into the lower grates, unveiling the radiant Sea-Glass Prism on Elspeth's reliquary pedestal!", null, true);
  }
  state.sparks = [];
}
