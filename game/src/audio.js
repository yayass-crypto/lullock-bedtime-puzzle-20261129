// All sound is synthesised with WebAudio — no audio files, no network.
// A slow warm pad hums underneath, a soft chime answers each settled
// mote, and a low swell paces the closing breathing cue. The whole mix
// quiets as the session dims; nothing is ever loud or sudden.
import { CONFIG } from './config.js';

// Slow chords the pad drifts through, one every ~24 seconds. All soft
// major-seventh colours, low in the mix, so the room feels held, not scored.
const CHORDS = [
  [110.0, 164.81, 207.65, 261.63], // A2 E3 G#3 C4 — Amaj7
  [87.31, 130.81, 174.61, 220.0], // F2 C3 F3 A3 — Fmaj7
  [130.81, 164.81, 196.0, 246.94], // C3 E3 G3 B3 — Cmaj7
  [98.0, 146.83, 196.0, 246.94], // G2 D3 G3 B3 — G6
];

export class LullabyAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.padGain = null;
    this.muted = false;
    this.started = false;
    this.chordIndex = 0;
    this.chordTimer = null;
    this.padOscillators = [];
    this.breathOsc = null;
    this.breathGain = null;
  }

  // Audio can only start after a user gesture; begin() is called on the
  // first Enter / click. Safe to call repeatedly.
  begin() {
    if (this.started) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);
      this.padGain = this.ctx.createGain();
      this.padGain.gain.value = 0.16;
      this.padGain.connect(this.master);
      this.startPad();
      this.started = true;
    } catch {
      // No audio on this machine: the game plays silently, which is fine.
      this.ctx = null;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.4);
    }
  }

  // The mix quiets as the session dims: progress 0 at the start, 1 when
  // every mote has settled. Smooth, never a sudden drop.
  setProgress(progress) {
    if (!this.ctx || !this.padGain) return;
    const target = 0.16 * (CONFIG.gainAtEnd + (1 - CONFIG.gainAtEnd) * (1 - progress));
    this.padGain.gain.setTargetAtTime(target, this.ctx.currentTime, 1.2);
  }

  startPad() {
    this.playChord(this.chordIndex);
    // Drift to the next chord every 24 seconds, cross-fading slowly.
    this.chordTimer = window.setInterval(() => {
      if (!this.ctx) return;
      this.chordIndex = (this.chordIndex + 1) % CHORDS.length;
      this.playChord(this.chordIndex);
    }, 24000);
  }

  playChord(index) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const freqs = CHORDS[index];
    // Fade the old voices out over 6 s, then stop them.
    const old = this.padOscillators;
    for (const o of old) {
      try {
        o.gain.gain.setTargetAtTime(0, now, 2.0);
        o.osc.stop(now + 8);
      } catch { /* already stopped */ }
    }
    this.padOscillators = [];
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.connect(this.padGain);
    for (const f of freqs) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      // A slow shimmer: each voice breathes almost imperceptibly.
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.05 + f * 0.0002;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 0.008;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.05, now + 5);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      lfo.start(now);
      this.padOscillators.push({ osc, gain: g, lfo });
    }
    window.setTimeout(() => {
      for (const o of old) {
        try { o.lfo.stop(); } catch { /* already stopped */ }
      }
    }, 9000);
  }

  // A soft two-note chime when a mote settles: a warm fifth that fades
  // over four slow seconds. Later motes chime a little quieter, so the
  // quieting is audible as well as visible.
  chime(progress) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const level = 0.22 * (1 - 0.45 * progress);
    const notes = [523.25, 783.99]; // C5, G5
    for (const [i, f] of notes.entries()) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, now + i * 0.12);
      g.gain.linearRampToValueAtTime(level, now + i * 0.12 + 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 4.5);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 5);
    }
  }

  // A low swell that follows one breath: it rises while the player
  // breathes in and falls while they breathe out.
  breathSwell(durationSec, rising) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    if (!this.breathOsc) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 196.0; // G3, low and warm
      const g = this.ctx.createGain();
      g.gain.value = 0;
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      this.breathOsc = osc;
      this.breathGain = g;
    }
    const from = rising ? 0.02 : 0.10;
    const to = rising ? 0.10 : 0.02;
    this.breathGain.gain.cancelScheduledValues(now);
    this.breathGain.gain.setValueAtTime(from, now);
    this.breathGain.gain.linearRampToValueAtTime(to, now + durationSec);
  }

  stopBreath() {
    if (!this.ctx || !this.breathOsc) return;
    const now = this.ctx.currentTime;
    try {
      this.breathGain.gain.setTargetAtTime(0, now, 0.8);
      this.breathOsc.stop(now + 3);
    } catch { /* already stopped */ }
    this.breathOsc = null;
    this.breathGain = null;
  }
}
