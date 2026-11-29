// The puzzle: one ring of night-petals around the moon.
// The player turns the ring slowly; a petal settles when its star drifts onto its
// faint guide mark. There is no score, no timer and no wrong move — a petal simply
// waits until it is home.
import { CONFIG } from './config.js';

const TAU = Math.PI * 2;
const STEP = (TAU / CONFIG.petals);

/**
 * A fresh puzzle: the ring starts turned a little off, so the first turn matters.
 * Each petal has its own home angle — a shuffled slot plus a small fixed offset —
 * so the stars settle one by one as the ring turns slowly through a full circle,
 * never all at once.
 */
export function createPuzzle(seed = 7) {
  const order = [0, 1, 2, 3, 4, 5, 6, 7];
  let s = seed >>> 0;
  const rand = () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const petals = [];
  for (let i = 0; i < CONFIG.petals; i += 1) {
    // A small fixed offset per petal, so the guide marks sit at eight distinct
    // angles around the star circle rather than on a rigid grid.
    const offset = (((i * 13) % 17) - 8) * (Math.PI / 180);
    petals.push({ index: i, home: order[i] * STEP + offset, settled: false, glow: 0 });
  }
  return {
    angle: STEP * 0.4,
    velocity: 0,
    petals,
    settledCount: 0,
    complete: false,
  };
}

/** Smallest signed distance between two angles, in radians. */
function angleDistance(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

/**
 * Turn the ring by `delta` radians this frame (already capped by the caller),
 * then settle any petal that has drifted onto its guide mark.
 * Returns the petals that settled on this step, so the caller can chime them.
 */
export function stepPuzzle(puzzle, delta, dt) {
  puzzle.angle = (puzzle.angle + delta) % TAU;
  // The ring's motion eases out on its own; the caller feeds velocity, we damp it.
  puzzle.velocity *= Math.exp(-CONFIG.dragDamping * dt);
  const settledNow = [];
  const tolerance = (CONFIG.settleDegrees * Math.PI) / 180;
  for (const petal of puzzle.petals) {
    if (petal.settled) continue;
    // Petal i's star sits at ring angle + i steps; it is home when that angle
    // meets its own guide mark.
    const here = puzzle.angle + petal.index * STEP;
    if (Math.abs(angleDistance(here, petal.home)) <= tolerance) {
      petal.settled = true;
      puzzle.settledCount += 1;
      settledNow.push(petal);
    }
  }
  if (puzzle.settledCount === CONFIG.petals) puzzle.complete = true;
  return settledNow;
}

/** How far through the session we are: 0 at the first turn, 1 when all stars are home. */
export function progress(puzzle) {
  return puzzle.settledCount / CONFIG.petals;
}

/** For a screenshot: settle exactly `count` petals, spread around the ring. */
export function settleCount(puzzle, count) {
  const order = [0, 3, 5, 1, 6, 2, 7, 4];
  for (let i = 0; i < count && i < order.length; i += 1) {
    const petal = puzzle.petals[order[i]];
    if (!petal.settled) {
      petal.settled = true;
      petal.glow = 1;
      puzzle.settledCount += 1;
    }
  }
  if (puzzle.settledCount === CONFIG.petals) puzzle.complete = true;
}
