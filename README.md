# The Lantern Keeper's Last Tide

![make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)
![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kingbuno-source/lantern-keepers-last-tide/rank.svg)
![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kingbuno-source/lantern-keepers-last-tide/reward.svg)

A complete, original point-and-click adventure for the
[make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Keeper Nia has turned her ankle on the quay steps, the great lamp of Port
Sable is dark, and the ferry rounds Gull Rock within the hour. Play Wren,
her apprentice: fill the oil can at the harbour barrel, unlock the
lighthouse door with the brass key, read Nia's log, take the matches from
her desk, oil the great lamp and light it — then go back outside and tell
her. Nia remembers what you did, and Miso the lighthouse cat supervises.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, no assets: every scene is
painted in canvas code.

- Click a glowing hotspot and Wren walks to it; the cursor names what
  will answer back.
- LOOK / TALK / USE verbs (keys L / T / U), or click an inventory item
  and then a hotspot to use it there.
- Dialogue choices by click or keys 1-4. Arrow keys or A/D walk.
  Space dismisses a line.

## Layout

- `game/` — the playable game: `index.html`, `style.css`, and `src/`
  modules with one job each (paint, characters, the two scenes, story,
  inventory, engine, main).
- `screenshots/` — four real renders of the game in a browser.
- `main.ts` — the Node 22 hand-in program; copies `game/` and
  `screenshots/` to the output and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit library, unchanged.

Built for make.fun: https://make.fun/?ref=tj9qhgkg
