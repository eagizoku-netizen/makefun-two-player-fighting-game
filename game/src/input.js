// Keyboard + mouse input for two players on one keyboard, plus buttons.
// P1: A/D move, W jump, S guard, F light, G heavy, H special (F+G = throw).
// P2: Arrow keys move/jump/guard, Comma light, Period heavy, Slash special
//     (Comma+Period = throw). Numpad1/2/3 mirror P2's attacks.
// Clicks and Enter/Space confirm; P pauses; C toggles CPU for P2 on title.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_CPU = 4;

const P1 = {
  left: new Set(['KeyA']),
  right: new Set(['KeyD']),
  jump: new Set(['KeyW']),
  guard: new Set(['KeyS']),
  light: new Set(['KeyF']),
  heavy: new Set(['KeyG']),
  special: new Set(['KeyH']),
};
const P2 = {
  left: new Set(['ArrowLeft']),
  right: new Set(['ArrowRight']),
  jump: new Set(['ArrowUp']),
  guard: new Set(['ArrowDown']),
  light: new Set(['Comma', 'Numpad1']),
  heavy: new Set(['Period', 'Numpad2']),
  special: new Set(['Slash', 'Numpad3']),
};
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const CPU = new Set(['KeyC']);

function blankPad() {
  return { left: false, right: false, jump: false, guard: false,
    light: false, heavy: false, special: false,
    lightPressed: false, heavyPressed: false, specialPressed: false };
}

export function createInput(canvas) {
  const pads = [blankPad(), blankPad()];
  let actions = 0;
  let mouse = { x: 0, y: 0, clicked: false };

  function padFor(code) {
    for (const [set, pad] of [[P1, pads[0]], [P2, pads[1]]]) {
      if (set.left.has(code)) return [pad, 'left'];
      if (set.right.has(code)) return [pad, 'right'];
      if (set.jump.has(code)) return [pad, 'jump'];
      if (set.guard.has(code)) return [pad, 'guard'];
      if (set.light.has(code)) return [pad, 'light'];
      if (set.heavy.has(code)) return [pad, 'heavy'];
      if (set.special.has(code)) return [pad, 'special'];
    }
    return null;
  }

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
      return;
    }
    if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
      event.preventDefault();
      return;
    }
    if (CPU.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CPU;
      return;
    }
    const hit = padFor(event.code);
    if (!hit) return;
    const [pad, key] = hit;
    if (key === 'light' || key === 'heavy' || key === 'special') {
      if (!event.repeat) pad[key + 'Pressed'] = true;
      pad[key] = true;
    } else {
      pad[key] = true;
    }
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    const hit = padFor(event.code);
    if (!hit) return;
    hit[0][hit[1]] = false;
  });
  window.addEventListener('blur', () => {
    pads[0] = blankPad();
    pads[1] = blankPad();
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
      clicked: true,
    };
    actions |= ACTION_CONFIRM;
  });

  return {
    pads,
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeMouse() {
      const m = mouse;
      mouse = { x: 0, y: 0, clicked: false };
      return m;
    },
    /** One-shot attack presses since the last call, then cleared. */
    takePresses() {
      const out = pads.map((pad) => {
        const p = { light: pad.lightPressed, heavy: pad.heavyPressed, special: pad.specialPressed };
        pad.lightPressed = pad.heavyPressed = pad.specialPressed = false;
        return p;
      });
      return out;
    },
  };
}
