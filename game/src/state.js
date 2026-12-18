// Match state and rules for Lanterns of the Ninth Tide.
// Pure logic, no DOM: the renderer and the Keeper's brain both read this.
// A turn is: refill oil, draw, play any cards you can afford, end turn.
// Two cards of one suit in a single turn resonate: the second lands +2.

import { buildDeck } from "./cards.js";

export const MAX_LIGHT = 30;
export const KEEPER_LIGHT = 27; // thirty years of tides have worn her lantern
export const HAND_LIMIT = 6;
export const RESONANCE_BONUS = 2;

/** Small seeded generator so a ?seed= link replays the same shuffle. */
export function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeDuelist(name, title, random, maxLight = MAX_LIGHT) {
  return {
    name, title,
    light: maxLight, maxLight, shield: 0, oil: 0, maxOil: 3,
    deck: buildDeck(random), hand: [], playedThisTurn: [], discard: [],
    score: 0, cardsPlayed: 0, biggestHit: 0,
  };
}

/** A fresh match: both duelists draw five, the player moves first. */
export function createMatch(seed = Date.now() % 100000) {
  const random = seededRandom(seed);
  const match = {
    seed, round: 1, turn: "player", over: false, winner: null,
    player: makeDuelist("You", "the relief keeper, first night alone", random),
    keeper: makeDuelist("The Keeper", "thirty years on this rock", random, KEEPER_LIGHT),
    log: "Your move — play a card",
  };
  for (let i = 0; i < 5; i++) { drawCard(match.player); drawCard(match.keeper); }
  beginTurn(match, match.player);
  return match;
}

export function drawCard(duelist) {
  if (duelist.hand.length >= HAND_LIMIT) return null;
  if (duelist.deck.length === 0) {
    // The tide returns what it took: shuffle the discard back in, so a
    // long duel never stalls with two empty hands.
    duelist.deck = duelist.discard;
    duelist.discard = [];
    for (let i = duelist.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [duelist.deck[i], duelist.deck[j]] = [duelist.deck[j], duelist.deck[i]];
    }
  }
  if (duelist.deck.length === 0) return null;
  const card = duelist.deck.pop();
  duelist.hand.push(card);
  return card;
}

/**
 * Oil refills and grows by one each round, capped at six.
 * From round nine the ninth tide itself rises (see endTurn): both
 * duelists lose light each round, shield or no shield, so no duel can
 * stall behind walls and mending forever.
 */
export function beginTurn(match, duelist) {
  duelist.maxOil = Math.min(6, 2 + match.round);
  duelist.oil = duelist.maxOil;
  duelist.discard.push(...duelist.playedThisTurn);
  duelist.playedThisTurn = [];
}

/**
 * Play one card from a duelist's hand at their opponent.
 * Returns an event describing what happened, for banners and floaters.
 */
export function playCard(match, actor, foe, card) {
  const at = actor.hand.indexOf(card);
  if (at < 0 || card.cost > actor.oil || match.over) return null;
  actor.hand.splice(at, 1);
  actor.oil -= card.cost;
  actor.cardsPlayed++;

  const resonates = actor.playedThisTurn.some((c) => c.suit === card.suit);
  const power = card.power + (resonates ? RESONANCE_BONUS : 0);
  const event = { card, resonates, power, damage: 0, shielded: 0, mended: 0, drew: false };

  if (card.suit === "ember") event.damage = dealDamage(foe, power, false);
  if (card.suit === "thorn") event.damage = dealDamage(foe, power, true);
  if (card.suit === "tide") {
    const before = actor.shield;
    actor.shield = Math.min(15, actor.shield + power);
    event.shielded = actor.shield - before;
  }
  if (card.suit === "star") {
    if (card.name === "Oil for the Wick") actor.oil += 2;
    else event.mended = mend(actor, power);
  }
  if (card.name === "Thorn Tithe") event.mended = mend(actor, 2);
  if (/draw 1/.test(card.effect)) event.drew = Boolean(drawCard(actor));

  actor.score += event.damage;
  actor.biggestHit = Math.max(actor.biggestHit, event.damage);
  actor.playedThisTurn.push(card);

  if (foe.light <= 0) { match.over = true; match.winner = actor; }
  if (actor.light <= 0) { match.over = true; match.winner = foe; }
  return event;
}

/** Shield soaks first, unless the hit pierces. Returns light actually lost. */
function dealDamage(foe, power, pierces) {
  let left = power;
  if (!pierces && foe.shield > 0) {
    const soaked = Math.min(foe.shield, left);
    foe.shield -= soaked;
    left -= soaked;
  }
  foe.light = Math.max(0, foe.light - left);
  return left;
}

function mend(duelist, amount) {
  const before = duelist.light;
  duelist.light = Math.min(duelist.maxLight, duelist.light + amount);
  return duelist.light - before;
}

/** Hand the turn over: the incoming duelist draws, then refills oil. */
export function endTurn(match) {
  if (match.over) return;
  if (match.turn === "player") {
    match.turn = "keeper";
    drawCard(match.keeper);
    beginTurn(match, match.keeper);
  } else {
    match.turn = "player";
    match.round++;
    if (match.round >= 9) {
      // The ninth tide rises on both lanterns alike.
      const rise = match.round - 8;
      match.player.light = Math.max(0, match.player.light - rise);
      match.keeper.light = Math.max(0, match.keeper.light - rise);
      match.log = `The ninth tide rises — both lanterns lose ${rise} light.`;
      if (match.player.light <= 0 || match.keeper.light <= 0) {
        match.over = true;
        match.winner = match.player.light > match.keeper.light ? match.player : match.keeper;
        return;
      }
    }
    drawCard(match.player);
    beginTurn(match, match.player);
  }
}

/** Cards in hand the duelist can pay for right now. */
export function affordable(duelist) {
  return duelist.hand.filter((card) => card.cost <= duelist.oil);
}
