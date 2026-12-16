// Twin Lanterns — a spot-the-difference game in three hand-drawn scenes.
// Click either picture where it differs from its twin. Find them all
// before the lanterns burn down.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import {
  soundFound, soundMiss, soundHint, soundWin, soundClick, toggleMute, isMuted,
} from './audio.js';

const W = 1280;
const H = 800;
const PANEL_Y = 150;
const LEFT_X = 24;
const RIGHT_X = W - 24 - PANEL_W;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const state = {
  screen: 'title', // title | play | clear | done | timeup
  level: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  hints: 3,
  timeLeft: 0,
  lastTick: 0,
  marks: [], // {x, y, t, kind} animated rings, panel-local coords
  misses: [], // {x, y, panel, t}
  hintAt: null, // {x, y, t}
  message: '',
  messageT: 0,
  totalFound: 0,
  shake: 0,
};

function level() {
  return LEVELS[state.level];
}

function remaining() {
  return level().diffs.length - state.found.size;
}

function startLevel(index) {
  state.level = index;
  state.found = new Set();
  state.hints = 3;
  state.timeLeft = level().seconds;
  state.marks = [];
  state.misses = [];
  state.hintAt = null;
  state.streak = 0;
  state.screen = 'play';
  say(`${level().title}: find ${level().diffs.length} differences.`);
}

function say(text) {
  statusEl.textContent = text;
  state.message = text;
  state.messageT = performance.now();
}

/* ---------------- input ---------------- */

function panelAt(mx, my) {
  if (my < PANEL_Y || my > PANEL_Y + PANEL_H) return null;
  if (mx >= LEFT_X && mx <= LEFT_X + PANEL_W) return { panel: 0, x: mx - LEFT_X, y: my - PANEL_Y };
  if (mx >= RIGHT_X && mx <= RIGHT_X + PANEL_W) return { panel: 1, x: mx - RIGHT_X, y: my - PANEL_Y };
  return null;
}

const buttons = [];

function addButton(x, y, w, h, label, action, primary = false) {
  buttons.push({ x, y, w, h, label, action, primary });
}

function handleClick(mx, my) {
  for (const b of buttons) {
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
      soundClick();
      b.action();
      return;
    }
  }
  if (state.screen !== 'play') return;
  const hit = panelAt(mx, my);
  if (!hit) return;
  const diff = level().diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - hit.x, d.y - hit.y) <= d.r + 6,
  );
  if (diff) {
    state.found.add(diff.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.totalFound += 1;
    state.marks.push({ x: diff.x, y: diff.y, t: performance.now() });
    soundFound(state.streak);
    if (remaining() === 0) {
      const bonus = Math.ceil(state.timeLeft) * 5;
      state.score += bonus;
      soundWin();
      state.screen = state.level === LEVELS.length - 1 ? 'done' : 'clear';
      say(`Scene complete. Time bonus ${bonus}.`);
    } else {
      say(`Found ${diff.label}. ${remaining()} to go. +${gained}`);
    }
  } else {
    const already = level().diffs.some(
      (d) => state.found.has(d.id) && Math.hypot(d.x - hit.x, d.y - hit.y) <= d.r + 6,
    );
    if (already) return;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 8);
    state.misses.push({ x: hit.x, y: hit.y, panel: hit.panel, t: performance.now() });
    state.shake = performance.now();
    soundMiss();
    say('Not there. Eight seconds melt away.');
  }
}

canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (W / rect.width);
  const my = (e.clientY - rect.top) * (H / rect.height);
  handleClick(mx, my);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') useHint();
  if (e.key === 'm' || e.key === 'M') toggleMute();
  if (e.key === 'r' || e.key === 'R') {
    if (state.screen === 'play') startLevel(state.level);
  }
  if (e.key === 'Enter' || e.key === ' ') {
    if (state.screen === 'title') startLevel(0);
    else if (state.screen === 'clear') startLevel(state.level + 1);
    else if (state.screen === 'done' || state.screen === 'timeup') restartGame();
  }
});

function useHint() {
  if (state.screen !== 'play' || state.hints <= 0) return;
  const left = level().diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  state.hints -= 1;
  state.score = Math.max(0, state.score - 40);
  state.hintAt = { x: d.x, y: d.y, t: performance.now() };
  soundHint();
  say('A lantern flickers near something different…');
}

function restartGame() {
  state.score = 0;
  state.totalFound = 0;
  state.bestStreak = 0;
  startLevel(0);
}

/* ---------------- drawing ---------------- */

function rr(x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function text(str, x, y, size, color, align = 'left', weight = 600) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawBackground(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1c2138');
  g.addColorStop(0.6, '#262b47');
  g.addColorStop(1, '#312a4a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // drifting paper-lantern glows
  for (let i = 0; i < 7; i++) {
    const x = 90 + i * 185 + Math.sin(now / 2600 + i * 1.7) * 14;
    const y = 18 + (i % 2) * 10 + Math.cos(now / 3100 + i) * 4;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 34);
    glow.addColorStop(0, 'rgba(255,205,130,0.32)');
    glow.addColorStop(1, 'rgba(255,205,130,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i % 2 ? '#e8a13c' : '#d96a4e';
    ctx.beginPath();
    ctx.ellipse(x, y, 10, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPanel(x, alt, now) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  rr(x - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 14, '#f3ead8');
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 9);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  level().paint(ctx, alt);
  // found markers: gold rings with a soft pulse, on both panels
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    const pulse = 1 + Math.sin(now / 420 + d.x) * 0.05;
    ctx.strokeStyle = '#ffcf5e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(d.x, d.y, (d.r * 0.82) * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(90,50,10,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(d.x, d.y, (d.r * 0.82) * pulse + 3.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  // expanding ring on the newest find
  for (const m of state.marks) {
    const age = (now - m.t) / 650;
    if (age > 1) continue;
    ctx.strokeStyle = `rgba(255,220,130,${0.9 * (1 - age)})`;
    ctx.lineWidth = 5 - age * 3;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 18 + age * 58, 0, Math.PI * 2);
    ctx.stroke();
  }
  // hint: a breathing halo, never an exact ring
  if (state.hintAt) {
    const age = (now - state.hintAt.t) / 2600;
    if (age < 1) {
      const r = 74 + Math.sin(now / 180) * 9;
      const halo = ctx.createRadialGradient(state.hintAt.x, state.hintAt.y, 8, state.hintAt.x, state.hintAt.y, r);
      halo.addColorStop(0, `rgba(255,230,160,${0.34 * (1 - age)})`);
      halo.addColorStop(1, 'rgba(255,230,160,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(state.hintAt.x, state.hintAt.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  // miss crosses, only on the panel that was clicked
  const panelIndex = x === LEFT_X ? 0 : 1;
  for (const m of state.misses) {
    if (m.panel !== panelIndex) continue;
    const age = (now - m.t) / 700;
    if (age > 1) continue;
    ctx.strokeStyle = `rgba(230,90,80,${1 - age})`;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const s = 11;
    ctx.beginPath();
    ctx.moveTo(x + m.x - s, PANEL_Y + m.y - s);
    ctx.lineTo(x + m.x + s, PANEL_Y + m.y + s);
    ctx.moveTo(x + m.x + s, PANEL_Y + m.y - s);
    ctx.lineTo(x + m.x - s, PANEL_Y + m.y + s);
    ctx.stroke();
  }
}

function drawButton(b) {
  rr(b.x, b.y, b.w, b.h, 12, b.primary ? '#e8a13c' : 'rgba(243,234,216,0.14)');
  if (!b.primary) {
    ctx.strokeStyle = 'rgba(243,234,216,0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 12);
    ctx.stroke();
  }
  text(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 21, b.primary ? '#33240e' : '#f3ead8', 'center', 700);
}

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawHud(now) {
  text('TWIN LANTERNS', 40, 52, 34, '#f6ecd2', 'left', 700);
  text(level().title, 42, 92, 21, '#cbbf9f', 'left', 500);
  // remaining counter: one lantern pip per difference
  const total = level().diffs.length;
  const pipX = W / 2 - (total * 34) / 2;
  for (let i = 0; i < total; i++) {
    const x = pipX + i * 34 + 14;
    const lit = i < state.found.size;
    ctx.fillStyle = lit ? '#ffcf5e' : 'rgba(243,234,216,0.22)';
    ctx.beginPath();
    ctx.ellipse(x, 52, 11, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = 'rgba(255,215,140,0.25)';
      ctx.beginPath();
      ctx.arc(x, 52, 19, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  text(
    state.screen === 'play' || state.screen === 'clear'
      ? `${remaining()} difference${remaining() === 1 ? '' : 's'} left`
      : level().subtitle,
    W / 2, 92, 21, '#f6ecd2', 'center', 600,
  );
  // timer bar
  const frac = Math.max(0, state.timeLeft / level().seconds);
  rr(W - 330, 38, 290, 16, 8, 'rgba(243,234,216,0.16)');
  rr(W - 330, 38, 290 * frac, 16, 8, frac < 0.18 ? '#e05a4e' : '#e8a13c');
  text(formatTime(state.timeLeft), W - 40, 82, 26, frac < 0.18 && state.screen === 'play' ? '#ff9a8a' : '#f6ecd2', 'right', 700);
  text(`Score ${state.score}`, W - 190, 82, 21, '#cbbf9f', 'right', 600);
  if (state.streak >= 2 && state.screen === 'play') {
    text(`Streak ×${state.streak}`, W / 2, 122, 19, '#ffcf5e', 'center', 700);
  }
  // footer message
  if (state.message && now - state.messageT < 4200) {
    text(state.message, W / 2, H - 44, 20, '#e9dfc6', 'center', 500);
  }
  text('Click either picture · H hint · R restart · M mute', 40, H - 44, 16, 'rgba(203,191,159,0.75)', 'left', 500);
}

function overlayPanel(title, lines) {
  rr(W / 2 - 330, 238, 660, 300, 20, 'rgba(24,26,46,0.92)');
  ctx.strokeStyle = 'rgba(232,161,60,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 330, 238, 660, 300, 20);
  ctx.stroke();
  text(title, W / 2, 300, 42, '#f6ecd2', 'center', 700);
  lines.forEach((lineStr, i) => {
    text(lineStr, W / 2, 356 + i * 34, 21, '#d9cdb0', 'center', 500);
  });
}

function draw(now) {
  buttons.length = 0;
  drawBackground(now);
  const shakeAge = (now - state.shake) / 320;
  ctx.save();
  if (shakeAge < 1 && state.shake) {
    ctx.translate(Math.sin(now / 24) * 5 * (1 - shakeAge), 0);
  }
  const alt = new Set(level().diffs.map((d) => d.id));
  drawPanel(LEFT_X, new Set(), now);
  drawPanel(RIGHT_X, alt, now);
  ctx.restore();
  drawHud(now);

  if (state.screen === 'play') {
    addButton(W - 250, H - 66, 210, 44, `Hint · ${state.hints} left`, useHint);
  }
  if (state.screen === 'title') {
    overlayPanel('Twin Lanterns', [
      'Two pictures, almost the same. Almost.',
      'Find every difference before the lanterns burn down.',
      'Three scenes: a harbor, a tea garden, a night market.',
    ]);
    addButton(W / 2 - 130, 452, 260, 56, 'Light the lanterns', () => startLevel(0), true);
  }
  if (state.screen === 'clear') {
    overlayPanel('Scene complete', [
      `Every difference found in ${level().title}.`,
      `Score ${state.score} · best streak ×${state.bestStreak}`,
      `Next: ${LEVELS[state.level + 1].title}`,
    ]);
    addButton(W / 2 - 130, 452, 260, 56, 'Next scene', () => startLevel(state.level + 1), true);
  }
  if (state.screen === 'done') {
    overlayPanel('All lanterns lit', [
      `You found all ${state.totalFound} differences.`,
      `Final score ${state.score} · best streak ×${state.bestStreak}`,
      'The twins can rest now.',
    ]);
    addButton(W / 2 - 130, 452, 260, 56, 'Play again', restartGame, true);
  }
  if (state.screen === 'timeup') {
    overlayPanel('The lanterns went out', [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${level().title}.`,
      `Score ${state.score}`,
    ]);
    addButton(W / 2 - 262, 452, 252, 56, 'Retry scene', () => startLevel(state.level), true);
    addButton(W / 2 + 10, 452, 252, 56, 'Start over', restartGame);
  }
  addButton(W - 96, 104, 56, 34, isMuted() ? 'Muted' : 'Sound', () => toggleMute());
  for (const b of buttons) drawButton(b);
}

/* ---------------- loop ---------------- */

function frame(now) {
  if (state.screen === 'play' && !shotMode) {
    const dt = Math.min(0.1, (now - state.lastTick) / 1000 || 0);
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = 'timeup';
      soundMiss();
      say('Time up.');
    }
  }
  state.lastTick = now;
  draw(now);
  requestAnimationFrame(frame);
}

/* ---------------- screenshot poses ---------------- */

function poseForShot() {
  const lvl = Math.min(LEVELS.length - 1, Math.max(0, Number(params.get('level') || 0)));
  state.level = lvl;
  state.screen = 'play';
  state.timeLeft = level().seconds * 0.62;
  const foundCount = Number(params.get('found') || 3);
  level().diffs.slice(0, foundCount).forEach((d) => state.found.add(d.id));
  state.score = foundCount * 125;
  state.streak = 3;
  state.bestStreak = 3;
  state.message = `${remaining()} differences left — the twins are not identical.`;
  state.messageT = performance.now();
  if (shotMode === 'title') state.screen = 'title';
  if (shotMode === 'done') {
    state.screen = 'done';
    state.totalFound = LEVELS.reduce((n, l) => n + l.diffs.length, 0);
    state.score = 4150;
  }
}

if (shotMode) poseForShot();
else say('Twin Lanterns: spot the difference.');
requestAnimationFrame(frame);
