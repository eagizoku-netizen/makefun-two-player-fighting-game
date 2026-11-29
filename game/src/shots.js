// Deterministic staged scenes for screenshots (?shot=title|play|end).
// Each scene builds a fixed world state — no randomness, no input — so a
// headless screenshot always shows the intended picture.

import { FIELD } from './config.js';

export function stageShot(name, world) {
  const { state } = world;
  const [a, b] = state.fighters;

  if (name === 'title') {
    return { screen: 'title', cpu: false };
  }

  if (name === 'play') {
    // Mid-fight: RIN mid heavy kick landing on SORA, health already chipped,
    // an ember bolt in flight, sparks flying, round 2 of the match.
    state.round = 2;
    state.phase = 'fight';
    state.phaseT = 200;
    state.timer = 41;
    state.banner = '';
    a.x = 560; a.y = 0; a.hp = 62; a.meter = 48; a.roundsWon = 1;
    a.state = 'attack'; a.stateT = 12; a.move = 'heavy'; a.facing = 1; a.onGround = true;
    b.x = 668; b.y = 0; b.hp = 78; b.meter = 25; b.roundsWon = 0;
    b.state = 'hit'; b.stateT = 3; b.stun = 24; b.facing = -1; b.onGround = true;
    state.projectiles = [{
      x: 830, y: FIELD.groundY - 110, vx: -540, owner: a,
      damage: 9, color: '#ff7a2a', life: 1.2,
    }];
    world.spawnParticles(700, FIELD.groundY - 110, '#ffd27a', 16, 320);
    world.spawnParticles(700, FIELD.groundY - 80, '#ffffff', 8, 200);
    state.shake = 0;
    return { screen: 'play', cpu: false };
  }

  if (name === 'end') {
    // Match over: SORA knocked out on the floor, RIN victorious, 2–1 rounds.
    state.round = 3;
    state.phase = 'matchEnd';
    state.phaseT = 200;
    state.timer = 12;
    a.x = 520; a.y = 0; a.hp = 34; a.meter = 61; a.roundsWon = 2;
    a.state = 'win'; a.stateT = 0; a.facing = 1; a.onGround = true;
    b.x = 760; b.y = 0; b.hp = 0; b.meter = 12; b.roundsWon = 1;
    b.state = 'ko'; b.stateT = 30; b.facing = -1; b.onGround = true;
    state.winner = a;
    state.banner = 'RIN WINS!';
    state.bannerSub = 'Press Enter or click Rematch to fight again';
    world.spawnParticles(760, FIELD.groundY - 100, '#ffcf3d', 20, 300);
    return { screen: 'over', cpu: false };
  }

  return { screen: 'title', cpu: false };
}
