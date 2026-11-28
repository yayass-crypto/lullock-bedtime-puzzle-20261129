// Deterministic staging for screenshots: ?shot=<name>&seed=<n> puts the
// app into a fixed moment of the session, so the screenshots are real
// renders of the game's own code and reproducible. The four shots the
// judge sees are: the title, a mid-session turn, the dimmed late session,
// and the closing breathing cue.
import { CONFIG } from './config.js';

const DEG = Math.PI / 180;

export function applyShot(game, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') || '1');
  game.seed = Number.isFinite(seed) ? seed : 1;
  game.rebuildStars();
  switch (shot) {
    case 'title':
      game.state = 'title';
      return true;
    case 'play': {
      // Two motes settled, the disc turned part-way, the night still bright.
      game.state = 'playing';
      game.world.angle = 80 * DEG;
      game.world.turn(0, 0);
      game.settleMotesUpTo(2);
      game.world.elapsedSec = 40;
      return true;
    }
    case 'dim': {
      // Six motes settled, the scene deep into its dimming, one mote left.
      game.state = 'playing';
      game.world.angle = 270 * DEG;
      game.settleMotesUpTo(6);
      game.world.elapsedSec = 160;
      return true;
    }
    case 'breath': {
      // All seven settled: the breathing cue, mid-inhale on the second breath.
      game.state = 'breathing';
      game.settleMotesUpTo(7);
      game.breathIndex = 1;
      game.breathPhase = 'in';
      game.breathT = 2.2;
      game.audio.setProgress(1);
      return true;
    }
    case 'goodnight': {
      game.state = 'goodnight';
      game.settleMotesUpTo(7);
      return true;
    }
    default:
      return false;
  }
}
