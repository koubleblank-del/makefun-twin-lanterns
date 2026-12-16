// The three hand-drawn scenes. Each painter draws the same picture twice;
// the right panel receives the set of difference ids to alter, so a
// difference is a designed change in the drawing, never a filter trick.
// Panel space is 600 x 540.

import {
  skyGradient, circle, ellipse, rect, roundRect, poly, line,
  cloud, bird, stars, lantern, tree, seeded,
} from './paint.js';

export const PANEL_W = 600;
export const PANEL_H = 540;

/* ---------------- Level 1: Harbor at Dusk ---------------- */

function paintHarbor(ctx, alt) {
  skyGradient(ctx, PANEL_W, PANEL_H, [
    [0, '#2c3e63'], [0.42, '#7a5a7e'], [0.66, '#e08a5a'], [0.78, '#f2b879'],
  ]);
  stars(ctx, PANEL_W, 150, 46, 7);
  // low sun with halo
  circle(ctx, 452, 330, 58, 'rgba(255,190,110,0.28)');
  circle(ctx, 452, 330, 40, '#ffd9a0');
  cloud(ctx, 130, 84, 1.05, 'rgba(70,58,96,0.85)');
  cloud(ctx, 420, 60, 0.8, 'rgba(84,66,104,0.8)');
  if (!alt.has('cloud')) cloud(ctx, 300, 128, 0.62, 'rgba(240,180,150,0.55)');
  // birds: five on the left, four on the right
  const birds = [[96, 150], [140, 132], [186, 156], [232, 126], [272, 148]];
  birds.forEach(([x, y], i) => {
    if (alt.has('bird') && i === 3) return;
    bird(ctx, x, y, 0.9, '#2e2a44');
  });
  // distant headland
  poly(ctx, [[0, 352], [120, 300], [250, 338], [360, 316], [600, 356], [600, 400], [0, 400]], '#4a4468');
  // sea
  skyGradient(ctx, PANEL_W, PANEL_H, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0)']]);
  rect(ctx, 0, 392, PANEL_W, 148, '#33506e');
  const rnd = seeded(21);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * PANEL_W;
    const y = 400 + rnd() * 128;
    const len = 10 + rnd() * 30;
    line(ctx, x, y, x + len, y, rnd() > 0.82 ? 'rgba(255,190,120,0.55)' : 'rgba(160,195,225,0.35)', 2);
  }
  // sun path on the water
  for (let i = 0; i < 16; i++) {
    const y = 402 + i * 8.4;
    const wdt = 26 + i * 5.2;
    line(ctx, 452 - wdt / 2 + (i % 3) * 7, y, 452 + wdt / 2, y, 'rgba(255,205,140,0.6)', 3);
  }

  // lighthouse on the left rocks
  poly(ctx, [[18, 430], [70, 392], [128, 404], [150, 442], [10, 452]], '#3c3854');
  const lx = 82;
  poly(ctx, [[lx - 21, 404], [lx - 14, 268], [lx + 14, 268], [lx + 21, 404]], '#f3ead8');
  poly(ctx, [[lx - 18.4, 372], [lx - 16.6, 336], [lx + 16.6, 336], [lx + 18.4, 372]], '#c6503f');
  poly(ctx, [[lx - 15.4, 308], [lx - 14.6, 288], [lx + 14.6, 288], [lx + 15.4, 308]], '#c6503f');
  rect(ctx, lx - 17, 252, 34, 17, '#33304c');
  circle(ctx, lx, 244, 11, alt.has('lamp') ? '#8fd8e8' : '#ffe9a8');
  circle(ctx, lx, 244, 20, alt.has('lamp') ? 'rgba(140,220,240,0.22)' : 'rgba(255,230,160,0.25)');
  poly(ctx, [[lx - 15, 236], [lx, 218], [lx + 15, 236]], '#33304c');
  rect(ctx, lx - 5, 382, 10, 22, '#33304c');
  // light beam
  poly(ctx, [[lx + 8, 240], [330, 196], [330, 252], [lx + 8, 252]], 'rgba(255,236,180,0.13)');

  // harbor houses along the shore
  const houses = [
    [196, 356, 54, 44, '#8a5a52'], [258, 348, 48, 52, '#6f5a72'], [314, 360, 58, 40, '#7d6650'],
    [520, 352, 56, 48, '#6a5a68'],
  ];
  houses.forEach(([x, y, w, h, wall], hi) => {
    rect(ctx, x, y, w, h, wall);
    poly(ctx, [[x - 5, y], [x + w / 2, y - 20], [x + w + 5, y]], '#403a56');
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const lit = (hi * 3 + r * 3 + c) % 3 !== 1;
        let color = lit ? '#ffd98c' : '#3a3f5c';
        if (alt.has('window') && hi === 1 && r === 0 && c === 1) color = '#3a3f5c';
        rect(ctx, x + 8 + c * (w - 16) / 3, y + 9 + r * 19, 9, 12, color);
      }
    }
  });

  // sailboat centre
  const bx = 392, by = 452;
  poly(ctx, [[bx - 46, by], [bx + 52, by], [bx + 36, by + 20], [bx - 30, by + 20]], '#5d4030');
  rect(ctx, bx - 46, by - 5, 98, 7, '#7a5540');
  line(ctx, bx, by - 4, bx, by - 104, '#3a2c22', 4);
  poly(ctx, [[bx + 4, by - 100], [bx + 4, by - 12], [bx + 44, by - 12]],
    alt.has('sail') ? '#3f8f8a' : '#d96a4e');
  poly(ctx, [[bx - 4, by - 92], [bx - 4, by - 12], [bx - 36, by - 12]], '#f3ead8');
  if (!alt.has('flag')) {
    poly(ctx, [[bx, by - 104], [bx + 20, by - 98], [bx, by - 92]], '#e8b64c');
  }
  ellipse(ctx, bx + 2, by + 30, 58, 6, 'rgba(20,30,50,0.35)');

  // small rowboat
  poly(ctx, [[150, 486], [222, 486], [206, 504], [164, 504]], '#6b4a38');
  line(ctx, 196, 484, 232, 466, '#8a6a4a', 4);
  circle(ctx, 186, 478, 7, '#31435e');

  // pier foreground with lamps and a cat
  rect(ctx, 0, 508, PANEL_W, 32, '#2e2a44');
  for (let x = 14; x < PANEL_W; x += 46) rect(ctx, x, 508, 5, 32, '#3d3858');
  [70, 300, 530].forEach((x) => {
    line(ctx, x, 508, x, 462, '#241f38', 5);
    circle(ctx, x, 456, 8, '#ffe2a0');
    circle(ctx, x, 456, 17, 'rgba(255,220,150,0.2)');
  });
  if (!alt.has('cat')) {
    const cx = 428, cy = 500;
    ellipse(ctx, cx, cy, 15, 9, '#1f1b30');
    circle(ctx, cx + 14, cy - 8, 8, '#1f1b30');
    poly(ctx, [[cx + 8, cy - 14], [cx + 11, cy - 21], [cx + 14, cy - 14]], '#1f1b30');
    poly(ctx, [[cx + 15, cy - 14], [cx + 19, cy - 21], [cx + 21, cy - 13]], '#1f1b30');
    ctx.strokeStyle = '#1f1b30';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 16, cy - 4, 10, Math.PI * 0.9, Math.PI * 1.7);
    ctx.stroke();
  }
  // buoy
  const buoy = alt.has('buoy') ? '#3f8f8a' : '#d96a4e';
  poly(ctx, [[258, 470], [274, 470], [270, 452], [262, 452]], buoy);
  rect(ctx, 259, 460, 14, 5, '#f3ead8');
}

/* ---------------- Level 2: Tea Garden Morning ---------------- */

function paintGarden(ctx, alt) {
  skyGradient(ctx, PANEL_W, PANEL_H, [
    [0, '#bfe0d8'], [0.45, '#e6efd2'], [1, '#f4ecd2'],
  ]);
  circle(ctx, 512, 74, 30, '#fff3c4');
  circle(ctx, 512, 74, 48, 'rgba(255,240,190,0.4)');
  cloud(ctx, 128, 66, 0.9, 'rgba(255,255,250,0.85)');
  cloud(ctx, 330, 46, 0.65, 'rgba(255,255,250,0.7)');
  // far hills and bamboo
  poly(ctx, [[0, 210], [150, 140], [300, 196], [440, 132], [600, 200], [600, 300], [0, 300]], '#8fb996');
  poly(ctx, [[0, 260], [180, 196], [380, 248], [600, 210], [600, 330], [0, 330]], '#6f9e76');
  const rnd = seeded(33);
  for (let i = 0; i < 26; i++) {
    const x = 8 + rnd() * 584;
    const hgt = 70 + rnd() * 90;
    line(ctx, x, 300, x + (rnd() - 0.5) * 10, 300 - hgt, 'rgba(70,120,80,0.55)', 4);
  }
  // ground
  rect(ctx, 0, 300, PANEL_W, 240, '#a8c48a');
  ellipse(ctx, 300, 470, 330, 96, '#97b87c');
  // pond
  ellipse(ctx, 300, 446, 196, 66, '#7fb8b0');
  ellipse(ctx, 300, 440, 182, 58, '#93c8be');
  for (let i = 0; i < 12; i++) {
    const x = 150 + rnd() * 300;
    const y = 412 + rnd() * 62;
    line(ctx, x, y, x + 22 + rnd() * 26, y, 'rgba(255,255,255,0.4)', 2.4);
  }
  // lily pads and a lotus
  [[196, 452], [404, 466], [340, 424], [238, 486]].forEach(([x, y]) => {
    ellipse(ctx, x, y, 21, 8, '#5d9464');
    poly(ctx, [[x, y], [x + 20, y - 5], [x + 20, y + 4]], '#93c8be');
  });
  if (!alt.has('lotus')) {
    const x = 404, y = 452;
    for (const dx of [-9, 0, 9]) ellipse(ctx, x + dx, y - Math.abs(dx) * 0.4, 7, 11, '#f2a7bb');
    circle(ctx, x, y - 2, 4, '#f6d36b');
  }
  // koi
  const koi = [[252, 448, '#e8734a'], [330, 468, '#f3ead8'], [428, 436, '#e8734a']];
  koi.forEach(([x, y, c], i) => {
    if (alt.has('koi') && i === 1) return;
    ellipse(ctx, x, y, 17, 6.5, c);
    poly(ctx, [[x - 16, y], [x - 27, y - 7], [x - 27, y + 7]], c);
    circle(ctx, x + 10, y - 1.5, 2, '#2e2a44');
  });
  // arched bridge over the pond's left neck
  ctx.strokeStyle = '#a6503f';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(150, 452, 86, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.strokeStyle = '#8a4034';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(150, 446, 92, Math.PI * 1.14, Math.PI * 1.86);
  ctx.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * (1.14 + i * 0.12);
    const x = 150 + Math.cos(a) * 92;
    const y = 446 + Math.sin(a) * 92;
    line(ctx, x, y, x, y - 17, '#8a4034', 4);
    circle(ctx, x, y - 19, 4, '#c96a52');
  }
  // tea house right
  const hx = 452, hy = 300;
  rect(ctx, hx, hy, 118, 76, '#f0e4c8');
  poly(ctx, [[hx - 14, hy + 4], [hx + 59, hy - 38], [hx + 132, hy + 4]], '#5d6e5a');
  poly(ctx, [[hx - 14, hy + 4], [hx + 59, hy - 38], [hx + 132, hy + 4], [hx + 118, hy + 12], [hx, hy + 12]], '#4c5c4a');
  rect(ctx, hx + 14, hy + 22, 34, 54, '#7a5a42');
  rect(ctx, hx + 62, hy + 20, 42, 34, '#cfe0d8');
  line(ctx, hx + 83, hy + 20, hx + 83, hy + 54, '#7a5a42', 3);
  line(ctx, hx + 62, hy + 37, hx + 104, hy + 37, '#7a5a42', 3);
  // hanging lantern by the door: warm amber, or teal on the right
  line(ctx, hx + 6, hy + 6, hx + 6, hy + 26, '#5b3a29', 2);
  lantern(ctx, hx + 6, hy + 42, 14, alt.has('lantern') ? '#4fa8a0' : '#f2b04e', 'rgba(120,70,30,0.5)');
  // stone lantern left
  const sx = 66, sy = 392;
  rect(ctx, sx - 16, sy + 44, 32, 10, '#8d9291');
  rect(ctx, sx - 6, sy + 8, 12, 38, '#9aa09e');
  roundRect(ctx, sx - 17, sy - 22, 34, 30, 4, '#8d9291');
  rect(ctx, sx - 10, sy - 15, 20, 16, alt.has('flame') ? '#6d7271' : '#ffd98c');
  poly(ctx, [[sx - 24, sy - 22], [sx, sy - 42], [sx + 24, sy - 22]], '#7c8280');
  circle(ctx, sx, sy - 47, 6, '#8d9291');
  // cherry tree left with blossom clusters
  tree(ctx, 96, 330, 1.12, ['#e8a7b8', '#f0bcc8', '#df97ab', '#f4ccd6']);
  const rnd2 = seeded(51);
  for (let i = 0; i < 30; i++) {
    circle(ctx, 40 + rnd2() * 120, 196 + rnd2() * 96, 3.4, '#f7d7e0');
  }
  if (!alt.has('blossom')) {
    for (let i = 0; i < 9; i++) circle(ctx, 150 + rnd2() * 34, 232 + rnd2() * 30, 5.5, '#f2b8c8');
  }
  // pine right of the pond
  tree(ctx, 536, 448, 0.92, ['#4e7d55', '#5d8f63', '#44704c', '#679a6e']);
  // stepping stones
  [[238, 522], [300, 530], [366, 522]].forEach(([x, y]) => ellipse(ctx, x, y, 30, 9, '#b9bfae'));
  // tea set on a low table, foreground left
  rect(ctx, 120, 496, 104, 9, '#7a5a42');
  rect(ctx, 132, 505, 8, 26, '#6b4c36');
  rect(ctx, 204, 505, 8, 26, '#6b4c36');
  ellipse(ctx, 158, 488, 21, 13, '#4c6e6a');
  circle(ctx, 158, 476, 6, '#3d5c58');
  poly(ctx, [[176, 484], [194, 478], [178, 494]], '#4c6e6a');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(152, 462, 7, Math.PI * 0.2, Math.PI * 1.5);
  ctx.stroke();
  const cup = alt.has('cup') ? '#c6503f' : '#f3ead8';
  roundRect(ctx, 192, 486, 19, 11, 3, cup);
  roundRect(ctx, 132, 487, 17, 10, 3, '#f3ead8');
  // butterfly
  if (!alt.has('butterfly')) {
    const x = 356, y = 300;
    ellipse(ctx, x - 9, y - 4, 10, 6, '#e8a13c');
    ellipse(ctx, x + 9, y - 4, 10, 6, '#e8a13c');
    ellipse(ctx, x - 7, y + 5, 8, 5, '#d98a3c');
    ellipse(ctx, x + 7, y + 5, 8, 5, '#d98a3c');
    line(ctx, x, y - 7, x, y + 8, '#4a3a2a', 3);
  }
  // frog on a pad
  if (!alt.has('frog')) {
    const x = 238, y = 478;
    ellipse(ctx, x, y, 13, 9, '#6da85e');
    circle(ctx, x - 6, y - 8, 4.6, '#6da85e');
    circle(ctx, x + 6, y - 8, 4.6, '#6da85e');
    circle(ctx, x - 6, y - 8, 2, '#22301f');
    circle(ctx, x + 6, y - 8, 2, '#22301f');
  }
}

/* ---------------- Level 3: Night Market ---------------- */

function paintMarket(ctx, alt) {
  skyGradient(ctx, PANEL_W, PANEL_H, [
    [0, '#1d2340'], [0.5, '#33355c'], [1, '#4a3a5c'],
  ]);
  stars(ctx, PANEL_W, 170, 70, 13);
  // moon: full on the left, crescent on the right
  circle(ctx, 528, 66, 26, '#f6ecd2');
  if (alt.has('moon')) circle(ctx, 540, 58, 22, '#232a4a');
  cloud(ctx, 120, 58, 0.8, 'rgba(40,44,78,0.9)');
  cloud(ctx, 360, 40, 0.6, 'rgba(46,50,86,0.85)');
  // rooftops silhouette
  poly(ctx, [[0, 190], [70, 150], [150, 186], [240, 146], [330, 184], [430, 150], [520, 188], [600, 158], [600, 260], [0, 260]], '#272c4c');
  // string lights across the street
  const strings = [
    { y: 150, sag: 44 }, { y: 196, sag: 38 },
  ];
  strings.forEach(({ y, sag }, si) => {
    ctx.strokeStyle = 'rgba(20,18,36,0.9)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-6, y);
    ctx.quadraticCurveTo(300, y + sag * 2, 606, y - 8);
    ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13;
      const x = -6 + t * 612;
      const yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * (y - 8);
      if (alt.has('bulb') && si === 0 && i === 8) continue;
      const colors = ['#ffd98c', '#f2a7bb', '#8fd8e8', '#b8e0a8'];
      circle(ctx, x, yy + 9, 5.4, colors[(i + si) % 4]);
      circle(ctx, x, yy + 9, 11, 'rgba(255,220,150,0.16)');
    }
  });
  // street
  rect(ctx, 0, 452, PANEL_W, 88, '#3a3454');
  const rnd = seeded(77);
  for (let i = 0; i < 40; i++) {
    line(ctx, rnd() * PANEL_W, 462 + rnd() * 70, 30 + rnd() * 60, 0, 'rgba(0,0,0,0)', 1);
    const x = rnd() * PANEL_W;
    const y = 462 + rnd() * 70;
    line(ctx, x, y, x + 26 + rnd() * 40, y, 'rgba(190,180,220,0.16)', 2.4);
  }
  // puddle with lantern reflection
  ellipse(ctx, 318, 508, 86, 15, '#4c5a86');
  if (!alt.has('puddle')) {
    ellipse(ctx, 292, 508, 16, 5, 'rgba(242,176,78,0.75)');
    ellipse(ctx, 348, 510, 12, 4, 'rgba(242,167,187,0.7)');
  }

  // left stall: dumplings, striped awning
  const stall = (x, awningA, awningB) => {
    rect(ctx, x, 330, 168, 122, '#6b4c36');
    rect(ctx, x + 8, 344, 152, 66, '#f0dfbc');
    for (let i = 0; i < 6; i++) {
      poly(ctx, [[x - 8 + i * 31, 330], [x + 8 + i * 31, 292], [x + 39 + i * 31, 292], [x + 23 + i * 31, 330]],
        i % 2 ? awningA : awningB);
    }
    rect(ctx, x - 8, 326, 184, 8, '#54382a');
  };
  stall(28, '#c6503f', '#f3ead8');
  // steamer stacks: three high, two on the right
  const stack = (x, levels) => {
    for (let i = 0; i < levels; i++) {
      roundRect(ctx, x, 392 - i * 17, 46, 15, 5, '#d9b078');
      rect(ctx, x, 392 - i * 17, 46, 4, '#c49a5e');
    }
    ellipse(ctx, x + 23, 392 - levels * 17 + 4, 23, 6, '#e6c48e');
  };
  stack(52, alt.has('steamer') ? 2 : 3);
  stack(122, 2);
  // steam curls
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2.6;
  [70, 140].forEach((x) => {
    ctx.beginPath();
    ctx.arc(x, 330, 9, Math.PI * 0.15, Math.PI * 1.45);
    ctx.stroke();
  });
  // vendor with a cap
  circle(ctx, 160, 366, 13, '#e8b48c');
  poly(ctx, [[146, 360], [174, 360], [168, 348], [152, 348]],
    alt.has('cap') ? '#3f8f8a' : '#c6503f');
  rect(ctx, 146, 380, 28, 30, '#4c6e6a');

  // right stall: lanterns for sale
  stall(404, '#3f6e8f', '#f3ead8');
  const lanternColors = ['#e8734a', '#f2b04e', '#f2a7bb', '#8fd8e8', '#b8e0a8', '#e8734a'];
  lanternColors.forEach((c, i) => {
    const x = 432 + (i % 3) * 52;
    const y = 368 + Math.floor(i / 3) * 44;
    const body = alt.has('lanterncolor') && i === 1 ? '#8f6fd8' : c;
    line(ctx, x, y - 26, x, y - 15, '#3a2c22', 2);
    lantern(ctx, x, y, 17, body, 'rgba(90,50,30,0.45)');
  });
  // sign board with a painted star (no text: reads at any size)
  roundRect(ctx, 262, 300, 76, 52, 6, '#f3ead8');
  rect(ctx, 262, 300, 76, 10, '#c6503f');
  const star = (cx, cy, r, color) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 ? r * 0.45 : r;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    poly(ctx, pts, color);
  };
  star(300, 330, alt.has('sign') ? 9 : 15, '#e8a13c');
  line(ctx, 274, 352, 326, 352, '#8a7a5e', 3);

  // bicycle with a flower basket, centre foreground
  const wx = 268, wy = 486;
  ctx.strokeStyle = '#d8d4e8';
  ctx.lineWidth = 3.4;
  circle(ctx, wx - 34, wy, 21, 'rgba(0,0,0,0)');
  ctx.beginPath(); ctx.arc(wx - 34, wy, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(wx + 40, wy, 21, 0, Math.PI * 2); ctx.stroke();
  line(ctx, wx - 34, wy, wx + 2, wy - 26, '#c6503f', 4);
  line(ctx, wx + 2, wy - 26, wx + 40, wy, '#c6503f', 4);
  line(ctx, wx + 2, wy - 26, wx - 8, wy - 44, '#c6503f', 4);
  line(ctx, wx - 8, wy - 44, wx - 34, wy, '#c6503f', 4);
  line(ctx, wx + 40, wy, wx + 30, wy - 46, '#c6503f', 4);
  line(ctx, wx + 22, wy - 48, wx + 38, wy - 48, '#d8d4e8', 4);
  rect(ctx, wx - 20, wy - 52, 22, 6, '#3a2c22');
  if (!alt.has('basket')) {
    poly(ctx, [[wx + 34, wy - 44], [wx + 60, wy - 44], [wx + 55, wy - 24], [wx + 39, wy - 24]], '#b08954');
    circle(ctx, wx + 42, wy - 48, 6, '#f2a7bb');
    circle(ctx, wx + 52, wy - 50, 6, '#f6d36b');
    circle(ctx, wx + 47, wy - 42, 5, '#e8734a');
  }
  // cat on the stall roof edge
  if (!alt.has('cat')) {
    const cx = 196, cy = 318;
    ellipse(ctx, cx, cy, 14, 8, '#241f38');
    circle(ctx, cx - 13, cy - 7, 7.5, '#241f38');
    poly(ctx, [[cx - 19, cy - 12], [cx - 17, cy - 19], [cx - 13, cy - 13]], '#241f38');
    poly(ctx, [[cx - 11, cy - 13], [cx - 8, cy - 19], [cx - 6, cy - 12]], '#241f38');
    ctx.strokeStyle = '#241f38';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx + 15, cy - 3, 9, Math.PI * 1.1, Math.PI * 1.95);
    ctx.stroke();
  }
  // crates and jars
  rect(ctx, 36, 470, 44, 36, '#8a6a4a');
  rect(ctx, 36, 470, 44, 8, '#75573c');
  rect(ctx, 88, 482, 36, 24, '#75573c');
  ellipse(ctx, 520, 492, 17, 20, '#7a5a72');
  rect(ctx, 508, 468, 24, 8, '#644a5e');
}

export const LEVELS = [
  {
    id: 'harbor',
    title: 'Harbor at Dusk',
    subtitle: 'Eight changes hide in the evening light',
    seconds: 180,
    paint: paintHarbor,
    diffs: [
      { id: 'lamp', x: 82, y: 244, r: 30, label: 'the lighthouse lamp' },
      { id: 'cloud', x: 300, y: 128, r: 44, label: 'a pink cloud' },
      { id: 'bird', x: 232, y: 126, r: 30, label: 'one of the birds' },
      { id: 'window', x: 282, y: 363, r: 26, label: 'a lit window' },
      { id: 'sail', x: 414, y: 402, r: 42, label: 'the big sail' },
      { id: 'flag', x: 402, y: 354, r: 26, label: 'the pennant flag' },
      { id: 'cat', x: 432, y: 496, r: 34, label: 'the pier cat' },
      { id: 'buoy', x: 266, y: 461, r: 26, label: 'the buoy' },
    ],
  },
  {
    id: 'garden',
    title: 'Tea Garden Morning',
    subtitle: 'Eight quiet changes by the pond',
    seconds: 210,
    paint: paintGarden,
    diffs: [
      { id: 'blossom', x: 166, y: 248, r: 38, label: 'a blossom cluster' },
      { id: 'flame', x: 66, y: 384, r: 30, label: 'the stone lantern glow' },
      { id: 'lantern', x: 458, y: 342, r: 30, label: 'the door lantern' },
      { id: 'butterfly', x: 356, y: 300, r: 32, label: 'the butterfly' },
      { id: 'koi', x: 330, y: 468, r: 36, label: 'the white koi' },
      { id: 'lotus', x: 404, y: 452, r: 30, label: 'the lotus flower' },
      { id: 'frog', x: 238, y: 474, r: 30, label: 'the frog' },
      { id: 'cup', x: 202, y: 492, r: 28, label: 'a tea cup' },
    ],
  },
  {
    id: 'market',
    title: 'Night Market',
    subtitle: 'Nine changes under the string lights',
    seconds: 240,
    paint: paintMarket,
    diffs: [
      { id: 'moon', x: 528, y: 66, r: 36, label: 'the moon' },
      { id: 'bulb', x: 388, y: 196, r: 30, label: 'a string-light bulb' },
      { id: 'cat', x: 196, y: 314, r: 32, label: 'the roof cat' },
      { id: 'sign', x: 300, y: 330, r: 34, label: 'the sign star' },
      { id: 'steamer', x: 75, y: 362, r: 36, label: 'the steamer stack' },
      { id: 'cap', x: 160, y: 356, r: 28, label: "the vendor's cap" },
      { id: 'lanterncolor', x: 484, y: 368, r: 32, label: 'a hanging lantern' },
      { id: 'basket', x: 315, y: 440, r: 36, label: 'the flower basket' },
      { id: 'puddle', x: 318, y: 508, r: 44, label: 'the puddle reflections' },
    ],
  },
];
