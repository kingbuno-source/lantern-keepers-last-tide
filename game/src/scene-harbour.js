// scene-harbour.js — Port Sable at dusk: cottages, quay, boat and the dark lighthouse.
// Painted in layers: sky, headland, sea, quay, then the buildings that hold the story.

import { brushStrokes, drawGull, glowDisc, litWindow, makeRng, moonWithHalo, silhouette, skyGradient, starField } from "./paint.js";

export const HARBOUR_GROUND = 512;

function drawCottages(ctx, time) {
  const houses = [
    { x: 44, w: 150, h: 150, wall: "#5b4a6e", roof: "#2c2440" },
    { x: 196, w: 132, h: 118, wall: "#6e4a4a", roof: "#38262e" },
    { x: 330, w: 108, h: 92, wall: "#4a5e6e", roof: "#24303e" },
  ];
  for (const house of houses) {
    const base = 472;
    ctx.fillStyle = house.wall;
    ctx.fillRect(house.x, base - house.h, house.w, house.h);
    brushStrokes(ctx, makeRng(house.x), house.x, base - house.h, house.w, house.h,
      ["#ffffff", "#1a1430"], 26, 34);
    silhouette(ctx, [
      [house.x - 14, base - house.h],
      [house.x + house.w / 2, base - house.h - 58],
      [house.x + house.w + 14, base - house.h],
    ], house.roof);
    litWindow(ctx, house.x + 24, base - house.h + 34, 34, 44);
    litWindow(ctx, house.x + house.w - 58, base - house.h + 34, 34, 44, "#ffb35c");
    ctx.fillStyle = "#241a12";
    ctx.fillRect(house.x + house.w / 2 - 17, base - 66, 34, 66);
    glowDisc(ctx, house.x + house.w / 2, base - house.h - 66, 30, "rgba(255,210,140,0.35)", 0.5);
    void time;
  }
}

function drawSea(ctx, time, lampLit) {
  const sea = ctx.createLinearGradient(0, 330, 0, 478);
  sea.addColorStop(0, "#2c4470");
  sea.addColorStop(0.5, "#1d3358");
  sea.addColorStop(1, "#142544");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, 1280, 148);
  const rng = makeRng(77);
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < 150; i++) {
    const y = 338 + rng() * 132;
    const x = rng() * 1280;
    const w = 14 + rng() * 46 * (0.4 + (y - 330) / 148);
    const shimmer = 0.5 + 0.5 * Math.sin(time * 1.7 + i * 1.93);
    ctx.globalAlpha = 0.10 + shimmer * 0.30;
    ctx.strokeStyle = x > 820 && lampLit ? "#ffd98a" : (rng() > 0.72 ? "#ffb37a" : "#9fc0e8");
    ctx.lineWidth = 2 + rng() * 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }
  ctx.restore();
  // Moon path on the water.
  glowDisc(ctx, 1090, 402, 150, "rgba(253,243,208,0.35)", 0.55);
}

function drawRowboat(ctx, time) {
  const bob = Math.sin(time * 1.4) * 4;
  const x = 402;
  const y = 438 + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 1.1) * 0.02);
  silhouette(ctx, [[-92, 0], [92, 0], [64, 34], [-58, 34]], "#6e3b26");
  ctx.fillStyle = "#8a5232";
  ctx.fillRect(-92, -7, 184, 10);
  ctx.fillStyle = "#a9744a";
  ctx.fillRect(-52, 2, 104, 8);
  ctx.strokeStyle = "#4a2c17";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(96, -34);
  ctx.stroke();
  glowDisc(ctx, -70, -22, 40, "rgba(255,196,92,0.7)", 0.8);
  ctx.fillStyle = "#2e2013";
  ctx.fillRect(-78, -36, 16, 24);
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(-75, -32, 10, 15);
  ctx.restore();
}

function drawQuay(ctx) {
  const quay = ctx.createLinearGradient(0, 462, 0, 560);
  quay.addColorStop(0, "#4d4258");
  quay.addColorStop(1, "#2c2538");
  ctx.fillStyle = quay;
  ctx.fillRect(0, 462, 1280, 98);
  brushStrokes(ctx, makeRng(9), 0, 466, 1280, 90, ["#8d7fa8", "#171126", "#c9a86a"], 130, 52);
  ctx.strokeStyle = "rgba(16,12,28,0.65)";
  ctx.lineWidth = 3;
  for (let x = 30; x < 1280; x += 118) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x - 26, 560);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,214,150,0.16)";
  ctx.fillRect(0, 462, 1280, 5);
  // Mooring bollards with rope.
  for (const bx of [150, 560, 905]) {
    ctx.fillStyle = "#1d1826";
    ctx.fillRect(bx, 448, 20, 30);
    ctx.beginPath();
    ctx.ellipse(bx + 10, 448, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSignpost(ctx) {
  ctx.save();
  ctx.translate(258, 512);
  ctx.fillStyle = "#3a2817";
  ctx.fillRect(-6, -128, 12, 128);
  const boards = [
    { y: -126, w: 150, text: "PORT SABLE", dir: 1 },
    { y: -92, w: 132, text: "LIGHTHOUSE →", dir: 1 },
    { y: -58, w: 118, text: "← FERRY", dir: -1 },
  ];
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  for (const board of boards) {
    ctx.fillStyle = "#7a5636";
    ctx.beginPath();
    ctx.roundRect(board.dir > 0 ? -8 : -board.w + 8, board.y, board.w, 28, 5);
    ctx.fill();
    ctx.strokeStyle = "#2e2013";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#f7e8c8";
    ctx.fillText(board.text, board.dir > 0 ? board.w / 2 - 8 : -board.w / 2 + 8, board.y + 20);
  }
  ctx.restore();
}

function drawOilBarrelAndCrates(ctx, time) {
  // The oil barrel: staves, iron hoops, a brass tap that catches the light.
  ctx.save();
  ctx.translate(706, 512);
  const barrel = ctx.createLinearGradient(-34, 0, 34, 0);
  barrel.addColorStop(0, "#5e3d22");
  barrel.addColorStop(0.5, "#96683c");
  barrel.addColorStop(1, "#4c3018");
  ctx.fillStyle = barrel;
  ctx.beginPath();
  ctx.moveTo(-30, -92);
  ctx.quadraticCurveTo(-40, -46, -30, 0);
  ctx.lineTo(30, 0);
  ctx.quadraticCurveTo(40, -46, 30, -92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#33241a";
  for (const hy of [-84, -46, -10]) ctx.fillRect(-36, hy, 72, 7);
  ctx.fillStyle = "#a9744a";
  ctx.beginPath();
  ctx.arc(0, -96, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7a5636";
  ctx.beginPath();
  ctx.ellipse(0, -96, 30, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4c542";
  ctx.fillRect(24, -34, 18, 9);
  ctx.beginPath();
  ctx.arc(44, -29, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#f7e8c8";
  ctx.fillText("OIL", 0, -52);
  const drip = (time * 0.7) % 1;
  ctx.fillStyle = "rgba(244,197,66,0.9)";
  ctx.beginPath();
  ctx.arc(44, -20 + drip * 18, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Crates and a coil of rope beside it.
  for (const [cx, cy, s] of [[806, 512, 62], [872, 512, 52], [838, 452, 48]]) {
    ctx.fillStyle = "#7a5636";
    ctx.fillRect(cx - s / 2, cy - s, s, s);
    ctx.strokeStyle = "#3a2817";
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - s / 2, cy - s, s, s);
    ctx.beginPath();
    ctx.moveTo(cx - s / 2, cy - s);
    ctx.lineTo(cx + s / 2, cy);
    ctx.moveTo(cx + s / 2, cy - s);
    ctx.lineTo(cx - s / 2, cy);
    ctx.stroke();
  }
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 7;
  for (let r = 26; r > 8; r -= 8) {
    ctx.beginPath();
    ctx.ellipse(770, 508, r, r * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawLighthouse(ctx, time, lampLit, doorOpen) {
  const x = 1052;
  // Rocky point.
  silhouette(ctx, [[920, 512], [962, 446], [1030, 428], [1148, 440], [1210, 512]], "#241d33");
  brushStrokes(ctx, makeRng(31), 930, 436, 270, 70, ["#5d4f7a", "#120d20"], 46, 40);
  // Tapered tower with red bands.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 62, 452);
  ctx.lineTo(x - 40, 128);
  ctx.lineTo(x + 40, 128);
  ctx.lineTo(x + 62, 452);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = "#e8e2d4";
  ctx.fillRect(x - 64, 120, 128, 340);
  ctx.fillStyle = "#b33a3a";
  ctx.fillRect(x - 64, 196, 128, 62);
  ctx.fillRect(x - 64, 322, 128, 62);
  brushStrokes(ctx, makeRng(4), x - 62, 128, 124, 324, ["#ffffff", "#7a6a55"], 70, 30);
  const shade = ctx.createLinearGradient(x - 62, 0, x + 62, 0);
  shade.addColorStop(0, "rgba(20,16,40,0.45)");
  shade.addColorStop(0.45, "rgba(20,16,40,0)");
  shade.addColorStop(1, "rgba(20,16,40,0.55)");
  ctx.fillStyle = shade;
  ctx.fillRect(x - 64, 120, 128, 340);
  ctx.restore();
  litWindow(ctx, x - 13, 272, 26, 36, "#ffe2a0");
  // Gallery, lamp room, roof.
  ctx.fillStyle = "#2c2440";
  ctx.fillRect(x - 58, 112, 116, 16);
  for (let rx = x - 54; rx <= x + 54; rx += 13) ctx.fillRect(rx, 92, 4, 22);
  ctx.fillRect(x - 58, 88, 116, 6);
  if (lampLit) {
    const sweep = Math.sin(time * 0.55) * 0.32;
    ctx.save();
    ctx.translate(x, 66);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, -980, 0);
    beam.addColorStop(0, "rgba(255,224,150,0.85)");
    beam.addColorStop(1, "rgba(255,224,150,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-980, -120);
    ctx.lineTo(-980, 150);
    ctx.closePath();
    ctx.fill();
    ctx.rotate(Math.PI);
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-760, -95);
    ctx.lineTo(-760, 118);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    glowDisc(ctx, x, 66, 120, "rgba(255,220,140,0.9)", 0.95);
  }
  ctx.fillStyle = lampLit ? "#ffe9a8" : "#3d4a66";
  ctx.fillRect(x - 34, 40, 68, 52);
  ctx.strokeStyle = "#1d1826";
  ctx.lineWidth = 5;
  ctx.strokeRect(x - 34, 40, 68, 52);
  ctx.beginPath();
  ctx.moveTo(x, 40);
  ctx.lineTo(x, 92);
  ctx.stroke();
  silhouette(ctx, [[x - 48, 42], [x, -2], [x + 48, 42]], "#8e2f35");
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.arc(x, -6, 6, 0, Math.PI * 2);
  ctx.fill();
  // Arched door at the base: the way in.
  ctx.save();
  ctx.translate(x - 14, 512);
  glowDisc(ctx, 0, -52, 74, "rgba(255,196,92,0.55)", doorOpen ? 0.95 : 0.5);
  ctx.fillStyle = doorOpen ? "#ffca7a" : "#4a2c17";
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(-30, -78);
  ctx.quadraticCurveTo(0, -108, 30, -78);
  ctx.lineTo(30, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#20150a";
  ctx.lineWidth = 5;
  ctx.stroke();
  if (!doorOpen) {
    ctx.strokeStyle = "rgba(20,12,6,0.7)";
    ctx.lineWidth = 3;
    for (const px of [-15, 0, 15]) {
      ctx.beginPath();
      ctx.moveTo(px, -92);
      ctx.lineTo(px, 0);
      ctx.stroke();
    }
    ctx.fillStyle = "#f4c542";
    ctx.beginPath();
    ctx.arc(17, -44, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(14, -44, 6, 12);
  }
  ctx.restore();
}

export function drawHarbourScene(ctx, state, time) {
  skyGradient(ctx, "#141c44", "#4a3568", "#e8845c", 360);
  starField(ctx, makeRng(12), 130, 210);
  moonWithHalo(ctx, 1168, 74, 34);
  brushStrokes(ctx, makeRng(21), 0, 40, 900, 190,
    ["#8d6ba8", "#f2a56b", "#2c2a5e"], 90, 130);
  // Distant headland and a small ship waiting for the light.
  silhouette(ctx, [[0, 336], [150, 292], [330, 318], [520, 336]], "#232a52");
  silhouette(ctx, [[1130, 336], [1210, 306], [1280, 322], [1280, 336]], "#1d2447");
  ctx.save();
  ctx.translate(612, 326 + Math.sin(time * 1.2) * 2);
  silhouette(ctx, [[-44, 0], [44, 0], [30, 12], [-30, 12]], "#141a38");
  ctx.fillRect(-3, -34, 5, 34);
  silhouette(ctx, [[2, -34], [2, -4], [30, -4]], "#d8d2c2");
  silhouette(ctx, [[-4, -30], [-4, -4], [-26, -4]], "#b9b2a2");
  ctx.restore();
  drawSea(ctx, time, state.lampLit);
  drawCottages(ctx, time);
  drawRowboat(ctx, time);
  drawQuay(ctx);
  drawSignpost(ctx);
  drawOilBarrelAndCrates(ctx, time);
  drawLighthouse(ctx, time, state.lampLit, state.doorOpen);
  for (let i = 0; i < 5; i++) {
    const gx = 180 + i * 150 + Math.sin(time * 0.4 + i) * 26;
    drawGull(ctx, gx, 120 + (i % 3) * 34, 17, time * 6 + i * 1.7);
  }
  if (state.lampLit) glowDisc(ctx, 640, 300, 620, "rgba(255,214,140,0.20)", 0.7);
}
