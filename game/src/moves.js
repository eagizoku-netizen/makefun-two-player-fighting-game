// Move data for Ember Clash. Every move is defined by its frame data:
// startup (frames before the hit lands), active (frames the hitbox lives),
// recovery (frames before the fighter can act again), reach (px from the
// fighter's front), damage, pushback, hitstop, and meter gained on hit.
// Light is fast and short, heavy is slow and long, special is a projectile
// (or a long slash when the meter is empty), throw beats guard up close.

export const MOVES = {
  light: {
    name: 'Ember Jab',
    startup: 5, active: 4, recovery: 9,
    reach: 82, height: 96, damage: 5, chip: 1,
    pushback: 60, hitstop: 3, stun: 14, meter: 7,
  },
  heavy: {
    name: 'Forge Kick',
    startup: 11, active: 5, recovery: 17,
    reach: 112, height: 92, damage: 11, chip: 2,
    pushback: 170, hitstop: 5, stun: 24, meter: 12,
  },
  special: {
    name: 'Ember Bolt',
    startup: 15, active: 0, recovery: 20,
    reach: 0, height: 0, damage: 9, chip: 2,
    pushback: 140, hitstop: 5, stun: 22, meter: 0,
    projectileSpeed: 540, meterCost: 25,
  },
  slash: {
    name: 'Flare Slash',
    startup: 13, active: 4, recovery: 19,
    reach: 148, height: 100, damage: 7, chip: 1,
    pushback: 120, hitstop: 4, stun: 20, meter: 9,
  },
  throw: {
    name: 'Forge Toss',
    startup: 8, active: 2, recovery: 16,
    reach: 72, height: 140, damage: 8, chip: 8,
    pushback: 220, hitstop: 6, stun: 26, meter: 8,
    unblockable: true,
  },
};

/** Frames of hitstop applied to the defender on a blocked hit. */
export const BLOCKSTUN = { light: 8, heavy: 14, special: 12, slash: 11, throw: 0 };

/** Meter gained by the defender when they take a hit. */
export const METER_ON_TAKE = 5;
