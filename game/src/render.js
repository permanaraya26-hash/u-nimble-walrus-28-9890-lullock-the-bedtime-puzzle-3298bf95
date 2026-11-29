// Drawing: one quiet night sky, a moon dial, and the breathing circle.
// Everything is drawn on a canvas with soft shapes and a low-contrast palette that
// stays readable as the scene darkens. No images, no fonts from the network.
import { CONFIG } from './config.js';
import { mulberry32 } from './random.js';
import { dimAmount, starVisibility } from './dim.js';
import { breathWords } from './breath.js';

const TAU = Math.PI * 2;
const CENTER_X = CONFIG.width / 2;
const CENTER_Y = CONFIG.height / 2 + 10;
const MOON_RADIUS = 148;
const RING_RADIUS = 268;
const PETAL_ARC = (TAU / CONFIG.petals) * 0.82;

// The night sky's stars, laid out once from a seed so every visit matches.
export function makeStars(seed, count) {
  const rand = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: rand() * CONFIG.width,
      y: rand() * (CONFIG.height - 120),
      r: 0.6 + rand() * 1.6,
      twinkle: rand() * TAU,
      // A few stars are warm, most are cool white.
      warm: rand() < 0.2,
    });
  }
  return stars;
}

/** A small four-point star, the shape every settled petal carries. */
function drawStar(ctx, x, y, radius, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#f4e8c0';
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.38;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The sky: a deep gradient, stars that thin as the night deepens, a soft horizon. */
function drawSky(ctx, stars, progressValue, timeSeconds) {
  const sky = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  sky.addColorStop(0, '#1a2342');
  sky.addColorStop(0.6, '#232c52');
  sky.addColorStop(1, '#30325c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  const visible = starVisibility(progressValue);
  const shown = Math.floor(stars.length * visible);
  for (let i = 0; i < shown; i += 1) {
    const star = stars[i];
    const shimmer = 0.55 + 0.45 * Math.sin(timeSeconds * 0.4 + star.twinkle);
    ctx.globalAlpha = 0.75 * shimmer;
    ctx.fillStyle = star.warm ? '#e8d9a8' : '#dfe6ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // A low, still horizon: hills the night rests on.
  ctx.fillStyle = '#12172c';
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.height);
  ctx.lineTo(0, CONFIG.height - 70);
  ctx.quadraticCurveTo(320, CONFIG.height - 130, 640, CONFIG.height - 84);
  ctx.quadraticCurveTo(960, CONFIG.height - 44, CONFIG.width, CONFIG.height - 96);
  ctx.lineTo(CONFIG.width, CONFIG.height);
  ctx.closePath();
  ctx.fill();
}

/** The moon: a pale disc with a slow, breathing glow. */
function drawMoon(ctx, timeSeconds) {
  const glow = 0.5 + 0.1 * Math.sin(timeSeconds * 0.25);
  const halo = ctx.createRadialGradient(CENTER_X, CENTER_Y, MOON_RADIUS * 0.6, CENTER_X, CENTER_Y, MOON_RADIUS * 2.1);
  halo.addColorStop(0, `rgba(244, 232, 192, ${0.16 * glow})`);
  halo.addColorStop(1, 'rgba(244, 232, 192, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  const face = ctx.createRadialGradient(
    CENTER_X - 40, CENTER_Y - 48, 20,
    CENTER_X, CENTER_Y, MOON_RADIUS,
  );
  face.addColorStop(0, '#f7efcf');
  face.addColorStop(1, '#e3d5a4');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, MOON_RADIUS, 0, TAU);
  ctx.fill();

  // The moon's quiet craters, faint and soft.
  ctx.fillStyle = 'rgba(190, 175, 130, 0.35)';
  for (const [dx, dy, r] of [[-52, -30, 18], [38, 22, 24], [-8, 62, 14], [62, -52, 11]]) {
    ctx.beginPath();
    ctx.arc(CENTER_X + dx, CENTER_Y + dy, r, 0, TAU);
    ctx.fill();
  }
}

/** The faint guide marks: where each star belongs, barely there until it is home. */
function drawGuides(ctx, puzzle) {
  for (const petal of puzzle.petals) {
    if (petal.settled) continue;
    const angle = petal.home - Math.PI / 2;
    const x = CENTER_X + Math.cos(angle) * (RING_RADIUS + 52);
    const y = CENTER_Y + Math.sin(angle) * (RING_RADIUS + 52);
    ctx.strokeStyle = 'rgba(223, 230, 255, 0.30)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, TAU);
    ctx.stroke();
    drawStar(ctx, x, y, 4, 0.35);
  }
}

/** The ring of night-petals, turning slowly around the moon. */
function drawPetals(ctx, puzzle, timeSeconds) {
  for (const petal of puzzle.petals) {
    const angle = puzzle.angle + (petal.index * TAU) / CONFIG.petals - Math.PI / 2;
    const start = angle - PETAL_ARC / 2;
    const end = angle + PETAL_ARC / 2;
    // A settled petal glows warm gold; the rest are pale blue-grey crescents.
    const glow = petal.settled ? 0.55 + 0.25 * Math.sin(timeSeconds * 0.5 + petal.index) : 0;
    ctx.save();
    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, RING_RADIUS + 34, start, end);
    ctx.arc(CENTER_X, CENTER_Y, RING_RADIUS - 34, end, start, true);
    ctx.closePath();
    if (petal.settled) {
      ctx.fillStyle = `rgba(232, 201, 120, ${0.55 + glow * 0.4})`;
      ctx.shadowColor = 'rgba(240, 210, 130, 0.8)';
      ctx.shadowBlur = 22;
    } else {
      ctx.fillStyle = 'rgba(158, 174, 218, 0.42)';
      ctx.shadowBlur = 0;
    }
    ctx.fill();
    ctx.restore();
    // Each petal carries its star at the outer edge.
    const sx = CENTER_X + Math.cos(angle) * (RING_RADIUS + 52);
    const sy = CENTER_Y + Math.sin(angle) * (RING_RADIUS + 52);
    drawStar(ctx, sx, sy, petal.settled ? 9 : 6, petal.settled ? 1 : 0.55);
  }
}

/** The words and dots that sit quietly at the foot of the screen. */
function drawFooter(ctx, puzzle, phase) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(223, 230, 255, 0.6)';
  ctx.font = '16px Georgia, serif';
  if (phase === 'play') {
    // Up top, clear of the ring and its stars.
    ctx.fillText('drag slowly, or use ← → to turn the moon', CENTER_X, 36);
  }
  // Eight small dots: one lights for each star that has come home. Progress, not a score.
  for (let i = 0; i < CONFIG.petals; i += 1) {
    const x = CENTER_X + (i - (CONFIG.petals - 1) / 2) * 22;
    ctx.beginPath();
    ctx.arc(x, CONFIG.height - 30, 4, 0, TAU);
    ctx.fillStyle = puzzle.petals[i].settled ? 'rgba(240, 210, 130, 0.95)' : 'rgba(223, 230, 255, 0.25)';
    ctx.fill();
  }
}

/** The opening screen: the title, one invitation, one button. */
export function drawTitle(ctx, timeSeconds) {
  ctx.textAlign = 'center';
  const breathe = 0.75 + 0.25 * Math.sin(timeSeconds * 0.4);
  ctx.globalAlpha = breathe;
  ctx.fillStyle = '#f4e8c0';
  ctx.font = '64px Georgia, serif';
  ctx.fillText('Lullock', CENTER_X, 168);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(223, 230, 255, 0.75)';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('a bedtime puzzle', CENTER_X, 208);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = 'rgba(223, 230, 255, 0.6)';
  ctx.fillText('Turn the moon slowly. When every star is home, breathe.', CENTER_X, 236);
}

/** The breathing cue: one soft circle, growing and shrinking with the breath. */
function drawBreath(ctx, state, timeSeconds) {
  const radius = 58 + state.radius * 112;
  const glow = ctx.createRadialGradient(CENTER_X, CENTER_Y, radius * 0.4, CENTER_X, CENTER_Y, radius * 1.6);
  glow.addColorStop(0, 'rgba(244, 232, 192, 0.20)');
  glow.addColorStop(1, 'rgba(244, 232, 192, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  ctx.strokeStyle = 'rgba(244, 232, 192, 0.95)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, radius, 0, TAU);
  ctx.stroke();

  ctx.fillStyle = '#f7efcf';
  ctx.font = 'italic 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(breathWords(state), CENTER_X, CENTER_Y + 12);

  ctx.fillStyle = 'rgba(223, 230, 255, 0.55)';
  ctx.font = '16px Georgia, serif';
  if (!state.done) {
    ctx.fillText(`breath ${state.breathNumber} of ${CONFIG.breaths}`, CENTER_X, CENTER_Y + radius + 48);
  } else {
    ctx.fillText('tap anywhere to begin again, whenever you like', CENTER_X, CENTER_Y + 190);
  }
  void timeSeconds;
}

/**
 * Draw one frame of the session.
 * phase: 'title' | 'play' | 'dissolve' | 'breath'
 * `dissolve` is 0..1 while the puzzle fades into the breathing cue.
 */
export function drawFrame(ctx, scene) {
  const { stars, puzzle, phase, breath, timeSeconds, dissolve } = scene;
  const progressValue = puzzle.settledCount / CONFIG.petals;
  drawSky(ctx, stars, progressValue, timeSeconds);

  if (phase === 'title') {
    drawMoon(ctx, timeSeconds);
    drawTitle(ctx, timeSeconds);
    drawFooter(ctx, puzzle, phase);
  } else if (phase === 'play' || phase === 'dissolve') {
    drawMoon(ctx, timeSeconds);
    drawGuides(ctx, puzzle);
    drawPetals(ctx, puzzle, timeSeconds);
    drawFooter(ctx, puzzle, phase);
    if (phase === 'dissolve') {
      ctx.globalAlpha = dissolve;
      ctx.fillStyle = '#141b33';
      ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
      ctx.globalAlpha = 1;
    }
  } else if (phase === 'breath') {
    drawBreath(ctx, breath, timeSeconds);
    drawFooter(ctx, puzzle, phase);
  }

  // The night deepens as stars come home: a slow veil, never a jump.
  // In the breathing cue the veil is lighter, so the circle and the words stay
  // readable at a glance even when the room is at its darkest.
  const veilFactor = phase === 'breath' ? 0.45 : 0.85;
  const veil = dimAmount(progressValue) * veilFactor;
  if (veil > 0.001) {
    ctx.fillStyle = `rgba(8, 10, 26, ${veil.toFixed(3)})`;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    // The moon and the breath circle stay readable through the veil: redraw their
    // glow on top at a fraction, so the darkening never swallows the scene.
    if (phase === 'play' || phase === 'dissolve') {
      ctx.globalAlpha = 0.35;
      drawMoon(ctx, timeSeconds);
      ctx.globalAlpha = 1;
    }
  }
}
