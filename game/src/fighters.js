// Fighter definitions: two original fighters, distinct by colour, silhouette
// and move flavour. No commercial character is referenced anywhere.

export const FIGHTERS = [
  {
    id: 'rin',
    name: 'RIN',
    title: 'Ember Brawler',
    color: '#ff5a3c',
    dark: '#a11f16',
    skin: '#f2c09a',
    hair: '#ff8a2a',
    accent: '#ffd27a',
    // Silhouette: spiky hair, headband tails, wide shoulders.
    hairStyle: 'spiky',
    scarf: false,
    // x is the spawn position (centre), facing 1 = right.
    spawnX: 420,
    facing: 1,
    projectileColor: '#ff7a2a',
    projectileName: 'Ember Bolt',
  },
  {
    id: 'sora',
    name: 'SORA',
    title: 'Azure Gale',
    color: '#3fa9ff',
    dark: '#144a8a',
    skin: '#e8b98d',
    hair: '#7fd4ff',
    accent: '#bfe9ff',
    // Silhouette: long hair, flowing scarf, slimmer frame.
    hairStyle: 'long',
    scarf: true,
    spawnX: 860,
    facing: -1,
    projectileColor: '#5ec8ff',
    projectileName: 'Gale Bolt',
  },
];

/** Create a fresh runtime fighter state from a definition. */
export function createFighter(def) {
  return {
    def,
    x: def.spawnX,
    y: 0, // feet offset above the ground (0 = standing on it)
    vx: 0,
    vy: 0,
    facing: def.facing,
    hp: 100,
    meter: 0,
    roundsWon: 0,
    state: 'idle', // idle | walk | jump | attack | block | hit | blockstun | ko | win
    stateT: 0,
    move: null, // key into MOVES while attacking
    moveHit: false,
    attackId: 0,
    guarding: false,
    onGround: true,
    walkPhase: 0,
  };
}
