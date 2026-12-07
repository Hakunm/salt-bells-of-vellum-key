// Core game state, inventory catalog, Old Halvor's persistent memory ledger,
// field journal, walk marker, discovery sparks, and dialogue helpers.

import { createSeededRandom } from './random.js';

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const SCENE_HEIGHT = 602;
export const INVENTORY_Y = 602;

const item = (id, name, shortName, examine) => ({ id, name, shortName, examine });

export const ITEM_CATALOG = {
  tuning_fork: item('tuning_fork', 'Brass Tuning Fork', 'Tuning Fork', 'My sister Elspeth cast this bronze fork to ring true low-C. Its prongs still hum faintly against the salt wind.'),
  waxed_note: item('waxed_note', 'Waxed Harbor Note', 'Waxed Note', 'Sealed thick in pale tallow from the harbor council. A smudged margin line reads: "Hold where salt meets steam."'),
  revealed_stanza: item('revealed_stanza', 'Revealed Bell Stanza', 'Bell Stanza', 'Brine-ink awakened in amber script: "Strike first the Ebb, then Flood\'s tall crest; let Slack draw breath, then Ebb to rest."'),
  iron_pinchers: item('iron_pinchers', 'Oiled Iron Pinchers', 'Iron Pinchers', "Heavy bell-founder's tongs greased with whale-oil. Strong enough to snap rusted iron clasps or shear a seized ratchet."),
  lens_collar: item('lens_collar', 'Brass Lens Collar', 'Lens Collar', 'A threaded optical ring stamped "Vellum Optics No. 4". Made to clamp a cut prism securely into the lighthouse drum.'),
  bell_clapper: item('bell_clapper', 'Bronze Bell Clapper', 'Bell Clapper', "A pear-shaped bronze striker cast for the pier's mooring bell. Still bright at the knuckle where rope wore it smooth."),
  vault_key: item('vault_key', 'Tide-Vault Key', 'Vault Key', 'A heavy trident-bitted brass key released from the belfry chime-box. Fits the center spindle of the parlor cellar dial.'),
  sea_glass_prism: item('sea_glass_prism', 'Sea-Glass Prism', 'Glass Prism', 'A faceted lantern crystal pulsing with trapped amber light. Its smooth bevel needs a threaded brass collar before mounting.'),
  mounted_prism: item('mounted_prism', 'Mounted Fresnel Prism', 'Mounted Prism', 'The Sea-Glass Prism seated cleanly inside the Brass Lens Collar—ready to drop straight into the belfry lantern drum.'),
};

export function createInitialState(seed = 7) {
  const rng = createSeededRandom(seed);
  return {
    seed,
    ambientOffset: rng.range(0, Math.PI * 2),
    time: 0,
    mode: 'title',
    room: 'pier',
    previousRoom: null,
    transitionAlpha: 0,
    pendingRoom: null,
    muted: false,
    player: { x: 408, y: 476, targetX: 408, targetY: 476, facing: 1, walking: false, walkPhase: 0, reachTimer: 0, pendingAction: null },
    inventory: ['tuning_fork', 'waxed_note'],
    selectedItem: null,
    flags: { pinchersTaken: false, noteSteamed: false, crateOpened: false, pierBellRepaired: false, drumUnjammed: false, bellsSolved: false, vaultUnlocked: false, vaultDrained: false, vaultDrainLevel: 1.0, prismTaken: false, beaconLit: false, beaconWarmup: 0 },
    npcMemory: { metHalvor: false, askedSilentBells: false, askedCellar: false, askedHesper: false, sawLedger: false, sawSpyglass: false, sawMural: false, mentionedSteamedNote: false, mentionedPierBell: false, mentionedCrate: false, mentionedVaultOpen: false, mentionedMural: false },
    inspectCounts: {},
    journal: [
      { id: 'summons', title: 'Arrival at Vellum Key', text: 'The coastal beacon and all three salt bells fell silent twenty winters ago. Rekindle the Fresnel drum before the storm tide crests.' },
      { id: 'wax_clue', title: 'The Waxed Dispatch', text: 'A faded margin note on my harbor dispatch whispers: "Hold where salt meets steam."' },
    ],
    unreadJournal: false,
    journalOpen: false,
    activePuzzle: null,
    puzzles: {
      bells: {
        sequence: [],
        ringTimers: { ebb: 0, slack: 0, flood: 0 },
        lastFeedback: "Strike the three bronze bells in the order of the founder's stanza.",
        solvedFlash: 0,
      },
      dial: {
        rings: [1, 2, 1],
        ringAngles: [Math.PI * 0.5, Math.PI, Math.PI * 0.5],
        lastFeedback: "Align the three tide glyphs beneath the 12 o'clock pointer, then turn the key.",
        boltProgress: 0,
      },
    },
    dialogue: null,
    dialogueChoices: null,
    halvorTalkTimer: 0,
    showHotspotHints: false,
    cursor: { x: 640, y: 360, label: '', icon: 'walk', hotspotId: null, overInventoryId: null, overUiId: null },
    walkMarker: null,
    sparks: [],
  };
}

export function spawnSparks(state, x, y, rgb = '255,224,132', count = 14) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.21;
    const spd = 42 + (i % 5) * 24;
    state.sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 24, r: 2.2 + (i % 3) * 1.1, life: 1.0, rgb });
  }
}

export function addInventoryItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function removeInventoryItem(state, itemId) {
  const idx = state.inventory.indexOf(itemId);
  if (idx !== -1) state.inventory.splice(idx, 1);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function addJournalEntry(state, id, title, text) {
  if (state.journal.some((e) => e.id === id)) return false;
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
  state.dialogue = { speaker, fullText: text, visibleChars: immediate ? text.length : 0, age: 0 };
  state.dialogueChoices = choices;
  if (speaker === 'halvor') state.halvorTalkTimer = 2.6;
  const el = typeof document !== 'undefined' ? document.getElementById('status') : null;
  if (el) el.textContent = `${speaker === 'halvor' ? 'Old Halvor' : speaker === 'maren' ? 'Maren Kestrel' : 'Narration'}: ${text}`;
}

export function advanceOrCloseDialogue(state) {
  if (!state.dialogue) return false;
  if (state.dialogue.visibleChars < state.dialogue.fullText.length) {
    state.dialogue.visibleChars = state.dialogue.fullText.length;
    return true;
  }
  if (state.dialogueChoices && state.dialogueChoices.length > 0) return false;
  state.dialogue = null;
  return true;
}
