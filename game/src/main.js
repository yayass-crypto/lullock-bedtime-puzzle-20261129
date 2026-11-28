// Boot: size the canvas to the window, start the game, and expose the
// headless hooks the playtest and the screenshot staging read:
// window.__lullock (state, frames, fps, settled count, disc angle,
// breathing phase) and window.__lullockError (the first render error).
import { Game } from './game.js';

const canvas = document.getElementById('moon');
function fitCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

let game = null;
try {
  game = new Game(canvas);
  game.start();
} catch (err) {
  window.__lullockError = String(err && err.message ? err.message : err);
  throw err;
}

window.__lullock = {
  get state() { return game.state; },
  get frames() { return game.frames; },
  get fps() { return game.fps; },
  get muted() { return game.muted; },
  get game() {
    return {
      get settled() { return game.world.settledCount; },
      get total() { return game.world.motes.length; },
      get angle() { return game.world.angle; },
      get dim() { return game.world.dim; },
      get allSettled() { return game.world.allSettled; },
      get breathIndex() { return game.breathIndex; },
      get breathPhase() { return game.breathPhase; },
      setAngle(rad) { game.setAngle(rad); },
      settleUpTo(n) { game.settleMotesUpTo(n); },
    };
  },
};

window.addEventListener('error', (ev) => {
  window.__lullockError = String(ev.message || ev.error || 'unknown error');
});
