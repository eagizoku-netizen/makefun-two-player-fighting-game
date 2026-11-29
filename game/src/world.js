// Ember Clash fight engine: fixed-step simulation of two fighters.
// Phases: intro -> fight -> roundEnd -> (next round intro | matchEnd).
// Hitstop freezes both fighters for a few frames on a clean hit; particles
// and the round timer keep their own clocks.

import { FIELD, FIGHTER, STEP } from './config.js';
import { MOVES, BLOCKSTUN, METER_ON_TAKE } from './moves.js';
import { FIGHTERS, createFighter } from './fighters.js';

export const EVENT_NONE = 0;

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

export function createWorld(cpu) {
  const state = {
    fighters: [createFighter(FIGHTERS[0]), createFighter(FIGHTERS[1])],
    projectiles: [],
    particles: [],
    round: 1,
    phase: 'intro',
    phaseT: 0,
    timer: FIGHTER.roundTime,
    hitstop: 0,
    shake: 0,
    banner: '',
    bannerSub: '',
    winner: null,
    cpu: !!cpu,
    events: [],
    time: 0,
  };

  function emit(name) { state.events.push(name); }

  function resetRound() {
    state.fighters = [createFighter(FIGHTERS[0]), createFighter(FIGHTERS[1])];
    // Keep the rounds already won.
    state.fighters[0].roundsWon = state._r0 || 0;
    state.fighters[1].roundsWon = state._r1 || 0;
    state.projectiles = [];
    state.particles = [];
    state.timer = FIGHTER.roundTime;
    state.phase = 'intro';
    state.phaseT = 0;
    state.banner = `ROUND ${state.round}`;
    state.bannerSub = 'First to 2 rounds takes the match';
    state.winner = null;
    state.hitstop = 0;
  }

  function spawnParticles(x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.8);
      state.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60,
        life: 0.25 + Math.random() * 0.3, max: 0.55, color,
        size: 2 + Math.random() * 4,
      });
    }
  }

  function startAttack(f, key) {
    const move = MOVES[key];
    f.state = 'attack';
    f.stateT = 0;
    f.move = key;
    f.moveHit = false;
    f.attackId += 1;
    f.vx = 0;
    if (key === 'special' && f.meter >= MOVES.special.meterCost) {
      f.meter -= MOVES.special.meterCost;
      f.pendingProjectile = true;
    } else if (key === 'special') {
      f.move = 'slash'; // not enough meter: long-range slash instead
    }
    emit('swing');
  }

  function applyHit(att, def, move, kind) {
    const blocked = kind === 'block';
    const dmg = blocked ? move.chip : move.damage;
    def.hp = Math.max(0, def.hp - dmg);
    def.meter = Math.min(100, def.meter + METER_ON_TAKE);
    att.meter = Math.min(100, att.meter + move.meter);
    const dir = att.facing;
    def.vx = dir * move.pushback * (blocked ? 0.5 : 1);
    // Floating damage number above the defender.
    state.particles.push({
      x: def.x, y: FIELD.groundY - 190, vx: 0, vy: -70,
      life: 0.7, max: 0.7, color: blocked ? '#bfe9ff' : '#ffffff',
      size: 0, text: blocked ? `BLOCK ${dmg}` : `${dmg}`,
    });
    if (blocked) {
      def.state = 'blockstun';
      def.stateT = 0;
      def.blockstun = BLOCKSTUN[att.move] || 8;
      spawnParticles(def.x + dir * -30, FIELD.groundY - 110, '#bfe9ff', 6, 160);
      emit('block');
    } else {
      def.state = 'hit';
      def.stateT = 0;
      def.stun = move.stun;
      state.hitstop = move.hitstop;
      state.shake = move.damage >= 11 ? 7 : 4;
      const hx = def.x - dir * 20;
      spawnParticles(hx, FIELD.groundY - 110, att.def.accent, 14, 320);
      spawnParticles(hx, FIELD.groundY - 80, '#ffffff', 6, 200);
      emit(move.damage >= 11 ? 'heavyHit' : 'hit');
    }
    if (def.hp <= 0) {
      def.state = 'ko';
      def.stateT = 0;
      def.vx = dir * 260;
      def.vy = 260;
      state.hitstop = 10;
      state.shake = 12;
      spawnParticles(def.x, FIELD.groundY - 100, '#ffcf3d', 26, 420);
      emit('ko');
      endRound(att);
    }
  }

  function endRound(winnerFighter) {
    const idx = state.fighters.indexOf(winnerFighter);
    state._r0 = state.fighters[0].roundsWon;
    state._r1 = state.fighters[1].roundsWon;
    if (idx === 0) state._r0 += 1; else state._r1 += 1;
    state.fighters[idx].roundsWon = idx === 0 ? state._r0 : state._r1;
    state.phase = 'roundEnd';
    state.phaseT = 0;
    state.winner = winnerFighter;
    state.banner = 'K.O.';
    state.bannerSub = `${winnerFighter.def.name} takes Round ${state.round}`;
    if (state.fighters[idx].roundsWon >= FIGHTER.roundsToWin) {
      state.phase = 'matchEnd';
      state.banner = `${winnerFighter.def.name} WINS!`;
      state.bannerSub = 'Press Enter or click Rematch to fight again';
      winnerFighter.state = 'win';
      emit('win');
    }
  }

  function endRoundTimeout() {
    const [a, b] = state.fighters;
    state.phase = 'roundEnd';
    state.phaseT = 0;
    if (a.hp === b.hp) {
      state.banner = 'DRAW';
      state.bannerSub = 'Round replayed — no one takes it';
      state.winner = null;
      return;
    }
    const w = a.hp > b.hp ? a : b;
    const idx = state.fighters.indexOf(w);
    state._r0 = state.fighters[0].roundsWon;
    state._r1 = state.fighters[1].roundsWon;
    if (idx === 0) state._r0 += 1; else state._r1 += 1;
    state.fighters[idx].roundsWon = idx === 0 ? state._r0 : state._r1;
    state.winner = w;
    state.banner = 'TIME UP';
    state.bannerSub = `${w.def.name} takes Round ${state.round} on health`;
    if (state.fighters[idx].roundsWon >= FIGHTER.roundsToWin) {
      state.phase = 'matchEnd';
      state.banner = `${w.def.name} WINS!`;
      state.bannerSub = 'Press Enter or click Rematch to fight again';
      w.state = 'win';
      emit('win');
    }
  }

  function tryAttack(f, def, presses, pad) {
    if (f.state === 'attack' || f.state === 'hit' || f.state === 'blockstun' || f.state === 'ko') return;
    if (!f.onGround) return;
    const throwPressed = (presses.light && presses.heavy)
      || (presses.light && pad.heavy) || (presses.heavy && pad.light);
    if (throwPressed) {
      const dist = Math.abs(f.x - def.x);
      if (dist < 96) { startAttack(f, 'throw'); return; }
    }
    if (presses.light) startAttack(f, 'light');
    else if (presses.heavy) startAttack(f, 'heavy');
    else if (presses.special) startAttack(f, 'special');
  }

  function cpuPad(f, def) {
    // A simple opponent: close distance, strike in range, guard sometimes.
    const pad = { left: false, right: false, jump: false, guard: false,
      light: false, heavy: false, special: false };
    const dist = Math.abs(f.x - def.x);
    const toward = def.x > f.x ? 'right' : 'left';
    const r = Math.random();
    if (def.state === 'attack' && def.stateT < 8 && dist < 200 && r < 0.45) {
      pad.guard = true;
      return pad;
    }
    if (dist > 120) {
      pad[toward] = true;
      if (r < 0.02) pad.jump = true;
    } else {
      if (r < 0.10) pad.light = true;
      else if (r < 0.16) pad.heavy = true;
      else if (r < 0.19 && f.meter >= 25) pad.special = true;
      else if (r < 0.22) pad.guard = true;
      else if (r < 0.24) pad.jump = true;
    }
    return pad;
  }

  function updateFighter(f, def, pad, presses, dt) {
    f.stateT += 1;
    // Face the opponent while standing.
    if (f.onGround && f.state !== 'attack' && f.state !== 'hit' && f.state !== 'ko') {
      f.facing = def.x >= f.x ? 1 : -1;
    }
    if (f.state === 'ko') {
      f.vx *= 0.94;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy -= FIGHTER.gravity * dt;
      if (f.y <= 0) { f.y = 0; f.vy = 0; }
      return;
    }
    if (f.state === 'hit') {
      f.x += f.vx * dt;
      f.vx *= 0.90;
      if (f.stateT > (f.stun || 14)) { f.state = 'idle'; f.stateT = 0; f.vx = 0; }
    } else if (f.state === 'blockstun') {
      f.x += f.vx * dt;
      f.vx *= 0.90;
      if (f.stateT > (f.blockstun || 8)) { f.state = 'idle'; f.stateT = 0; f.vx = 0; }
    } else if (f.state === 'attack') {
      const move = MOVES[f.move];
      const total = move.startup + move.active + move.recovery;
      // Fire the projectile at the end of startup.
      if (f.pendingProjectile && f.stateT >= move.startup) {
        f.pendingProjectile = false;
        state.projectiles.push({
          x: f.x + f.facing * 50, y: FIELD.groundY - 110,
          vx: f.facing * MOVES.special.projectileSpeed,
          owner: f, damage: MOVES.special.damage, color: f.def.projectileColor,
          life: 1.6,
        });
        emit('special');
      }
      // Melee hitbox during the active window.
      if (!f.moveHit && move.active > 0 && f.stateT >= move.startup && f.stateT < move.startup + move.active) {
        const front = f.x + f.facing * (FIGHTER.width / 2);
        const reach = front + f.facing * move.reach;
        const inRange = f.facing === 1
          ? (def.x - FIGHTER.width / 2 <= reach && def.x + FIGHTER.width / 2 >= front)
          : (def.x + FIGHTER.width / 2 >= reach && def.x - FIGHTER.width / 2 <= front);
        const heightOk = def.y < move.height;
        if (inRange && heightOk && def.state !== 'ko') {
          f.moveHit = true;
          const guarding = def.state === 'block' || (def.guarding && def.onGround && def.state !== 'attack');
          const facingAttacker = (def.facing === 1 && f.x > def.x) || (def.facing === -1 && f.x < def.x);
          if (move.unblockable || !(guarding && facingAttacker)) applyHit(f, def, move, 'hit');
          else applyHit(f, def, move, 'block');
        }
      }
      if (f.stateT >= total) { f.state = 'idle'; f.stateT = 0; f.move = null; }
      f.x += f.vx * dt;
    } else {
      // Idle / walk / jump / block: read the pad.
      f.guarding = !!(pad.guard && f.onGround);
      f.state = f.guarding ? 'block' : (f.state === 'jump' ? 'jump' : 'idle');
      if (!f.onGround) f.state = 'jump';
      if (pad.jump && f.onGround && !f.guarding) {
        f.vy = FIGHTER.jumpSpeed;
        f.onGround = false;
        f.state = 'jump';
        emit('jump');
      }
      const dir = (pad.right ? 1 : 0) - (pad.left ? 1 : 0);
      if (dir !== 0 && f.onGround && !f.guarding) {
        f.vx = dir * FIGHTER.walkSpeed;
        f.state = 'walk';
        f.walkPhase += dt * 10;
      } else if (f.onGround) {
        f.vx = 0;
      }
      f.x += f.vx * dt;
      // Air drift.
      if (!f.onGround) f.x += dir * FIGHTER.walkSpeed * 0.55 * dt;
    }
    // Gravity.
    if (!f.onGround) {
      f.y += f.vy * dt;
      f.vy -= FIGHTER.gravity * dt;
      if (f.y <= 0) {
        f.y = 0; f.vy = 0; f.onGround = true;
        if (f.state === 'jump') { f.state = 'idle'; f.stateT = 0; }
      }
    }
    f.x = clamp(f.x, 60, FIELD.width - 60);
  }

  function separate(a, b) {
    const min = 62;
    const d = b.x - a.x;
    if (Math.abs(d) < min && a.y < 120 && b.y < 120) {
      const push = (min - Math.abs(d)) / 2;
      const s = d >= 0 ? 1 : -1;
      a.x = clamp(a.x - s * push, 60, FIELD.width - 60);
      b.x = clamp(b.x + s * push, 60, FIELD.width - 60);
    }
  }

  function step(pads, presses, dt) {
    state.time += dt;
    state.events.length = 0;
    state.phaseT += 1;

    // Ambient embers drift up from the forge floor.
    if (Math.random() < 0.35) {
      state.particles.push({
        x: 80 + Math.random() * 1120, y: FIELD.groundY + 6,
        vx: (Math.random() - 0.5) * 20, vy: -40 - Math.random() * 60,
        life: 1.2 + Math.random(), max: 2.2, color: Math.random() < 0.5 ? '#ff9a3d' : '#ffd27a',
        size: 1.5 + Math.random() * 2, ambient: true,
      });
    }
    // Particles always animate, even in hitstop.
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (!p.ambient) p.vy += 300 * dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    if (state.shake > 0) state.shake *= 0.88;

    if (state.phase === 'intro') {
      if (state.phaseT === 1) emit('round');
      if (state.phaseT > 90) {
        state.phase = 'fight';
        state.phaseT = 0;
        state.banner = 'FIGHT!';
        state.bannerSub = '';
      }
      return;
    }
    if (state.phase === 'roundEnd' || state.phase === 'matchEnd') {
      // Fighters idle (winner celebrates); wait is handled by main.
      const [a, b] = state.fighters;
      if (a.state !== 'ko' && a.state !== 'win') { a.state = 'idle'; }
      if (b.state !== 'ko' && b.state !== 'win') { b.state = 'idle'; }
      return;
    }

    // Fight phase.
    if (state.hitstop > 0) {
      state.hitstop -= 1;
      return;
    }
    state.timer -= dt;
    if (state.timer <= 0) {
      state.timer = 0;
      endRoundTimeout();
      return;
    }

    const [a, b] = state.fighters;
    const padsEff = [pads[0], state.cpu ? cpuPad(b, a) : pads[1]];
    const pressesEff = [presses[0], state.cpu ? {} : presses[1]];
    if (state.cpu) {
      const cp = padsEff[1];
      pressesEff[1] = { light: !!cp.light, heavy: !!cp.heavy, special: !!cp.special };
      // CPU jump is a held key; edge-trigger it here.
      if (cp.jump && b.onGround && b.state !== 'attack') {
        b.vy = FIGHTER.jumpSpeed; b.onGround = false; b.state = 'jump';
      }
    }
    tryAttack(a, b, pressesEff[0], padsEff[0]);
    tryAttack(b, a, pressesEff[1], padsEff[1]);
    updateFighter(a, b, padsEff[0], pressesEff[0], dt);
    updateFighter(b, a, padsEff[1], pressesEff[1], dt);
    separate(a, b);

    // Projectiles.
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      pr.x += pr.vx * dt;
      pr.life -= dt;
      const def = pr.owner === a ? b : a;
      const hitBox = Math.abs(pr.x - def.x) < 52 && def.y < 130 && def.state !== 'ko';
      if (hitBox) {
        const guarding = def.state === 'block' || (def.guarding && def.onGround);
        const facingAttacker = (def.facing === 1 && pr.x > def.x) || (def.facing === -1 && pr.x < def.x);
        spawnParticles(pr.x, pr.y, pr.color, 10, 260);
        if (guarding && facingAttacker) applyHit(pr.owner, def, MOVES.special, 'block');
        else applyHit(pr.owner, def, MOVES.special, 'hit');
        state.projectiles.splice(i, 1);
        continue;
      }
      if (pr.life <= 0 || pr.x < 20 || pr.x > FIELD.width - 20) {
        spawnParticles(pr.x, pr.y, pr.color, 5, 120);
        state.projectiles.splice(i, 1);
      }
    }
  }

  function nextRound() {
    if (state.phase === 'matchEnd') {
      state.round = 1;
      state._r0 = 0;
      state._r1 = 0;
    } else {
      state.round += 1;
    }
    resetRound();
  }

  function fullReset(cpu) {
    state.cpu = !!cpu;
    state.round = 1;
    state._r0 = 0;
    state._r1 = 0;
    resetRound();
  }

  function ambient(dt) {
    // Title-screen breathing: clock and embers only, no fight progress.
    state.time += dt;
    state.events.length = 0;
    if (Math.random() < 0.35) {
      state.particles.push({
        x: 80 + Math.random() * 1120, y: FIELD.groundY + 6,
        vx: (Math.random() - 0.5) * 20, vy: -40 - Math.random() * 60,
        life: 1.2 + Math.random(), max: 2.2, color: Math.random() < 0.5 ? '#ff9a3d' : '#ffd27a',
        size: 1.5 + Math.random() * 2, ambient: true,
      });
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
  }

  resetRound();
  return { state, step, nextRound, fullReset, spawnParticles, ambient };
}
