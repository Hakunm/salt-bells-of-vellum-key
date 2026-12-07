// Deterministic real-gameplay screenshot staging behind ?shot=pier|parlor|belfry|vault.
// Each shot runs genuine game actions (walking, talking to Old Halvor, steaming
// the dispatch, chiming bells, draining the vault) so every screenshot is a true
// in-engine frame with reproducible animation phase.

import { showDialogue } from './state.js';
import { getRoom } from './rooms.js';
import { enterRoomImmediately } from './walker.js';
import { interactHotspot } from './story.js';
import { openPuzzle, strikeSaltBell } from './puzzles.js';

export function stageGameplayShot(shotName, state) {
  state.mode = 'play';
  state.transitionAlpha = 0;

  // SHOT 1 (Cover): Low-Tide Pier — Maren & Old Halvor, 3+ gleaming hotspots,
  // active smart cursor tooltip in open sky, rich dialogue line, and 2 items in satchel!
  if (shotName === 'pier') {
    state.time = 4.2;
    enterRoomImmediately(state, 'pier', null);
    state.player.x = 408;
    state.player.y = 514;
    state.player.facing = 1;
    state.npcMemory.metHalvor = true;
    state.halvorTalkTimer = 1.6;
    state.cursor.x = 532;
    state.cursor.y = 382;
    state.cursor.hotspotId = 'tide_ledger';
    state.cursor.label = 'Inspect · Salt-Crusted Tide Ledger';
    showDialogue(
      state,
      'halvor',
      'Twenty winters since the salt bells rang, Maren. Mind the tide ledger before the water takes the pier—and warm that council note indoors if it\'s wax-sealed.',
      null,
      true
    );
    return;
  }

  // SHOT 2: Bellhouse Parlor — Warm candlelit workshop, Maren beside the Steaming Hearth Kettle
  // with Pendulum Tide-Clock, framed sea chart, revealed Bell Stanza & 3 items in inventory!
  if (shotName === 'parlor') {
    state.time = 8.6;
    enterRoomImmediately(state, 'parlor', null);
    interactHotspot(state, getRoom('parlor').hotspots.find((h) => h.id === 'workbench'), null, null);
    interactHotspot(state, getRoom('parlor').hotspots.find((h) => h.id === 'hearth_kettle'), 'waxed_note', null);
    state.player.x = 434;
    state.player.y = 502;
    state.player.facing = -1;
    state.player.reachTimer = 0.22;
    state.selectedItem = null;
    state.cursor.x = 342;
    state.cursor.y = 352;
    state.cursor.hotspotId = 'hearth_kettle';
    state.cursor.label = 'Inspect · Steaming Hearth Kettle';
    showDialogue(
      state,
      'maren',
      'Warm steam lifts the pale tallow seal and wakes amber brine-ink: "Strike first the Ebb, then Flood\'s tall crest; let Slack draw breath, then Ebb to rest."',
      null,
      true
    );
    return;
  }

  // SHOT 3: Lantern Belfry — Tactile Close-Up Salt Bells Puzzle mid-chime with
  // steamed stanza pinned, bronze soundwave ripple, and 5 items in inventory!
  if (shotName === 'belfry') {
    state.time = 12.4;
    enterRoomImmediately(state, 'parlor', null);
    interactHotspot(state, getRoom('parlor').hotspots.find((h) => h.id === 'workbench'), null, null);
    interactHotspot(state, getRoom('parlor').hotspots.find((h) => h.id === 'hearth_kettle'), 'waxed_note', null);
    enterRoomImmediately(state, 'pier', null);
    interactHotspot(state, getRoom('pier').hotspots.find((h) => h.id === 'driftwood_crate'), 'iron_pinchers', null);
    enterRoomImmediately(state, 'belfry', null);
    state.player.x = 412;
    state.player.y = 496;
    openPuzzle(state, 'bells', null);
    strikeSaltBell(state, 'ebb', null);
    strikeSaltBell(state, 'flood', null);
    state.puzzles.bells.ringTimers.flood = 0.72;
    state.cursor.x = 640;
    state.cursor.y = 264;
    state.cursor.label = 'Strike · SLACK Bell';
    return;
  }

  // SHOT 4: Sunken Tide Vault — Bioluminescent cistern drained to unveil the glowing
  // Sea-Glass Prism on its fluted Reliquary Pedestal beside Elspeth's carved relief stele!
  if (shotName === 'vault') {
    state.time = 16.8;
    enterRoomImmediately(state, 'parlor', null);
    interactHotspot(state, getRoom('parlor').hotspots.find((h) => h.id === 'workbench'), null, null);
    interactHotspot(state, getRoom('parlor').hotspots.find((h) => h.id === 'hearth_kettle'), 'waxed_note', null);
    enterRoomImmediately(state, 'pier', null);
    interactHotspot(state, getRoom('pier').hotspots.find((h) => h.id === 'driftwood_crate'), 'iron_pinchers', null);
    enterRoomImmediately(state, 'belfry', null);
    strikeSaltBell(state, 'ebb', null);
    strikeSaltBell(state, 'flood', null);
    strikeSaltBell(state, 'slack', null);
    strikeSaltBell(state, 'ebb', null);
    state.flags.vaultUnlocked = true;
    enterRoomImmediately(state, 'vault', null);
    interactHotspot(state, getRoom('vault').hotspots.find((h) => h.id === 'sluice_wheel'), null, null);
    state.flags.vaultDrainLevel = 0;
    state.player.x = 528;
    state.player.y = 508;
    state.player.facing = 1;
    state.cursor.x = 674;
    state.cursor.y = 266;
    state.cursor.hotspotId = 'reliquary_pedestal';
    state.cursor.label = 'Take Prism · Reliquary Arch & Pedestal';
    showDialogue(
      state,
      'maren',
      'The dark emerald tide drains from the vault, unveiling the radiant Sea-Glass Prism on Elspeth\'s reliquary pedestal!',
      null,
      true
    );
  }
}
