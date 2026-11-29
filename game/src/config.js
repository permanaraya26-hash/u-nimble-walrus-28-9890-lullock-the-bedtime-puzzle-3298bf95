// Lullock tuning: one slow puzzle, one quiet wind-down.
// Every number here is chosen for slowness: nothing hurries, nothing flashes.
export const CONFIG = {
  width: 1280,
  height: 800,
  // The ring of night-petals.
  petals: 8,
  // Degrees a petal may be off its guide mark and still settle.
  settleDegrees: 7,
  // The ring never turns faster than this (radians per second).
  maxTurnSpeed: 0.35,
  // Arrow keys turn the ring at this speed.
  keyTurnSpeed: 0.28,
  // How quickly the ring's motion eases out after a drag (per second).
  dragDamping: 1.6,
  // Dimming: overlay darkness at no petals settled -> all settled.
  dimStart: 0.0,
  dimEnd: 0.55,
  // The pad's gain at no petals settled -> all settled (it quiets, never stops).
  volumeStart: 0.5,
  volumeEnd: 0.1,
  // Breathing cue: one slow breath, seconds in and out.
  breathInSeconds: 3.5,
  breathOutSeconds: 3.5,
  breaths: 4,
  // Seconds the puzzle takes to dissolve into the breathing cue.
  dissolveSeconds: 2.5,
};
