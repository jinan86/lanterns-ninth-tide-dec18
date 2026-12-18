// Lanterns of the Ninth Tide — game flow and input.
// Mouse: click a card to play it. Keyboard: 1-6 play, arrows select,
// Enter plays the selected card, Space ends the turn, R restarts, M mutes.
// A ?shot=title|table|win|loss&seed=N link stages that exact screen from
// real match state, which is how the entry's screenshots were taken.

import { makeCard, titleFan } from "./cards.js";
import { createMatch, playCard, endTurn } from "./state.js";
import { keeperNextCard, keeperRemark } from "./ai.js";
import { cardElement, renderTable, spawnFloater, shakeBar, paintSea } from "./render.js";
import { playSuitSound, playDealSound, playEndSound, toggleMute } from "./audio.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const seed = Number(params.get("seed") || 7);

let match = createMatch(seed);
const ui = { selected: 0, onCardClick: playFromHand, onCardHover: selectCard };

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  $("stage").style.transform = `scale(${scale})`;
}
addEventListener("resize", fitStage);
fitStage();

function draw() { renderTable(match, ui); }

function selectCard(index) {
  if (ui.selected !== index) { ui.selected = index; draw(); }
}

function describe(event, actorName) {
  const bits = [];
  if (event.resonates) bits.push("Resonance +2!");
  if (event.damage) bits.push(`${event.damage} light lost`);
  if (event.shielded) bits.push(`shield +${event.shielded}`);
  if (event.mended) bits.push(`mended ${event.mended}`);
  if (event.drew) bits.push("drew a card");
  const verb = actorName === "You" ? "play" : "plays";
  return `${actorName} ${verb} ${event.card.name}${bits.length ? " — " + bits.join(", ") : ""}.`;
}

function showEvent(event, actorIsKeeper) {
  playSuitSound(event.card.suit, event.resonates);
  if (event.damage) { spawnFloater(`-${event.damage}`, "hurt", !actorIsKeeper); shakeBar(!actorIsKeeper); }
  if (event.shielded) spawnFloater(`🛡 +${event.shielded}`, "guard", actorIsKeeper);
  if (event.mended) spawnFloater(`+${event.mended} light`, "mend", actorIsKeeper);
}

function playFromHand(index) {
  if (match.turn !== "player" || match.over) return;
  const card = match.player.hand[index];
  if (!card || card.cost > match.player.oil) return;
  const event = playCard(match, match.player, match.keeper, card);
  if (!event) return;
  match.log = describe(event, "You");
  ui.selected = Math.min(ui.selected, Math.max(0, match.player.hand.length - 1));
  draw();
  showEvent(event, false);
  if (match.over) setTimeout(showEnd, 900);
}

function keeperTurn() {
  if (match.over) return;
  const card = keeperNextCard(match);
  if (!card) {
    match.log = keeperRemark(null);
    endTurn(match);
    playDealSound();
    draw();
    return;
  }
  const event = playCard(match, match.keeper, match.player, card);
  match.log = keeperRemark(event) + (event.damage ? ` You lose ${event.damage} light.` : "");
  draw();
  showEvent(event, true);
  if (match.over) { setTimeout(showEnd, 900); return; }
  setTimeout(keeperTurn, 1050);
}

function endPlayerTurn() {
  if (match.turn !== "player" || match.over) return;
  endTurn(match);
  match.log = "The Keeper studies her hand…";
  draw();
  setTimeout(keeperTurn, 700);
}

function showEnd() {
  const won = match.winner === match.player;
  $("end-screen").classList.remove("hidden");
  $("end-screen").classList.toggle("lost", !won);
  $("end-kicker").textContent = won ? "THE NINTH TIDE BREAKS" : "THE LIGHT GOES OUT";
  $("end-title").textContent = won ? "🏮 You hold the rock" : "☾ The Keeper keeps it";
  $("end-text").textContent = won
    ? `The Keeper's light gutters out in round ${match.round}. The lanterns are yours ` +
      `until the tenth tide — she is already shuffling for a rematch.`
    : `Your light drowns in round ${match.round}. The Keeper hangs your lantern ` +
      `by the door, where the next relief keeper will see it.`;
  const chip = (label, value) =>
    `<div class="stat-chip"><small>${label}</small><b>${value}</b></div>`;
  $("end-stats").innerHTML =
    chip("FINAL SCORE", `${match.player.score} : ${match.keeper.score}`) +
    chip("ROUNDS", match.round) +
    chip("CARDS PLAYED", match.player.cardsPlayed) +
    chip("BIGGEST HIT", match.player.biggestHit);
  playEndSound(won);
}

function startMatch() {
  match = createMatch(shot ? seed : Date.now() % 100000);
  ui.selected = 0;
  $("title-screen").classList.add("hidden");
  $("end-screen").classList.add("hidden");
  $("table").classList.remove("hidden");
  playDealSound();
  draw();
}

/* ---------- screenshot staging: real state, arranged mid-duel ---------- */
function stageTable() {
  startMatch();
  const p = match.player, k = match.keeper;
  match.round = 4;
  p.light = 21; p.shield = 5; p.oil = 2; p.maxOil = 5; p.score = 13;
  k.light = 17; k.shield = 4; k.oil = 5; k.maxOil = 5; k.score = 9;
  p.cardsPlayed = 9; p.biggestHit = 7; k.cardsPlayed = 8;
  p.hand = [
    makeCard(["ember", "Ninth Bell Toll", 3, 8, "Burn 8"]),
    makeCard(["tide", "Returning Swell", 2, 7, "Shield 7"]),
    makeCard(["thorn", "Gorse Ambush", 2, 4, "Pierce 4, ignores shield"]),
    makeCard(["star", "Chart of Clear Skies", 2, 5, "Mend 5, draw 1"]),
    makeCard(["ember", "Cinder Spark", 1, 3, "Burn 3"]),
  ];
  k.hand = [
    makeCard(["ember", "Lantern Flare", 2, 5, "Burn 5"]),
    makeCard(["tide", "Moonlit Breakwater", 3, 11, "Shield 11"]),
    makeCard(["star", "Small Mercy", 1, 3, "Mend 3 light"]),
    makeCard(["thorn", "Bramble Hook", 1, 2, "Pierce 2, ignores shield"]),
    makeCard(["ember", "Ember Waltz", 2, 4, "Burn 4, draw 1"]),
  ];
  p.playedThisTurn = [makeCard(["ember", "Lantern Flare", 2, 5, "Burn 5"])];
  k.playedThisTurn = [makeCard(["tide", "Harbour Wall", 1, 4, "Shield 4"])];
  match.log = "Resonance armed: another Ember lands +2 — her shield is only 4.";
  ui.selected = 4;
  draw();
  const floater = document.createElement("div");
  floater.className = "floater hurt";
  floater.textContent = "-7";
  floater.style.left = "1005px";
  floater.style.top = "170px";
  floater.style.animation = "none";
  floater.style.opacity = "0.95";
  floater.style.transform = "translate(-50%, -24px)";
  $("floaters").append(floater);
}

function stageEnd(won) {
  stageTable();
  $("floaters").replaceChildren();
  match.over = true;
  match.winner = won ? match.player : match.keeper;
  if (won) { match.keeper.light = 0; match.player.score = 30; match.keeper.score = 21; }
  else { match.player.light = 0; match.player.score = 18; match.keeper.score = 30; }
  match.round = won ? 7 : 8;
  draw();
  showEnd();
}

/* ---------- input ---------- */
$("start").addEventListener("click", startMatch);
$("again").addEventListener("click", startMatch);
$("restart").addEventListener("click", startMatch);
$("end-turn").addEventListener("click", endPlayerTurn);
$("mute").addEventListener("click", () => { $("mute").firstChild.textContent = toggleMute() ? "Muted " : "Sound "; });

addEventListener("keydown", (event) => {
  const onTitle = !$("title-screen").classList.contains("hidden");
  const onEnd = !$("end-screen").classList.contains("hidden");
  if (event.key === "m" || event.key === "M") { toggleMute(); return; }
  if (event.key === "r" || event.key === "R") { startMatch(); return; }
  if (onTitle && event.key === "Enter") { startMatch(); return; }
  if (onEnd || onTitle) return;
  if (event.key >= "1" && event.key <= "6") playFromHand(Number(event.key) - 1);
  else if (event.key === "ArrowLeft") selectCard(Math.max(0, ui.selected - 1));
  else if (event.key === "ArrowRight") selectCard(Math.min(match.player.hand.length - 1, ui.selected + 1));
  else if (event.key === "Enter") playFromHand(ui.selected);
  else if (event.key === " ") { event.preventDefault(); endPlayerTurn(); }
});

/* ---------- boot ---------- */
$("title-fan").replaceChildren(...titleFan().map((card) => cardElement(card)));
if (shot === "table") stageTable();
else if (shot === "win") stageEnd(true);
else if (shot === "loss") stageEnd(false);
else if (shot === "title") { /* title screen is the default view */ }
else draw();

const sea = $("sea");
if (shot) paintSea(sea, 4200);
else {
  const loop = (t) => { paintSea(sea, t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
