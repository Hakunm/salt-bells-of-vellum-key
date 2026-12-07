// Responsive character locomotion, walk-box clamping, instant-interrupt pathing,
// ground walk-ripple feedback, and arrival-triggered hotspot callbacks.

import { getRoom } from './rooms.js';

const WALK_SPEED = 335;
const ARRIVAL_EPS = 8;

export function clampToWalkBox(roomId, x, y) {
  const b = getRoom(roomId).walkBounds;
  return { x: Math.max(b.minX, Math.min(b.maxX, x)), y: Math.max(b.minY, Math.min(b.maxY, y)) };
}

export function commandWalk(state, destX, destY, onArrive = null, showRipple = false) {
  const { x, y } = clampToWalkBox(state.room, destX, destY);
  const p = state.player;
  const dx = x - p.x;
  const dist = Math.hypot(dx, y - p.y);

  if (showRipple) state.walkMarker = { x, y, life: 1.0 };
  if (Math.abs(dx) > 4) p.facing = dx >= 0 ? 1 : -1;

  if (dist <= ARRIVAL_EPS) {
    Object.assign(p, { walking: false, targetX: x, targetY: y, pendingAction: null });
    if (onArrive) onArrive();
    return;
  }
  Object.assign(p, { targetX: x, targetY: y, walking: true, pendingAction: onArrive });
}

export function triggerReachGesture(state, targetX) {
  if (typeof targetX === 'number' && Math.abs(targetX - state.player.x) > 8) {
    state.player.facing = targetX >= state.player.x ? 1 : -1;
  }
  state.player.reachTimer = 0.42;
}

export function enterRoomImmediately(state, targetRoom, audio) {
  const prev = state.room;
  state.previousRoom = prev;
  state.room = targetRoom;
  const room = getRoom(targetRoom);
  const sp = room.spawnsFrom[prev] ?? room.defaultSpawn;
  Object.assign(state.player, { x: sp.x, y: sp.y, targetX: sp.x, targetY: sp.y, facing: sp.facing, walking: false, pendingAction: null });
  state.walkMarker = state.dialogue = state.dialogueChoices = state.activePuzzle = null;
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
  if (p.reachTimer > 0) p.reachTimer = Math.max(0, p.reachTimer - dt);
  if (state.walkMarker) {
    state.walkMarker.life -= dt * 2.4;
    if (state.walkMarker.life <= 0) state.walkMarker = null;
  }
  for (let i = state.sparks.length - 1; i >= 0; i--) {
    const sp = state.sparks[i];
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy += 68 * dt;
    sp.life -= dt * 1.45;
    if (sp.life <= 0) state.sparks.splice(i, 1);
  }

  if (state.pendingRoom) {
    state.transitionAlpha += dt * 5.2;
    if (state.transitionAlpha >= 1) {
      const next = state.pendingRoom;
      state.pendingRoom = null;
      enterRoomImmediately(state, next, audio);
      state.transitionAlpha = 1;
    }
    return;
  }
  if (state.transitionAlpha > 0) state.transitionAlpha = Math.max(0, state.transitionAlpha - dt * 4.8);
  if (!p.walking) return;

  const dx = p.targetX - p.x;
  const dy = p.targetY - p.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= ARRIVAL_EPS) {
    const fn = p.pendingAction;
    Object.assign(p, { x: p.targetX, y: p.targetY, walking: false, pendingAction: null });
    if (fn) fn();
    return;
  }
  const step = Math.min(dist, WALK_SPEED * dt);
  p.x += (dx / dist) * step;
  p.y += (dy / dist) * step;
  if (Math.abs(dx) > 2) p.facing = dx >= 0 ? 1 : -1;

  const prev = Math.floor(p.walkPhase / Math.PI);
  p.walkPhase += dt * 11.4;
  if (Math.floor(p.walkPhase / Math.PI) !== prev && audio) audio.playStep(getRoom(state.room).surface);
}
