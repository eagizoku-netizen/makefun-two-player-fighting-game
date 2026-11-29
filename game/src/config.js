// Ember Clash — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const FIGHTER = {
  width: 58,
  height: 148,
  walkSpeed: 320,
  jumpSpeed: 760,
  gravity: 2100,
  maxHp: 100,
  roundsToWin: 2,
  roundTime: 60,
};

export const PALETTE = {
  skyTop: '#1c1030',
  skyMid: '#7a2d4d',
  skyLow: '#e8723a',
  sun: '#ffd27a',
  mountainFar: '#4a2547',
  mountainNear: '#33203c',
  pillar: '#241a2e',
  pillarTrim: '#c98a3d',
  floor: '#2b1d33',
  floorLine: '#4a2f4d',
  torch: '#ff9a3d',
  p1: '#ff5a3c',
  p1Dark: '#a11f16',
  p1Skin: '#f2c09a',
  p1Hair: '#ff8a2a',
  p2: '#3fa9ff',
  p2Dark: '#144a8a',
  p2Skin: '#e8b98d',
  p2Hair: '#7fd4ff',
  panel: '#171221',
  text: '#f5efe6',
  muted: '#b9a8c4',
  hp: '#ffcf3d',
  hpBack: '#3a2333',
  meter: '#ff8a2a',
  meterFull: '#ffe066',
  ko: '#ff3b30',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
