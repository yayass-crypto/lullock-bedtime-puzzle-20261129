// The screens: title, the quiet hints while the session runs, the
// closing breathing cue, and goodnight. No score, no timer, no fail
// state anywhere — only soft words, small and low-contrast, that fade
// as the night deepens.
import { PALETTE, STORY } from './config.js';
import { drawCentredText, drawSettledDots } from './art.js';

// The title screen: the name, the invitation, and how to begin. The
// title sits high on the dark sky, clear of the moon disc below it.
export function drawTitle(ctx, w, h, nowSec) {
  const breathe = 0.75 + 0.25 * Math.sin(nowSec * 0.5);
  ctx.save();
  ctx.globalAlpha = breathe;
  drawCentredText(ctx, STORY.title, w / 2, h * 0.09, 64, PALETTE.textSoft, 300);
  ctx.restore();
  drawCentredText(ctx, STORY.subtitle, w / 2, h * 0.09 + 42, 20, PALETTE.textFaint);
  drawCentredText(ctx, STORY.invitation, w / 2, h * 0.87, 19, PALETTE.textSoft);
  drawCentredText(ctx, 'press Enter or click the moon to begin', w / 2, h * 0.87 + 30, 16, PALETTE.textFaint);
}

// The quiet hints while the session runs: the controls, and seven dots
// that fill as motes settle — progress shown, never counted out loud.
export function drawPlayingHud(ctx, w, h, settledCount, total, dim) {
  ctx.save();
  ctx.globalAlpha = Math.max(0.25, 1 - dim);
  drawSettledDots(ctx, w / 2, h * 0.90, settledCount, total);
  drawCentredText(ctx, STORY.hint, w / 2, h * 0.94, 15, PALETTE.textFaint);
  ctx.restore();
}

// The closing breathing cue: four small dots count the breaths that
// remain (the ring itself carries the breathe in / breathe out words).
export function drawBreathHud(ctx, w, h, breathIndex, breaths, phase) {
  const gap = 26;
  const startX = w / 2 - ((breaths - 1) * gap) / 2;
  for (let i = 0; i < breaths; i += 1) {
    const x = startX + i * gap;
    ctx.save();
    if (i < breathIndex) {
      ctx.fillStyle = PALETTE.moteCore;
      ctx.beginPath();
      ctx.arc(x, h * 0.88, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (i === breathIndex) {
      ctx.fillStyle = `rgba(255, 233, 176, ${0.35 + 0.65 * phase})`;
      ctx.beginPath();
      ctx.arc(x, h * 0.88, 5 + 2 * phase, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = PALETTE.textFaint;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(x, h * 0.88, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  drawCentredText(ctx, 'four slow breaths, then sleep', w / 2, h * 0.92, 15, PALETTE.textFaint);
}

// Goodnight: the session is done. Nothing to win, nothing to lose.
export function drawGoodnight(ctx, w, h) {
  drawCentredText(ctx, STORY.goodnight, w / 2, h * 0.42, 56, PALETTE.textSoft);
  drawCentredText(ctx, STORY.goodnightLine, w / 2, h * 0.42 + 46, 19, PALETTE.textFaint);
  drawCentredText(ctx, STORY.again, w / 2, h * 0.86, 16, PALETTE.textFaint);
}
