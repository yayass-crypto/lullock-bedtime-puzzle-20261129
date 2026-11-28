// Lullock — tuning, palette and story. One slow rotating bedtime puzzle:
// the player turns the moon disc, settles seven dream motes into their
// resting hollows, and the night dims and quiets as they do. No score, no
// timer, no fail state — the session ends on a short breathing cue.
export const CONFIG = {
  // The disc turns at a gentle pace: arrow keys rotate it this fast.
  rotateSpeedDegPerSec: 14,
  // A mote settles when its angle is this close to its hollow's angle.
  settleWindowDeg: 5,
  // Seven motes, seven hollows. Each mote's offset is how far the disc
  // must turn from its start angle before that mote meets its hollow, so
  // they settle one by one as the player turns the wheel either way.
  motes: [
    { name: 'ember',  offsetDeg: 24,  radiusFrac: 0.52, hue: 42 },
    { name: 'wisp',   offsetDeg: 71,  radiusFrac: 0.68, hue: 48 },
    { name: 'moth',   offsetDeg: 118, radiusFrac: 0.60, hue: 36 },
    { name: 'pearl',  offsetDeg: 167, radiusFrac: 0.76, hue: 45 },
    { name: 'cinder', offsetDeg: 214, radiusFrac: 0.56, hue: 38 },
    { name: 'lantern',offsetDeg: 263, radiusFrac: 0.72, hue: 50 },
    { name: 'hush',   offsetDeg: 311, radiusFrac: 0.64, hue: 44 },
  ],
  // Hollows sit on a fixed outer ring, evenly spaced, each waiting for
  // the mote whose name it carries.
  hollowRingFrac: 0.92,
  // The scene dims and the sound quiets with progress: full dim at all
  // seven settled, but never pitch black — the motes keep a little light.
  dimAtStart: 0.10,
  dimAtEnd: 0.58,
  gainAtStart: 1.0,
  gainAtEnd: 0.34,
  // The closing breathing cue: four slow breaths, in for 4 s, out for 6 s.
  breaths: 4,
  breathInSec: 4,
  breathOutSec: 6,
  // Disc size and placement, as fractions of the smaller canvas side.
  // The disc sits low so the title above it stays on the dark sky.
  discRadiusFrac: 0.31,
  // Motes drift almost imperceptibly while they wait.
  moteBobAmpPx: 3.5,
  moteBobPeriodSec: 7,
};

// A calm low-contrast night palette that stays readable as it darkens.
export const PALETTE = {
  skyTop: '#1c2340',
  skyMid: '#232c52',
  skyBottom: '#2e3a63',
  discFace: '#e8e2cf',
  discFaceDim: '#cfc8ae',
  discRim: '#b8ad8c',
  discGroove: '#a89d7d',
  crater: '#d5cdb2',
  hollowRing: 'rgba(232, 226, 207, 0.55)',
  hollowGlow: 'rgba(255, 214, 140, 0.85)',
  moteCore: '#ffe9b0',
  moteGlow: 'rgba(255, 205, 120, 0.55)',
  star: 'rgba(235, 238, 255, 0.8)',
  textSoft: 'rgba(238, 234, 220, 0.92)',
  textFaint: 'rgba(238, 234, 220, 0.55)',
  breathRing: 'rgba(255, 233, 176, 0.9)',
  breathFill: 'rgba(255, 233, 176, 0.10)',
  dimVeil: '#0a0e24',
};

export const STORY = {
  title: 'Lullock',
  subtitle: 'a bedtime puzzle that dims you to sleep',
  invitation:
    'Turn the moon, slowly. Settle each mote into its hollow, and the night will dim and quiet with you.',
  hint: 'drag the moon · or ← → to turn it · M sound · R begin again',
  settledWord: (n) => (n === 1 ? 'one mote has settled' : `${n} motes have settled`),
  breathIn: 'breathe in',
  breathOut: 'breathe out',
  goodnight: 'goodnight',
  goodnightLine: 'the moon will keep your dreams till morning',
  again: 'press R or click to begin again',
};
