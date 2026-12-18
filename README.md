# Lanterns of the Ninth Tide

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun rank](https://make.fun/badge/best-card-game-20261218-0000/jinan86/lanterns-ninth-tide-dec18/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun reward](https://make.fun/badge/best-card-game-20261218-0000/jinan86/lanterns-ninth-tide-dec18/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Entry for the make.fun competition [Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

A complete original card duel that runs offline in desktop Chrome from
static files: open `game/index.html` and play. No build step, no network
request, no library — hand-written HTML, CSS and ES modules, with
synthesised WebAudio sounds.

You are the relief keeper on a lighthouse rock, duelling the Keeper who
has held it for thirty years. Her hand is face up: read it, count her
oil, and counter the turn you can see coming.

- **Four suits, four verbs** — ◆ Ember burns, ≈ Tide shields, ✦ Star
  mends, ♣ Thorn pierces shield. Every card shows its oil cost in the
  corner coin and its power as the big numeral.
- **Resonance** — the second card of one suit in a turn lands at +2, so
  every hand asks whether to spend now or chain a pair.
- **Oil economy** — oil refills each turn and grows by one a round, so
  cheap sparks early become bell-tolls late.
- **A readable opponent** — the Keeper mends when hurt, walls up against
  lethal, hunts Resonance pairs and takes the kill when she sees it.
- **30 light against her worn 27** — shield soaks damage before light
  does; first duelist at zero loses the rock, and from round 9 the
  ninth tide drowns both lanterns a little more each round, so no duel
  stalls. Win and loss screens carry the final score, rounds, cards
  played and biggest hit. (Balance checked over 300 simulated matches:
  a thoughtful player wins about half.)

Controls: click a card, or keys `1`–`6` to play, `←`/`→` to select,
`Enter` to play the selected card, `Space` to end the turn, `R` to
restart, `M` for sound.

Source layout: `game/src/cards.js` (the deck), `game/src/state.js`
(match rules), `game/src/ai.js` (the Keeper's brain),
`game/src/render.js` (DOM cards over a painted sea),
`game/src/audio.js` (synthesised sounds), `game/src/main.js` (flow and
input), `game/styles/table.css` (table, cards, screens). `main.ts`
(Node 22) hands the game in: it copies `game/` and `screenshots/` to
`/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
