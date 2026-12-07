// Main game bootstrap, responsive DPR canvas scaling, fixed-step update loop,
// and deterministic ?shot= hook for The Salt Bells of Vellum Key.

import { CANVAS_HEIGHT, CANVAS_WIDTH, createInitialState } from './state.js';
import { HarborAudio } from './audio.js';
import { attachInput } from './input.js';
import { updateWalker } from './walker.js';
import { updatePuzzles } from './puzzles.js';
import { stageGameplayShot } from './shots.js';
import { renderScene } from './renderer.js';
import { renderHud } from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 7;
const shotName = params.get('shot');

const audio = new HarborAudio();
const state = createInitialState(seed);

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const aspect = CANVAS_WIDTH / CANVAS_HEIGHT;
  let cssW = window.innerWidth;
  let cssH = cssW / aspect;
  if (cssH > window.innerHeight) { cssH = window.innerHeight; cssW = cssH * aspect; }
  canvas.style.width = `${Math.floor(cssW)}px`;
  canvas.style.height = `${Math.floor(cssH)}px`;
  canvas.width = Math.round(CANVAS_WIDTH * dpr);
  canvas.height = Math.round(CANVAS_HEIGHT * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function updateState(dt) {
  state.time += dt;
  if (state.halvorTalkTimer > 0) state.halvorTalkTimer = Math.max(0, state.halvorTalkTimer - dt);
  if (state.flags.vaultDrained && state.flags.vaultDrainLevel > 0) {
    state.flags.vaultDrainLevel = Math.max(0, state.flags.vaultDrainLevel - dt * 0.55);
  }
  if (state.flags.beaconLit && state.flags.beaconWarmup < 1) {
    state.flags.beaconWarmup = Math.min(1, state.flags.beaconWarmup + dt * 0.65);
  }
  if (state.dialogue && state.dialogue.visibleChars < state.dialogue.fullText.length) {
    state.dialogue.visibleChars = Math.min(state.dialogue.fullText.length, state.dialogue.visibleChars + dt * 98);
  }
  updateWalker(state, dt, audio);
  updatePuzzles(state, dt);
}

function drawFrame() {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  renderScene(ctx, state);
  renderHud(ctx, state);
}

function resetGame() {
  Object.assign(state, createInitialState(seed));
  state.mode = 'play';
  audio.setRoomTone('pier');
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
window.__VELLUM_KEY__ = { getState: () => state, renderOnce: drawFrame };

if (shotName) {
  stageGameplayShot(shotName, state);
  drawFrame();
} else {
  attachInput(canvas, state, audio, resetGame);
  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    updateState(dt);
    drawFrame();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
