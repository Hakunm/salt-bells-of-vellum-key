// Responsive character locomotion, walk-box clamping, instant-interrupt pathing,
// and arrival-triggered hotspot callbacks.

import { getRoom } from './rooms.js';

const WALK_SPEED = 315; // Snappy pace that never leaves the player waiting
const ARRIVAL_EPSILON = 8;

export function clampToWalkBox(roomId, x, y) {
  const b = getRoom(roomId).walkBounds;
  return {
    x: Math.max(b.minX, Math.min(b.maxX, x)),
    y: Math.max(b.minY, Math.min(b.maxY, y)),
  };
}

export function commandWalk(state, destX, destY, onArrive = null) {
  const clamped = clampToWalkBox(state.room, destX, destY);
  const p = state.player;
  const dx = clamped.x - p.x;
  const dy = clamped.y - p.y;
  const dist = Math.hypot(dx, dy);

  if (Math.abs(dx) > 4) {
    p.facing = dx >= 0 ? 1 : -1;
  }

  if (dist <= ARRIVAL_EPSILON) {
    p.walking = false;
    p.targetX = clamped.x;
    p.targetY = clamped.y;
    p.pendingAction = null;
    if (onArrive) onArrive();
    return;
  }

  p.targetX = clamped.x;
  p.targetY = clamped.y;
  p.walking = true;
  p.pendingAction = onArrive;
}

export function triggerReachGesture(state, targetX) {
  const p = state.player;
  if (typeof targetX === 'number' && Math.abs(targetX - p.x) > 8) {
    p.facing = targetX >= p.x ? 1 : -1;
  }
  p.reachTimer = 0.42;
}

export function enterRoomImmediately(state, targetRoom, audio) {
  const prev = state.room;
  state.previousRoom = prev;
  state.room = targetRoom;
  const room = getRoom(targetRoom);
  const spawn = room.spawnsFrom[prev] ?? room.defaultSpawn;
  state.player.x = spawn.x;
  state.player.y = spawn.y;
  state.player.targetX = spawn.x;
  state.player.targetY = spawn.y;
  state.player.facing = spawn.facing;
  state.player.walking = false;
  state.player.pendingAction = null;
  state.dialogue = null;
  state.dialogueChoices = null;
  state.activePuzzle = null;
  if (audio) audio.setRoomTone(targetRoom);
}

export function beginRoomTransition(state, targetRoom, audio) {
  if (state.room === targetRoom) return;
  state.pendingRoom = targetRoom;
  state.transitionAlpha = Math.max(state.transitionAlpha, 0.02);
  if (audio) audio.playClick(340);
}

export function updateWalker(state, dt, audio) {
  const p = state.player;

  if (p.reachTimer > 0) {
    p.reachTimer = Math.max(0, p.reachTimer - dt);
  }

  // Smooth rapid cross-fade room transition (<0.28s total so pacing stays crisp)
  if (state.pendingRoom) {
    state.transitionAlpha += dt * 4.8;
    if (state.transitionAlpha >= 1) {
      const next = state.pendingRoom;
      state.pendingRoom = null;
      enterRoomImmediately(state, next, audio);
      state.transitionAlpha = 1;
    }
    return;
  } else if (state.transitionAlpha > 0) {
    state.transitionAlpha = Math.max(0, state.transitionAlpha - dt * 4.5);
  }

  if (!p.walking) return;

  const dx = p.targetX - p.x;
  const dy = p.targetY - p.y;
  const dist = Math.hypot(dx, dy);

  if (dist <= ARRIVAL_EPSILON) {
    p.x = p.targetX;
    p.y = p.targetY;
    p.walking = false;
    const action = p.pendingAction;
    p.pendingAction = null;
    if (action) action();
    return;
  }

  const step = Math.min(dist, WALK_SPEED * dt);
  p.x += (dx / dist) * step;
  p.y += (dy / dist) * step;
  if (Math.abs(dx) > 2) p.facing = dx >= 0 ? 1 : -1;

  const prevCycle = Math.floor(p.walkPhase / Math.PI);
  p.walkPhase += dt * 11.2;
  const nextCycle = Math.floor(p.walkPhase / Math.PI);
  if (nextCycle !== prevCycle && audio) {
    audio.playStep(getRoom(state.room).surface);
  }
}
