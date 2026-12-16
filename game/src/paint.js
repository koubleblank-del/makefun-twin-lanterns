// Small canvas painting helpers shared by every scene.
// All art is drawn in code: no image files, no network.

export function skyGradient(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// A soft cloud made of overlapping ellipses.
export function cloud(ctx, x, y, scale, color) {
  ellipse(ctx, x, y, 46 * scale, 15 * scale, color);
  ellipse(ctx, x - 30 * scale, y + 5 * scale, 32 * scale, 12 * scale, color);
  ellipse(ctx, x + 32 * scale, y + 5 * scale, 34 * scale, 12 * scale, color);
  ellipse(ctx, x + 2 * scale, y - 10 * scale, 30 * scale, 14 * scale, color);
}

// A little bird: two arcs.
export function bird(ctx, x, y, scale, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 7 * scale, y, 7 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 7 * scale, y, 7 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

// Deterministic pseudo-random from a seed, so both panels match exactly.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function stars(ctx, w, h, count, seed, color = 'rgba(255,244,214,0.85)') {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 0.8 + rnd() * 1.6;
    circle(ctx, x, y, r, color);
  }
}

// A hanging paper lantern with ribs and a tassel.
export function lantern(ctx, x, y, r, body, rib) {
  ellipse(ctx, x, y, r, r * 0.86, body);
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.4;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r + 1.5, r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, x - r * 0.34, y - r * 0.98, r * 0.68, 5, '#5b3a29');
  rect(ctx, x - r * 0.34, y + r * 0.86, r * 0.68, 5, '#5b3a29');
  line(ctx, x, y + r * 0.92, x, y + r * 1.35, '#c0392b', 2.4);
  circle(ctx, x, y + r * 1.42, 3.4, '#e8b64c');
}

// A leafy tree: trunk plus layered canopy blobs.
export function tree(ctx, x, y, scale, greens) {
  rect(ctx, x - 4 * scale, y - 52 * scale, 8 * scale, 54 * scale, '#5d4030');
  const blobs = [
    [0, -86, 40], [-32, -66, 30], [32, -66, 30], [-14, -104, 30], [16, -102, 28], [0, -64, 34],
  ];
  blobs.forEach(([dx, dy, r], i) => {
    circle(ctx, x + dx * scale, y + dy * scale, r * scale, greens[i % greens.length]);
  });
}
