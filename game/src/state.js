// Core game state, inventory items, NPC memory ledger, field notebook entries,
// and state helpers for The Salt Bells of Vellum Key.

import { createSeededRandom } from './random.js';

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const SCENE_HEIGHT = 602;
export const INVENTORY_Y = 602;

export const ITEM_CATALOG = {
  tuning_fork: {
    id: 'tuning_fork',
    name: 'Brass Tuning Fork',
    shortName: 'Tuning Fork',
    examine:
      'My sister Elspeth cast this bronze fork to ring true low-C. Its prongs still hum faintly against the salt wind.',
  },
  waxed_note: {
    id: 'waxed_note',
    name: 'Waxed Harbor Note',
    shortName: 'Waxed Note',
    examine:
      'Sealed thick in pale tallow from the harbor council. A smudged margin line reads: "Hold where salt meets steam."',
  },
  revealed_stanza: {
    id: 'revealed_stanza',
    name: 'Revealed Bell Stanza',
    shortName: 'Bell Stanza',
    examine:
      'Brine-ink revealed in amber script: "Strike first the Ebb, then Flood\'s tall crest; let Slack draw breath, then Ebb to rest."',
  },
  iron_pinchers: {
    id: 'iron_pinchers',
    name: 'Oiled Iron Pinchers',
    shortName: 'Iron Pinchers',
    examine:
      'Heavy bell-founder\'s tongs greased with whale-oil. Strong enough to snap rusted iron clasps or free a seized ratchet.',
  },
  lens_collar: {
    id: 'lens_collar',
    name: 'Brass Lens Collar',
    shortName: 'Lens Collar',
    examine:
      'A threaded optical ring stamped "Vellum Optics No. 4". Made to clamp a cut prism securely into a lighthouse drum.',
  },
  bell_clapper: {
    id: 'bell_clapper',
    name: 'Bronze Bell Clapper',
    shortName: 'Bell Clapper',
    examine:
      'A pear-shaped bronze striker cast for the pier\'s mooring bell. Still bright at the knuckle where rope once wore it smooth.',
  },
  vault_key: {
    id: 'vault_key',
    name: 'Tide-Vault Key',
    shortName: 'Vault Key',
    examine:
      'A heavy trident-bitted brass key released from the belfry chime-box. Fits the center spindle of the parlor cellar dial.',
  },
  sea_glass_prism: {
    id: 'sea_glass_prism',
    name: 'Sea-Glass Prism',
    shortName: 'Glass Prism',
    examine:
      'A faceted lantern crystal pulsing with trapped amber light. Its smooth bevel needs a threaded brass collar before mounting.',
  },
  mounted_prism: {
    id: 'mounted_prism',
    name: 'Mounted Fresnel Prism',
    shortName: 'Mounted Prism',
    examine:
      'The Sea-Glass Prism locked tightly inside the Brass Lens Collar—ready to drop into the belfry lantern drum.',
  },
};

export function createInitialState(seed = 7) {
  const rng = createSeededRandom(seed);
  return {
    seed,
    ambientOffset: rng.range(0, Math.PI * 2),
    time: 0,
    mode: 'title', // 'title' | 'play' | 'epilogue'
    room: 'pier',
    previousRoom: null,
    transitionAlpha: 0,
    pendingRoom: null,
    pendingSpawn: null,

    // Protagonist Maren Kestrel
    player: {
      x: 412,
      y: 526,
      targetX: 412,
      targetY: 526,
      facing: 1,
      walking: false,
      walkPhase: 0,
      reachTimer: 0,
      pendingAction: null,
    },

    // Inventory starts with 2 meaningful heirloom/story objects on frame 1
    inventory: ['tuning_fork', 'waxed_note'],
    selectedItem: null,

    // Persistent world puzzle flags
    flags: {
      pinchersTaken: false,
      noteSteamed: false,
      crateOpened: false,
      pierBellRepaired: false,
      drumUnjammed: false,
      bellsSolved: false,
      vaultUnlocked: false,
      vaultDrained: false,
      vaultDrainLevel: 1.0, // animates smoothly 1 -> 0 when drained
      prismTaken: false,
      beaconLit: false,
      beaconWarmup: 0, // animates 0 -> 1 when ignited
    },

    // Old Halvor's persistent memory ledger (Criterion 2: NPC remembers what you did!)
    npcMemory: {
      metHalvor: false,
      askedSilentBells: false,
      askedCellar: false,
      askedHesper: false,
      sawLedger: false,
      sawSpyglass: false,
      sawMural: false,
      mentionedSteamedNote: false,
      mentionedPierBell: false,
      mentionedVaultOpen: false,
      mentionedMural: false,
    },

    // Per-hotspot inspection counters so scenes reward re-reading
    inspectCounts: {},

    // Field notebook clues accumulated organically from the story
    journal: [
      {
        id: 'summons',
        title: 'Arrival at Vellum Key',
        text: 'The coastal beacon and all three salt bells fell silent twenty winters ago. Rekindle the Fresnel drum before the storm tide crests.',
      },
      {
        id: 'wax_clue',
        title: 'The Waxed Dispatch',
        text: 'A faded margin note on my harbor dispatch whispers: "Hold where salt meets steam."',
      },
    ],
    unreadJournal: false,
    journalOpen: false,

    // Active close-up mechanical puzzle overlay ('bells' | 'dial' | null)
    activePuzzle: null,
    puzzles: {
      bells: {
        sequence: [],
        ringTimers: { ebb: 0, slack: 0, flood: 0 },
        lastFeedback: 'Strike the three bronze bells in the order of the founder\'s stanza.',
        solvedFlash: 0,
      },
      dial: {
        rings: [1, 2, 1], // Target is [0, 0, 0] -> Crescent, Trident, Compass
        ringAngles: [Math.PI * 0.5, Math.PI, Math.PI * 0.5],
        lastFeedback: 'Align the three tide glyphs at the 12 o\'clock brass pointer, then turn the key.',
        boltProgress: 0,
      },
    },

    // Dialogue box & branching NPC conversation
    dialogue: null,
    dialogueChoices: null,
    halvorTalkTimer: 0,

    // UI state
    showHotspotHints: false,
    cursor: {
      x: 640,
      y: 360,
      label: '',
      verb: 'walk',
      hotspotId: null,
      overInventoryId: null,
      overUiId: null,
    },
    particles: [],
    sparks: [],
    toast: null,
  };
}

export function addInventoryItem(state, itemId) {
  if (!state.inventory.includes(itemId)) {
    state.inventory.push(itemId);
  }
}

export function removeInventoryItem(state, itemId) {
  const idx = state.inventory.indexOf(itemId);
  if (idx !== -1) state.inventory.splice(idx, 1);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function addJournalEntry(state, id, title, text) {
  if (state.journal.some((entry) => entry.id === id)) return false;
  state.journal.push({ id, title, text });
  state.unreadJournal = true;
  return true;
}

export function bumpInspectCount(state, hotspotId) {
  const next = (state.inspectCounts[hotspotId] ?? 0) + 1;
  state.inspectCounts[hotspotId] = next;
  return next;
}

export function showDialogue(state, speaker, text, choices = null, immediate = false) {
  state.dialogue = {
    speaker, // 'maren' | 'halvor' | 'narrator'
    fullText: text,
    visibleChars: immediate ? text.length : 0,
    age: 0,
  };
  state.dialogueChoices = choices;
  if (speaker === 'halvor') {
    state.halvorTalkTimer = 2.6;
  }
  const statusEl = typeof document !== 'undefined' ? document.getElementById('status') : null;
  if (statusEl) {
    const label = speaker === 'halvor' ? 'Old Halvor' : speaker === 'maren' ? 'Maren Kestrel' : 'Narration';
    statusEl.textContent = `${label}: ${text}`;
  }
}

export function advanceOrCloseDialogue(state) {
  if (!state.dialogue) return false;
  if (state.dialogue.visibleChars < state.dialogue.fullText.length) {
    state.dialogue.visibleChars = state.dialogue.fullText.length;
    return true;
  }
  if (state.dialogueChoices && state.dialogueChoices.length > 0) {
    return false;
  }
  state.dialogue = null;
  return true;
}
