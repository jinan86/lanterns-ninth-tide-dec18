// The deck of the Ninth Tide: four suits, each with its own verb.
// Ember burns, Tide shields, Star mends, Thorn pierces shield.
// Every card shows its oil cost in the corner coin and its power as the
// big numeral, so a hand reads at a glance across the table.

export const SUITS = {
  ember: { icon: "◆", label: "Ember", verb: "burn" },
  tide: { icon: "≈", label: "Tide", verb: "shield" },
  star: { icon: "✦", label: "Star", verb: "mend" },
  thorn: { icon: "♣", label: "Thorn", verb: "pierce" },
};

// [suit, name, oil cost, power, effect line shown on the card]
const CARD_TABLE = [
  ["ember", "Cinder Spark", 1, 3, "Burn 3"],
  ["ember", "Lantern Flare", 2, 5, "Burn 5"],
  ["ember", "Ninth Bell Toll", 3, 8, "Burn 8"],
  ["ember", "Ember Waltz", 2, 4, "Burn 4, draw 1"],
  ["tide", "Harbour Wall", 1, 4, "Shield 4"],
  ["tide", "Returning Swell", 2, 7, "Shield 7"],
  ["tide", "Moonlit Breakwater", 3, 11, "Shield 11"],
  ["tide", "Ebb and Answer", 2, 5, "Shield 5, draw 1"],
  ["star", "Small Mercy", 1, 3, "Mend 3 light"],
  ["star", "Chart of Clear Skies", 2, 5, "Mend 5, draw 1"],
  ["star", "The Keeper's Lamp", 3, 8, "Mend 8 light"],
  ["star", "Oil for the Wick", 1, 2, "Gain 2 oil"],
  ["thorn", "Bramble Hook", 1, 2, "Pierce 2, ignores shield"],
  ["thorn", "Gorse Ambush", 2, 4, "Pierce 4, ignores shield"],
  ["thorn", "Root Through Stone", 3, 6, "Pierce 6, ignores shield"],
  ["thorn", "Thorn Tithe", 2, 3, "Pierce 3, mend 2"],
];

let nextCardId = 1;

/** One physical card instance, fresh from the table above. */
export function makeCard([suit, name, cost, power, effect]) {
  return { id: nextCardId++, suit, name, cost, power, effect };
}

/** A duelist's 24-card deck: the sixteen designs, the cheap ones doubled. */
export function buildDeck(random) {
  const deck = CARD_TABLE.map(makeCard);
  for (const row of CARD_TABLE) if (row[2] === 1) deck.push(makeCard(row));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** The four showcase cards fanned on the title screen, one per suit. */
export function titleFan() {
  return [CARD_TABLE[1], CARD_TABLE[5], CARD_TABLE[10], CARD_TABLE[13]].map(makeCard);
}
