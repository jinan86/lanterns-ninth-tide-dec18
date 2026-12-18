// Rendering: DOM cards (crisp text at any size) over a painted sea.
// The whole table re-renders from match state after every play, so what
// the screenshots show is always the true position, never a mock-up.

import { SUITS } from "./cards.js";

const $ = (id) => document.getElementById(id);

/** One card face: cost coin, suit mark, big power, name, effect line. */
export function cardElement(card, options = {}) {
  const el = document.createElement("article");
  el.className = `card ${card.suit}${options.played ? " played" : ""}`;
  if (options.unaffordable) el.classList.add("unaffordable");
  if (options.selected) el.classList.add("selected");
  const suit = SUITS[card.suit];
  el.innerHTML =
    `<span class="cost" title="oil cost">${card.cost}</span>` +
    `<div class="suit" title="${suit.label}">${suit.icon}</div>` +
    `<div class="power">${card.power}</div>` +
    `<div class="card-name">${card.name}</div>` +
    `<div class="effect">${suit.label} · ${card.effect}</div>` +
    (options.keyHint ? `<span class="key-hint">${options.keyHint}</span>` : "");
  el.setAttribute("aria-label", `${card.name}, ${suit.label}, cost ${card.cost}, power ${card.power}, ${card.effect}`);
  return el;
}

function oilPips(duelist) {
  return "●".repeat(duelist.oil) + "○".repeat(Math.max(0, duelist.maxOil - duelist.oil));
}

/** Portrait, name, light bar, shield and oil for one duelist. */
export function renderBar(el, duelist, isKeeper) {
  const pct = Math.round((duelist.light / duelist.maxLight) * 100);
  el.innerHTML =
    `<div class="portrait${isKeeper ? " keeper" : ""}">${isKeeper ? "☾" : "☀"}</div>` +
    `<div class="duelist-name"><b>${duelist.name}</b><span>${duelist.title}</span></div>` +
    `<div class="light-wrap"><div class="light-label"><span>LIGHT</span>` +
    `<b>${duelist.light} / ${duelist.maxLight}</b></div>` +
    `<div class="light-track"><div class="light-fill${isKeeper ? " keeper" : ""}" style="width:${pct}%"></div></div></div>` +
    `<div class="stat-chip shield"><small>SHIELD</small><b>🛡 ${duelist.shield}</b></div>` +
    `<div class="stat-chip oil"><small>OIL</small><b>${duelist.oil}/${duelist.maxOil}</b>` +
    `<span class="oil-pips">${oilPips(duelist)}</span></div>` +
    `<div class="stat-chip"><small>DECK</small><b>${duelist.deck.length}</b></div>`;
}

/** Both hands, the played rows, round and score chips, and the banner. */
export function renderTable(match, ui) {
  renderBar($("keeper-bar"), match.keeper, true);
  renderBar($("player-bar"), match.player, false);

  const keeperHand = $("keeper-hand");
  keeperHand.replaceChildren(...match.keeper.hand.map((card) =>
    cardElement(card, { unaffordable: match.turn === "keeper" && card.cost > match.keeper.oil })));

  const playerHand = $("player-hand");
  playerHand.replaceChildren(...match.player.hand.map((card, i) => {
    const el = cardElement(card, {
      keyHint: String(i + 1),
      selected: ui.selected === i,
      unaffordable: card.cost > match.player.oil || match.turn !== "player",
    });
    el.addEventListener("click", () => ui.onCardClick(i));
    el.addEventListener("mouseenter", () => ui.onCardHover(i));
    return el;
  }));

  $("keeper-played").replaceChildren(
    ...match.keeper.playedThisTurn.map((card) => cardElement(card, { played: true })));
  $("player-played").replaceChildren(
    ...match.player.playedThisTurn.map((card) => cardElement(card, { played: true })));

  $("round-chip").textContent = `Round ${match.round}`;
  $("score-chip").textContent = `Score ${match.player.score} : ${match.keeper.score}`;
  $("banner").textContent = match.log;
  $("end-turn").disabled = match.turn !== "player" || match.over;
}

/** A rising damage / shield / mend number over one side of the table. */
export function spawnFloater(text, kind, overKeeper) {
  const el = document.createElement("div");
  el.className = `floater ${kind}`;
  el.textContent = text;
  el.style.left = `${640 + (Math.random() * 160 - 80)}px`;
  el.style.top = overKeeper ? "150px" : "470px";
  $("floaters").append(el);
  setTimeout(() => el.remove(), 1300);
}

export function shakeBar(isKeeper) {
  const el = $(isKeeper ? "keeper-bar" : "player-bar");
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}

/** The painted backdrop: stars, a moon, lantern glow and slow waves. */
export function paintSea(canvas, timeMs) {
  const ctx = canvas.getContext("2d");
  const t = timeMs / 1000;
  ctx.clearRect(0, 0, 1280, 720);
  for (let i = 0; i < 130; i++) {
    const x = (i * 173) % 1280, y = (i * 97) % 330;
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.fillStyle = "#dcefff";
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  const moon = ctx.createRadialGradient(1140, 86, 8, 1140, 86, 90);
  moon.addColorStop(0, "rgba(240,248,255,.95)");
  moon.addColorStop(0.35, "rgba(190,220,255,.5)");
  moon.addColorStop(1, "rgba(190,220,255,0)");
  ctx.fillStyle = moon;
  ctx.beginPath(); ctx.arc(1140, 86, 90, 0, Math.PI * 2); ctx.fill();
  for (let row = 0; row < 5; row++) {
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const y = 612 + row * 24 + Math.sin(x / 90 + t * (0.7 + row * 0.16) + row) * 7;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(120,200,225,${0.16 + row * 0.05})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  for (const x of [90, 1190]) {
    const glow = ctx.createRadialGradient(x, 360, 4, x, 360, 130);
    glow.addColorStop(0, "rgba(255,200,110,.5)");
    glow.addColorStop(1, "rgba(255,200,110,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, 360, 130, 0, Math.PI * 2); ctx.fill();
  }
}
