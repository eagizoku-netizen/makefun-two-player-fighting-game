[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/eagizoku-netizen/makefun-two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/eagizoku-netizen/makefun-two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# Ember Clash — Two-Player Fighting Game

A one-screen, two-player fighting game for the
[make.fun bounty](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200):
**RIN, the Ember Brawler**, versus **SORA, the Azure Gale**, duelling in a
sunset forge arena. First to 2 rounds takes the match.

## How to play

Serve the game and open it in a desktop browser:

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: everything is static files under `game/` and
sounds are synthesised with WebAudio.

| | Move | Jump | Guard | Light | Heavy | Special |
|---|---|---|---|---|---|---|
| **P1 (RIN)** | A / D | W | S | F | G | H |
| **P2 (SORA)** | ← / → | ↑ | ↓ | , | . | / |

- **Light (Ember Jab)** — fast, short reach, small damage.
- **Heavy (Forge Kick)** — slow, long reach, big damage and pushback.
- **Special (Ember / Gale Bolt)** — a projectile when the meter is at least 25,
  otherwise a long-range Flare Slash. Meter builds by landing and taking hits;
  at full meter the fighter glows.
- **Throw (Light + Heavy together, up close)** — unblockable, beats guard.
- **Guard** — hold to block; blocked hits only chip you, but a throw beats it.
- **Rounds** — 60-second rounds, first to 2 rounds wins. Hits freeze the
  action (hitstop), spark, and shake the screen.
- **Modes** — 2 players on one keyboard, or fight the CPU (toggle with C on
  the title screen). P pauses, M mutes, Enter/Space or a mouse click starts
  and rematches. Title and end screens have clickable buttons.

## Files

- `game/src/config.js` — tuning numbers and colours
- `game/src/moves.js` — frame data for every move
- `game/src/fighters.js` — the two original fighters
- `game/src/world.js` — the fight engine (phases, hits, rounds, CPU)
- `game/src/render.js` — canvas stage, fighters, HUD and screens
- `game/src/input.js` — keyboard and mouse for both players
- `game/src/audio.js` — WebAudio sound effects
- `game/src/shots.js` — deterministic staged scenes for screenshots
- `game/src/main.js` — boot and the fixed-step game loop

## License

MIT — see [LICENSE](LICENSE).
