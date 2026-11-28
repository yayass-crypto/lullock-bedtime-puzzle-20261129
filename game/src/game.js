// The game: a state machine (title → playing → breathing → goodnight),
// a slow render loop, and the headless hooks the playtest reads. One
// session is one slow rotating puzzle; the disc turns only when the
// player turns it, the night dims and quiets as motes settle, and the
// session closes on four slow breaths.
import { CONFIG, PALETTE } from './config.js';
import { mulberry32, range } from './random.js';
import { LullabyAudio } from './audio.js';
import { World } from './world.js';
import { Input } from './input.js';
import { drawSky, drawDisc, drawHollow, drawMote, drawDimVeil, drawBreath } from './art.js';
import { drawTitle, drawPlayingHud, drawBreathHud, drawGoodnight } from './hud.js';
import { applyShot } from './shots.js';

const TAU = Math.PI * 2;

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.seed = 1;
    this.world = new World(this.seed);
    this.audio = new LullabyAudio();
    this.state = 'title';
    this.frames = 0;
    this.fps = 0;
    this.nowSec = 0;
    this.lastTs = 0;
    this.fpsAccum = 0;
    this.fpsCount = 0;
    this.muted = false;
    this.stars = [];
    this.breathIndex = 0;
    this.breathPhase = 'in';
    this.breathT = 0;
    this.breathHoldT = 0;
    this.settleFlash = 0;
    this.error = null;
    this.rebuildStars();
    this.input = new Input(canvas, {
      onBegin: () => this.begin(),
      onToggleMute: () => this.toggleMute(),
      onRestart: () => this.restart(),
      onTurnStart: () => {},
      onTurnEnd: () => {},
      onTurn: (delta) => this.turnDisc(delta),
    });
    const params = new URLSearchParams(window.location.search);
    const staged = applyShot(this, params);
    if (!staged) {
      // No staging: an ordinary session, starting at the title.
      this.state = 'title';
    }
  }

  rebuildStars() {
    const rng = mulberry32(this.seed * 7919 + 13);
    this.stars = [];
    for (let i = 0; i < 90; i += 1) {
      this.stars.push({
        x: rng(),
        y: rng() * 0.85,
        r: range(rng, 0.6, 1.8),
        speed: range(rng, 0.2, 0.7),
        phase: range(rng, 0, TAU),
      });
    }
  }

  // Geometry: the disc is centred, sized to the smaller canvas side.
  layout() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const r = Math.min(w, h) * CONFIG.discRadiusFrac;
    return { w, h, cx: w / 2, cy: h * 0.52, r };
  }

  begin() {
    this.audio.begin();
    if (this.state === 'title') {
      this.state = 'playing';
    } else if (this.state === 'goodnight') {
      this.restart();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    this.audio.setMuted(this.muted);
  }

  restart() {
    this.world.reset();
    this.state = 'title';
    this.breathIndex = 0;
    this.breathPhase = 'in';
    this.breathT = 0;
    this.breathHoldT = 0;
    this.audio.stopBreath();
    this.audio.setProgress(0);
  }

  // Turn the disc by delta radians (player input only). Any motes that
  // settle chime once, and the mix quiets a little further.
  turnDisc(delta) {
    if (this.state !== 'playing') return;
    const settled = this.world.turn(delta, this.world.elapsedSec);
    for (const name of settled) {
      this.audio.chime(this.world.progress);
      this.settleFlash = 1;
    }
    if (settled.length > 0) {
      this.audio.setProgress(this.world.progress);
    }
  }

  // Staging helper: settle the first n motes in the order they would
  // meet their hollows when the disc turns clockwise. Used by ?shot=
  // and the headless playtest only — never by the player's own input.
  settleMotesUpTo(n) {
    const ordered = [...this.world.motes].sort((a, b) => {
      const ao = (a.hollowAngle - a.baseAngle + TAU) % TAU;
      const bo = (b.hollowAngle - b.baseAngle + TAU) % TAU;
      return ao - bo;
    });
    for (let i = 0; i < n && i < ordered.length; i += 1) {
      const mote = ordered[i];
      if (!mote.settled) {
        mote.settled = true;
        mote.settleAt = this.world.elapsedSec;
        this.world.settledCount += 1;
      }
    }
    this.audio.setProgress(this.world.progress);
  }

  // Directly set the disc angle (playtest hook): stepping through in
  // small increments so settling behaves exactly as in play, where the
  // disc only ever moves a fraction of a degree per frame.
  setAngle(rad) {
    let remaining = rad - this.world.angle;
    const step = (4 * Math.PI) / 180;
    while (Math.abs(remaining) > 0.0001) {
      const d = Math.max(-step, Math.min(step, remaining));
      this.turnDisc(d);
      remaining -= d;
      if (this.world.allSettled) break;
    }
  }

  update(dtSec) {
    this.nowSec += dtSec;
    this.world.elapsedSec += dtSec;
    // Frames-per-second, smoothed over half a second.
    this.fpsAccum += dtSec;
    this.fpsCount += 1;
    if (this.fpsAccum >= 0.5) {
      this.fps = Math.round(this.fpsCount / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsCount = 0;
    }
    if (this.settleFlash > 0) this.settleFlash = Math.max(0, this.settleFlash - dtSec * 0.8);

    if (this.state === 'playing') {
      const keyDelta = this.input.keyTurn(dtSec);
      if (keyDelta !== 0) this.turnDisc(keyDelta);
      if (this.world.allSettled) {
        // A breath of stillness before the cue begins.
        this.breathHoldT += dtSec;
        if (this.breathHoldT >= 1.2) {
          this.state = 'breathing';
          this.breathIndex = 0;
          this.breathPhase = 'in';
          this.breathT = 0;
          this.audio.breathSwell(CONFIG.breathInSec, true);
        }
      }
    } else if (this.state === 'breathing') {
      this.breathT += dtSec;
      const phaseLen = this.breathPhase === 'in' ? CONFIG.breathInSec : CONFIG.breathOutSec;
      if (this.breathT >= phaseLen) {
        this.breathT = 0;
        if (this.breathPhase === 'in') {
          this.breathPhase = 'out';
          this.audio.breathSwell(CONFIG.breathOutSec, false);
        } else {
          this.breathIndex += 1;
          if (this.breathIndex >= CONFIG.breaths) {
            this.state = 'goodnight';
            this.audio.stopBreath();
          } else {
            this.breathPhase = 'in';
            this.audio.breathSwell(CONFIG.breathInSec, true);
          }
        }
      }
    }
  }

  render() {
    const { w, h, cx, cy, r } = this.layout();
    const ctx = this.ctx;
    const dim = this.state === 'title' ? 0 : this.world.dim;
    drawSky(ctx, w, h, this.stars, this.nowSec, dim);
    // Hollows first (fixed ring), then the disc, then the motes.
    for (const mote of this.world.motes) {
      const p = this.world.hollowPosition(mote, { x: cx, y: cy }, r);
      drawHollow(ctx, p.x, p.y, 13, mote.settled, this.nowSec - mote.settleAt);
    }
    drawDisc(ctx, cx, cy, r, this.world.angle, this.nowSec);
    for (const mote of this.world.motes) {
      const p = this.world.motePosition(mote, { x: cx, y: cy }, r, this.nowSec);
      drawMote(ctx, p.x, p.y, 11, mote.hue, mote.settled, this.nowSec, mote.bobPhase);
    }
    // A soft flash when a mote settles, then the dim veil over everything.
    if (this.settleFlash > 0) {
      ctx.fillStyle = `rgba(255, 233, 176, ${0.05 * this.settleFlash})`;
      ctx.fillRect(0, 0, w, h);
    }
    drawDimVeil(ctx, w, h, dim);
    if (this.state === 'title') {
      drawTitle(ctx, w, h, this.nowSec);
    } else if (this.state === 'playing') {
      drawPlayingHud(ctx, w, h, this.world.settledCount, CONFIG.motes.length, dim);
    } else if (this.state === 'breathing') {
      const phaseLen = this.breathPhase === 'in' ? CONFIG.breathInSec : CONFIG.breathOutSec;
      const t = Math.min(1, this.breathT / phaseLen);
      // The ring grows as the breath comes in, shrinks as it goes out.
      const phase = this.breathPhase === 'in' ? 0.68 + 0.32 * t : 1 - 0.32 * t;
      // The ring breathes concentrically with the moon, inside its face.
      drawBreath(ctx, w / 2, h * 0.52, 130, phase, this.breathPhase === 'in' ? 'breathe in' : 'breathe out');
      drawBreathHud(ctx, w, h, this.breathIndex, CONFIG.breaths, t);
    } else if (this.state === 'goodnight') {
      drawGoodnight(ctx, w, h);
    }
    // Sound state, small and out of the way.
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = PALETTE.textFaint;
    ctx.font = '13px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(this.muted ? 'sound off (M)' : 'sound on (M)', 14, h - 12);
    ctx.restore();
  }

  frame(ts) {
    try {
      if (!this.lastTs) this.lastTs = ts;
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.frames += 1;
      this.update(dt);
      this.render();
    } catch (err) {
      this.error = String(err && err.message ? err.message : err);
      throw err;
    }
    requestAnimationFrame((t) => this.frame(t));
  }

  start() {
    requestAnimationFrame((t) => this.frame(t));
  }
}
