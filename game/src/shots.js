// Screenshot scenes: each one plays the real game forward from a fresh puzzle for
// a fixed number of steps, so the frame is what a short session really looks like
// and the same seed always gives the same frame.
//   start  — just after Begin, one star already home, the night still bright
//   dim    — six stars home, the scene dimmed and quieted
//   breath — the closing breathing cue, mid-breath, the room at its darkest
import { CONFIG } from './config.js';
import { createPuzzle, stepPuzzle, settleCount, progress } from './puzzle.js';
import { createBreath, startBreath, breathState, breathLengthSeconds } from './breath.js';

const STEP = 1 / 60;
/** The ring is turned by a slow, steady autopilot: a real player turning gently. */
const AUTO_TURN = 0.22;

/**
 * Stage the named scene on a fresh world and return what the frame needs:
 * the puzzle, the phase to draw, the breath state, and the session time.
 */
export function stageShot(name, seed) {
  const puzzle = createPuzzle(seed);
  const breath = createBreath();
  if (name === 'breath') {
    settleCount(puzzle, CONFIG.petals);
    startBreath(breath, 0);
    // Midway through the second breath, breathing in.
    const at = breathLengthSeconds() + CONFIG.breathInSeconds * 0.55;
    return {
      puzzle,
      phase: 'breath',
      breath: breathState(breath, at),
      timeSeconds: at,
      dissolve: 1,
    };
  }
  if (name === 'dim') {
    // Turn the ring until six stars have settled, the way a player would.
    let turned = 0;
    while (progress(puzzle) < 6 / CONFIG.petals && turned < 2400) {
      stepPuzzle(puzzle, AUTO_TURN * STEP, STEP);
      turned += 1;
    }
    settleCount(puzzle, 6);
    return {
      puzzle,
      phase: 'play',
      breath: breathState(breath, 0),
      timeSeconds: turned * STEP,
      dissolve: 0,
    };
  }
  // start: a few slow turns, one star home.
  let turned = 0;
  while (progress(puzzle) < 1 / CONFIG.petals && turned < 2400) {
    stepPuzzle(puzzle, AUTO_TURN * STEP, STEP);
    turned += 1;
  }
  settleCount(puzzle, 1);
  return {
    puzzle,
    phase: 'play',
    breath: breathState(breath, 0),
    timeSeconds: turned * STEP,
    dissolve: 0,
  };
}
