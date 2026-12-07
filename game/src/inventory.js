// inventory.js — the strip along the bottom: verb buttons, item slots, objective.
// Items are drawn as bold little icons with name labels, readable at any size.

import { ITEMS } from "./story.js";
import { roundedPanel } from "./paint.js";

export const VERBS = [
  { id: "look", label: "LOOK", key: "L" },
  { id: "talk", label: "TALK", key: "T" },
  { id: "use", label: "USE", key: "U" },
];

export const STRIP_Y = 648;
export const SLOT = 76;

export function verbButtonRect(index) {
  return { x: 22 + index * 104, y: STRIP_Y + 12, w: 94, h: 48 };
}

export function itemSlotRect(index) {
  return { x: 356 + index * (SLOT + 14), y: STRIP_Y + 6, w: SLOT, h: 60 };
}

function drawBrassKey(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.strokeStyle = "#f4c542";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(-16, 0, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(30, 0);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(20, 13);
  ctx.moveTo(30, 0);
  ctx.lineTo(30, 16);
  ctx.stroke();
  ctx.restore();
}

function drawOilCan(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  const body = ctx.createLinearGradient(-20, 0, 20, 0);
  body.addColorStop(0, "#7a4d16");
  body.addColorStop(0.5, "#d99a2e");
  body.addColorStop(1, "#6e4212");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-19, 22);
  ctx.lineTo(-15, -12);
  ctx.lineTo(15, -12);
  ctx.lineTo(19, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#3a2a16";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -12);
  ctx.lineTo(30, -26);
  ctx.lineWidth = 7;
  ctx.strokeStyle = "#c9a227";
  ctx.stroke();
  ctx.fillStyle = full ? "#ffd968" : "#4a3a26";
  ctx.beginPath();
  ctx.ellipse(0, -12, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#2e2013";
  ctx.fillText(full ? "FULL" : "OIL", 0, 12);
  ctx.restore();
}

function drawMatches(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.08);
  ctx.fillStyle = "#b33a3a";
  ctx.fillRect(-30, -16, 60, 34);
  ctx.fillStyle = "#f7e8c8";
  ctx.fillRect(-30, -5, 60, 12);
  ctx.font = "bold 11px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#7a1f1f";
  ctx.fillText("MATCHES", 0, 4);
  ctx.strokeStyle = "#e8c98a";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (const dx of [-14, 2, 18]) {
    ctx.beginPath();
    ctx.moveTo(dx, -16);
    ctx.lineTo(dx + 5, -30);
    ctx.stroke();
    ctx.fillStyle = "#8e2f35";
    ctx.beginPath();
    ctx.arc(dx + 6, -32, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawItemIcon(ctx, itemId, x, y) {
  if (itemId === "brassKey") drawBrassKey(ctx, x, y);
  else if (itemId === "oilCan") drawOilCan(ctx, x, y, false);
  else if (itemId === "fullOilCan") drawOilCan(ctx, x, y, true);
  else if (itemId === "matches") drawMatches(ctx, x, y);
}

export function drawInventoryStrip(ctx, state, hover) {
  const grad = ctx.createLinearGradient(0, STRIP_Y, 0, 720);
  grad.addColorStop(0, "#2b2118");
  grad.addColorStop(1, "#171008");
  ctx.fillStyle = grad;
  ctx.fillRect(0, STRIP_Y, 1280, 72);
  ctx.fillStyle = "#c9a227";
  ctx.fillRect(0, STRIP_Y, 1280, 3);
  VERBS.forEach((verb, i) => {
    const r = verbButtonRect(i);
    const active = state.verb === verb.id && !state.selectedItem;
    roundedPanel(ctx, r.x, r.y + 8, r.w, 40, 9,
      active ? "#c93b3b" : (hover === "verb:" + verb.id ? "#5d463a" : "#3a2c1c"),
      active ? "#ffd968" : "#8a6d4a");
    ctx.font = "bold 19px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f7e8c8";
    ctx.fillText(verb.label, r.x + r.w / 2, r.y + 35);
  });
  state.inventory.forEach((itemId, i) => {
    const r = itemSlotRect(i);
    const selected = state.selectedItem === itemId;
    roundedPanel(ctx, r.x, r.y + 6, r.w, 56, 10,
      selected ? "#6e2a2a" : "#241a12",
      selected ? "#ffd968" : "#c9a227");
    drawItemIcon(ctx, itemId, r.x + r.w / 2, r.y + 34);
  });
  // Objective, right-aligned in the strip: always tells the player the next step.
  ctx.font = "italic 17px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillStyle = "#e8d9b0";
  const words = state.objective.split(" ");
  const lines = [""];
  for (const word of words) {
    if ((lines[lines.length - 1] + " " + word).length > 34) lines.push(word);
    else lines[lines.length - 1] = (lines[lines.length - 1] + " " + word).trim();
  }
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, 1256, STRIP_Y + 26 + i * 20);
  });
  void ITEMS;
}
