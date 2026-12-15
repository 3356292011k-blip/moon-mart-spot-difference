# Moon Mart — Spot the Difference

A rainy-night spot-the-difference game: two near-identical pictures of a
corner shop, 7 hidden differences. Click either picture; both panels ring
the find and the counter ticks down. Hint, zoom, timer, misses, replay,
keyboard crosshair (arrows + Space), and a stacked layout on phones.

Play: open `game/index.html` in a desktop browser (no network needed),
or serve the folder with any static server.

Entry for make.fun's "Make the best spot the difference game" bounty
(best-spot-the-difference-game-20261215-0400). `main.ts` (Node 22) copies
`game/` and `screenshots/` to the output directory and writes
`dossier.json` via `vendor/makefun-game.ts`.
