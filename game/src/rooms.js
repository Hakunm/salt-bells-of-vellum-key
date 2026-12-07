// Room layouts, walk-boxes, depth scaling, and interactive hotspots for all
// four interconnected chambers of Vellum Key.

const spot = (id, name, [x, y, w, h], [wx, wy], [gx, gy], opts = {}) => ({
  id,
  name,
  rect: { x, y, w, h },
  walkTo: { x: wx, y: wy },
  glint: { x: gx, y: gy },
  verb: () => 'Inspect',
  icon: 'eye',
  ...opts,
});

export const ROOMS = {
  pier: {
    id: 'pier',
    numeral: 'I',
    name: 'Low-Tide Pier',
    surface: 'stone',
    walkBounds: { minX: 158, maxX: 1086, minY: 448, maxY: 540 },
    scaleRange: { minY: 448, maxY: 540, minScale: 0.88, maxScale: 1.04 },
    defaultSpawn: { x: 408, y: 476, facing: 1 },
    spawnsFrom: { parlor: { x: 938, y: 474, facing: -1 } },
    hotspots: [
      spot('driftwood_crate', 'Driftwood Crate', [108, 392, 128, 92], [248, 478], [174, 432]),
      spot('mooring_bell', 'Rusted Mooring Bell', [262, 214, 120, 162], [332, 468], [322, 280], {
        verb: (s) => (s.flags.pierBellRepaired ? 'Ring' : 'Inspect'),
        icon: (s) => (s.flags.pierBellRepaired ? 'hand' : 'eye'),
      }),
      spot('tide_ledger', 'Salt-Crusted Tide Ledger', [504, 344, 112, 120], [466, 476], [560, 386]),
      spot('old_halvor', 'Old Halvor the Keeper', [676, 304, 140, 170], [632, 476], [744, 342], {
        verb: () => 'Talk to',
        icon: 'talk',
      }),
      spot('bellhouse_door', 'Bellhouse Parlor Door', [960, 186, 152, 274], [956, 472], [1036, 318], {
        isExit: true,
        targetRoom: 'parlor',
        verb: () => 'Enter',
        icon: 'exit',
      }),
    ],
  },

  parlor: {
    id: 'parlor',
    numeral: 'II',
    name: 'Bellhouse Parlor',
    surface: 'wood',
    walkBounds: { minX: 168, maxX: 1106, minY: 446, maxY: 544 },
    scaleRange: { minY: 446, maxY: 544, minScale: 0.87, maxScale: 1.04 },
    defaultSpawn: { x: 222, y: 482, facing: 1 },
    spawnsFrom: {
      pier: { x: 212, y: 482, facing: 1 },
      belfry: { x: 982, y: 476, facing: -1 },
      vault: { x: 514, y: 492, facing: 1 },
    },
    hotspots: [
      spot('parlor_door_pier', 'Low-Tide Pier', [54, 204, 124, 252], [186, 482], [116, 330], {
        isExit: true,
        targetRoom: 'pier',
        verb: () => 'Exit to',
        icon: 'exit',
      }),
      spot('hearth_kettle', 'Steaming Hearth Kettle', [236, 244, 176, 210], [356, 476], [326, 354]),
      spot('tide_clock', 'Pendulum Tide-Clock', [486, 112, 140, 334], [556, 468], [556, 224]),
      spot('workbench', "Bell-Founder's Workbench", [684, 294, 206, 158], [766, 476], [786, 348], {
        verb: (s) => (s.flags.pinchersTaken ? 'Inspect' : 'Take tools'),
        icon: (s) => (s.flags.pinchersTaken ? 'eye' : 'hand'),
      }),
      spot('cellar_hatch', 'Brass Tide-Vault Hatch', [540, 444, 204, 52], [512, 492], [642, 468], {
        isExit: (s) => s.flags.vaultUnlocked,
        targetRoom: 'vault',
        verb: (s) => (s.flags.vaultUnlocked ? 'Descend to' : 'Unlock'),
        icon: (s) => (s.flags.vaultUnlocked ? 'exit' : 'hand'),
      }),
      spot('belfry_stairs', 'Lantern Belfry Stairs', [964, 102, 208, 354], [1014, 474], [1054, 262], {
        isExit: true,
        targetRoom: 'belfry',
        verb: () => 'Climb to',
        icon: 'exit',
      }),
    ],
  },

  belfry: {
    id: 'belfry',
    numeral: 'III',
    name: 'Lantern Belfry',
    surface: 'stone',
    walkBounds: { minX: 176, maxX: 1096, minY: 454, maxY: 546 },
    scaleRange: { minY: 454, maxY: 546, minScale: 0.88, maxScale: 1.04 },
    defaultSpawn: { x: 256, y: 490, facing: 1 },
    spawnsFrom: { parlor: { x: 244, y: 490, facing: 1 } },
    hotspots: [
      spot('belfry_stairs_down', 'Bellhouse Parlor Stairs', [82, 304, 158, 158], [212, 488], [160, 392], {
        isExit: true,
        targetRoom: 'parlor',
        verb: () => 'Descend to',
        icon: 'exit',
      }),
      spot('salt_bells', 'Three Suspended Salt Bells', [274, 120, 264, 204], [408, 482], [408, 212], {
        verb: (s) => (s.flags.bellsSolved ? 'Ring' : 'Play'),
        icon: 'hand',
      }),
      spot('fresnel_drum', 'Fresnel Lantern Drum', [562, 92, 260, 354], [646, 486], [690, 238], {
        verb: (s) => (s.flags.beaconLit ? 'Admire' : 'Inspect'),
      }),
      spot('lookout_spyglass', 'Storm-Bay Spyglass', [936, 244, 148, 214], [942, 486], [1012, 308], {
        verb: () => 'Look through',
      }),
    ],
  },

  vault: {
    id: 'vault',
    numeral: 'IV',
    name: 'Sunken Tide Vault',
    surface: 'water',
    walkBounds: { minX: 168, maxX: 1098, minY: 454, maxY: 544 },
    scaleRange: { minY: 454, maxY: 544, minScale: 0.87, maxScale: 1.04 },
    defaultSpawn: { x: 246, y: 484, facing: 1 },
    spawnsFrom: { parlor: { x: 236, y: 484, facing: 1 } },
    hotspots: [
      spot('vault_ladder', 'Parlor Cellar Ladder', [92, 104, 130, 374], [214, 482], [158, 274], {
        isExit: true,
        targetRoom: 'parlor',
        verb: () => 'Climb to',
        icon: 'exit',
      }),
      spot('barnacle_mural', 'Barnacle-Carved Mural', [264, 152, 238, 234], [386, 478], [384, 268]),
      spot('reliquary_pedestal', 'Reliquary Arch & Pedestal', [558, 226, 200, 238], [616, 488], [658, 302], {
        verb: (s) => (s.flags.prismTaken ? 'Inspect' : s.flags.vaultDrained ? 'Take Prism' : 'Inspect'),
        icon: (s) => (!s.flags.prismTaken && s.flags.vaultDrained ? 'hand' : 'eye'),
      }),
      spot('sluice_wheel', 'Brass Sluice Wheel', [920, 244, 166, 218], [910, 484], [1004, 348], {
        verb: (s) => (s.flags.vaultDrained ? 'Inspect' : 'Turn'),
        icon: (s) => (s.flags.vaultDrained ? 'eye' : 'hand'),
      }),
    ],
  },
};

export const ROOM_ORDER = ['pier', 'parlor', 'belfry', 'vault'];
export const getRoom = (roomId) => ROOMS[roomId] ?? ROOMS.pier;
export const isRoomUnlocked = (state, roomId) => (roomId === 'vault' ? state.flags.vaultUnlocked : true);

export function hitTestHotspot(state, x, y) {
  const spots = getRoom(state.room).hotspots;
  for (let i = spots.length - 1; i >= 0; i--) {
    const r = spots[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return spots[i];
  }
  return null;
}

export function getCharacterScale(roomId, y) {
  const { minY, maxY, minScale, maxScale } = getRoom(roomId).scaleRange;
  const t = Math.max(0, Math.min(1, (y - minY) / Math.max(1, maxY - minY)));
  return minScale + (maxScale - minScale) * t;
}
