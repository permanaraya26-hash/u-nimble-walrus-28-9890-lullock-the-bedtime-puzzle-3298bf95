// Sound, made on the spot with Web Audio: a soft two-note pad that hums under the
// night, and a single bell chime when a star settles. No audio files, no network.
// The pad quiets as the session dims; it never stops, and it never gets louder.
// Sound starts only after the player presses Begin (browsers require a gesture).
import { padGain } from './dim.js';

let ctx = null;
let padLevel = null;
let padOscillators = [];

/** Create the audio graph on the player's first gesture. Safe to call twice. */
export function startSound() {
  if (ctx !== null) {
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioContext();
  } catch {
    return false;
  }
  padLevel = ctx.createGain();
  padLevel.gain.value = 0;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.connect(padLevel);
  padLevel.connect(ctx.destination);
  // Two low voices a fifth apart, barely moving: a hum, not a tune.
  const voices = [
    { freq: 110.0, type: 'sine', gain: 0.5 },
    { freq: 164.81, type: 'sine', gain: 0.28 },
    { freq: 220.0, type: 'triangle', gain: 0.12 },
  ];
  for (const voice of voices) {
    const osc = ctx.createOscillator();
    osc.type = voice.type;
    osc.frequency.value = voice.freq;
    const voiceGain = ctx.createGain();
    voiceGain.gain.value = voice.gain;
    // A slow swell in and out, so the pad breathes almost imperceptibly.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05 + Math.random() * 0.03;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = voice.gain * 0.3;
    lfo.connect(lfoGain);
    lfoGain.connect(voiceGain.gain);
    osc.connect(voiceGain);
    voiceGain.connect(filter);
    osc.start();
    lfo.start();
    padOscillators.push(osc, lfo);
  }
  return true;
}

/** Follow the session's progress: the pad fades down gently, never in a step. */
export function setPadForProgress(progressValue) {
  if (ctx === null || padLevel === null) return;
  const target = padGain(progressValue);
  padLevel.gain.setTargetAtTime(target, ctx.currentTime, 1.5);
}

/** One soft bell for a star settling: a sine that rings and fades on its own. */
export function chime() {
  if (ctx === null) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 523.25;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 2.4);
  // A faint fifth above, for warmth.
  const fifth = ctx.createOscillator();
  fifth.type = 'sine';
  fifth.frequency.value = 783.99;
  const fifthGain = ctx.createGain();
  fifthGain.gain.setValueAtTime(0.0001, now);
  fifthGain.gain.exponentialRampToValueAtTime(0.05, now + 0.03);
  fifthGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
  fifth.connect(fifthGain);
  fifthGain.connect(ctx.destination);
  fifth.start(now);
  fifth.stop(now + 1.8);
}

/** Silence the pad when the session ends and the player leaves. */
export function stopSound() {
  if (ctx === null) return;
  for (const osc of padOscillators) {
    try {
      osc.stop();
    } catch {
      // Already stopped.
    }
  }
  padOscillators = [];
  ctx.close();
  ctx = null;
  padLevel = null;
}
