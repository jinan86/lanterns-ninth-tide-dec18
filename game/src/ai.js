// The Keeper's brain. Her hand is face up, so her habits are the puzzle:
// she mends when hurt, walls up when you threaten lethal, hunts Resonance
// pairs, and otherwise burns as hard as her oil allows. Read her hand,
// count her oil, and you can see the turn coming — then counter it.

import { affordable } from "./state.js";

/** Score one card for the Keeper in the current position. Higher is keener. */
function keeperValue(match, card) {
  const me = match.keeper, foe = match.player;
  const resonates = me.playedThisTurn.some((c) => c.suit === card.suit);
  const power = card.power + (resonates ? 2 : 0);
  let value = power / card.cost;

  if (card.suit === "ember" || card.suit === "thorn") {
    const through = card.suit === "thorn" ? power : Math.max(0, power - foe.shield);
    value += through * 1.6;
    if (through >= foe.light) value += 100;              // take the kill
    if (card.suit === "thorn" && foe.shield >= 5) value += 4;
  }
  if (card.suit === "tide") {
    const threat = foe.hand.reduce((sum, c) => sum + (c.suit === "ember" ? c.power : 0), 0);
    value += Math.min(power, threat) * (me.light <= 14 ? 1.5 : 0.8);
    if (me.shield >= 12) value -= 5;                     // already walled
  }
  if (card.suit === "star") {
    const missing = me.maxLight - me.light;
    value += Math.min(power, missing) * (me.light <= 15 ? 1.7 : 0.35);
    if (card.name === "Oil for the Wick") value += 2.5;  // fuel a bigger turn
  }
  if (resonates) value += 3.5;                           // chain the pair
  if (/draw 1/.test(card.effect)) value += 1.6;
  return value;
}

/** The next card the Keeper wants to play, or null to end her turn. */
export function keeperNextCard(match) {
  const options = affordable(match.keeper)
    .map((card) => ({ card, value: keeperValue(match, card) }))
    .sort((a, b) => b.value - a.value);
  if (options.length === 0) return null;
  // She keeps a mend in hand at full light rather than waste it.
  const best = options[0];
  if (best.card.suit === "star" && match.keeper.light >= 28
      && best.card.name !== "Oil for the Wick" && options.length > 1) {
    return options[1].card;
  }
  return best.card;
}

/** One line of table talk describing what she just did. */
export function keeperRemark(event) {
  if (!event) return "The Keeper folds her hands. Your move.";
  const name = event.card.name;
  if (event.resonates) return `Resonance! The Keeper's ${name} lands +2.`;
  if (event.damage >= 7) return `The Keeper tolls ${name} — ${event.damage} light gone.`;
  if (event.shielded) return `The Keeper raises ${name}, shield +${event.shielded}.`;
  if (event.mended) return `The Keeper trims her wick with ${name}, +${event.mended} light.`;
  return `The Keeper plays ${name}.`;
}
