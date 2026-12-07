// story.js — Port Sable's one-night story: dialogue, puzzle logic, and what Nia remembers.
// The puzzle is solved from the story, never by combining everything with everything:
// fill the can, unlock the door, read the log, take the matches, oil and light the lamp.

export const ITEMS = {
  brassKey: { name: "Brass Key", hint: "Nia's spare key to the lighthouse door." },
  oilCan: { name: "Oil Can", hint: "Empty. It smells of lamp oil and good intentions." },
  fullOilCan: { name: "Full Oil Can", hint: "Heavy with lamp oil from the harbour barrel." },
  matches: { name: "Matches", hint: "Dry matches from Nia's desk. Handle with care." },
};

export function freshState() {
  return {
    scene: "harbour",
    inventory: ["brassKey", "oilCan"],
    selectedItem: null,
    verb: "use",
    canFilled: false,
    doorOpen: false,
    hasMatches: false,
    readLog: false,
    lampOiled: false,
    lampLit: false,
    metNia: false,
    niaTrust: 0,
    catAwake: false,
    won: false,
    objective: "Light the great lamp before the ferry reaches the rocks.",
  };
}

export function objectiveFor(state) {
  if (state.won) return "The light is lit. Port Sable sleeps safe tonight.";
  if (state.lampLit) return "Go back outside and tell Keeper Nia.";
  if (state.lampOiled) return "Strike a match and light the great lamp.";
  if (state.scene === "lampRoom" && !state.hasMatches) return "Find a way to light the lamp: check Nia's desk.";
  if (state.scene === "lampRoom") return "Oil the great lamp, then light it.";
  if (state.doorOpen) return "Climb to the lamp room and light the great lamp.";
  if (state.canFilled) return "Unlock the lighthouse door with the brass key.";
  return "Fill the oil can at the barrel, then unlock the lighthouse door.";
}

// Dialogue trees. Nia remembers: whether you listened, filled the can, read
// her log, and lit the lamp all change what she says next time.
export function niaDialogue(state) {
  if (state.won) {
    return {
      speaker: "Keeper Nia",
      line: "There she turns, Wren. Every ship home safe. You are a keeper now, whatever the roster says.",
      choices: [{ text: "We did it together, Nia.", reply: "Aye. And Miso supervised. Tea at mine — you have earned the good biscuits." }],
    };
  }
  if (state.lampLit) {
    return {
      speaker: "Keeper Nia",
      line: "That beam! Forty years I have watched it sweep, and it still stops my heart. Well done, apprentice.",
      choices: [{ text: "The ferry is turning for harbour.", reply: "Then we are done, and done properly. Come here, let an old keeper hug you." }],
    };
  }
  if (!state.metNia) {
    return {
      speaker: "Keeper Nia",
      line: "Wren! Thank the tide you came. My ankle turned on the quay steps and the great lamp is dark. The ferry rounds Gull Rock within the hour.",
      choices: [
        { text: "Tell me exactly what to do.", trust: 1, reply: "Fill that oil can at the barrel, unlock the door with my brass key, then oil and light the lamp. Matches are on my desk. Mind Miso." },
        { text: "Can the ferry not just wait?", reply: "In this fog, with those rocks? No, love. A dark light is a wreck waiting. Please — the can first." },
        { text: "Your ankle first, Nia.", trust: 1, reply: "Kind girl. It will keep. The ferry will not. Fill the can at the oil barrel, there — mind the tap drips." },
      ],
    };
  }
  if (state.readLog && !state.lampLit) {
    return {
      speaker: "Keeper Nia",
      line: "You read my log, then. Forty years of tides in that book. Add tonight kindly, when the lamp is lit.",
      choices: [{ text: "I will write that you never gave up.", trust: 1, reply: "Write that my apprentice climbed when I could not. Now — oil, then flame, in that order." }],
    };
  }
  if (state.canFilled && !state.doorOpen) {
    return {
      speaker: "Keeper Nia",
      line: "Good, the can is full — I can hear it slosh. Brass key in the door, Wren. It sticks; lean on it like you mean it.",
      choices: [{ text: "Leaning like I mean it.", reply: "That is the keeper's way. Up you go, and mind the third stair." }],
    };
  }
  return {
    speaker: "Keeper Nia",
    line: state.niaTrust > 0
      ? "Steady now. Oil first, then flame — the lamp forgives neither hurry nor fear."
      : "The barrel, the key, the lamp. In that order, and quickly, love.",
    choices: [{ text: "I am on it, Nia.", reply: "I know you are. That is why I sent for you and no one else." }],
  };
}

export const LOOK_LINES = {
  signpost: "Port Sable, population three hundred and one cat. The lighthouse arrow is painted fresh every spring.",
  boat: "Nia's rowboat, bailing tin and all. No rowing tonight — the lamp is the rescue.",
  crates: "Salt fish, rope, and a crate stencilled TEA in letters of great optimism.",
  barrel: "Lamp oil, the good clear kind. The brass tap drips exactly once a minute.",
  door: "The lighthouse door. Iron-bound oak, older than the harbour, and locked fast.",
  window: "Through the round window: fog, moonlight, and the ferry's lamp feeling its way home.",
  telescope: "Nia's brass telescope, aimed at Gull Rock. She has watched ten thousand tides through it.",
  desk: "Nia's desk: tide tables, a candle, and the great logbook of Port Sable light.",
  lamp: "The great lamp. Cold glass, a dry wick, and an oil gauge sitting on empty.",
  cat: "Miso, senior lighthouse cat. She supervises all rescues from the warm rug.",
};

export function useLine(state, hotspotId, itemId) {
  if (hotspotId === "barrel" && itemId === "oilCan" && !state.canFilled) return "fill-can";
  if (hotspotId === "door" && itemId === "brassKey" && !state.doorOpen) return "unlock-door";
  if (hotspotId === "lamp" && itemId === "fullOilCan" && !state.lampOiled) return "oil-lamp";
  if (hotspotId === "lamp" && itemId === "matches" && state.lampOiled && !state.lampLit) return "light-lamp";
  if (hotspotId === "lamp" && itemId === "matches" && !state.lampOiled) return "matches-too-soon";
  if (hotspotId === "cat" && itemId === "matches") return "cat-matches";
  return null;
}

export const REFUSALS = {
  "matches-too-soon": "A dry wick will only smoke and sulk. Oil first, then flame — Nia's rule.",
  "cat-matches": "Absolutely not. Miso has seniority, and she knows it.",
  generic: "That will not help the ferry. Think like a keeper: oil, door, lamp, flame.",
};
