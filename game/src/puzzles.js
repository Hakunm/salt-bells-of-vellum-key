// Interactive close-up mechanical puzzle controllers:
// 1. SaltBellsPuzzle (Lantern Belfry): chime the 4-note harbor stanza to open
//    the hidden acoustic latch holding the Tide-Vault Key.
// 2. TideDialPuzzle (Bellhouse Parlor): align the 3 concentric brass tide rings
//    from the chained pier almanac and turn the Tide-Vault Key.

import { addInventoryItem, addJournalEntry, showDialogue } from './state.js';

export const BELL_SEQUENCE_TARGET = ['ebb', 'flood', 'slack', 'ebb'];

export const BELL_SPECS = [
  { id: 'ebb', label: 'EBB', subtitle: 'Low C · Shadow Reef', x: 432, y: 266, scale: 1.12 },
  { id: 'slack', label: 'SLACK', subtitle: 'Mid F · Still Water', x: 640, y: 274, scale: 0.98 },
  { id: 'flood', label: 'FLOOD', subtitle: 'High A · Storm Crest', x: 848, y: 262, scale: 0.88 },
];

// Each concentric ring has 4 engraved maritime glyphs; index 0 is the target alignment at 12 o'clock.
export const DIAL_RINGS = [
  {
    name: 'Outer Ring',
    radius: 148,
    band: 38,
    glyphs: [
      { id: 'moon', symbol: '☽', label: 'Crescent' },
      { id: 'anchor', symbol: '⚓', label: 'Anchor' },
      { id: 'wave', symbol: '≈', label: 'Wave' },
      { id: 'sun', symbol: '☀', label: 'Sun' },
    ],
  },
  {
    name: 'Middle Ring',
    radius: 106,
    band: 36,
    glyphs: [
      { id: 'trident', symbol: '♆', label: 'Trident' },
      { id: 'bell', symbol: '⌂', label: 'Bell' },
      { id: 'shell', symbol: '◔', label: 'Shell' },
      { id: 'anchor', symbol: '⚓', label: 'Anchor' },
    ],
  },
  {
    name: 'Inner Ring',
    radius: 66,
    band: 34,
    glyphs: [
      { id: 'compass', symbol: '✦', label: 'Compass' },
      { id: 'moon', symbol: '☽', label: 'Crescent' },
      { id: 'wave', symbol: '≈', label: 'Wave' },
      { id: 'trident', symbol: '♆', label: 'Trident' },
    ],
  },
];

export const DIAL_CENTER = { x: 544, y: 324 };

export function openPuzzle(state, puzzleId, audio) {
  state.activePuzzle = puzzleId;
  state.dialogue = null;
  state.dialogueChoices = null;
  state.cursor.label = '';
  state.cursor.hotspotId = null;
  if (audio) audio.playClick(460);
}

export function closePuzzle(state, audio) {
  if (!state.activePuzzle) return;
  state.activePuzzle = null;
  if (audio) audio.playClick(340);
}

export function strikeSaltBell(state, bellId, audio) {
  const pb = state.puzzles.bells;
  pb.ringTimers[bellId] = 1.0;
  if (audio) audio.playBell(bellId);

  if (state.flags.bellsSolved) {
    pb.lastFeedback = `The ${bellId.toUpperCase()} bell rings clear across the storm bay.`;
    return true;
  }

  pb.sequence.push(bellId);
  if (pb.sequence.length > BELL_SEQUENCE_TARGET.length) {
    pb.sequence.shift();
  }

  // Check exact match or prefix match for clean responsive feedback
  const matches = pb.sequence.every((note, idx) => note === BELL_SEQUENCE_TARGET[idx]);
  if (matches && pb.sequence.length === BELL_SEQUENCE_TARGET.length) {
    state.flags.bellsSolved = true;
    pb.solvedFlash = 1.0;
    addInventoryItem(state, 'vault_key');
    addJournalEntry(
      state,
      'vault_key_found',
      'Tide-Vault Key Recovered',
      'Chiming Ebb → Flood → Slack → Ebb sprang the hidden belfry chime-box, releasing the trident-bitted Tide-Vault Key.'
    );
    pb.lastFeedback = 'A resonant harmonic snaps open the brass chime-box! Obtained Tide-Vault Key.';
    if (audio) audio.playUnlockChord();
    return true;
  }

  if (matches) {
    const remaining = BELL_SEQUENCE_TARGET.length - pb.sequence.length;
    pb.lastFeedback = `True interval (${pb.sequence.map((s) => s.toUpperCase()).join(' → ')}). ${remaining} chime${remaining === 1 ? '' : 's'} left in the stanza.`;
  } else {
    // Allow immediate restart from this note if it starts the target ('ebb')
    if (bellId === BELL_SEQUENCE_TARGET[0]) {
      pb.sequence = [bellId];
      pb.lastFeedback = 'Fresh phrasing begun on EBB — follow the brine-ink stanza.';
    } else {
      pb.sequence = [];
      pb.lastFeedback = 'The bronze overtones clash and die. The stanza begins on a deeper note.';
    }
  }
  return false;
}

export function rotateDialRing(state, ringIndex, audio) {
  if (state.flags.vaultUnlocked) return;
  const pd = state.puzzles.dial;
  pd.rings[ringIndex] = (pd.rings[ringIndex] + 1) % 4;
  if (audio) audio.playBrassTumbler();
  const names = pd.rings.map((idx, r) => DIAL_RINGS[r].glyphs[idx].label);
  pd.lastFeedback = `Aligned at pointer: ${names.join(' · ')}.`;
}

export function attemptUnlockDial(state, audio) {
  const pd = state.puzzles.dial;
  if (state.flags.vaultUnlocked) {
    state.activePuzzle = null;
    return true;
  }

  const aligned = pd.rings[0] === 0 && pd.rings[1] === 0 && pd.rings[2] === 0;
  const hasKey = state.inventory.includes('vault_key');

  if (!aligned) {
    if (audio) audio.playClick(190);
    pd.lastFeedback = 'The inner brass tumblers resist. Check the pier tide ledger for the Moon, Trident, and Compass order.';
    return false;
  }

  if (!hasKey) {
    if (audio) audio.playClick(240);
    pd.lastFeedback = 'The three rings align with a hollow click! Only the trident-bitted Tide-Vault Key is missing from the center spindle.';
    return false;
  }

  state.flags.vaultUnlocked = true;
  pd.boltProgress = 1.0;
  addJournalEntry(
    state,
    'vault_opened',
    'Sunken Tide Vault Unsealed',
    'Aligned Crescent, Trident, and Compass and turned the Tide-Vault Key. The heavy parlor cellar hatch stands open.'
  );
  pd.lastFeedback = 'Three heavy brass bolts slide clear! The Sunken Tide Vault opens beneath the parlor.';
  if (audio) audio.playUnlockChord();
  showDialogue(
    state,
    'maren',
    'The brass bolts throw back with a sea-deep groan. Cold brine air rises from the Sunken Tide Vault below!'
  );
  state.activePuzzle = null;
  return true;
}

export function updatePuzzles(state, dt) {
  const pb = state.puzzles.bells;
  for (const key of ['ebb', 'slack', 'flood']) {
    if (pb.ringTimers[key] > 0) {
      pb.ringTimers[key] = Math.max(0, pb.ringTimers[key] - dt * 0.9);
    }
  }
  if (pb.solvedFlash > 0) {
    pb.solvedFlash = Math.max(0, pb.solvedFlash - dt * 0.7);
  }

  // Smoothly animate dial ring rotation toward target angle
  const pd = state.puzzles.dial;
  for (let i = 0; i < 3; i++) {
    const target = pd.rings[i] * (Math.PI / 2);
    let diff = target - pd.ringAngles[i];
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    pd.ringAngles[i] += diff * Math.min(1, dt * 14);
  }
}

export function handlePuzzleClick(state, x, y, audio) {
  // Close button at top-right of modal card
  if (x >= 962 && x <= 1020 && y >= 76 && y <= 122) {
    closePuzzle(state, audio);
    return true;
  }
  // Clicking outside the modal frame closes cleanly
  if (x < 236 || x > 1044 || y < 64 || y > 564) {
    closePuzzle(state, audio);
    return true;
  }

  if (state.activePuzzle === 'bells') {
    for (const b of BELL_SPECS) {
      if (Math.hypot(x - b.x, y - (b.y + 42)) <= 72) {
        strikeSaltBell(state, b.id, audio);
        return true;
      }
    }
    // Reset button
    if (x >= 870 && x <= 1004 && y >= 488 && y <= 532) {
      state.puzzles.bells.sequence = [];
      state.puzzles.bells.lastFeedback = 'Sequence cleared. Listen for the verse\'s cadence.';
      if (audio) audio.playClick(300);
      return true;
    }
    return true;
  }

  if (state.activePuzzle === 'dial') {
    const dist = Math.hypot(x - DIAL_CENTER.x, y - DIAL_CENTER.y);
    // Center keyhole click attempts unlock
    if (dist <= 44) {
      attemptUnlockDial(state, audio);
      return true;
    }
    // Check concentric ring bands from inner to outer
    if (dist > 44 && dist <= 84) {
      rotateDialRing(state, 2, audio);
      return true;
    }
    if (dist > 84 && dist <= 124) {
      rotateDialRing(state, 1, audio);
      return true;
    }
    if (dist > 124 && dist <= 168) {
      rotateDialRing(state, 0, audio);
      return true;
    }
    // Right-side "Turn Tide-Vault Key" action button
    if (x >= 744 && x <= 996 && y >= 434 && y <= 492) {
      attemptUnlockDial(state, audio);
      return true;
    }
    return true;
  }

  return false;
}
