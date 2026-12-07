// Tactile close-up mechanical puzzle controllers:
// 1. SaltBellsPuzzle (Lantern Belfry) -> releases the Tide-Vault Key
// 2. TideDialPuzzle (Bellhouse Parlor) -> unseals the Sunken Tide Vault

import { addInventoryItem, addJournalEntry, showDialogue } from './state.js';

export const BELL_SEQUENCE_TARGET = ['ebb', 'flood', 'slack', 'ebb'];
export const PUZZLE_FRAME = { x: 266, y: 78, w: 748, h: 466 };
export const DIAL_CENTER = { x: 526, y: 316 };

export const BELL_SPECS = [
  { id: 'ebb', label: 'EBB', glyph: '↓', subtitle: 'Low C · Shadow Reef', x: 444, y: 244, scale: 1.02 },
  { id: 'slack', label: 'SLACK', glyph: '≈', subtitle: 'Mid F · Still Water', x: 640, y: 250, scale: 0.90 },
  { id: 'flood', label: 'FLOOD', glyph: '↑', subtitle: 'High A · Storm Crest', x: 836, y: 240, scale: 0.80 },
];

const mkGlyphs = (pairs) => pairs.map(([id, label]) => ({ id, label }));
export const DIAL_RINGS = [
  { name: 'Outer Ring', radius: 138, band: 35, glyphs: mkGlyphs([['moon', 'Crescent'], ['anchor', 'Anchor'], ['wave', 'Wave'], ['sun', 'Sun']]) },
  { name: 'Middle Ring', radius: 100, band: 33, glyphs: mkGlyphs([['trident', 'Trident'], ['bell', 'Bell'], ['shell', 'Shell'], ['anchor', 'Anchor']]) },
  { name: 'Inner Ring', radius: 63, band: 31, glyphs: mkGlyphs([['compass', 'Compass'], ['moon', 'Crescent'], ['wave', 'Wave'], ['trident', 'Trident']]) },
];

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
  if (pb.sequence.length > BELL_SEQUENCE_TARGET.length) pb.sequence.shift();

  const matches = pb.sequence.every((note, idx) => note === BELL_SEQUENCE_TARGET[idx]);
  if (matches && pb.sequence.length === BELL_SEQUENCE_TARGET.length) {
    state.flags.bellsSolved = true;
    pb.solvedFlash = 1.0;
    addInventoryItem(state, 'vault_key');
    addJournalEntry(state, 'vault_key_found', 'Tide-Vault Key Recovered', 'Chiming Ebb → Flood → Slack → Ebb lifted all four brass escapement pins, releasing the trident-bitted Tide-Vault Key.');
    pb.lastFeedback = 'All four brass pins lift — the chime-box springs open! Obtained Tide-Vault Key.';
    if (audio) audio.playUnlockChord();
    return true;
  }

  if (matches) {
    const left = BELL_SEQUENCE_TARGET.length - pb.sequence.length;
    pb.lastFeedback = `True interval (${pb.sequence.map((s) => s.toUpperCase()).join(' → ')}). ${left} chime${left === 1 ? '' : 's'} left in the stanza.`;
  } else if (bellId === BELL_SEQUENCE_TARGET[0]) {
    pb.sequence = [bellId];
    pb.lastFeedback = 'Fresh phrasing begun on EBB — follow the brine-ink stanza.';
  } else {
    pb.sequence = [];
    pb.lastFeedback = 'The bronze overtones clash and drop the pins. The stanza begins on a deeper note.';
  }
  return false;
}

export function rotateDialRing(state, ringIndex, audio) {
  if (state.flags.vaultUnlocked) return;
  const pd = state.puzzles.dial;
  pd.rings[ringIndex] = (pd.rings[ringIndex] + 1) % 4;
  if (audio) audio.playBrassTumbler();
  const names = pd.rings.map((idx, r) => DIAL_RINGS[r].glyphs[idx].label);
  const locked = pd.rings.filter((v) => v === 0).length;
  pd.lastFeedback = `Aligned: ${names.join(' · ')} (${locked}/3 tumblers seated).`;
}

export function attemptUnlockDial(state, audio) {
  const pd = state.puzzles.dial;
  if (state.flags.vaultUnlocked) { state.activePuzzle = null; return true; }
  if (pd.rings.some((v) => v !== 0)) {
    if (audio) audio.playClick(190);
    pd.lastFeedback = 'The brass tumblers resist. Check the pier tide ledger for Moon, Trident, and Compass.';
    return false;
  }
  if (!state.inventory.includes('vault_key')) {
    if (audio) audio.playClick(240);
    pd.lastFeedback = 'All three rings click true! Only the trident-bitted Tide-Vault Key is missing from the spindle.';
    return false;
  }
  state.flags.vaultUnlocked = true;
  pd.boltProgress = 1.0;
  addJournalEntry(state, 'vault_opened', 'Sunken Tide Vault Unsealed', 'Aligned Crescent, Trident, and Compass and turned the Tide-Vault Key. The heavy parlor cellar hatch stands open.');
  pd.lastFeedback = 'Three heavy brass bolts slide clear! The Sunken Tide Vault opens beneath the parlor.';
  if (audio) audio.playUnlockChord();
  showDialogue(state, 'maren', 'The brass bolts throw back with a sea-deep groan. Cold brine air rises from the Sunken Tide Vault below!');
  state.activePuzzle = null;
  return true;
}

export function updatePuzzles(state, dt) {
  const pb = state.puzzles.bells;
  for (const k of ['ebb', 'slack', 'flood']) {
    if (pb.ringTimers[k] > 0) pb.ringTimers[k] = Math.max(0, pb.ringTimers[k] - dt * 0.85);
  }
  if (pb.solvedFlash > 0) pb.solvedFlash = Math.max(0, pb.solvedFlash - dt * 0.7);

  const pd = state.puzzles.dial;
  for (let i = 0; i < 3; i++) {
    let diff = pd.rings[i] * (Math.PI / 2) - pd.ringAngles[i];
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    pd.ringAngles[i] += diff * Math.min(1, dt * 14);
  }
}

export function handlePuzzleClick(state, x, y, audio) {
  const f = PUZZLE_FRAME;
  const hitClose = x >= f.x + f.w - 78 && x <= f.x + f.w - 16 && y >= f.y + 14 && y <= f.y + 50;
  if (hitClose || x < f.x || x > f.x + f.w || y < f.y || y > f.y + f.h) {
    closePuzzle(state, audio);
    return true;
  }
  if (state.activePuzzle === 'bells') {
    for (const b of BELL_SPECS) {
      if (Math.hypot(x - b.x, y - (b.y + 38)) <= 68) { strikeSaltBell(state, b.id, audio); return true; }
    }
    if (x >= 850 && x <= 986 && y >= 474 && y <= 516) {
      state.puzzles.bells.sequence = [];
      state.puzzles.bells.lastFeedback = "Sequence cleared. Listen for the verse's cadence.";
      if (audio) audio.playClick(300);
    }
    return true;
  }
  if (state.activePuzzle === 'dial') {
    const dist = Math.hypot(x - DIAL_CENTER.x, y - DIAL_CENTER.y);
    if (dist <= 42 || (x >= 720 && x <= 976 && y >= 418 && y <= 474)) attemptUnlockDial(state, audio);
    else if (dist <= 80) rotateDialRing(state, 2, audio);
    else if (dist <= 118) rotateDialRing(state, 1, audio);
    else if (dist <= 158) rotateDialRing(state, 0, audio);
    return true;
  }
  return false;
}
