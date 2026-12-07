// characters.js — Wren the apprentice, Keeper Nia, and Miso the lighthouse cat.
// Bold silhouettes first: each figure reads at a glance, even shrunk small.

import { glowDisc } from "./paint.js";

function shadow(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = "rgba(5,8,24,0.45)";
  ctx.beginPath();
  ctx.ellipse(x, y + 4, w, w * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function leg(ctx, x, y, swing, color, boot) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + swing, y + 34);
  ctx.stroke();
  ctx.fillStyle = boot;
  ctx.beginPath();
  ctx.ellipse(x + swing + 4, y + 38, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWren(ctx, x, groundY, facing, walkPhase, time) {
  const bob = walkPhase > 0 ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(time * 1.6) * 1.4;
  const top = groundY - 148 - bob;
  shadow(ctx, x, groundY, 34);
  const swing = walkPhase > 0 ? Math.sin(walkPhase) * 17 : 5;
  leg(ctx, x - 6, groundY - 44 - bob, -swing, "#26355e", "#1c1410");
  leg(ctx, x + 7, groundY - 44 - bob, swing, "#2e4070", "#241a12");
  ctx.save();
  ctx.translate(x, top);
  ctx.scale(facing, 1);
  // Teal harbour coat, flared at the hem.
  const coat = ctx.createLinearGradient(0, 34, 0, 112);
  coat.addColorStop(0, "#1f7a78");
  coat.addColorStop(1, "#124e55");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, 36);
  ctx.quadraticCurveTo(-24, 82, -27, 108);
  ctx.lineTo(27, 108);
  ctx.quadraticCurveTo(23, 78, 16, 36);
  ctx.quadraticCurveTo(0, 28, -17, 36);
  ctx.fill();
  ctx.fillStyle = "#f4c542";
  for (const by of [52, 70, 88]) {
    ctx.beginPath();
    ctx.arc(3, by, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arms: one swinging, one carrying the little storm lantern.
  ctx.strokeStyle = "#17615f";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-14, 44);
  ctx.lineTo(-26, 82 + (walkPhase > 0 ? Math.sin(walkPhase) * 7 : 0));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(15, 44);
  ctx.lineTo(31, 76);
  ctx.stroke();
  glowDisc(ctx, 38, 94, 46, "rgba(255,196,92,0.75)", 0.85);
  ctx.fillStyle = "#3a2a16";
  ctx.fillRect(30, 80, 16, 24);
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(33, 84, 10, 15);
  ctx.strokeStyle = "#20150a";
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 80, 16, 24);
  // Red scarf, the silhouette's exclamation mark.
  ctx.fillStyle = "#c93b3b";
  ctx.beginPath();
  ctx.ellipse(0, 34, 17, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-13, 36);
  ctx.quadraticCurveTo(-30, 58, -24, 84);
  ctx.lineTo(-10, 80);
  ctx.quadraticCurveTo(-14, 56, -4, 40);
  ctx.fill();
  // Head, dark bob hair, determined face.
  ctx.fillStyle = "#8a5a3b";
  ctx.beginPath();
  ctx.arc(0, 16, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#17121f";
  ctx.beginPath();
  ctx.arc(-3, 8, 17, Math.PI * 0.9, Math.PI * 2.02);
  ctx.quadraticCurveTo(8, 2, 12, 12);
  ctx.quadraticCurveTo(2, 8, -8, 13);
  ctx.quadraticCurveTo(-16, 24, -15, 34);
  ctx.lineTo(-19, 34);
  ctx.quadraticCurveTo(-21, 18, -18, 8);
  ctx.fill();
  ctx.fillStyle = "#17121f";
  ctx.beginPath();
  ctx.arc(7, 17, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5e3a22";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(8, 24, 4.5, 0.25, Math.PI * 0.75);
  ctx.stroke();
  ctx.restore();
}

export function drawKeeperNia(ctx, x, groundY, time, mood) {
  const bob = Math.sin(time * 1.3) * 1.2;
  const top = groundY - 142 - bob;
  shadow(ctx, x, groundY, 36);
  leg(ctx, x - 8, groundY - 42 - bob, -4, "#4a3421", "#17100b");
  leg(ctx, x + 9, groundY - 42 - bob, 5, "#573d26", "#1e150d");
  ctx.save();
  ctx.translate(x, top);
  const coat = ctx.createLinearGradient(0, 32, 0, 108);
  coat.addColorStop(0, "#f2b63c");
  coat.addColorStop(1, "#cf8326");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-20, 34);
  ctx.quadraticCurveTo(-27, 80, -29, 106);
  ctx.lineTo(29, 106);
  ctx.quadraticCurveTo(26, 76, 19, 34);
  ctx.quadraticCurveTo(0, 26, -20, 34);
  ctx.fill();
  ctx.fillStyle = "#7a4d16";
  ctx.fillRect(-29, 76, 58, 7);
  ctx.strokeStyle = "#d99a2e";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-17, 44);
  ctx.lineTo(-31, 76);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, 44);
  ctx.lineTo(mood === "point" ? 42 : 30, mood === "point" ? 40 : 78);
  ctx.stroke();
  ctx.fillStyle = "#6e4525";
  ctx.beginPath();
  ctx.arc(mood === "point" ? 46 : 32, mood === "point" ? 38 : 81, 6, 0, Math.PI * 2);
  ctx.fill();
  // Head, silver bun, spectacles, kind lines.
  ctx.fillStyle = "#6e4525";
  ctx.beginPath();
  ctx.arc(0, 15, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9dce6";
  ctx.beginPath();
  ctx.arc(-8, -4, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 7, 18, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(0, -3, -18, 9);
  ctx.fill();
  ctx.strokeStyle = "#2b2118";
  ctx.lineWidth = 2;
  for (const ex of [-7, 8]) {
    ctx.beginPath();
    ctx.arc(ex, 16, 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#17121f";
  ctx.beginPath();
  ctx.arc(8, 16, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#4a2c17";
  ctx.beginPath();
  ctx.arc(4, 24, 6, 0.15, Math.PI * 0.8);
  ctx.stroke();
  ctx.restore();
}

export function drawMisoCat(ctx, x, groundY, time, awake) {
  shadow(ctx, x, groundY, 40);
  ctx.save();
  ctx.translate(x, groundY);
  const breathe = Math.sin(time * 2.1) * 1.6;
  ctx.fillStyle = "#23202e";
  ctx.beginPath();
  ctx.ellipse(0, -16 + breathe * 0.3, 42, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(36, -30 + breathe * 0.3, 17, 0, Math.PI * 2);
  ctx.fill();
  for (const ear of [24, 46]) {
    ctx.beginPath();
    ctx.moveTo(ear - 7, -42);
    ctx.lineTo(ear, -58);
    ctx.lineTo(ear + 8, -42);
    ctx.fill();
  }
  ctx.strokeStyle = "#23202e";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-38, -14);
  ctx.quadraticCurveTo(-66, -26, -58, -52 + Math.sin(time * 2.4) * 5);
  ctx.stroke();
  ctx.fillStyle = awake ? "#ffd968" : "#8f96ad";
  for (const ex of [30, 43]) {
    ctx.beginPath();
    ctx.ellipse(ex, -31, 3.4, awake ? 4.6 : 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#c93b3b";
  ctx.fillRect(24, -19, 24, 6);
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.arc(38, -11, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
