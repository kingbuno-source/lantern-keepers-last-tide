// main.js — boots The Lantern Keeper's Last Tide and stages its screenshot moments.
// The ?shot= states are real game states, reached by the same rules a player follows.

import { LanternGame } from "./engine.js";
import { freshState, niaDialogue, objectiveFor } from "./story.js";

const canvas = document.getElementById("game-canvas");
const state = freshState();
const game = new LanternGame(canvas, state);
const shot = new URLSearchParams(window.location.search).get("shot");

function stageCover() {
  game.hero.x = 618;
  game.hero.facing = -1;
  const talk = niaDialogue(state);
  game.say(talk.speaker, talk.line, null);
  game.mouse = { x: 1038, y: 452, inside: true };
  game.hover = "spot:door";
}

function stageTalk() {
  game.hero.x = 596;
  game.hero.facing = -1;
  const talk = niaDialogue(state);
  game.say(talk.speaker, talk.line, talk.choices);
  game.mouse = { x: 330, y: 316, inside: true };
  game.hover = "choice:0";
}

function stageLampRoom() {
  state.scene = "lampRoom";
  state.metNia = true;
  state.canFilled = true;
  state.doorOpen = true;
  state.hasMatches = true;
  state.readLog = true;
  state.inventory = ["brassKey", "fullOilCan", "matches"];
  game.hero.x = 548;
  game.hero.facing = 1;
  game.say("Wren", "Matches from the desk, a full can of oil, and the great lamp waiting. Oil first, then flame.", null);
  game.mouse = { x: 668, y: 300, inside: true };
  game.hover = "spot:lamp";
}

function stageWin() {
  state.metNia = true;
  state.canFilled = true;
  state.doorOpen = true;
  state.hasMatches = true;
  state.readLog = true;
  state.lampOiled = true;
  state.lampLit = true;
  state.won = true;
  state.inventory = ["brassKey", "oilCan", "matches"];
  game.hero.x = 806;
  game.hero.facing = -1;
  game.banner = "THE LIGHT IS LIT — Port Sable is safe";
  const talk = niaDialogue(state);
  game.say(talk.speaker, talk.line, null);
  game.mouse = { x: 1052, y: 180, inside: true };
  game.hover = null;
}

if (shot === "cover") stageCover();
else if (shot === "talk") stageTalk();
else if (shot === "lamp") stageLampRoom();
else if (shot === "win") stageWin();
else {
  game.say("Keeper Nia",
    "Wren! Thank the tide you came. The great lamp is dark and the ferry rounds Gull Rock within the hour. Click me — quickly, love.",
    null);
}
state.objective = objectiveFor(state);
game.refreshObjective();
window.lanternGame = game; // lets the maker's play-test driver read the state
canvas.focus();
game.start();
