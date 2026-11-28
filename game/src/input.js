// Keyboard and mouse: the whole session is one slow turn. Arrow keys
// (or A / D) turn the disc at its gentle pace; dragging the moon turns it
// with the pointer, damped so a fast flick can never spin it. Enter
// begins, M toggles sound, R begins again. Nothing else is needed.
import { CONFIG } from './config.js';

export class Input {
  constructor(canvas, hooks) {
    this.canvas = canvas;
    this.hooks = hooks; // { onBegin, onToggleMute, onRestart, onTurnStart, onTurnEnd }
    this.leftHeld = false;
    this.rightHeld = false;
    this.dragging = false;
    this.lastPointerAngle = 0;
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
  }

  onKeyDown(ev) {
    if (ev.repeat) return;
    switch (ev.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        this.leftHeld = true;
        ev.preventDefault();
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        this.rightHeld = true;
        ev.preventDefault();
        break;
      case 'Enter':
      case ' ':
        this.hooks.onBegin();
        ev.preventDefault();
        break;
      case 'm':
      case 'M':
        this.hooks.onToggleMute();
        break;
      case 'r':
      case 'R':
        this.hooks.onRestart();
        break;
      default:
        break;
    }
  }

  onKeyUp(ev) {
    switch (ev.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        this.leftHeld = false;
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        this.rightHeld = false;
        break;
      default:
        break;
    }
  }

  pointerAngle(ev) {
    const rect = this.canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(ev.clientY - cy, ev.clientX - cx);
  }

  onPointerDown(ev) {
    this.hooks.onBegin();
    this.dragging = true;
    this.lastPointerAngle = this.pointerAngle(ev);
    this.hooks.onTurnStart();
    ev.preventDefault();
  }

  onPointerMove(ev) {
    if (!this.dragging) return;
    const a = this.pointerAngle(ev);
    let d = a - this.lastPointerAngle;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    // Damp the drag so even a quick flick turns the disc slowly.
    const maxStep = (CONFIG.rotateSpeedDegPerSec * 1.6 * Math.PI) / 180 / 60;
    const clamped = Math.max(-maxStep, Math.min(maxStep, d));
    this.lastPointerAngle = a;
    this.hooks.onTurn(clamped);
  }

  onPointerUp() {
    if (!this.dragging) return;
    this.dragging = false;
    this.hooks.onTurnEnd();
  }

  // The turn the held keys ask for this frame, in radians. Zero when
  // nothing is held, so the disc rests the moment the player lets go.
  keyTurn(dtSec) {
    let dir = 0;
    if (this.leftHeld) dir -= 1;
    if (this.rightHeld) dir += 1;
    if (dir === 0) return 0;
    return (dir * CONFIG.rotateSpeedDegPerSec * Math.PI) / 180 * dtSec;
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
  }
}
