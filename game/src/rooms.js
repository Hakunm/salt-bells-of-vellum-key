// Room layouts, walk-boxes, depth scaling, and interactive hotspots for all
// four interconnected chambers of Vellum Key.

export const ROOMS = {
  pier: {
    id: 'pier',
    numeral: 'I',
    name: 'Low-Tide Pier',
    surface: 'stone',
    walkBounds: { minX: 156, maxX: 1090, minY: 472, maxY: 564 },
    scaleRange: { minY: 472, maxY: 564, minScale: 0.88, maxScale: 1.06 },
    defaultSpawn: { x: 406, y: 516, facing: 1 },
    spawnsFrom: {
      parlor: { x: 942, y: 504, facing: -1 },
    },
    hotspots: [
      {
        id: 'driftwood_crate',
        name: 'Driftwood Crate',
        rect: { x: 108, y: 422, w: 128, h: 98 },
        walkTo: { x: 248, y: 508 },
        glint: { x: 172, y: 462 },
        verb: (state) => (state.flags.crateOpened ? 'Inspect' : 'Inspect'),
      },
      {
        id: 'mooring_bell',
        name: 'Rusted Mooring Bell',
        rect: { x: 264, y: 242, w: 116, h: 166 },
        walkTo: { x: 332, y: 492 },
        glint: { x: 322, y: 306 },
        verb: (state) => (state.flags.pierBellRepaired ? 'Ring' : 'Inspect'),
      },
      {
        id: 'tide_ledger',
        name: 'Salt-Crusted Tide Ledger',
        rect: { x: 504, y: 368, w: 114, h: 126 },
        walkTo: { x: 468, y: 506 },
        glint: { x: 560, y: 412 },
        verb: () => 'Inspect',
      },
      {
        id: 'old_halvor',
        name: 'Old Halvor the Keeper',
        rect: { x: 676, y: 328, w: 140, h: 180 },
        walkTo: { x: 632, y: 510 },
        glint: { x: 744, y: 368 },
        verb: () => 'Talk to',
      },
      {
        id: 'bellhouse_door',
        name: 'Bellhouse Parlor Door',
        rect: { x: 960, y: 204, w: 152, h: 282 },
        walkTo: { x: 964, y: 498 },
        glint: { x: 1036, y: 340 },
        isExit: true,
        targetRoom: 'parlor',
        verb: () => 'Enter',
      },
    ],
  },

  parlor: {
    id: 'parlor',
    numeral: 'II',
    name: 'Bellhouse Parlor',
    surface: 'wood',
    walkBounds: { minX: 168, maxX: 1110, minY: 462, maxY: 564 },
    scaleRange: { minY: 462, maxY: 564, minScale: 0.86, maxScale: 1.06 },
    defaultSpawn: { x: 224, y: 508, facing: 1 },
    spawnsFrom: {
      pier: { x: 212, y: 506, facing: 1 },
      belfry: { x: 986, y: 494, facing: -1 },
      vault: { x: 496, y: 526, facing: 1 },
    },
    hotspots: [
      {
        id: 'parlor_door_pier',
        name: 'Low-Tide Pier',
        rect: { x: 54, y: 218, w: 126, h: 262 },
        walkTo: { x: 184, y: 506 },
        glint: { x: 118, y: 344 },
        isExit: true,
        targetRoom: 'pier',
        verb: () => 'Exit to',
      },
      {
        id: 'hearth_kettle',
        name: 'Steaming Hearth Kettle',
        rect: { x: 238, y: 254, w: 174, h: 222 },
        walkTo: { x: 356, y: 496 },
        glint: { x: 326, y: 368 },
        verb: () => 'Inspect',
      },
      {
        id: 'tide_clock',
        name: 'Pendulum Tide-Clock',
        rect: { x: 486, y: 126, w: 146, h: 336 },
        walkTo: { x: 556, y: 486 },
        glint: { x: 558, y: 238 },
        verb: () => 'Inspect',
      },
      {
        id: 'workbench',
        name: 'Bell-Founder\'s Workbench',
        rect: { x: 684, y: 308, w: 204, h: 162 },
        walkTo: { x: 764, y: 496 },
        glint: { x: 786, y: 364 },
        verb: (state) => (state.flags.pinchersTaken ? 'Inspect' : 'Take tools'),
      },
      {
        id: 'cellar_hatch',
        name: 'Brass Tide-Vault Hatch',
        rect: { x: 522, y: 490, w: 228, h: 82 },
        walkTo: { x: 500, y: 526 },
        glint: { x: 636, y: 530 },
        isExit: (state) => state.flags.vaultUnlocked,
        targetRoom: 'vault',
        verb: (state) => (state.flags.vaultUnlocked ? 'Descend to' : 'Unlock'),
      },
      {
        id: 'belfry_stairs',
        name: 'Lantern Belfry Stairs',
        rect: { x: 964, y: 112, w: 206, h: 368 },
        walkTo: { x: 1018, y: 490 },
        glint: { x: 1054, y: 274 },
        isExit: true,
        targetRoom: 'belfry',
        verb: () => 'Climb to',
      },
    ],
  },

  belfry: {
    id: 'belfry',
    numeral: 'III',
    name: 'Lantern Belfry',
    surface: 'stone',
    walkBounds: { minX: 176, maxX: 1096, minY: 468, maxY: 560 },
    scaleRange: { minY: 468, maxY: 560, minScale: 0.88, maxScale: 1.04 },
    defaultSpawn: { x: 256, y: 508, facing: 1 },
    spawnsFrom: {
      parlor: { x: 244, y: 506, facing: 1 },
    },
    hotspots: [
      {
        id: 'belfry_stairs_down',
        name: 'Bellhouse Parlor Stairs',
        rect: { x: 80, y: 314, w: 160, h: 218 },
        walkTo: { x: 212, y: 504 },
        glint: { x: 160, y: 416 },
        isExit: true,
        targetRoom: 'parlor',
        verb: () => 'Descend to',
      },
      {
        id: 'salt_bells',
        name: 'Three Suspended Salt Bells',
        rect: { x: 278, y: 136, w: 258, h: 208 },
        walkTo: { x: 408, y: 494 },
        glint: { x: 408, y: 224 },
        verb: (state) => (state.flags.bellsSolved ? 'Ring' : 'Play'),
      },
      {
        id: 'fresnel_drum',
        name: 'Fresnel Lantern Drum',
        rect: { x: 560, y: 100, w: 262, h: 346 },
        walkTo: { x: 646, y: 500 },
        glint: { x: 690, y: 246 },
        verb: (state) => (state.flags.beaconLit ? 'Admire' : 'Inspect'),
      },
      {
        id: 'lookout_spyglass',
        name: 'Storm-Bay Spyglass',
        rect: { x: 936, y: 252, w: 148, h: 218 },
        walkTo: { x: 942, y: 502 },
        glint: { x: 1012, y: 318 },
        verb: () => 'Look through',
      },
    ],
  },

  vault: {
    id: 'vault',
    numeral: 'IV',
    name: 'Sunken Tide Vault',
    surface: 'water',
    walkBounds: { minX: 168, maxX: 1098, minY: 458, maxY: 560 },
    scaleRange: { minY: 458, maxY: 560, minScale: 0.86, maxScale: 1.04 },
    defaultSpawn: { x: 246, y: 498, facing: 1 },
    spawnsFrom: {
      parlor: { x: 236, y: 496, facing: 1 },
    },
    hotspots: [
      {
        id: 'vault_ladder',
        name: 'Parlor Cellar Ladder',
        rect: { x: 92, y: 108, w: 130, h: 382 },
        walkTo: { x: 214, y: 492 },
        glint: { x: 158, y: 282 },
        isExit: true,
        targetRoom: 'parlor',
        verb: () => 'Climb to',
      },
      {
        id: 'barnacle_mural',
        name: 'Barnacle-Carved Mural',
        rect: { x: 264, y: 160, w: 238, h: 232 },
        walkTo: { x: 386, y: 486 },
        glint: { x: 384, y: 274 },
        verb: () => 'Inspect',
      },
      {
        id: 'reliquary_pedestal',
        name: 'Reliquary Arch & Pedestal',
        rect: { x: 558, y: 240, w: 200, h: 236 },
        walkTo: { x: 616, y: 512 },
        glint: { x: 658, y: 316 },
        verb: (state) => {
          if (state.flags.prismTaken) return 'Inspect';
          return state.flags.vaultDrained ? 'Take Prism' : 'Inspect';
        },
      },
      {
        id: 'sluice_wheel',
        name: 'Brass Sluice Wheel',
        rect: { x: 920, y: 252, w: 166, h: 218 },
        walkTo: { x: 910, y: 498 },
        glint: { x: 1004, y: 356 },
        verb: (state) => (state.flags.vaultDrained ? 'Inspect' : 'Turn'),
      },
    ],
  },
};

export const ROOM_ORDER = ['pier', 'parlor', 'belfry', 'vault'];

export function getRoom(roomId) {
  return ROOMS[roomId] ?? ROOMS.pier;
}

export function isRoomUnlocked(state, roomId) {
  if (roomId === 'vault') return state.flags.vaultUnlocked;
  return true;
}

export function hitTestHotspot(state, x, y) {
  const room = getRoom(state.room);
  for (let i = room.hotspots.length - 1; i >= 0; i--) {
    const h = room.hotspots[i];
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return h;
    }
  }
  return null;
}

export function getCharacterScale(roomId, y) {
  const { minY, maxY, minScale, maxScale } = getRoom(roomId).scaleRange;
  const t = Math.max(0, Math.min(1, (y - minY) / Math.max(1, maxY - minY)));
  return minScale + (maxScale - minScale) * t;
}
