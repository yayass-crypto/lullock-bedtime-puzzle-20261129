// All art is drawn in code: a night sky, a pale moon disc with craters
// and grooves, glowing dream motes, crescent hollows on a fixed ring,
// and the slow breathing circle. Soft, low-contrast, readable as the
// scene darkens — nothing bright, nothing sharp, nothing that flashes.
import { PALETTE, CONFIG, STORY } from './config.js';

const TAU = Math.PI * 2;

// Draw the night sky: a deep vertical gradient and slowly twinkling stars.
export function drawSky(ctx, w, h, stars, nowSec, dim) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (const s of stars) {
    // Each star breathes almost imperceptibly, on its own slow rhythm.
    const tw = 0.45 + 0.35 * Math.sin(nowSec * s.speed + s.phase);
    ctx.globalAlpha = Math.max(0.08, tw * (1 - dim * 0.7));
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(s.x * w, s.y * h, s.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// The moon disc: a pale face, a soft rim, shallow grooves that turn with
// it, and a few craters. The grooves are what the eye follows as it turns.
export function drawDisc(ctx, cx, cy, r, angle, nowSec) {
  ctx.save();
  ctx.translate(cx, cy);
  // A soft halo behind the disc, so it floats against the night.
  const halo = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.35);
  halo.addColorStop(0, 'rgba(232, 226, 207, 0.10)');
  halo.addColorStop(1, 'rgba(232, 226, 207, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.35, 0, TAU);
  ctx.fill();
  // The face.
  const face = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  face.addColorStop(0, PALETTE.discFace);
  face.addColorStop(1, PALETTE.discFaceDim);
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  // Rim.
  ctx.strokeStyle = PALETTE.discRim;
  ctx.lineWidth = Math.max(2, r * 0.02);
  ctx.stroke();
  // Everything that turns with the disc lives inside this rotation.
  ctx.rotate(angle);
  // Grooves: three concentric arcs, broken so the turning is visible.
  ctx.strokeStyle = PALETTE.discGroove;
  ctx.lineWidth = Math.max(1.5, r * 0.012);
  for (const [frac, start, len] of [
    [0.3, 0.4, 3.6],
    [0.55, 2.2, 3.1],
    [0.8, 4.4, 2.6],
  ]) {
    ctx.beginPath();
    ctx.arc(0, 0, r * frac, start, start + len);
    ctx.stroke();
  }
  // Craters: soft pale circles with a faint shadowed edge.
  const craters = [
    [0.34, -0.42, 0.16],
    [-0.45, 0.18, 0.12],
    [0.1, 0.5, 0.09],
    [-0.15, -0.62, 0.07],
    [0.58, 0.32, 0.08],
  ];
  for (const [fx, fy, fr] of craters) {
    ctx.fillStyle = PALETTE.crater;
    ctx.beginPath();
    ctx.arc(fx * r, fy * r, fr * r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(168, 157, 125, 0.5)';
    ctx.lineWidth = Math.max(1, r * 0.008);
    ctx.beginPath();
    ctx.arc(fx * r, fy * r, fr * r, 0.3, Math.PI * 1.1);
    ctx.stroke();
  }
  // A small sleeping face at the disc's heart: closed eyes, a calm mouth.
  // It turns with the disc, so the player always knows which way it moved.
  ctx.strokeStyle = 'rgba(120, 108, 82, 0.75)';
  ctx.lineWidth = Math.max(1.5, r * 0.011);
  ctx.lineCap = 'round';
  for (const ex of [-0.14, 0.14]) {
    ctx.beginPath();
    ctx.arc(ex * r, -0.05 * r, 0.07 * r, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0.08 * r, 0.06 * r, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();
}

// A resting hollow on the fixed outer ring: a thin crescent cradle that
// waits for its mote. Settled hollows glow warm and hold their mote.
export function drawHollow(ctx, x, y, r, settled, settleAgeSec) {
  ctx.save();
  ctx.translate(x, y);
  if (settled) {
    const pulse = 0.75 + 0.25 * Math.sin(settleAgeSec * 0.9);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.4);
    glow.addColorStop(0, `rgba(255, 214, 140, ${0.5 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 214, 140, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.4, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = settled ? PALETTE.hollowGlow : PALETTE.hollowRing;
  ctx.lineWidth = settled ? 2.5 : 1.6;
  // A crescent: an arc that opens upward, like a small cradle.
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, Math.PI * 0.25, Math.PI * 0.75);
  ctx.stroke();
  ctx.restore();
}

// A dream mote: a warm glowing orb with a soft halo. Unsettled motes
// shimmer gently; settled ones burn a little warmer and steadier.
export function drawMote(ctx, x, y, r, hue, settled, nowSec, bobPhase) {
  ctx.save();
  ctx.translate(x, y);
  const shimmer = settled
    ? 0.85 + 0.1 * Math.sin(nowSec * 0.8 + bobPhase)
    : 0.7 + 0.3 * Math.sin(nowSec * 1.1 + bobPhase);
  const haloR = r * (settled ? 3.2 : 2.6);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, haloR);
  halo.addColorStop(0, `hsla(${hue}, 85%, 72%, ${0.55 * shimmer})`);
  halo.addColorStop(1, `hsla(${hue}, 85%, 72%, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.moteCore;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.3, r * 0.35, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// The dim veil: one translucent layer over the whole scene. Its alpha
// grows smoothly with progress — never a sudden jump in light.
export function drawDimVeil(ctx, w, h, dim) {
  if (dim <= 0) return;
  ctx.fillStyle = PALETTE.dimVeil;
  ctx.globalAlpha = dim;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
}

// The breathing circle: a soft ring that grows as the player breathes in
// and shrinks as they breathe out, with the words beneath it.
export function drawBreath(ctx, cx, cy, baseR, phase, text) {
  ctx.save();
  ctx.translate(cx, cy);
  const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, baseR * phase);
  fill.addColorStop(0, 'rgba(255, 233, 176, 0.16)');
  fill.addColorStop(1, 'rgba(255, 233, 176, 0)');
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(0, 0, baseR * phase, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.breathRing;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, baseR * phase, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 233, 176, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, baseR * phase * 0.72, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = '300 30px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, baseR + 34);
  ctx.restore();
}

// Centred serif text, the app's only typeface (system serif, no font file).
export function drawCentredText(ctx, text, x, y, size, color, weight = 300) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

// The seven small dots that show, without numbers, how many motes have
// settled: filled dots are warm, waiting dots are faint outlines.
export function drawSettledDots(ctx, cx, y, count, total) {
  const gap = 26;
  const startX = cx - ((total - 1) * gap) / 2;
  for (let i = 0; i < total; i += 1) {
    const x = startX + i * gap;
    ctx.save();
    if (i < count) {
      ctx.fillStyle = PALETTE.moteCore;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, TAU);
      ctx.fill();
    } else {
      ctx.strokeStyle = PALETTE.textFaint;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export { STORY };
