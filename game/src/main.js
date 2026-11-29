// Boot and the one loop for Ember Clash: input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there.
// Screens: title, play, paused, over (match end).
//
// ?shot=title|play|end stages that scene instead of running the loop, paints
// it twice and sets window.__shotReady for a screenshot.

import { STEP } from './config.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_CPU, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { sfx, unlockAudio, toggleMute } from './audio.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(false);
const renderer = createRenderer(canvas);
// Read-only handle for live testing (never used by the game itself).
window.__ember = world;

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.cpu);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let cpu = false;
  let buttons = null;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startMatch(vsCpu) {
    cpu = vsCpu;
    world.fullReset(cpu);
    screen = SCREEN_PLAY;
    announce(cpu ? 'Playing against the CPU. First to 2 rounds.' : 'Two players. First to 2 rounds.');
  }

  function playEvents() {
    for (const e of world.state.events) {
      if (sfx[e]) sfx[e]();
    }
  }

  function inButton(b, m) {
    return b && m.clicked && m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h;
  }

  function handleActions() {
    const actions = input.takeActions();
    const mouse = input.takeMouse();
    if (actions & ACTION_CPU && screen === SCREEN_TITLE) {
      cpu = !cpu;
      announce(cpu ? 'CPU opponent on.' : 'CPU opponent off.');
    }
    if (actions & ACTION_CONFIRM || mouse.clicked) {
      unlockAudio();
      if (screen === SCREEN_TITLE) {
        if (inButton(buttons?.b2, mouse) || (actions & ACTION_CPU)) {
          cpu = !cpu;
          return;
        }
        startMatch(inButton(buttons?.b1, mouse) ? false : cpu);
        return;
      }
      if (screen === SCREEN_OVER) {
        if (mouse.clicked && !inButton(buttons, mouse)) return;
        startMatch(cpu);
        return;
      }
      if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
        return;
      }
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
    }
  }

  function step() {
    const presses = input.takePresses();
    if (screen === SCREEN_PLAY) {
      const before = world.state.phase;
      world.step(input.pads, presses, STEP);
      playEvents();
      if (before === 'roundEnd' && world.state.phaseT > 150) world.nextRound();
      else if (before === 'matchEnd' && world.state.phaseT > 90) screen = SCREEN_OVER;
      if (world.state.phase === 'matchEnd' && screen === SCREEN_PLAY && world.state.phaseT > 90) {
        screen = SCREEN_OVER;
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
      // Title screen: keep the world breathing (embers, idle sway).
      if (screen === SCREEN_TITLE) world.ambient(STEP);
    }
    buttons = renderer.draw(world.state, screen, cpu);
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM' && !event.repeat) {
      const m = toggleMute();
      announce(m ? 'Muted.' : 'Sound on.');
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Ember Clash. Two players on one keyboard, or fight the CPU. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
