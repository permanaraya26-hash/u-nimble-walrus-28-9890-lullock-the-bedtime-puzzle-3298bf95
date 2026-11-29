// The closing breathing cue: one soft circle, slow breaths in and out.
// Four breaths, each unhurried, then a quiet goodnight. No counting, no score.
import { CONFIG } from './config.js';

export function createBreath() {
  return {
    startedAt: null, // seconds on the session clock, set when the cue begins
    breathsDone: 0,
    finished: false,
  };
}

/** Begin the cue at session time `nowSeconds`. */
export function startBreath(breath, nowSeconds) {
  breath.startedAt = nowSeconds;
}

/** Seconds one full breath takes. */
export function breathLengthSeconds() {
  return CONFIG.breathInSeconds + CONFIG.breathOutSeconds;
}

/**
 * The cue's state at session time `nowSeconds`:
 * phase 'in' | 'out' | 'done', phaseProgress 0..1 within the phase,
 * breathNumber 1-based, and the circle's radius 0..1 (small at rest, full at a full breath).
 */
export function breathState(breath, nowSeconds) {
  if (breath.startedAt === null) {
    return { phase: 'in', phaseProgress: 0, breathNumber: 1, radius: 0, done: false };
  }
  const elapsed = nowSeconds - breath.startedAt;
  const full = breathLengthSeconds();
  const total = full * CONFIG.breaths;
  if (elapsed >= total) {
    return { phase: 'done', phaseProgress: 1, breathNumber: CONFIG.breaths, radius: 0, done: true };
  }
  const breathIndex = Math.floor(elapsed / full);
  const inPhase = elapsed - breathIndex * full;
  if (inPhase < CONFIG.breathInSeconds) {
    const p = inPhase / CONFIG.breathInSeconds;
    return {
      phase: 'in',
      phaseProgress: p,
      breathNumber: breathIndex + 1,
      radius: 0.25 + 0.75 * easeBreath(p),
      done: false,
    };
  }
  const p = (inPhase - CONFIG.breathInSeconds) / CONFIG.breathOutSeconds;
  return {
    phase: 'out',
    phaseProgress: p,
    breathNumber: breathIndex + 1,
    radius: 1 - 0.75 * easeBreath(p),
    done: false,
  };
}

/** A breath's ease: slow at both ends, like a real breath. */
function easeBreath(t) {
  return t * t * (3 - 2 * t);
}

/** The words the cue shows at this moment. */
export function breathWords(state) {
  if (state.done) return 'Goodnight — the moon will keep watch.';
  return state.phase === 'in' ? 'breathe in…' : 'breathe out…';
}
