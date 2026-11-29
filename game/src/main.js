// Lullock: wiring, input and the animation loop.
// The session has four phases: title, play, dissolve, breath.
// Nothing here hurries: the ring turns slowly, the light falls slowly, the sound
// quiets slowly, and the session ends on slow breaths.
import { CONFIG } from './config.js';
import { createPuzzle, stepPuzzle, progress } from './puzzle.js';
import { createBreath, startBreath, breathState } from './breath.js';
import { startSound, setPadForProgress, chime } from './sound.js';
import { makeStars, drawFrame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('night');
const ctx = canvas.getContext('2d');
const beginButton = document.getElementById('begin');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '7');
const shot = params.get('shot');

const stars = makeStars(seed, 130);
let puzzle = createPuzzle(seed);
let breath = createBreath();
let phase = 'title';
let timeSeconds = 0;
let lastFrame = null;
let dissolve = 0;
let dissolveStartedAt = 0;
let dragging = false;
let lastPointerAngle = 0;
let keysHeld = new Set();

/** The angle of a pointer around the moon, for dragging the ring. */
function pointerAngle(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * CONFIG.width - CONFIG.width / 2;
  const y = ((event.clientY - rect.top) / rect.height) * CONFIG.height - (CONFIG.height / 2 + 10);
  return Math.atan2(y, x);
}

function beginSession() {
  if (phase !== 'title') return;
  startSound();
  setPadForProgress(0);
  phase = 'play';
  beginButton.classList.add('hidden');
}

beginButton.addEventListener('click', beginSession);

canvas.addEventListener('pointerdown', (event) => {
  if (phase === 'breath' && breathState(breath, timeSeconds).done) {
    // The goodnight is over: quietly begin again.
    puzzle = createPuzzle(seed);
    breath = createBreath();
    phase = 'play';
    return;
  }
  if (phase !== 'play') return;
  dragging = true;
  lastPointerAngle = pointerAngle(event);
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', (event) => {
  if (!dragging || phase !== 'play') return;
  const angle = pointerAngle(event);
  let delta = angle - lastPointerAngle;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  lastPointerAngle = angle;
  // A drag turns the ring, but never fast: the delta is capped per frame.
  const capped = Math.max(-0.02, Math.min(0.02, delta));
  puzzle.velocity = capped / (1 / 60);
});

canvas.addEventListener('pointerup', () => {
  dragging = false;
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && phase === 'title') {
    beginSession();
    return;
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    keysHeld.add(event.key);
    event.preventDefault();
  }
});
window.addEventListener('keyup', (event) => {
  keysHeld.delete(event.key);
});

/** One frame of the session. */
function frame(now) {
  if (lastFrame === null) lastFrame = now;
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  timeSeconds += dt;

  if (phase === 'play') {
    let turn = puzzle.velocity * dt;
    if (keysHeld.has('ArrowLeft')) turn -= CONFIG.keyTurnSpeed * dt;
    if (keysHeld.has('ArrowRight')) turn += CONFIG.keyTurnSpeed * dt;
    // The ring never turns faster than its gentle cap.
    const cap = CONFIG.maxTurnSpeed * dt;
    turn = Math.max(-cap, Math.min(cap, turn));
    const settled = stepPuzzle(puzzle, turn, dt);
    for (const petal of settled) {
      petal.glow = 1;
      chime();
    }
    setPadForProgress(progress(puzzle));
    if (puzzle.complete) {
      phase = 'dissolve';
      dissolveStartedAt = timeSeconds;
    }
  } else if (phase === 'dissolve') {
    dissolve = Math.min(1, (timeSeconds - dissolveStartedAt) / CONFIG.dissolveSeconds);
    if (dissolve >= 1) {
      phase = 'breath';
      startBreath(breath, timeSeconds);
    }
  }

  const breathNow = phase === 'breath' ? breathState(breath, timeSeconds) : breathState(breath, 0);
  drawFrame(ctx, { stars, puzzle, phase, breath: breathNow, timeSeconds, dissolve });
  requestAnimationFrame(frame);
}

if (shot !== null) {
  // A screenshot: stage the real game state and draw one still frame.
  beginButton.classList.add('hidden');
  const staged = stageShot(shot, seed);
  puzzle = staged.puzzle;
  phase = staged.phase;
  drawFrame(ctx, {
    stars,
    puzzle: staged.puzzle,
    phase: staged.phase,
    breath: staged.breath,
    timeSeconds: staged.timeSeconds,
    dissolve: staged.dissolve,
  });
  document.title = `Lullock — ${shot}`;
} else {
  // Fit the canvas to the window, keeping its calm proportions.
  function fit() {
    const scale = Math.min(window.innerWidth / CONFIG.width, window.innerHeight / CONFIG.height);
    canvas.style.width = `${Math.floor(CONFIG.width * scale)}px`;
    canvas.style.height = `${Math.floor(CONFIG.height * scale)}px`;
  }
  window.addEventListener('resize', fit);
  fit();
  requestAnimationFrame(frame);
}
