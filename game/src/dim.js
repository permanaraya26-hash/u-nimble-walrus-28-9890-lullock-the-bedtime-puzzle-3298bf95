// Dimming and quieting: both follow the same slow curve, the session's progress,
// so the light and the sound fall together and never jump.
import { CONFIG } from './config.js';

/** Smoothstep: a curve with no sudden start and no sudden stop. */
export function smoothstep(t) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

/** How dark the night overlay is at this progress (0 = bright opening, 1 = fully dimmed). */
export function dimAmount(progressValue) {
  const p = smoothstep(progressValue);
  return CONFIG.dimStart + (CONFIG.dimEnd - CONFIG.dimStart) * p;
}

/** The ambient pad's gain at this progress: it quiets as the room darkens. */
export function padGain(progressValue) {
  const p = smoothstep(progressValue);
  return CONFIG.volumeStart + (CONFIG.volumeEnd - CONFIG.volumeStart) * p;
}

/** How many of the sky's stars are still showing at this progress. */
export function starVisibility(progressValue) {
  return 1 - 0.7 * smoothstep(progressValue);
}
