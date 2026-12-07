// engine.js — walking, hotspots, verbs, dialogue and the cursor that names things.
// Click a hotspot and Wren walks to it; the cursor always says what will answer back.

import { drawKeeperNia, drawMisoCat, drawWren } from "./characters.js";
import { drawInventoryStrip, itemSlotRect, verbButtonRect, VERBS } from "./inventory.js";
import { glowDisc, roundedPanel } from "./paint.js";
import { drawHarbourScene, HARBOUR_GROUND } from "./scene-harbour.js";
import { drawLampRoomScene, LAMP_ROOM_GROUND } from "./scene-lamp-room.js";
import { ITEMS, LOOK_LINES, niaDialogue, objectiveFor, REFUSALS, useLine } from "./story.js";

export const HARBOUR_HOTSPOTS = [
  { id: "signpost", name: "Signpost", x: 258, y: 430, w: 170, h: 120, standX: 330, chip: false },
  { id: "boat", name: "Rowboat", x: 402, y: 438, w: 200, h: 80, standX: 430, chip: false },
  { id: "nia", name: "Keeper Nia", x: 520, y: 430, w: 96, h: 160, standX: 592, chip: true, chipY: 338 },
  { id: "barrel", name: "Oil Barrel", x: 706, y: 462, w: 92, h: 110, standX: 652, chip: true, chipY: 386 },
  { id: "crates", name: "Crates & Rope", x: 840, y: 452, w: 150, h: 90, standX: 790, chip: false },
  { id: "door", name: "Lighthouse Door", x: 1038, y: 452, w: 96, h: 130, standX: 972, chip: true, chipY: 372 },
];

export const LAMP_ROOM_HOTSPOTS = [
  { id: "exit", name: "Door Out", x: 66, y: 442, w: 96, h: 150, standX: 150, chip: true, chipY: 330 },
  { id: "desk", name: "Nia's Desk", x: 268, y: 424, w: 300, h: 96, standX: 300, chip: true, chipY: 352 },
  { id: "window", name: "Round Window", x: 330, y: 168, w: 240, h: 240, standX: 330, chip: false },
  { id: "lamp", name: "Great Lamp", x: 668, y: 300, w: 210, h: 380, standX: 560, chip: true, chipY: 78 },
  { id: "cat", name: "Miso the Cat", x: 930, y: 486, w: 150, h: 80, standX: 842, chip: true, chipY: 410 },
  { id: "telescope", name: "Telescope", x: 1018, y: 420, w: 170, h: 170, standX: 950, chip: false },
];

export class LanternGame {
  constructor(canvas, state) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.state = state;
    this.hero = { x: 640, facing: -1, walkPhase: 0, targetX: null, pending: null };
    this.mouse = { x: 640, y: 300, inside: false };
    this.hover = null;
    this.dialogue = null;
    this.banner = null;
    this.time = 0;
    this.audio = null;
    this.bindInput();
  }

  hotspots() {
    return this.state.scene === "harbour" ? HARBOUR_HOTSPOTS : LAMP_ROOM_HOTSPOTS;
  }

  groundY() {
    return this.state.scene === "harbour" ? HARBOUR_GROUND : LAMP_ROOM_GROUND;
  }

  say(speaker, line, choices) {
    this.dialogue = { speaker, line, choices: choices || null };
  }

  narrate(line) {
    this.say("Wren", line, null);
  }

  chime(freq, when, dur) {
    try {
      if (!this.audio) this.audio = new (window.AudioContext || window.webkitAudioContext)();
      const t = this.audio.currentTime + (when || 0);
      const osc = this.audio.createOscillator();
      const gain = this.audio.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.35));
      osc.connect(gain).connect(this.audio.destination);
      osc.start(t);
      osc.stop(t + (dur || 0.35) + 0.05);
    } catch (err) {
      void err; // Sound is a garnish; silence never breaks the rescue.
    }
  }

  bindInput() {
    const pos = (event) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * (1280 / rect.width),
        y: (event.clientY - rect.top) * (720 / rect.height),
      };
    };
    this.canvas.addEventListener("mousemove", (event) => {
      this.mouse = { ...pos(event), inside: true };
      this.hover = this.pick(this.mouse.x, this.mouse.y);
    });
    this.canvas.addEventListener("mouseleave", () => {
      this.mouse.inside = false;
      this.hover = null;
    });
    this.canvas.addEventListener("click", (event) => {
      const p = pos(event);
      this.canvas.focus();
      this.handleClick(p.x, p.y);
    });
    this.canvas.addEventListener("keydown", (event) => this.handleKey(event));
  }

  pick(x, y) {
    if (this.dialogue && this.dialogue.choices) {
      const idx = this.choiceIndexAt(x, y);
      if (idx >= 0) return "choice:" + idx;
    }
    for (let i = 0; i < VERBS.length; i++) {
      const r = verbButtonRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h + 8) return "verb:" + VERBS[i].id;
    }
    for (let i = 0; i < this.state.inventory.length; i++) {
      const r = itemSlotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h + 6) {
        return "item:" + this.state.inventory[i];
      }
    }
    const spots = this.hotspots();
    for (let i = spots.length - 1; i >= 0; i--) {
      const s = spots[i];
      if (Math.abs(x - s.x) <= s.w / 2 && Math.abs(y - s.y) <= s.h / 2) return "spot:" + s.id;
    }
    return null;
  }

  choiceIndexAt(x, y) {
    if (!this.dialogue || !this.dialogue.choices) return -1;
    for (let i = 0; i < this.dialogue.choices.length; i++) {
      const r = this.choiceRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  }

  choiceRect(i) {
    return { x: 110, y: 296 + i * 46, w: 440, h: 40 };
  }

  handleKey(event) {
    const key = event.key.toLowerCase();
    if (this.dialogue && this.dialogue.choices && ["1", "2", "3", "4"].includes(key)) {
      this.chooseDialogue(Number(key) - 1);
      return;
    }
    if (key === " " || key === "enter") {
      if (this.dialogue && !this.dialogue.choices) this.dialogue = null;
      event.preventDefault();
      return;
    }
    const verb = VERBS.find((v) => v.key.toLowerCase() === key);
    if (verb) {
      this.state.verb = verb.id;
      this.state.selectedItem = null;
      return;
    }
    if (key === "arrowleft" || key === "a") this.walkTo(Math.max(70, this.hero.x - 130), null);
    if (key === "arrowright" || key === "d") this.walkTo(Math.min(1210, this.hero.x + 130), null);
    if (key === "escape") {
      this.state.selectedItem = null;
      this.dialogue = null;
    }
  }

  handleClick(x, y) {
    const picked = this.pick(x, y);
    if (picked && picked.startsWith("choice:")) {
      this.chooseDialogue(Number(picked.slice(7)));
      return;
    }
    if (this.dialogue && !this.dialogue.choices && y > 540) {
      this.dialogue = null;
      return;
    }
    if (!picked) {
      if (y < 540) this.walkTo(Math.max(70, Math.min(1210, x)), null);
      return;
    }
    if (picked.startsWith("verb:")) {
      this.state.verb = picked.slice(5);
      this.state.selectedItem = null;
      this.chime(520, 0, 0.12);
      return;
    }
    if (picked.startsWith("item:")) {
      const itemId = picked.slice(5);
      if (this.state.selectedItem === itemId) {
        this.narrate(ITEMS[itemId].hint);
        this.state.selectedItem = null;
      } else {
        this.state.selectedItem = itemId;
        this.chime(660, 0, 0.12);
      }
      return;
    }
    if (picked.startsWith("spot:")) {
      const spot = this.hotspots().find((s) => s.id === picked.slice(5));
      this.walkTo(spot.standX, () => this.actOnHotspot(spot));
    }
  }

  chooseDialogue(index) {
    const choice = this.dialogue.choices[index];
    if (!choice) return;
    if (choice.trust) this.state.niaTrust += choice.trust;
    this.state.metNia = true;
    this.chime(740, 0, 0.18);
    this.say(this.dialogue.speaker, choice.reply, null);
    this.refreshObjective();
  }

  walkTo(x, pending) {
    this.hero.targetX = x;
    this.hero.pending = pending;
    this.hero.facing = x >= this.hero.x ? 1 : -1;
  }

  refreshObjective() {
    this.state.objective = objectiveFor(this.state);
  }

  actOnHotspot(spot) {
    const state = this.state;
    this.hero.facing = spot.x >= this.hero.x ? 1 : -1;
    if (state.selectedItem) {
      const result = useLine(state, spot.id, state.selectedItem);
      state.selectedItem = null;
      if (result && REFUSALS[result]) {
        this.narrate(REFUSALS[result]);
        return;
      }
      if (result) {
        this.applyPuzzle(result);
        return;
      }
      this.narrate(REFUSALS.generic);
      return;
    }
    if (state.verb === "look") {
      this.narrate(LOOK_LINES[spot.id] || "Nothing unusual, which tonight counts as good news.");
      return;
    }
    if (state.verb === "talk") {
      this.talkTo(spot);
      return;
    }
    this.smartUse(spot);
  }

  talkTo(spot) {
    if (spot.id === "nia") {
      const talk = niaDialogue(this.state);
      this.say(talk.speaker, talk.line, talk.choices);
      if (this.state.won) this.banner = "THE LIGHT IS LIT — Port Sable is safe";
    } else if (spot.id === "cat") {
      this.state.catAwake = true;
      this.say("Miso", "Mrrp. (Translation: the matches are on the desk, and you may proceed.)", null);
    } else {
      this.narrate("No answer. The fog is not much of a conversationalist.");
    }
  }

  smartUse(spot) {
    const state = this.state;
    switch (spot.id) {
      case "nia":
        this.talkTo(spot);
        break;
      case "barrel":
        if (!state.canFilled) this.applyPuzzle("fill-can");
        else this.narrate("The can is full and sloshing. The lighthouse door is next.");
        break;
      case "door":
        if (!state.doorOpen) this.applyPuzzle("unlock-door");
        else this.enterLampRoom();
        break;
      case "exit":
        state.scene = "harbour";
        this.hero.x = 962;
        this.hero.facing = -1;
        if (state.lampLit && !state.won) {
          state.won = true;
          this.banner = "THE LIGHT IS LIT — Port Sable is safe";
          this.chime(523, 0, 0.5);
          this.chime(659, 0.16, 0.5);
          this.chime(784, 0.32, 0.8);
          this.narrate("The beam sweeps the harbour and the ferry turns, safe, for home. Tell Nia.");
        } else {
          this.narrate("Back on the quay. The fog tastes of salt and coal smoke.");
        }
        break;
      case "desk":
        if (!state.hasMatches) {
          state.hasMatches = true;
          state.readLog = true;
          state.inventory.push("matches");
          this.chime(880, 0, 0.25);
          this.narrate("Matches, dry as kindling. And the log's last line: 'Wind rising. Trust Wren.' Oh, Nia.");
        } else if (!state.readLog) {
          state.readLog = true;
          this.narrate("Forty years of tides, wrecks avoided, and teas drunk. Tonight gets a proud page.");
        } else {
          this.narrate("Tide tables and a stub of pencil. Everything a keeper needs.");
        }
        break;
      case "lamp":
        if (state.lampLit) this.narrate("It burns steady and gold. Gull Rock has nowhere to hide now.");
        else if (state.lampOiled && state.hasMatches) this.applyPuzzle("light-lamp");
        else if (state.inventory.includes("fullOilCan")) this.applyPuzzle("oil-lamp");
        else if (!state.hasMatches) this.narrate("Cold and dry. It needs oil in its belly and a match to wake it. Nia's desk, perhaps.");
        else this.narrate("Matches alone will only smoke. The lamp wants oil first.");
        break;
      case "cat":
        this.talkTo(spot);
        break;
      default:
        this.narrate(LOOK_LINES[spot.id] || "Nothing to do here but admire it.");
    }
    this.refreshObjective();
  }

  enterLampRoom() {
    this.state.scene = "lampRoom";
    this.hero.x = 180;
    this.hero.facing = 1;
    this.chime(440, 0, 0.3);
    this.narrate("Up the iron stairs, past forty years of tide marks. The lamp room smells of brass and paraffin.");
    this.refreshObjective();
  }

  applyPuzzle(result) {
    const state = this.state;
    if (result === "fill-can") {
      state.canFilled = true;
      state.inventory = state.inventory.map((i) => (i === "oilCan" ? "fullOilCan" : i));
      this.chime(392, 0, 0.3);
      this.narrate("Glug, glug, glug. The can fills with clear lamp oil. Heavy — and hopeful.");
    } else if (result === "unlock-door") {
      state.doorOpen = true;
      this.chime(330, 0, 0.2);
      this.chime(494, 0.14, 0.35);
      this.narrate("The brass key turns with a keeper's clunk. The door swings open on warm, oily air.");
      this.enterLampRoom();
      return;
    } else if (result === "oil-lamp") {
      state.lampOiled = true;
      state.inventory = state.inventory.map((i) => (i === "fullOilCan" ? "oilCan" : i));
      this.chime(392, 0, 0.3);
      this.narrate("Oil pours in a golden thread. The gauge needle climbs to FULL and sighs there.");
    } else if (result === "light-lamp") {
      state.lampLit = true;
      this.chime(659, 0, 0.4);
      this.chime(880, 0.18, 0.6);
      this.chime(1047, 0.36, 0.9);
      this.narrate("The wick catches — and the great lamp blooms into light. Outside, the beam begins its slow, saving sweep.");
    }
    this.refreshObjective();
  }

  update(dt) {
    this.time += dt;
    const hero = this.hero;
    if (hero.targetX !== null) {
      const dx = hero.targetX - hero.x;
      const step = 340 * dt;
      if (Math.abs(dx) <= step) {
        hero.x = hero.targetX;
        hero.targetX = null;
        hero.walkPhase = 0;
        const pending = hero.pending;
        hero.pending = null;
        if (pending) pending();
      } else {
        hero.x += Math.sign(dx) * step;
        hero.facing = Math.sign(dx);
        hero.walkPhase += dt * 11;
      }
    }
  }

  drawHotspotChips(ctx) {
    ctx.save();
    ctx.font = "bold 19px Georgia, serif";
    ctx.textAlign = "center";
    for (const spot of this.hotspots()) {
      if (!spot.chip) continue;
      const pulse = 0.75 + 0.25 * Math.sin(this.time * 3 + spot.x);
      const w = ctx.measureText(spot.name).width + 34;
      const x = spot.x - w / 2;
      const y = spot.chipY;
      glowDisc(ctx, spot.x, spot.y, 62, "rgba(255,205,110,0.5)", 0.35 * pulse);
      roundedPanel(ctx, x, y, w, 34, 17, "rgba(32,22,12,0.88)", "#f4c542");
      ctx.fillStyle = "#ffd968";
      ctx.beginPath();
      ctx.arc(x + 17, y + 17, 5.5 * pulse + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f7e8c8";
      ctx.fillText(spot.name, spot.x + 8, y + 24);
      ctx.strokeStyle = "rgba(244,197,66,0.65)";
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(spot.x, y + 34);
      ctx.lineTo(spot.x, spot.y - spot.h / 2 + 16);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  drawTitle(ctx) {
    ctx.save();
    roundedPanel(ctx, 22, 18, 470, 64, 14, "rgba(16,14,34,0.78)", "#c9a227");
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffd968";
    ctx.font = "bold 27px Georgia, serif";
    ctx.fillText("The Lantern Keeper's Last Tide", 40, 50);
    ctx.fillStyle = "#cfd8f4";
    ctx.font = "italic 16px Georgia, serif";
    ctx.fillText("A point-and-click rescue in Port Sable", 40, 73);
    ctx.restore();
  }

  wrapText(text, maxWidth, font) {
    const ctx = this.ctx;
    ctx.font = font;
    const words = text.split(" ");
    const lines = [""];
    for (const word of words) {
      const trial = (lines[lines.length - 1] + " " + word).trim();
      if (ctx.measureText(trial).width > maxWidth && lines[lines.length - 1]) lines.push(word);
      else lines[lines.length - 1] = trial;
    }
    return lines;
  }

  drawDialogue(ctx) {
    if (!this.dialogue) return;
    const { speaker, line, choices } = this.dialogue;
    roundedPanel(ctx, 22, 548, 1236, 94, 14, "rgba(24,17,10,0.94)", "#c9a227");
    roundedPanel(ctx, 40, 534, Math.max(120, speaker.length * 13 + 34), 34, 10, "#c93b3b", "#ffd968");
    ctx.fillStyle = "#fff3d6";
    ctx.font = "bold 20px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(speaker, 58, 558);
    ctx.fillStyle = "#f7e8c8";
    const lines = this.wrapText(line, 1180, "22px Georgia, serif").slice(0, 3);
    lines.forEach((text, i) => ctx.fillText(text, 48, 592 + i * 26));
    if (choices) {
      choices.forEach((choice, i) => {
        const r = this.choiceRect(i);
        const hot = this.hover === "choice:" + i;
        roundedPanel(ctx, r.x, r.y, r.w, r.h, 12,
          hot ? "#7a2e3a" : "rgba(32,22,12,0.92)", hot ? "#ffd968" : "#c9a227");
        ctx.fillStyle = "#ffd968";
        ctx.font = "bold 20px Georgia, serif";
        ctx.fillText(String(i + 1) + ".", r.x + 18, r.y + 27);
        ctx.fillStyle = "#f7e8c8";
        ctx.font = "21px Georgia, serif";
        ctx.fillText(choice.text, r.x + 52, r.y + 27);
      });
    }
  }

  drawBanner(ctx) {
    if (!this.banner) return;
    ctx.save();
    const w = 760;
    roundedPanel(ctx, 640 - w / 2, 96, w, 58, 16, "rgba(110,42,42,0.94)", "#ffd968");
    ctx.fillStyle = "#fff3d6";
    ctx.font = "bold 29px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(this.banner, 640, 134);
    ctx.restore();
  }

  cursorLabel() {
    if (!this.hover) return null;
    if (this.hover.startsWith("spot:")) {
      const spot = this.hotspots().find((s) => s.id === this.hover.slice(5));
      if (!spot) return null;
      const verb = this.state.selectedItem
        ? "Use " + ITEMS[this.state.selectedItem].name + " on"
        : this.state.verb[0].toUpperCase() + this.state.verb.slice(1);
      return verb + " " + spot.name;
    }
    if (this.hover.startsWith("item:")) return ITEMS[this.hover.slice(5)].name + " (click, then a hotspot)";
    if (this.hover.startsWith("verb:")) return "Verb: " + this.hover.slice(5).toUpperCase();
    return null;
  }

  drawCursor(ctx) {
    if (!this.mouse.inside) return;
    const { x, y } = this.mouse;
    glowDisc(ctx, x, y, 40, "rgba(255,205,110,0.65)", 0.75);
    ctx.save();
    ctx.fillStyle = "#ffd968";
    ctx.strokeStyle = "#2e2013";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 17, y + 15);
    ctx.lineTo(x + 8, y + 17);
    ctx.lineTo(x + 12, y + 28);
    ctx.lineTo(x + 6, y + 30);
    ctx.lineTo(x + 2, y + 19);
    ctx.lineTo(x - 4, y + 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const label = this.cursorLabel();
    if (label) {
      ctx.font = "bold 19px Georgia, serif";
      const w = ctx.measureText(label).width + 28;
      const lx = Math.min(x + 22, 1280 - w - 10);
      const ly = Math.max(12, y - 46);
      roundedPanel(ctx, lx, ly, w, 34, 10, "rgba(32,22,12,0.94)", "#ffd968");
      ctx.fillStyle = "#f7e8c8";
      ctx.textAlign = "center";
      ctx.fillText(label, lx + w / 2, ly + 24);
    }
    ctx.restore();
  }

  draw() {
    const ctx = this.ctx;
    const state = this.state;
    if (state.scene === "harbour") drawHarbourScene(ctx, state, this.time);
    else drawLampRoomScene(ctx, state, this.time);
    if (state.scene === "harbour") {
      drawKeeperNia(ctx, 520, HARBOUR_GROUND, this.time, state.metNia ? "rest" : "point");
    } else {
      drawMisoCat(ctx, 930, LAMP_ROOM_GROUND - 6, this.time, state.catAwake || state.lampLit);
    }
    drawWren(ctx, this.hero.x, this.groundY(), this.hero.facing, this.hero.walkPhase, this.time);
    this.drawHotspotChips(ctx);
    this.drawTitle(ctx);
    this.drawBanner(ctx);
    this.drawDialogue(ctx);
    drawInventoryStrip(ctx, state, this.hover);
    this.drawCursor(ctx);
  }

  start() {
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.update(dt);
      this.draw();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
}
