// Story-driven dialogue engine, Old Halvor's persistent memory tree, hotspot
// inspections with revisit variations, logical item crafting, and smart hints.

import {
  ITEM_CATALOG,
  addInventoryItem,
  addJournalEntry,
  bumpInspectCount,
  removeInventoryItem,
  showDialogue,
  spawnSparks,
} from './state.js';
import { openPuzzle } from './puzzles.js';
import { beginRoomTransition, triggerReachGesture } from './walker.js';

const maren = (s, text) => showDialogue(s, 'maren', text);
const halvor = (s, text, choices = null) => showDialogue(s, 'halvor', text, choices);

export function buildHalvorTopics(state) {
  const m = state.npcMemory;
  const f = state.flags;
  const out = [];
  if (f.beaconLit) out.push({ id: 'celebrate_beacon', label: 'The beacon turns again, Halvor.', asked: false });
  if (f.pierBellRepaired && !m.mentionedPierBell) out.push({ id: 'react_pier_bell', label: 'Hear the mooring bell ring?', asked: false });
  if (f.noteSteamed && !m.mentionedSteamedNote) out.push({ id: 'react_stanza', label: 'I steamed the bell stanza!', asked: false });
  if (m.sawMural && !m.mentionedMural) out.push({ id: 'react_mural', label: "I saw Elspeth's vault mural.", asked: false });
  if (f.vaultUnlocked && !m.mentionedVaultOpen && !f.beaconLit) out.push({ id: 'react_vault', label: 'The parlor hatch is open.', asked: false });
  if (f.crateOpened && !m.mentionedCrate && !f.beaconLit) out.push({ id: 'react_crate', label: 'Found the collar & clapper.', asked: false });

  out.push({ id: 'silent_bells', label: m.askedSilentBells ? 'About the silent salt bells...' : 'Why did the salt bells stop?', asked: m.askedSilentBells });
  if (m.sawLedger || !f.vaultUnlocked) {
    out.push({ id: 'cellar_dial', label: m.sawLedger ? 'About Moon, Trident & Compass...' : "What's under the parlor floor?", asked: m.askedCellar });
  }
  if (m.sawSpyglass) out.push({ id: 'spyglass_wreck', label: 'That ghost-lamp on Hesper Shoal...', asked: m.askedHesper });
  out.push({ id: 'leave', label: 'Keep the brazier lit, Halvor.', asked: false });
  return out.slice(0, 3);
}

export function openHalvorDialogue(state, audio) {
  const m = state.npcMemory;
  const f = state.flags;
  if (audio) audio.playClick(420);

  let line;
  if (f.beaconLit) {
    const deeds = [];
    if (f.pierBellRepaired) deeds.push('the mooring bell answering off the pilings');
    if (m.sawMural) deeds.push("Elspeth's carved vow remembered below");
    line = `Twenty winters of dark water, Maren, and you lit the shoal in a single watch.${deeds.length ? ` With ${deeds.join(' and ')}, Vellum Key has its voice back.` : ''}`;
  } else if (f.pierBellRepaired && !m.mentionedPierBell) {
    line = 'By the kelp, Maren—you woke the mooring bell! Nearly bit my pipe stem in half hearing true bronze off those pilings again.';
  } else if (m.sawMural && !m.mentionedMural) {
    line = 'Your boots are dripping vault-brine, girl. That quiet look says you read what your sister carved behind the cistern arch.';
  } else if (f.vaultUnlocked && !m.mentionedVaultOpen) {
    line = 'Heard the parlor cellar bolts groan clear out onto the quay. Mind the brass sluice wheel below—the bay owns that room at flood.';
  } else if (f.noteSteamed && !m.mentionedSteamedNote) {
    line = "Smell warm tallow on your coat cuffs. You held that dispatch over the parlor kettle, didn't you? Sharp as Elspeth ever was.";
  } else if (!m.metHalvor) {
    line = "Twenty winters since the salt bells rang, Maren. Mind the tide ledger before the swells take the pier—and warm that council note indoors if it's wax-sealed.";
  } else if (m.sawLedger && !m.askedCellar) {
    line = 'Saw you squinting over the chained tide ledger. Every keeper memorised that rhyme before they ever touched the cellar dial.';
  } else {
    line = "Storm's leaning hard against Hesper Shoal, Maren. Whatever you're coaxing out of the bellhouse, don't wait for high water.";
  }
  m.metHalvor = true;
  halvor(state, line, buildHalvorTopics(state));
}

const HALVOR_TOPICS = {
  react_pier_bell: ['mentionedPierBell', 'Felt that toll right in my ribs! Twenty years ago Elspeth wired the three belfry Salt Bells to a brass chime-box—strike the right stanza up there and the cellar key drops into your palm.', ['halvor_bell_memory', "Halvor's Memory of the Mooring Bell", "Ringing the repaired pier bell stirred Old Halvor's memory: the belfry Salt Bells spring a hidden latch in the Hesper cadence."]],
  react_stanza: ['mentionedSteamedNote', "Ebb, Flood, Slack, then Ebb again... aye, that's the harbor truce cadence! Take your tuning fork up the spiral stairs—those bronze bells have waited twenty years."],
  react_crate: ['mentionedCrate', 'Thought that rusted salvage crate was glued shut by twenty winters of salt! That brass collar seats the Fresnel crystal—and the clapper belongs back in our mooring bell.'],
  react_vault: ['mentionedVaultOpen', "Crank the brass sluice wheel on the far wall to dump the floodwater into the lower drain. And don't force the raw prism straight into the belfry drum—clamp its brass collar first."],
  react_mural: ['mentionedMural', 'We swore to hide the prism the night the false-lantern wreckers came ashore. Elspeth carved that relief so a true Kestrel tuner—never a thief—could bring Vellum Key back to light.'],
  silent_bells: ['askedSilentBells', "The night the brig Hesper grazed our shoal, your sister Elspeth pulled the Sea-Glass Prism from the drum and silenced the bells so wreckers couldn't hijack the beam."],
  cellar_dial: ['askedCellar', 'Aye—the keeper\'s rhyme: "Moon draws the outer ring, Trident rules the middle tide, Compass keeps the inner heart." Line those at twelve o\'clock on the parlor hatch, then turn the belfry key.', ['dial_verse', 'The Three-Ring Tide Lock', 'Outer: Crescent Moon. Middle: Harbor Trident. Inner: Storm Compass. Requires the Tide-Vault Key.']],
  spyglass_wreck: ['askedHesper', "That blinking wick on the reef is the Hesper's old stern-lamp, still bobbing on an iron buoy. Once our Fresnel prism turns overhead, no hull will lose the channel to that ghost-light again."],
};

export function handleHalvorTopic(state, topicId, audio) {
  if (audio) audio.playClick(480);
  if (topicId === 'leave') { state.dialogue = null; state.dialogueChoices = null; return; }
  if (topicId === 'celebrate_beacon') {
    return halvor(state, 'Look at that amber arc slicing the squall! Every trawler beyond the headland will steer clean of the teeth tonight. Elspeth would be grinning ear to ear.', [{ id: 'leave', label: 'Good watch, Halvor.', asked: false }]);
  }
  const entry = HALVOR_TOPICS[topicId];
  if (!entry) { state.dialogue = null; state.dialogueChoices = null; return; }
  state.npcMemory[entry[0]] = true;
  if (entry[2]) addJournalEntry(state, entry[2][0], entry[2][1], entry[2][2]);
  halvor(state, entry[1], buildHalvorTopics(state));
}

export function combineInventoryItems(state, itemA, itemB, audio) {
  const pair = [itemA, itemB].sort().join('+');
  if (pair === 'lens_collar+sea_glass_prism') {
    removeInventoryItem(state, 'sea_glass_prism');
    removeInventoryItem(state, 'lens_collar');
    addInventoryItem(state, 'mounted_prism');
    state.selectedItem = 'mounted_prism';
    spawnSparks(state, state.player.x, state.player.y - 80, '255,232,148', 18);
    addJournalEntry(state, 'prism_mounted', 'Mounted Fresnel Prism Ready', 'Seated the Sea-Glass Prism cleanly inside the threaded Brass Lens Collar for the belfry drum.');
    if (audio) audio.playUnlockChord();
    maren(state, 'The cut crystal seats into the threaded brass collar with a crisp, bell-bright click. Now it will lock straight into the belfry drum.');
    return true;
  }

  if (audio) audio.playClick(210);
  const a = ITEM_CATALOG[itemA]?.shortName ?? itemA;
  const b = ITEM_CATALOG[itemB]?.shortName ?? itemB;
  const quips = {
    'bell_clapper+tuning_fork': "Striking the loose clapper gives a sweet G-note, though it belongs hung inside the pier's mooring bell.",
    'iron_pinchers+waxed_note': 'Scraping sea-wax off with oiled pinchers would shred the vellum. Gentle kettle steam will lift it cleanly.',
    'iron_pinchers+sea_glass_prism': 'Iron jaws on hand-ground sea-glass? Elspeth would haunt me from the belfry. It needs a proper brass collar.',
    'sea_glass_prism+tuning_fork': 'Holding the humming fork near the crystal wakes a faint golden tremor—pure optical flint.',
    'iron_pinchers+vault_key': "The trident-bitted key is clean brass—no rust to shear. It wants the parlor cellar hatch's spindle.",
  };
  maren(state, quips[pair] ?? `The ${a} and the ${b} have their own places in this tower—forcing them together won't wake Vellum Key.`);
  return false;
}

export function interactHotspot(state, hotspot, itemId, audio) {
  const f = state.flags;
  const m = state.npcMemory;
  const id = hotspot.id;

  const isExit = typeof hotspot.isExit === 'function' ? hotspot.isExit(state) : Boolean(hotspot.isExit);
  if (isExit && !itemId) return beginRoomTransition(state, hotspot.targetRoom, audio);

  const cx = hotspot.rect.x + hotspot.rect.w * 0.5;
  const cy = hotspot.rect.y + hotspot.rect.h * 0.45;
  triggerReachGesture(state, cx);

  if (id === 'old_halvor') {
    if (!itemId) return openHalvorDialogue(state, audio);
    if (itemId === 'revealed_stanza') m.mentionedSteamedNote = true;
    if (itemId === 'tuning_fork' && audio) audio.playBell('slack');
    const lines = {
      waxed_note: 'Tallow-sealed brine-ink, eh? My brazier would scorch it black—hold it over the kettle spout inside the parlor hearth instead.',
      revealed_stanza: '"Ebb, Flood, Slack, Ebb"... Elspeth\'s own hand! Carry that rhyme up to the three belfry Salt Bells, Maren.',
      bell_clapper: "My eyes don't deceive me—that's the pier bell's own bronze clapper! Hang it back in the mooring yoke and let the bay hear it.",
      tuning_fork: "Heh—still carries Elspeth's true pitch. Save that chime for the three bronze Salt Bells up in the cupola.",
      sea_glass_prism: 'Sweet tide... she really did keep the prism safe all these winters! Get it up to the belfry drum before the squall breaks!',
      mounted_prism: 'Sweet tide... she really did keep the prism safe all these winters! Get it up to the belfry drum before the squall breaks!',
    };
    return halvor(state, lines[itemId] ?? `Keep hold of that ${ITEM_CATALOG[itemId].shortName}, Maren—my old knuckles are only good for stoking this brazier tonight.`);
  }

  if (id === 'tide_ledger') {
    if (itemId) return maren(state, 'No need to press anything against the ledger—its salt-stiff pages are already legible by sconce light.');
    m.sawLedger = true;
    const n = bumpInspectCount(state, id);
    addJournalEntry(state, 'dial_verse', 'The Three-Ring Tide Lock', 'Pier Tide Ledger: "Moon draws the outer ring, Trident rules the middle tide, Compass keeps the inner heart."');
    if (audio) audio.playClick(540);
    return maren(state, n === 1 ? 'Chained to the bollard: "Moon draws the outer ring, Trident rules the middle tide, Compass keeps the inner heart." Copied into my journal.' : 'Beneath the tide tables, Elspeth penciled: "Outer Crescent · Middle Trident · Inner Compass. Never yield the beam to false pilots."');
  }

  if (id === 'driftwood_crate') {
    if (f.crateOpened) return maren(state, 'Only damp sea-straw and snapped rivets left inside. Its lens collar and bronze clapper are already safe with me.');
    if (itemId === 'iron_pinchers') {
      f.crateOpened = true;
      addInventoryItem(state, 'lens_collar');
      addInventoryItem(state, 'bell_clapper');
      state.selectedItem = null;
      spawnSparks(state, cx, cy, '255,206,114', 18);
      addJournalEntry(state, 'crate_salvage', 'Salvaged Lens Collar & Clapper', 'Snapped the rusted pier crate clasp with the oiled pinchers. Recovered a Brass Lens Collar and Bronze Bell Clapper.');
      if (audio) audio.playUnlockChord();
      return maren(state, 'The oiled pinchers bite cleanly through the rusted clasp! Wrapped in oilcloth inside: a threaded Brass Lens Collar and a solid Bronze Bell Clapper.');
    }
    const n = bumpInspectCount(state, id);
    if (itemId) return maren(state, `The salt-welded clasp laughs at my ${ITEM_CATALOG[itemId].shortName}. I need heavy oiled iron pinchers from the workshop.`);
    return maren(state, n === 1 ? "A founder's salvage chest wedged beside the pilings. Its rusted clasp is seized shut—heavy workshop pinchers would snap it right off." : 'Through the warped slats I spy waxed oilcloth and machined brass. Definitely worth prying open.');
  }

  if (id === 'mooring_bell') {
    if (itemId === 'bell_clapper' && !f.pierBellRepaired) {
      f.pierBellRepaired = true;
      removeInventoryItem(state, 'bell_clapper');
      spawnSparks(state, cx, cy + 20, '255,226,134', 16);
      if (audio) audio.playBell('pier');
      return maren(state, 'I hook the bronze clapper home and pull the lanyard—a deep, honest harbor toll rolls across the dark surf! Old Halvor nearly jumps off his barrel.');
    }
    if (itemId === 'tuning_fork') {
      if (audio) audio.playBell('pier');
      return maren(state, f.pierBellRepaired ? 'The mooring bell sings back in pure bronze sympathy with my tuning fork.' : "Tapping the rim wakes a hollow shimmer—the bronze is sound, it's simply missing its clapper.");
    }
    if (f.pierBellRepaired) {
      if (audio) audio.playBell('pier');
      return maren(state, 'I give the mooring bell a gentle pull. Its low toll answers the swells—Halvor nods with a proud grin.');
    }
    const n = bumpInspectCount(state, id);
    return maren(state, n === 1 ? "Vellum Key's bronze mooring bell hangs silent beneath its salt-grey yoke. Someone unhooked the clapper years ago." : "Green verdigris streaks the skirt, yet the crown is uncracked. Find its bronze clapper and it'll sing again.");
  }

  if (id === 'hearth_kettle') {
    if (itemId === 'waxed_note' && !f.noteSteamed) {
      f.noteSteamed = true;
      removeInventoryItem(state, 'waxed_note');
      addInventoryItem(state, 'revealed_stanza');
      state.selectedItem = null;
      spawnSparks(state, 372, 336, '255,224,146', 18);
      addJournalEntry(state, 'bell_stanza', 'The Salt Bells Stanza', 'Steamed the tallow seal over the parlor kettle. Brine-ink stanza: EBB → FLOOD → SLACK → EBB.');
      if (audio) audio.playSteamReveal();
      return maren(state, 'Warm steam lifts the pale tallow seal and wakes amber brine-ink: "Strike first the Ebb, then Flood\'s tall crest; let Slack draw breath, then Ebb to rest."');
    }
    if (itemId === 'revealed_stanza') return maren(state, 'The brine-ink stanza is already clear as daylight—more steam would only curl the vellum.');
    if (itemId) return maren(state, `Holding the ${ITEM_CATALOG[itemId].shortName} in kettle steam accomplishes little except fogging my cuffs.`);
    const n = bumpInspectCount(state, id);
    return maren(state, n === 1 ? 'Peat embers glow beneath a hammered copper kettle, sending a steady plume of white steam up the chimney. Warm enough to melt stubborn sea-wax.' : 'The hearth smells of driftwood, clove oil, and boiled salt—just how Elspeth kept the parlor on gale nights.');
  }

  if (id === 'workbench') {
    if (!f.pinchersTaken && !itemId) {
      f.pinchersTaken = true;
      addInventoryItem(state, 'iron_pinchers');
      spawnSparks(state, cx, cy, '248,222,152', 12);
      if (audio) audio.playClick(560);
      return maren(state, "Beneath a sheet of bell-tuning sketches lie Elspeth's Oiled Iron Pinchers—still slick with whale-oil and sharp at the jaws. I'll take them.");
    }
    const n = bumpInspectCount(state, id);
    if (itemId) return maren(state, 'No vise needed—I can fit matching optical parts together directly inside my bottom satchel.');
    return maren(state, n === 1 ? 'Calipers, wax molds, and copper shavings cover the oak slab. A charcoal note warns: "Fresnel crystal requires its threaded brass lens collar."' : 'Every chisel still rests in its grooved notch, as if Elspeth only stepped upstairs for a minute.');
  }

  if (id === 'tide_clock') {
    const n = bumpInspectCount(state, id);
    if (itemId === 'tuning_fork') { if (audio) audio.playBell('ebb'); return maren(state, 'The pendulum rod hums softly in sympathy with my low-C fork—Elspeth tuned even the clock case.'); }
    if (itemId) return maren(state, 'Best not poke inside the clockworks—its brass pendulum is the only faithful pulse left in this tower.');
    if (audio) audio.playClick(410);
    return maren(state, n === 1 ? 'A mahogany harbor tide-clock ticking unhurriedly toward low water. Its moon-phase dial mirrors Ebb, Slack, and Flood.' : 'Behind the curved glass, the brass pendulum sweeps with calm finality, sighing like a retreating wave.');
  }

  if (id === 'cellar_hatch') return f.vaultUnlocked ? beginRoomTransition(state, 'vault', audio) : openPuzzle(state, 'dial', audio);
  if (id === 'salt_bells') return openPuzzle(state, 'bells', audio);

  if (id === 'lookout_spyglass') {
    m.sawSpyglass = true;
    const n = bumpInspectCount(state, id);
    if (audio) audio.playClick(520);
    if (f.beaconLit) return maren(state, 'Through the rain-washed lens, our golden sweep clears Hesper Shoal—two trawlers have already altered course for the safe channel!');
    if (n === 1) {
      addJournalEntry(state, 'hesper_shoal', 'Ghost-Light on Hesper Shoal', 'Through the belfry spyglass, a faint buoy lantern still blinks on Hesper Shoal where the brig ran aground.');
      return maren(state, 'Through the drenched cupola glass, a pale buoy-lamp winks on Hesper Shoal. Without this beacon turning, ships mistake that reef for open water.');
    }
    return maren(state, "Black swells hammer the granite teeth below. Even Old Halvor's pier brazier looks no bigger than an ember from up here.");
  }

  if (id === 'fresnel_drum') {
    if (f.beaconLit) return maren(state, 'The rekindled Fresnel prism sweeps a broad golden ribbon across Vellum Key and the storm-dark bay.');
    if (itemId === 'iron_pinchers') {
      if (f.drumUnjammed) return maren(state, 'The brass ratchet is already free—only the mounted prism is missing.');
      f.drumUnjammed = true;
      state.selectedItem = null;
      spawnSparks(state, 690, 210, '255,198,108', 18);
      if (audio) audio.playUnlockChord();
      return maren(state, 'With a sharp metallic snap, the pinchers shear the rusted ratchet pin! The optical carriage swings open.');
    }
    if (itemId === 'sea_glass_prism') return maren(state, 'The raw Sea-Glass Prism is too narrow to seat straight in—clamp its Brass Lens Collar first.');
    if (itemId === 'mounted_prism') {
      if (!f.drumUnjammed) return maren(state, 'The rusted brass ratchet still jams the carriage! Shear it free with the Oiled Iron Pinchers first.');
      removeInventoryItem(state, 'mounted_prism');
      f.beaconLit = true;
      f.beaconWarmup = 0.08;
      state.selectedItem = null;
      spawnSparks(state, 690, 210, '255,244,178', 28);
      addJournalEntry(state, 'beacon_rekindled', 'Vellum Key Rekindled', 'Mounted the Sea-Glass Prism into the Fresnel drum. The golden lighthouse beam sweeps the bay once more.');
      if (audio) audio.playBeaconClimax();
      state.mode = 'epilogue';
      state.cursor.label = '';
      state.cursor.hotspotId = null;
      return maren(state, 'The Mounted Prism locks home! Whale-oil fire catches its facets, a golden shaft splits the storm, and all three Salt Bells answer!');
    }
    const n = bumpInspectCount(state, id);
    if (f.drumUnjammed) return maren(state, 'The freed optical carriage awaits the Sea-Glass Prism seated in its brass lens collar.');
    return maren(state, n === 1 ? 'The great Fresnel drum stands dark. A salt-corroded ratchet pin jams its carriage—oiled pinchers could shear it loose.' : 'Stamped inside the brass frame: "Seat prism in threaded lens collar before rotation."');
  }

  if (id === 'barnacle_mural') {
    m.sawMural = true;
    const n = bumpInspectCount(state, id);
    addJournalEntry(state, 'elspeth_mural', "Elspeth's Vault Relief", 'Carved into the cistern wall: Elspeth Kestrel sealed the Sea-Glass Prism in the flooded vault to deny wreckers the beam.');
    if (audio) audio.playClick(430);
    return maren(state, n === 1 ? "Chiseled beneath bioluminescent barnacles: a hooded keeper lowering a glowing prism into the cistern. Elspeth's initials—E.K.—sit beneath three carved bells." : "Now I understand why Halvor kept watch on that wet pier twenty winters. He wasn't mourning a ruin—he was guarding my sister's vow.");
  }

  if (id === 'sluice_wheel') {
    if (f.vaultDrained) return maren(state, 'The brass sluice wheel is cranked wide open; only a glassy shallow reflection pool remains below the reliquary steps.');
    f.vaultDrained = true;
    spawnSparks(state, cx, cy, '122,246,224', 16);
    if (audio) audio.playUnlockChord();
    return maren(state, 'I lean my weight into the heavy brass sluice wheel. Iron grates roar open below, draining the emerald tide and unveiling the radiant Sea-Glass Prism!');
  }

  if (id === 'reliquary_pedestal') {
    if (f.prismTaken) return maren(state, 'The carved limestone cradle stands empty, still faintly warm where the Sea-Glass Prism rested for twenty winters.');
    if (!f.vaultDrained) return maren(state, 'Something radiant gleams beneath waist-deep dark tidewater on that stone pedestal! Turn the brass sluice wheel to drain the cistern first.');
    f.prismTaken = true;
    addInventoryItem(state, 'sea_glass_prism');
    spawnSparks(state, 658, 292, '255,244,174', 22);
    addJournalEntry(state, 'prism_found', 'Sea-Glass Prism Recovered', 'Drained the Sunken Tide Vault and lifted the radiant Sea-Glass Prism from its carved stone reliquary.');
    if (audio) audio.playUnlockChord();
    maren(state, 'I lift the Sea-Glass Prism from its wet limestone cradle. Even in the dark vault it hums with trapped golden light!');
  }
}

export function getContextualHint(state) {
  const f = state.flags;
  if (f.beaconLit) return 'Vellum Key is rekindled! Speak with Old Halvor on the Pier for his parting words.';
  if (!f.pinchersTaken) return "Enter the Bellhouse Parlor and inspect the Workbench for Elspeth's tools.";
  if (!f.noteSteamed) return 'Select your Waxed Note and hold it over the Steaming Hearth Kettle in the Parlor.';
  if (!f.crateOpened) return 'Return to the Low-Tide Pier and use Oiled Pinchers on the rusted Driftwood Crate.';
  if (!f.bellsSolved) return 'Climb to the Belfry and chime the Three Salt Bells: EBB → FLOOD → SLACK → EBB.';
  if (!f.vaultUnlocked) return "Read the Pier Tide Ledger (or ask Halvor), then unlock the Parlor Hatch: Crescent, Trident, Compass + Vault Key.";
  if (!f.vaultDrained) return 'Descend into the Sunken Tide Vault and turn the Brass Sluice Wheel on the right wall.';
  if (!f.prismTaken) return 'Take the radiant Sea-Glass Prism from the drained Reliquary Pedestal.';
  if (state.inventory.includes('sea_glass_prism') && state.inventory.includes('lens_collar')) return 'Combine Sea-Glass Prism + Brass Lens Collar in your satchel.';
  if (!f.drumUnjammed) return 'In the Belfry, use Oiled Pinchers on the Fresnel Drum to free its corroded ratchet.';
  return 'Mount the Fresnel Prism into the unjammed Belfry Drum to ignite Vellum Key!';
}
