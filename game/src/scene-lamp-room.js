// scene-lamp-room.js — inside the lighthouse: the great lamp, Nia's desk, Miso's rug.
// Warm stone and brass against the cold round window: the puzzle's second stage.

import { brushStrokes, glowDisc, makeRng, moonWithHalo, silhouette, starField } from "./paint.js";

export const LAMP_ROOM_GROUND = 512;

function drawStoneWall(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, "#4c3a34");
  wall.addColorStop(0.6, "#5d463a");
  wall.addColorStop(1, "#3a2b26");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);
  brushStrokes(ctx, makeRng(51), 0, 0, 1280, 470, ["#8a6a52", "#241a16", "#c9a86a"], 170, 64);
  ctx.strokeStyle = "rgba(24,16,12,0.55)";
  ctx.lineWidth = 3;
  for (let y = 58; y < 470; y += 58) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
    for (let x = (y % 116 === 0 ? 70 : 150); x < 1280; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, y - 58);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }
  // Timber beams.
  ctx.fillStyle = "#2e2013";
  ctx.fillRect(0, 0, 1280, 34);
  for (const bx of [120, 430, 820, 1140]) ctx.fillRect(bx, 0, 30, 120);
}

function drawRoundWindow(ctx, time, lampLit) {
  const x = 330;
  const y = 168;
  const r = 118;
  glowDisc(ctx, x, y, 210, "rgba(140,170,230,0.35)", 0.7);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y - r, 0, y + r);
  sky.addColorStop(0, "#16204a");
  sky.addColorStop(0.7, "#4a3568");
  sky.addColorStop(1, "#c96a4a");
  ctx.fillStyle = sky;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  starField(ctx, makeRng(88), 40, y - 20);
  moonWithHalo(ctx, x + 52, y - 48, 22);
  ctx.fillStyle = "#1d3358";
  ctx.fillRect(x - r, y + 44, r * 2, r);
  ctx.strokeStyle = "rgba(159,192,232,0.8)";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  const rng = makeRng(64);
  for (let i = 0; i < 36; i++) {
    const wy = y + 52 + rng() * 58;
    const wx = x - r + rng() * r * 1.7;
    ctx.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(time * 1.6 + i));
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + 16 + rng() * 30, wy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  silhouette(ctx, [[x - 20, y + 52], [x + 16, y + 52], [x + 8, y + 62], [x - 12, y + 62]], "#10162e");
  silhouette(ctx, [[x - 2, y + 24], [x - 2, y + 50], [x + 14, y + 50]], "#e8e2d4");
  if (lampLit) glowDisc(ctx, x, y, r, "rgba(255,220,140,0.45)", 0.8);
  ctx.restore();
  ctx.strokeStyle = "#20150a";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.lineTo(x + r, y);
  ctx.moveTo(x, y - r);
  ctx.lineTo(x, y + r);
  ctx.stroke();
}

function drawGreatLamp(ctx, state, time) {
  const x = 668;
  // Iron pedestal and brass reservoir.
  ctx.fillStyle = "#26202e";
  ctx.beginPath();
  ctx.moveTo(x - 86, 512);
  ctx.lineTo(x - 40, 392);
  ctx.lineTo(x + 40, 392);
  ctx.lineTo(x + 86, 512);
  ctx.closePath();
  ctx.fill();
  brushStrokes(ctx, makeRng(71), x - 80, 400, 160, 104, ["#5d4f7a", "#0f0c18"], 34, 36);
  const brass = ctx.createLinearGradient(x - 78, 0, x + 78, 0);
  brass.addColorStop(0, "#8a6d1a");
  brass.addColorStop(0.5, "#f4c542");
  brass.addColorStop(1, "#7a5c14");
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.ellipse(x, 386, 82, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 82, 352, 164, 34);
  ctx.beginPath();
  ctx.ellipse(x, 352, 82, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Oil gauge: empty, then full once Wren pours the can in.
  ctx.fillStyle = "#f7e8c8";
  ctx.beginPath();
  ctx.arc(x + 52, 370, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3a2a16";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = state.lampOiled ? "#2e7d4f" : "#b33a3a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 52, 370);
  const angle = state.lampOiled ? -0.7 : 2.4;
  ctx.lineTo(x + 52 + Math.cos(angle) * 12, 370 + Math.sin(angle) * 12);
  ctx.stroke();
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#f7e8c8";
  ctx.fillText("OIL", x - 34, 376);
  // Glass chimney, wick and flame.
  if (state.lampLit) {
    glowDisc(ctx, x, 238, 330, "rgba(255,205,110,0.85)", 0.95);
    const flicker = Math.sin(time * 9) * 4;
    const flame = ctx.createRadialGradient(x, 262, 2, x, 238, 74);
    flame.addColorStop(0, "#fff6d8");
    flame.addColorStop(0.45, "#ffd968");
    flame.addColorStop(1, "rgba(240,130,40,0)");
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(x - 30, 292);
    ctx.quadraticCurveTo(x - 34, 218, x + flicker, 158);
    ctx.quadraticCurveTo(x + 34, 218, x + 30, 292);
    ctx.closePath();
    ctx.fill();
  }
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = "#cfe4f4";
  ctx.beginPath();
  ctx.moveTo(x - 52, 348);
  ctx.quadraticCurveTo(x - 66, 240, x - 34, 168);
  ctx.lineTo(x + 34, 168);
  ctx.quadraticCurveTo(x + 66, 240, x + 52, 348);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#8a6d1a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 52, 348);
  ctx.quadraticCurveTo(x - 66, 240, x - 34, 168);
  ctx.moveTo(x + 52, 348);
  ctx.quadraticCurveTo(x + 66, 240, x + 34, 168);
  ctx.stroke();
  // Fresnel rings and the crown.
  ctx.strokeStyle = "rgba(244,197,66,0.75)";
  ctx.lineWidth = 5;
  for (const ry of [206, 244, 282, 318]) {
    ctx.beginPath();
    ctx.ellipse(x, ry, 62 - Math.abs(ry - 262) * 0.12, 13, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.ellipse(x, 164, 56, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  silhouette(ctx, [[x - 44, 158], [x, 104], [x + 44, 158]], "#8e2f35");
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.arc(x, 98, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2e2013";
  ctx.fillRect(x - 7, 292, 14, 58);
}

function drawDesk(ctx, state) {
  const x = 118;
  const top = 424;
  ctx.fillStyle = "#4a2f1a";
  ctx.fillRect(x, top, 300, 20);
  ctx.fillRect(x + 14, top + 20, 22, 68);
  ctx.fillRect(x + 264, top + 20, 22, 68);
  brushStrokes(ctx, makeRng(83), x, top, 300, 86, ["#a9744a", "#241408"], 36, 42);
  // Open logbook.
  ctx.save();
  ctx.translate(x + 92, top - 6);
  ctx.rotate(-0.04);
  ctx.fillStyle = "#f3e6c8";
  ctx.beginPath();
  ctx.roundRect(-72, -34, 144, 40, 5);
  ctx.fill();
  ctx.strokeStyle = "#8a6d4a";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(0, 6);
  ctx.stroke();
  ctx.strokeStyle = "rgba(58,42,22,0.75)";
  for (let ly = -24; ly < 2; ly += 8) {
    ctx.beginPath();
    ctx.moveTo(-62, ly);
    ctx.lineTo(-10, ly);
    ctx.moveTo(10, ly);
    ctx.lineTo(60, ly);
    ctx.stroke();
  }
  ctx.restore();
  // Matchbox, until Wren takes it.
  if (!state.hasMatches) {
    glowDisc(ctx, x + 238, top - 16, 54, "rgba(255,205,110,0.6)", 0.8);
    ctx.save();
    ctx.translate(x + 238, top - 14);
    ctx.rotate(-0.12);
    ctx.fillStyle = "#b33a3a";
    ctx.fillRect(-34, -16, 68, 30);
    ctx.fillStyle = "#f7e8c8";
    ctx.fillRect(-34, -6, 68, 11);
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#7a1f1f";
    ctx.fillText("MATCHES", 0, 3);
    ctx.restore();
  }
  // Candle and stacked charts.
  glowDisc(ctx, x + 292, top - 44, 58, "rgba(255,196,92,0.7)", 0.85);
  ctx.fillStyle = "#f3e6c8";
  ctx.fillRect(x + 285, top - 38, 14, 38);
  ctx.fillStyle = "#ffd968";
  ctx.beginPath();
  ctx.ellipse(x + 292, top - 46, 6, 11, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTelescopeAndStairs(ctx) {
  ctx.save();
  ctx.translate(1018, 512);
  ctx.strokeStyle = "#3a2a16";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  for (const [lx, ly] of [[-52, 0], [6, 0], [58, 0]]) {
    ctx.beginPath();
    ctx.moveTo(0, -118);
    ctx.lineTo(lx, ly);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(0, -128);
  ctx.rotate(-0.52);
  const tube = ctx.createLinearGradient(0, -18, 0, 18);
  tube.addColorStop(0, "#f4c542");
  tube.addColorStop(1, "#8a6d1a");
  ctx.fillStyle = tube;
  ctx.beginPath();
  ctx.roundRect(-96, -17, 196, 34, 15);
  ctx.fill();
  ctx.fillStyle = "#6e4525";
  ctx.fillRect(-70, -19, 26, 38);
  ctx.fillRect(52, -19, 22, 38);
  ctx.fillStyle = "#bfe0f4";
  ctx.beginPath();
  ctx.ellipse(100, 0, 8, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
  // Spiral stair hint at the right edge.
  ctx.fillStyle = "#33241a";
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(1168 + i * 8, 470 - i * 52, 112 - i * 8, 18);
  }
  ctx.strokeStyle = "#c9a227";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1172, 428);
  ctx.lineTo(1272, 176);
  ctx.stroke();
}

function drawFloorAndRug(ctx) {
  const floor = ctx.createLinearGradient(0, 462, 0, 560);
  floor.addColorStop(0, "#5d463a");
  floor.addColorStop(1, "#33241c");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 462, 1280, 98);
  brushStrokes(ctx, makeRng(97), 0, 466, 1280, 90, ["#a97c52", "#1c120c"], 110, 58);
  ctx.strokeStyle = "rgba(24,16,12,0.6)";
  ctx.lineWidth = 3;
  for (let x = 40; x < 1280; x += 150) {
    ctx.beginPath();
    ctx.moveTo(x, 468);
    ctx.lineTo(x - 34, 560);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(930, 522);
  ctx.fillStyle = "#7a2e3a";
  ctx.beginPath();
  ctx.ellipse(0, 0, 168, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f4c542";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 146, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#e8e2d4";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 112, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawExitDoor(ctx) {
  ctx.save();
  ctx.translate(66, 512);
  glowDisc(ctx, 0, -70, 86, "rgba(140,170,230,0.4)", 0.7);
  ctx.fillStyle = "#3d5a78";
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.lineTo(-42, -116);
  ctx.quadraticCurveTo(0, -152, 42, -116);
  ctx.lineTo(42, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#20150a";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.arc(26, -62, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#f7e8c8";
  ctx.fillText("OUT", 0, -104);
  ctx.restore();
}

export function drawLampRoomScene(ctx, state, time) {
  drawStoneWall(ctx);
  drawRoundWindow(ctx, time, state.lampLit);
  drawFloorAndRug(ctx);
  drawExitDoor(ctx);
  drawDesk(ctx, state);
  drawGreatLamp(ctx, state, time);
  drawTelescopeAndStairs(ctx);
  if (!state.lampLit) glowDisc(ctx, 640, 300, 560, "rgba(20,16,40,0.28)", 0.55);
}
