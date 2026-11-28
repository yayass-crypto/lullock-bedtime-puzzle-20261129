// The puzzle's state: one slow-turning moon disc, seven dream motes
// riding on it, seven resting hollows on a fixed outer ring, and the
// session's slow dimming. A mote settles when the player turns its angle
// onto its hollow's; settled motes stay in their hollows while the disc
// keeps turning. No score, no timer, no fail state.
import { CONFIG } from './config.js';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

function normAngle(rad) {
  let a = rad % TAU;
  if (a < 0) a += TAU;
  return a;
}

// Smallest signed difference between two angles, in radians.
function angleDelta(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

export class World {
  constructor(seed) {
    this.seed = seed;
    this.angle = 0; // disc rotation, radians; 0 at the start
    this.motes = CONFIG.motes.map((m, i) => {
      // Motes start evenly spaced around the disc, each with its own
      // radius; its hollow waits offsetDeg further round the ring, so
      // turning the disc brings each mote home in turn.
      const baseAngle = (i / CONFIG.motes.length) * TAU;
      return {
        name: m.name,
        baseAngle,
        hollowAngle: normAngle(baseAngle + m.offsetDeg * DEG),
        radiusFrac: m.radiusFrac,
        hue: m.hue,
        settled: false,
        settleAt: 0, // session seconds when it settled, for the glow
        bobPhase: (i * 1.7 + seed * 0.01) % TAU,
      };
    });
    this.settledCount = 0;
    this.elapsedSec = 0;
    this.lastSettledName = null;
  }

  get progress() {
    return this.settledCount / CONFIG.motes.length;
  }

  get allSettled() {
    return this.settledCount >= CONFIG.motes.length;
  }

  // How dim the scene is right now: it deepens smoothly with progress.
  get dim() {
    const p = this.progress;
    return CONFIG.dimAtStart + (CONFIG.dimAtEnd - CONFIG.dimAtStart) * p;
  }

  // Turn the disc by delta radians (positive = clockwise). Returns the
  // names of any motes that settled on this turn.
  turn(deltaRad, nowSec) {
    if (this.allSettled) return [];
    const before = this.angle;
    this.angle = normAngle(this.angle + deltaRad);
    const settled = [];
    for (const mote of this.motes) {
      if (mote.settled) continue;
      const beforeWorld = normAngle(mote.baseAngle + before);
      const afterWorld = normAngle(mote.baseAngle + this.angle);
      // A mote settles if its world angle is inside its hollow's window
      // now, or if it swept through the window on this turn (a fast drag
      // must not skip over a hollow).
      const dAfter = Math.abs(angleDelta(afterWorld, mote.hollowAngle));
      const swept = angleDelta(afterWorld, beforeWorld) !== 0
        && Math.abs(angleDelta(mote.hollowAngle, beforeWorld)) < Math.abs(angleDelta(afterWorld, beforeWorld))
        && Math.sign(angleDelta(mote.hollowAngle, beforeWorld)) === Math.sign(angleDelta(afterWorld, beforeWorld));
      if (dAfter <= CONFIG.settleWindowDeg * DEG || swept) {
        mote.settled = true;
        mote.settleAt = nowSec;
        this.settledCount += 1;
        this.lastSettledName = mote.name;
        settled.push(mote.name);
      }
    }
    return settled;
  }

  // Where a mote is drawn right now: settled motes rest in their hollow
  // on the fixed ring; the rest ride the turning disc, bobbing gently.
  motePosition(mote, centre, discRadius, nowSec) {
    if (mote.settled) {
      const r = discRadius * CONFIG.hollowRingFrac;
      return {
        x: centre.x + Math.cos(mote.hollowAngle) * r,
        y: centre.y + Math.sin(mote.hollowAngle) * r,
      };
    }
    const bob = Math.sin(nowSec * (TAU / CONFIG.moteBobPeriodSec) + mote.bobPhase)
      * CONFIG.moteBobAmpPx;
    const r = discRadius * mote.radiusFrac + bob * 0.4;
    const a = mote.baseAngle + this.angle;
    return {
      x: centre.x + Math.cos(a) * r,
      y: centre.y + Math.sin(a) * r,
    };
  }

  hollowPosition(mote, centre, discRadius) {
    const r = discRadius * CONFIG.hollowRingFrac;
    return {
      x: centre.x + Math.cos(mote.hollowAngle) * r,
      y: centre.y + Math.sin(mote.hollowAngle) * r,
    };
  }

  reset() {
    this.angle = 0;
    this.settledCount = 0;
    this.elapsedSec = 0;
    this.lastSettledName = null;
    for (const mote of this.motes) {
      mote.settled = false;
      mote.settleAt = 0;
    }
  }
}

export { normAngle, angleDelta };
