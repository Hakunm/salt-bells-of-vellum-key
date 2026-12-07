// Story-driven dialogue, Old Halvor's persistent memory engine, hotspot
// inspections with revisit variations, logical item combinations, and hints.

import {
  ITEM_CATALOG,
  addInventoryItem,
  addJournalEntry,
  bumpInspectCount,
  removeInventoryItem,
  showDialogue,
} from './state.js';
import { openPuzzle } from './puzzles.js';
import { beginRoomTransition, triggerReachGesture } from './walker.js';

export function buildHalvorTopics(state) {
  const m = state.npcMemory;
  const f = state.flags;
  const choices = [];

  if (f.beaconLit) {
    choices.push({
      id: 'celebrate_beacon',
      label: 'The harbor beam is turning again, Halvor.',
      asked: false,
    });
  }

  if (f.pierBellRepaired && !m.mentionedPierBell) {
    choices.push({
      id: 'react_pier_bell',
      label: 'Did you hear the mooring bell ring just now?',
      asked: false,
    });
  }

  if (f.noteSteamed && !m.mentionedSteamedNote) {
    choices.push({
      id: 'react_stanza',
      label: 'I steamed the brine-ink stanza off Elspeth\'s dispatch.',
      asked: false,
    });
  }

  if (m.sawMural && !m.mentionedMural) {
    choices.push({
      id: 'react_mural',
      label: 'I saw the barnacle mural down in the Tide Vault.',
      asked: false,
    });
  }

  if (f.vaultUnlocked && !m.mentionedVaultOpen && !f.beaconLit) {
    choices.push({
      id: 'react_vault',
      label: 'The parlor cellar hatch is open.',
      asked: false,
    });
  }

  choices.push({
    id: 'silent_bells',
    label: m.askedSilentBells ? 'Tell me again why the three salt bells went quiet.' : 'Why have the salt bells been silent twenty winters?',
    asked: m.askedSilentBells,
  });

  if (m.sawLedger || !f.vaultUnlocked) {
    choices.push({
      id: 'cellar_dial',
      label: m.sawLedger
        ? 'The pier tide ledger mentions Moon, Trident, and Compass...'
        : 'What\'s locked beneath the parlor floor?',
      asked: m.askedCellar,
    });
  }

  if (m.sawSpyglass) {
    choices.push({
      id: 'spyglass_wreck',
      label: 'There\'s still a pale lantern blinking on Hesper Shoal.',
      asked: m.askedHesper,
    });
  }

  choices.push({ id: 'leave', label: 'I\'ll let you warm your hands, Halvor.', asked: false });
  return choices.slice(0, 4);
}

export function openHalvorDialogue(state, audio) {
  const m = state.npcMemory;
  const f = state.flags;
  if (audio) audio.playClick(420);

  let greeting;
  if (f.beaconLit) {
    const extras = [];
    if (f.pierBellRepaired) extras.push('the pier bell answering from the pilings');
    if (m.sawMural) extras.push('Elspeth\'s mural remembered below');
    const coda = extras.length > 0 ? ` With ${extras.join(' and ')}, Vellum Key has its voice back.` : '';
    greeting = `Twenty years of dark water, Maren, and you lit the shoal in a single watch.${coda}`;
  } else if (f.pierBellRepaired && !m.mentionedPierBell) {
    greeting =
      'By the kelp, Maren—you woke the mooring bell! Nearly bit my pipe stem clean in half hearing bronze off those pilings again.';
  } else if (m.sawMural && !m.mentionedMural) {
    greeting =
      'Your boots are dripping vault-brine, girl. That look in your eyes says you read what your sister carved behind the cistern arch.';
  } else if (f.vaultUnlocked && !m.mentionedVaultOpen) {
    greeting =
      'Heard the parlor cellar bolts groan all the way out here on the stone. Mind the brass sluice wheel down there—the bay owns that room at flood.';
  } else if (f.noteSteamed && !m.mentionedSteamedNote) {
    greeting =
      'Smell hot tallow on your coat cuffs. You held that dispatch over the parlor kettle, didn\'t you? Sharp as Elspeth ever was.';
  } else if (!m.metHalvor) {
    greeting =
      'Twenty winters since the salt bells rang, Maren. Mind the tide ledger before the water takes the pier—and warm that council note indoors if it\'s wax-sealed.';
  } else if (m.sawLedger && !m.askedCellar) {
    greeting =
      'Saw you squinting at the chained tide ledger. Every keeper memorised that verse before they ever touched the cellar dial.';
  } else {
    greeting =
      'Storm\'s leaning hard against Hesper Shoal, Maren. Whatever you\'re coaxing out of the bellhouse, don\'t wait for high water.';
  }
  m.metHalvor = true;

  showDialogue(state, 'halvor', greeting, buildHalvorTopics(state));
}

export function handleHalvorTopic(state, topicId, audio) {
  const m = state.npcMemory;
  if (audio) audio.playClick(480);

  switch (topicId) {
    case 'leave':
      state.dialogue = null;
      state.dialogueChoices = null;
      return;

    case 'celebrate_beacon':
      showDialogue(
        state,
        'halvor',
        'Look at that amber arc slicing the squall! Every trawler beyond the headland will steer clean of the teeth tonight. Elspeth would be grinning ear to ear.',
        [{ id: 'leave', label: 'Good watch, Halvor.', asked: false }]
      );
      return;

    case 'react_pier_bell':
      m.mentionedPierBell = true;
      addJournalEntry(
        state,
        'halvor_bell_memory',
        'Halvor\'s Memory of the Mooring Bell',
        'Ringing the repaired pier bell stirred Old Halvor\'s memory: the belfry\'s three Salt Bells open a hidden latch when chimed in the Hesper cadence.'
      );
      showDialogue(
        state,
        'halvor',
        'Heard it in my ribs! Twenty years ago Elspeth wired the three belfry Salt Bells to a brass chime-box—strike the right storm stanza up there and the cellar key drops right into your palm.',
        buildHalvorTopics(state)
      );
      return;

    case 'react_stanza':
      m.mentionedSteamedNote = true;
      showDialogue(
        state,
        'halvor',
        'Ebb, Flood, Slack, then Ebb again... aye, that\'s the harbor truce cadence! Take your tuning fork up the spiral stairs—those three bronze bells have been waiting on a steady hand.',
        buildHalvorTopics(state)
      );
      return;

    case 'react_vault':
      m.mentionedVaultOpen = true;
      showDialogue(
        state,
        'halvor',
        'Turn the brass sluice wheel on the far wall to dump the floodwater into the lower drain. And don\'t force the raw prism straight into the belfry drum—it needs a threaded brass lens collar.',
        buildHalvorTopics(state)
      );
      return;

    case 'react_mural':
      m.mentionedMural = true;
      showDialogue(
        state,
        'halvor',
        'We swore to hide the prism the night the false-lantern wreckers came ashore. Elspeth carved that relief so a true Kestrel tuner—never a thief—could bring Vellum Key back to light.',
        buildHalvorTopics(state)
      );
      return;

    case 'silent_bells':
      m.askedSilentBells = true;
      showDialogue(
        state,
        'halvor',
        'The night the brig Hesper grazed our shoal, your sister Elspeth pulled the Sea-Glass Prism from the drum and silenced the bells so wreckers couldn\'t hijack the beam. She locked the clues in plain sight for a tuner\'s ear.',
        buildHalvorTopics(state)
      );
      return;

    case 'cellar_dial':
      m.askedCellar = true;
      addJournalEntry(
        state,
        'dial_verse',
        'The Three-Ring Tide Lock',
        'Outer ring: Crescent Moon (☽). Middle ring: Harbor Trident (♆). Inner ring: Storm Compass (✦). Requires the Tide-Vault Key.'
      );
      showDialogue(
        state,
        'halvor',
        'Aye—the old keeper\'s rhyme: "Moon draws the outer ring, Trident rules the middle tide, Compass keeps the inner heart." Line those three at twelve o\'clock on the parlor hatch, then turn the belfry key.',
        buildHalvorTopics(state)
      );
      return;

    case 'spyglass_wreck':
      m.askedHesper = true;
      showDialogue(
        state,
        'halvor',
        'That blinking wick on the reef is the Hesper\'s old stern-lamp, still bobbing on an iron buoy. Once the Fresnel prism turns overhead, no hull will ever lose the channel to that ghost-light again.',
        buildHalvorTopics(state)
      );
      return;

    default:
      state.dialogue = null;
      state.dialogueChoices = null;
  }
}

export function combineInventoryItems(state, itemA, itemB, audio) {
  const pair = [itemA, itemB].sort().join('+');
  if (pair === 'lens_collar+sea_glass_prism') {
    removeInventoryItem(state, 'sea_glass_prism');
    removeInventoryItem(state, 'lens_collar');
    addInventoryItem(state, 'mounted_prism');
    state.selectedItem = 'mounted_prism';
    addJournalEntry(
      state,
      'prism_mounted',
      'Mounted Fresnel Prism Ready',
      'Seated the Sea-Glass Prism cleanly inside the threaded Brass Lens Collar. It is ready to lock into the belfry Fresnel drum.'
    );
    if (audio) audio.playUnlockChord();
    showDialogue(
      state,
      'maren',
      'The cut crystal seats into the threaded brass collar with a crisp, bell-bright click. Now it will lock straight into the belfry drum.'
    );
    return true;
  }

  // Bespoke, story-grounded witty rejections instead of generic text
  if (audio) audio.playClick(210);
  const a = ITEM_CATALOG[itemA]?.shortName ?? itemA;
  const b = ITEM_CATALOG[itemB]?.shortName ?? itemB;

  if (pair.includes('tuning_fork') && pair.includes('bell_clapper')) {
    showDialogue(state, 'maren', 'Striking the loose clapper with my fork gives a pleasant G-note, though it belongs hung inside the pier\'s mooring bell.');
  } else if (pair.includes('waxed_note') && pair.includes('iron_pinchers')) {
    showDialogue(state, 'maren', 'Scraping sea-wax off with oiled iron pinchers would tear the vellum. Gentle steam will melt it cleanly.');
  } else if (pair.includes('sea_glass_prism') && pair.includes('iron_pinchers')) {
    showDialogue(state, 'maren', 'Iron jaws on hand-ground sea-glass? Elspeth would haunt me from the belfry. It needs a proper brass collar.');
  } else {
    showDialogue(state, 'maren', `The ${a} and the ${b} have their own places in this lighthouse—forcing them together won't wake Vellum Key.`);
  }
  return false;
}

export function interactHotspot(state, hotspot, itemId, audio) {
  const f = state.flags;
  const m = state.npcMemory;
  const id = hotspot.id;

  // Handle exits cleanly when no item is held
  const isExit = typeof hotspot.isExit === 'function' ? hotspot.isExit(state) : Boolean(hotspot.isExit);
  if (isExit && !itemId) {
    beginRoomTransition(state, hotspot.targetRoom, audio);
    return;
  }

  triggerReachGesture(state, hotspot.rect.x + hotspot.rect.w * 0.5);

  // ---------------- ROOM 1: LOW-TIDE PIER ----------------
  if (id === 'old_halvor') {
    if (!itemId) {
      openHalvorDialogue(state, audio);
      return;
    }
    if (itemId === 'waxed_note') {
      showDialogue(
        state,
        'halvor',
        'Tallow-sealed brine-ink, eh? My brazier would scorch it black—hold it over the kettle spout inside the parlor hearth instead.'
      );
      return;
    }
    if (itemId === 'revealed_stanza') {
      m.mentionedSteamedNote = true;
      showDialogue(
        state,
        'halvor',
        '"Ebb, Flood, Slack, Ebb"... Elspeth\'s own hand! Carry that rhyme up to the three belfry Salt Bells, Maren.'
      );
      return;
    }
    if (itemId === 'bell_clapper') {
      showDialogue(
        state,
        'halvor',
        'My eyes don\'t deceive me—that\'s the pier bell\'s own bronze clapper! Hang it back in the mooring frame and let the bay hear it.'
      );
      return;
    }
    if (itemId === 'sea_glass_prism' || itemId === 'mounted_prism') {
      showDialogue(
        state,
        'halvor',
        'Sweet tide... she really did keep the prism safe all these winters! Get it up to the belfry drum before the squall breaks!'
      );
      return;
    }
    showDialogue(
      state,
      'halvor',
      `Keep hold of that ${ITEM_CATALOG[itemId].shortName}, Maren—my old knuckles are only good for stoking this brazier tonight.`
    );
    return;
  }

  if (id === 'tide_ledger') {
    if (itemId) {
      showDialogue(state, 'maren', 'No need to press anything against the ledger—its salt-stiff pages are already legible by sconce light.');
      return;
    }
    m.sawLedger = true;
    const count = bumpInspectCount(state, id);
    addJournalEntry(
      state,
      'dial_verse',
      'The Three-Ring Tide Lock',
      'Pier Tide Ledger verse: "Moon draws the outer ring (☽), Trident rules the middle tide (♆), Compass keeps the inner heart (✦)."'
    );
    if (audio) audio.playClick(540);
    if (count === 1) {
      showDialogue(
        state,
        'maren',
        'Chained to the bollard: "Moon draws the outer ring, Trident rules the middle tide, Compass keeps the inner heart." I\'ve copied the verse into my journal.'
      );
    } else {
      showDialogue(
        state,
        'maren',
        'Beneath the tide tables, Elspeth penciled a margin date from twenty winters back: "Outer ☽ · Middle ♆ · Inner ✦. Never give the beam to false pilots."'
      );
    }
    return;
  }

  if (id === 'driftwood_crate') {
    if (f.crateOpened) {
      showDialogue(state, 'maren', 'Only damp sea-straw and snapped iron rivets left inside the crate. Its lens collar and bronze clapper are already safe with me.');
      return;
    }
    if (itemId === 'iron_pinchers') {
      f.crateOpened = true;
      addInventoryItem(state, 'lens_collar');
      addInventoryItem(state, 'bell_clapper');
      state.selectedItem = null;
      addJournalEntry(
        state,
        'crate_salvage',
        'Salvaged Brass Lens Collar & Clapper',
        'Snapped the rusted pier crate clasp with the oiled pinchers. Recovered a threaded Brass Lens Collar and the pier\'s Bronze Bell Clapper.'
      );
      if (audio) audio.playUnlockChord();
      showDialogue(
        state,
        'maren',
        'The oiled pinchers bite through the rusted clasp! Wrapped in oilcloth inside: a threaded Brass Lens Collar and a solid Bronze Bell Clapper.'
      );
      return;
    }
    const count = bumpInspectCount(state, id);
    if (itemId) {
      showDialogue(state, 'maren', `The salt-welded iron clasp laughs at my ${ITEM_CATALOG[itemId].shortName}. I need heavy oiled iron pinchers from the workshop.`);
    } else if (count === 1) {
      showDialogue(state, 'maren', 'A founder\'s salvage chest wedged between the pilings. Its rusted iron clasp is seized shut—heavy workshop pinchers would snap it right off.');
    } else {
      showDialogue(state, 'maren', 'Through the warped slats I can see waxed oilcloth and a glint of machined brass. Definitely worth prying open.');
    }
    return;
  }

  if (id === 'mooring_bell') {
    if (itemId === 'bell_clapper' && !f.pierBellRepaired) {
      f.pierBellRepaired = true;
      removeInventoryItem(state, 'bell_clapper');
      if (audio) audio.playBell('pier');
      showDialogue(
        state,
        'maren',
        'I hook the bronze clapper home and swing the lanyard—a deep, honest harbor toll rolls out over the dark surf! Old Halvor nearly jumps off his stool.'
      );
      return;
    }
    if (itemId === 'tuning_fork') {
      if (audio) audio.playBell('pier');
      showDialogue(
        state,
        'maren',
        f.pierBellRepaired
          ? 'The mooring bell sings back in pure bronze sympathy with my tuning fork.'
          : 'Tapping the rim gives a hollow shimmer—the bronze is sound, it\'s simply missing its internal clapper.'
      );
      return;
    }
    if (f.pierBellRepaired) {
      if (audio) audio.playBell('pier');
      showDialogue(state, 'maren', 'I give the mooring bell a gentle pull. Its low toll answers the harbor swells—Halvor nods with a proud grin.');
    } else {
      const count = bumpInspectCount(state, id);
      showDialogue(
        state,
        'maren',
        count === 1
          ? 'Vellum Key\'s bronze mooring bell hangs silent beneath its salt-grey yoke. Someone unhooked the clapper years ago.'
          : 'Green verdigris streaks the skirt, yet the crown is uncracked. Find its bronze clapper and it\'ll sing again.'
      );
    }
    return;
  }

  // ---------------- ROOM 2: BELLHOUSE PARLOR ----------------
  if (id === 'hearth_kettle') {
    if (itemId === 'waxed_note' && !f.noteSteamed) {
      f.noteSteamed = true;
      removeInventoryItem(state, 'waxed_note');
      addInventoryItem(state, 'revealed_stanza');
      state.selectedItem = null;
      addJournalEntry(
        state,
        'bell_stanza',
        'The Salt Bells Stanza',
        'Steamed the tallow seal over the parlor kettle. Brine-ink stanza: EBB → FLOOD → SLACK → EBB.'
      );
      if (audio) audio.playSteamReveal();
      showDialogue(
        state,
        'maren',
        'Warm steam lifts the pale tallow seal and wakes amber brine-ink: "Strike first the Ebb, then Flood\'s tall crest; let Slack draw breath, then Ebb to rest."'
      );
      return;
    }
    if (itemId === 'revealed_stanza') {
      showDialogue(state, 'maren', 'The brine-ink stanza is already clear as daylight—more steam would only curl the vellum.');
      return;
    }
    if (itemId) {
      showDialogue(state, 'maren', `Holding the ${ITEM_CATALOG[itemId].shortName} in kettle steam accomplishes little except fogging my cuffs.`);
      return;
    }
    const count = bumpInspectCount(state, id);
    showDialogue(
      state,
      'maren',
      count === 1
        ? 'Peat embers glow beneath a copper brine-kettle, sending a steady plume of white steam up the chimney. Warm enough to melt stubborn sea-wax.'
        : 'The hearth smells of driftwood, clove oil, and boiled salt—just the way Elspeth kept the workshop on gale nights.'
    );
    return;
  }

  if (id === 'workbench') {
    if (!f.pinchersTaken && !itemId) {
      f.pinchersTaken = true;
      addInventoryItem(state, 'iron_pinchers');
      if (audio) audio.playClick(560);
      showDialogue(
        state,
        'maren',
        'Beneath a sheet of bell-tuning sketches lie Elspeth\'s Oiled Iron Pinchers—still slick with whale-oil and sharp at the jaws. I\'ll take them.'
      );
      return;
    }
    const count = bumpInspectCount(state, id);
    if (itemId) {
      showDialogue(state, 'maren', 'Everything I need to assemble stays right in my hands—combine matching items directly in my satchel.');
    } else {
      showDialogue(
        state,
        'maren',
        count === 1
          ? 'Calipers, wax molds, and copper shavings cover the oak slab. A charcoal note in the corner warns: "Fresnel crystal requires its threaded brass lens collar."'
          : 'Every chisel still rests in its grooved notch, as if Elspeth only stepped upstairs to check the lantern for a minute.'
      );
    }
    return;
  }

  if (id === 'tide_clock') {
    const count = bumpInspectCount(state, id);
    if (itemId) {
      showDialogue(state, 'maren', 'Best not poke inside the clockworks—its brass pendulum is the only faithful pulse left in this tower.');
      return;
    }
    if (audio) audio.playClick(410);
    showDialogue(
      state,
      'maren',
      count === 1
        ? 'A mahogany harbor tide-clock ticking unhurriedly toward low water. Its brass moon-phase dial mirrors the three coastal intervals: Ebb, Slack, and Flood.'
        : 'Behind the curved glass, the pendulum sweeps with calm finality. Every twenty-eight seconds it sighs like a retreating wave.'
    );
    return;
  }

  if (id === 'cellar_hatch') {
    if (f.vaultUnlocked) {
      beginRoomTransition(state, 'vault', audio);
      return;
    }
    // Opening the tactile 3-ring brass tide lock close-up puzzle!
    openPuzzle(state, 'dial', audio);
    return;
  }

  // ---------------- ROOM 3: LANTERN BELFRY ----------------
  if (id === 'salt_bells') {
    openPuzzle(state, 'bells', audio);
    return;
  }

  if (id === 'lookout_spyglass') {
    m.sawSpyglass = true;
    const count = bumpInspectCount(state, id);
    if (audio) audio.playClick(520);
    if (f.beaconLit) {
      showDialogue(
        state,
        'maren',
        'Through the rain-washed lens, our golden sweep clears Hesper Shoal—two distant trawlers have already altered course for the safe channel!'
      );
    } else if (count === 1) {
      addJournalEntry(
        state,
        'hesper_shoal',
        'The Ghost-Light on Hesper Shoal',
        'Through the belfry spyglass, a faint buoy lantern still blinks on Hesper Shoal where the brig ran aground twenty winters ago.'
      );
      showDialogue(
        state,
        'maren',
        'Through the drenched cupola glass, a pale buoy-lamp winks out on Hesper Shoal. Without this lighthouse turning, ships mistake that reef for open water.'
      );
    } else {
      showDialogue(
        state,
        'maren',
        'Black swells hammer the granite teeth below. Even Old Halvor\'s pier brazier looks no bigger than an ember from up here.'
      );
    }
    return;
  }

  if (id === 'fresnel_drum') {
    if (f.beaconLit) {
      showDialogue(
        state,
        'maren',
        'The rekindled Fresnel prism turns with silent grace, pouring a broad golden ribbon across Vellum Key and the storm-dark bay.'
      );
      return;
    }

    if (itemId === 'iron_pinchers') {
      if (f.drumUnjammed) {
        showDialogue(state, 'maren', 'The brass ratchet is already free and oiled—only the mounted prism is missing from the optical carriage.');
      } else {
        f.drumUnjammed = true;
        state.selectedItem = null;
        if (audio) audio.playUnlockChord();
        showDialogue(
          state,
          'maren',
          'With a sharp metallic snap, the oiled pinchers shear away the salt-seized ratchet pin! The optical carriage swings open, ready for a mounted prism.'
        );
      }
      return;
    }

    if (itemId === 'sea_glass_prism') {
      showDialogue(
        state,
        'maren',
        'The raw Sea-Glass Prism is too narrow to seat straight into the carriage—it needs its threaded Brass Lens Collar attached first.'
      );
      return;
    }

    if (itemId === 'mounted_prism') {
      if (!f.drumUnjammed) {
        showDialogue(
          state,
          'maren',
          'The corroded brass ratchet still jams the carriage gate shut! I need to free it with the Oiled Iron Pinchers first.'
        );
        return;
      }
      // GRAND CLIMAX!
      removeInventoryItem(state, 'mounted_prism');
      f.beaconLit = true;
      f.beaconWarmup = 0.05;
      state.selectedItem = null;
      addJournalEntry(
        state,
        'beacon_rekindled',
        'Vellum Key Rekindled',
        'Mounted the Sea-Glass Prism into the freed Fresnel drum. The golden lighthouse beam sweeps the storm channel once more.'
      );
      if (audio) audio.playBeaconClimax();
      state.mode = 'epilogue';
      state.cursor.label = '';
      state.cursor.hotspotId = null;
      showDialogue(
        state,
        'maren',
        'The Mounted Fresnel Prism locks home! Whale-oil fire catches the facets, a golden shaft splits the storm, and all three Salt Bells answer in chorus!'
      );
      return;
    }

    const count = bumpInspectCount(state, id);
    if (f.drumUnjammed) {
      showDialogue(
        state,
        'maren',
        'The freed optical carriage waits around the brass wick—just needs the Sea-Glass Prism seated in its threaded brass lens collar.'
      );
    } else if (count === 1) {
      showDialogue(
        state,
        'maren',
        'The great Fresnel drum stands dark and empty at its heart. A salt-corroded ratchet pin jams the carriage door shut—oiled iron pinchers could break it loose.'
      );
    } else {
      showDialogue(
        state,
        'maren',
        'Stamped inside the brass frame: "Seat prism in threaded lens collar before rotation." Clear enough, once the jammed ratchet gives way.'
      );
    }
    return;
  }

  // ---------------- ROOM 4: SUNKEN TIDE VAULT ----------------
  if (id === 'barnacle_mural') {
    m.sawMural = true;
    const count = bumpInspectCount(state, id);
    addJournalEntry(
      state,
      'elspeth_mural',
      'Elspeth\'s Vault Relief',
      'Carved into the cistern wall: Elspeth Kestrel sealed the Sea-Glass Prism in the flooded vault to deny wreckers the lighthouse beam.'
    );
    if (audio) audio.playClick(430);
    showDialogue(
      state,
      'maren',
      count === 1
        ? 'Carved beneath bioluminescent moss: a figure in a storm-coat lowering a glowing prism into the cistern. Elspeth\'s initials—E.K.—sit beside three carved bells.'
        : 'Now I understand why Halvor stayed on that wet pier twenty winters. He wasn\'t mourning a ruined tower—he was guarding my sister\'s promise.'
    );
    return;
  }

  if (id === 'sluice_wheel') {
    if (f.vaultDrained) {
      showDialogue(state, 'maren', 'The brass sluice wheel is cranked wide open; the cistern floor glistens dry down to the reliquary steps.');
      return;
    }
    f.vaultDrained = true;
    if (audio) audio.playUnlockChord();
    showDialogue(
      state,
      'maren',
      'I lean my weight into the heavy brass sluice wheel. Iron grates roar open below, and the dark emerald tide rushes out of the vault, unveiling the reliquary pedestal!'
    );
    return;
  }

  if (id === 'reliquary_pedestal') {
    if (f.prismTaken) {
      showDialogue(state, 'maren', 'The carved stone cradle stands dry and empty, still faintly warm where the Sea-Glass Prism rested for twenty winters.');
      return;
    }
    if (!f.vaultDrained) {
      showDialogue(
        state,
        'maren',
        'Something radiant gleams beneath waist-deep black tidewater on that stone pedestal! I should turn the brass sluice wheel to drain the cistern first.'
      );
      return;
    }
    f.prismTaken = true;
    addInventoryItem(state, 'sea_glass_prism');
    addJournalEntry(
      state,
      'prism_found',
      'Sea-Glass Prism Recovered',
      'Drained the Sunken Tide Vault and lifted the radiant Sea-Glass Prism from its stone reliquary.'
    );
    if (audio) audio.playUnlockChord();
    showDialogue(
      state,
      'maren',
      'I lift the Sea-Glass Prism from its salt-wet stone cradle. Even in the dark vault it hums with trapped golden light!'
    );
    return;
  }
}

export function getContextualHint(state) {
  const f = state.flags;
  if (f.beaconLit) {
    return 'Vellum Key is rekindled! Speak with Old Halvor on the Low-Tide Pier to hear his parting words.';
  }
  if (!f.pinchersTaken) {
    return 'Step through the arched door into the Bellhouse Parlor and inspect the Bell-Founder\'s Workbench for tools.';
  }
  if (!f.noteSteamed) {
    return 'Your Waxed Harbor Note says "Hold where salt meets steam." Select it in your satchel and use it on the Steaming Hearth Kettle in the Parlor.';
  }
  if (!f.crateOpened) {
    return 'Return to the Low-Tide Pier and use the Oiled Iron Pinchers on the rusted Driftwood Crate by the pilings.';
  }
  if (!f.bellsSolved) {
    return 'Climb the spiral stairs to the Lantern Belfry and ring the Three Salt Bells in the steamed stanza\'s order: EBB → FLOOD → SLACK → EBB.';
  }
  if (!f.vaultUnlocked) {
    return 'Check the Salt-Crusted Tide Ledger on the Pier (or ask Old Halvor), then unlock the Parlor\'s Brass Tide-Vault Hatch: Outer ☽, Middle ♆, Inner ✦, plus the Tide-Vault Key.';
  }
  if (!f.vaultDrained) {
    return 'Descend into the Sunken Tide Vault and turn the Brass Sluice Wheel on the right wall to drain the seawater.';
  }
  if (!f.prismTaken) {
    return 'Now that the vault is drained, take the radiant Sea-Glass Prism from the Reliquary Pedestal.';
  }
  if (state.inventory.includes('sea_glass_prism') && state.inventory.includes('lens_collar')) {
    return 'Combine the Sea-Glass Prism with the Brass Lens Collar directly inside your bottom satchel.';
  }
  if (!f.drumUnjammed) {
    return 'Up in the Lantern Belfry, use the Oiled Iron Pinchers on the Fresnel Lantern Drum to break loose its corroded ratchet.';
  }
  return 'Place the Mounted Fresnel Prism into the unjammed Fresnel Lantern Drum in the Belfry to ignite Vellum Key!';
}
