// paint.js — shared painterly helpers: seeded brushwork, glows, silhouettes.
// Everything is drawn with canvas paths; the game ships no image files.

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function skyGradient(ctx, top, mid, horizon, height) {
  const g = ctx.createLinearGradient(0, 0, 0, height);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, height);
}

export function brushStrokes(ctx, rng, x, y, w, h, colors, count, len) {
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const bx = x + rng() * w;
    const by = y + rng() * h;
    const bl = len * (0.5 + rng());
    ctx.strokeStyle = colors[Math.floor(rng() * colors.length)];
    ctx.globalAlpha = 0.10 + rng() * 0.16;
    ctx.lineWidth = 3 + rng() * 7;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + bl * 0.5, by - 3 + rng() * 6, bx + bl, by);
    ctx.stroke();
  }
  ctx.restore();
}

export function starField(ctx, rng, count, maxY) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = rng() * 1280;
    const y = rng() * maxY;
    const r = 0.7 + rng() * 1.7;
    ctx.globalAlpha = 0.35 + rng() * 0.65;
    ctx.fillStyle = rng() > 0.8 ? "#ffe9b0" : "#eaf0ff";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function glowDisc(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

export function moonWithHalo(ctx, x, y, r) {
  glowDisc(ctx, x, y, r * 4.2, "rgba(255,240,200,0.55)", 0.8);
  ctx.save();
  ctx.fillStyle = "#fdf3d0";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(214,196,150,0.55)";
  for (const [dx, dy, cr] of [[-0.35, -0.2, 0.22], [0.3, 0.35, 0.16], [0.42, -0.42, 0.12]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, cr * r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function silhouette(ctx, points, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function roundedPanel(ctx, x, y, w, h, r, fill, stroke) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

export function litWindow(ctx, x, y, w, h, warm) {
  glowDisc(ctx, x + w / 2, y + h / 2, w * 1.5, "rgba(255,190,90,0.5)", 0.55);
  ctx.save();
  ctx.fillStyle = warm || "#ffcf7a";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#2a1c10";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.restore();
}

export function drawGull(ctx, x, y, size, flap) {
  ctx.save();
  ctx.strokeStyle = "rgba(240,244,255,0.9)";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  const lift = Math.sin(flap) * size * 0.35;
  ctx.beginPath();
  ctx.moveTo(x - size, y - lift);
  ctx.quadraticCurveTo(x - size * 0.4, y + size * 0.25, x, y);
  ctx.quadraticCurveTo(x + size * 0.4, y + size * 0.25, x + size, y - lift);
  ctx.stroke();
  ctx.restore();
}
