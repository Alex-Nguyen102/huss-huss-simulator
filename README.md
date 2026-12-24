# HUSS HUSS Simulator

A browser game for practising poker decisions and expected value (EV). Pick a play, then see the EV of every option and how it's calculated.

Open `index.html` to play. There is no build step and no server.

- `index.html`: the table, scoreboard, player notes and EV breakdown
- `engine.js`: hand evaluator, ranges, opponent rules and spot generator
- `characters.js`: the nine characters' portraits, descriptions and stats
- `test.js`: checks, run with `node test.js`
- `build-order.js`: one-off script that ranks the 169 starting hands

Opponents follow fixed rules, not a solver. Hand history is saved only in your browser.
