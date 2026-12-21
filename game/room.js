// Drawing the one room: a tide-locked observatory at midnight, all in a single frame.
// Canvas 2D only, no images: gradients, arcs and silhouettes carry the whole scene.

export const ROOM_WIDTH = 1280;
export const ROOM_HEIGHT = 620;

const INK = "#0a1626";
const WALL_TOP = "#173650";
const WALL_LOW = "#0d2238";
const BRASS = "#c9973f";
const BRASS_BRIGHT = "#f0c46a";
const PARCHMENT = "#efe3c2";
const SEAL_RED = "#b33a2e";
const TIDE_GREEN = "#57c98a";

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lockStatusChip(ctx, x, y, text, open) {
  ctx.save();
  ctx.font = "bold 15px Georgia, serif";
  const w = ctx.measureText(text).width + 26;
  roundedRect(ctx, x - w / 2, y - 14, w, 28, 14);
  ctx.fillStyle = open ? "rgba(18, 74, 46, 0.94)" : "rgba(84, 26, 20, 0.94)";
  ctx.fill();
  ctx.strokeStyle = open ? TIDE_GREEN : "#e08a7a";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = open ? "#c9f5da" : "#ffd9d0";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

function drawWallAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, ROOM_HEIGHT);
  wall.addColorStop(0, WALL_TOP);
  wall.addColorStop(0.78, WALL_LOW);
  wall.addColorStop(0.781, "#2a1d12");
  wall.addColorStop(1, "#17100a");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
  // Stone courses on the wall, faint enough to stay background.
  ctx.strokeStyle = "rgba(140, 180, 215, 0.10)";
  ctx.lineWidth = 2;
  for (let y = 64; y < 486; y += 62) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ROOM_WIDTH, y); ctx.stroke();
  }
  for (let row = 0; row < 8; row++) {
    for (let x = (row % 2) * 90; x < ROOM_WIDTH; x += 180) {
      ctx.beginPath(); ctx.moveTo(x, row * 62); ctx.lineTo(x, row * 62 + 62); ctx.stroke();
    }
  }
  // Floorboards converging to the door.
  ctx.strokeStyle = "rgba(240, 196, 106, 0.13)";
  for (let i = -6; i <= 10; i++) {
    ctx.beginPath(); ctx.moveTo(640 + i * 60, 486); ctx.lineTo(640 + i * 150, ROOM_HEIGHT); ctx.stroke();
  }
  // Worn rug under the telescope.
  ctx.save();
  ctx.translate(560, 566);
  ctx.scale(1, 0.32);
  ctx.beginPath(); ctx.arc(0, 0, 300, 0, Math.PI * 2);
  ctx.fillStyle = "#4a2430"; ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = BRASS; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 238, 0, Math.PI * 2);
  ctx.lineWidth = 4; ctx.strokeStyle = "rgba(239,227,194,0.5)"; ctx.stroke();
  ctx.restore();
}

export function drawTideWindow(ctx, state, t) {
  const cx = 520, cy = 238, r = 196;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  if (state.escaped) { sky.addColorStop(0, "#f7c873"); sky.addColorStop(1, "#e88a5a"); }
  else { sky.addColorStop(0, "#071a30"); sky.addColorStop(0.62, "#0e3550"); sky.addColorStop(1, "#14506b"); }
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Stars, fixed pattern so the frame never flickers.
  ctx.fillStyle = "rgba(255,248,220,0.9)";
  for (let i = 0; i < 70; i++) {
    const sx = cx - r + ((i * 137) % (r * 2));
    const sy = cy - r + ((i * 89) % 210);
    const twinkle = 0.55 + 0.45 * Math.sin(t * 0.0016 + i * 1.7);
    ctx.globalAlpha = state.escaped ? 0.12 : twinkle;
    ctx.fillRect(sx, sy, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
  // The moon, high and indifferent.
  const moonGlow = ctx.createRadialGradient(cx + 88, cy - 96, 8, cx + 88, cy - 96, 96);
  moonGlow.addColorStop(0, "rgba(250,240,200,0.85)");
  moonGlow.addColorStop(1, "rgba(250,240,200,0)");
  ctx.fillStyle = moonGlow;
  ctx.beginPath(); ctx.arc(cx + 88, cy - 96, 96, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f6ecd0";
  ctx.beginPath(); ctx.arc(cx + 88, cy - 96, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(190,175,140,0.55)";
  ctx.beginPath(); ctx.arc(cx + 74, cy - 108, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 102, cy - 82, 6, 0, Math.PI * 2); ctx.fill();
  // The tide: it climbs as locks open, and it is coming for the door either way.
  const tideLevel = cy + r - 58 - state.locksOpened * 34;
  ctx.fillStyle = state.escaped ? "#2e7d8c" : "#0b4a63";
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r);
  for (let x = -r; x <= r; x += 14) {
    ctx.lineTo(cx + x, tideLevel + Math.sin(t * 0.0022 + x * 0.045) * 7);
  }
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(190,235,255,0.75)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = -r; x <= r; x += 14) {
    const y = tideLevel + Math.sin(t * 0.0022 + x * 0.045) * 7;
    if (x === -r) ctx.moveTo(cx + x, y); else ctx.lineTo(cx + x, y);
  }
  ctx.stroke();
  // Moonlight path on the water.
  ctx.fillStyle = "rgba(246,236,208,0.28)";
  for (let i = 0; i < 9; i++) {
    const w = 16 + i * 9;
    ctx.fillRect(cx + 88 - w / 2 + Math.sin(t * 0.003 + i) * 5, tideLevel + 12 + i * 15, w, 4);
  }
  ctx.restore();
  // Brass porthole ring with rivets and cross bars.
  ctx.lineWidth = 20; ctx.strokeStyle = "#7d5a22";
  ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = BRASS_BRIGHT;
  ctx.beginPath(); ctx.arc(cx, cy, r + 16, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = BRASS_BRIGHT;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r + 8), cy + Math.sin(a) * (r + 8), 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(125,90,34,0.9)";
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
  // Engraved on the frame, a second whisper of the keypad clue.
  ctx.fillStyle = "rgba(239,227,194,0.85)";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("engraved: 1 1 : 4 7", cx - 118, cy + r - 26);
}

export function drawWallClock(ctx, state, t) {
  const cx = 148, cy = 138, r = 66;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
  ctx.fillStyle = "#3a2812"; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = BRASS; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = PARCHMENT; ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const numerals = ["XII", "III", "VI", "IX"];
  numerals.forEach((n, i) => {
    const a = (i / 4) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * (r - 18), cy + Math.sin(a) * (r - 18));
  });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7), 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stopped at 11:47 — the clue hidden in plain sight.
  const hourAngle = ((11 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = (47 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = INK; ctx.lineCap = "round";
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * 34, cy + Math.sin(hourAngle) * 34); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * 50, cy + Math.sin(minuteAngle) * 50); ctx.stroke();
  ctx.fillStyle = SEAL_RED;
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = PARCHMENT;
  ctx.font = "italic 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("stopped at 11:47", cx, cy - r - 26);
  // The little brass key hangs beside the clock, in plain sight, glinting.
  if (!state.hasBrassKey) {
    const kx = 252, ky = 128 + Math.sin(t * 0.002) * 2;
    ctx.strokeStyle = BRASS_BRIGHT; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(kx, 96); ctx.lineTo(kx, ky - 16); ctx.stroke();
    ctx.beginPath(); ctx.arc(kx, ky, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(kx, ky + 14); ctx.lineTo(kx, ky + 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(kx, ky + 38); ctx.lineTo(kx + 15, ky + 38); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(kx, ky + 50); ctx.lineTo(kx + 12, ky + 50); ctx.stroke();
    const glint = 0.5 + 0.5 * Math.sin(t * 0.006);
    ctx.fillStyle = `rgba(255,246,200,${0.35 + glint * 0.6})`;
    ctx.beginPath(); ctx.arc(kx + 11, ky - 9, 4 + glint * 3, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawChartDesk(ctx, state) {
  // Desk body.
  ctx.fillStyle = "#4a3018";
  ctx.fillRect(52, 424, 316, 18);
  ctx.fillStyle = "#38240f";
  ctx.fillRect(66, 442, 288, 128);
  ctx.fillStyle = "#2c1c0a";
  ctx.fillRect(78, 570, 22, 34); ctx.fillRect(320, 570, 22, 34);
  // Star charts and a candle on top.
  ctx.save();
  ctx.translate(150, 412); ctx.rotate(-0.06);
  ctx.fillStyle = PARCHMENT; ctx.fillRect(-86, -16, 172, 30);
  ctx.strokeStyle = "rgba(18,58,68,0.8)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(-30, 0, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(62, -8); ctx.moveTo(-6, 2); ctx.lineTo(50, 2); ctx.stroke();
  ctx.restore();
  const flame = 1 + Math.sin(performance.now() * 0.012) * 0.14;
  const candleGlow = ctx.createRadialGradient(306, 386, 4, 306, 386, 86);
  candleGlow.addColorStop(0, "rgba(255,190,90,0.55)");
  candleGlow.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = candleGlow;
  ctx.beginPath(); ctx.arc(306, 386, 86, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8dcc0"; ctx.fillRect(298, 392, 16, 32);
  ctx.fillStyle = "#ffb84d";
  ctx.beginPath(); ctx.ellipse(306, 384, 6, 11 * flame, 0, 0, Math.PI * 2); ctx.fill();
  // The padlocked drawer: lock 1.
  const drawerOpen = state.padlockOpen;
  ctx.fillStyle = drawerOpen ? "#1d1206" : "#54381c";
  roundedRect(ctx, 92, 462, 236, 84, 8); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
  if (drawerOpen) {
    ctx.fillStyle = "#6b4a24";
    ctx.fillRect(92, 516, 236, 30);
    ctx.fillStyle = PARCHMENT;
    ctx.font = "italic 16px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("tide chart + crank taken", 210, 484);
  }
  // Padlock on the drawer front.
  const px = 210, py = 504;
  ctx.strokeStyle = drawerOpen ? TIDE_GREEN : BRASS_BRIGHT;
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (drawerOpen) ctx.arc(px + 8, py - 16, 17, Math.PI * 0.95, Math.PI * 2.15);
  else ctx.arc(px, py - 14, 17, Math.PI, 0);
  ctx.stroke();
  roundedRect(ctx, px - 24, py - 16, 48, 42, 8);
  ctx.fillStyle = drawerOpen ? "#2e6b4a" : "#8a6420"; ctx.fill();
  ctx.strokeStyle = BRASS_BRIGHT; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(px, py + 2, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(px - 3, py + 2, 6, 12);
  lockStatusChip(ctx, 210, 436, drawerOpen ? "LOCK 1 · PADLOCK OPEN" : "LOCK 1 · PADLOCK", drawerOpen);
}

export function drawTelescope(ctx) {
  ctx.save();
  ctx.translate(452, 468);
  ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -26, 0, 26);
  tube.addColorStop(0, "#e8b45e"); tube.addColorStop(0.5, "#9a6c26"); tube.addColorStop(1, "#5e4012");
  ctx.fillStyle = tube;
  roundedRect(ctx, -170, -25, 340, 50, 22); ctx.fill();
  ctx.fillStyle = "#6e4c16";
  ctx.fillRect(96, -29, 26, 58); ctx.fillRect(-128, -29, 20, 58);
  ctx.fillStyle = "#bfe3ff";
  ctx.beginPath(); ctx.ellipse(172, 0, 10, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2c1c0a";
  ctx.fillRect(-196, -9, 30, 18);
  ctx.restore();
  ctx.strokeStyle = "#3a2812"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(452, 478); ctx.lineTo(392, 604); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(452, 478); ctx.lineTo(516, 604); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(452, 478); ctx.lineTo(452, 604); ctx.stroke();
  ctx.fillStyle = BRASS;
  ctx.beginPath(); ctx.arc(452, 474, 15, 0, Math.PI * 2); ctx.fill();
}

export function drawKeypadPanel(ctx, state) {
  const x = 762, y = 196, w = 118, h = 168;
  roundedRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = "#1b2f42"; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#04101d";
  roundedRect(ctx, x + 14, y + 14, w - 28, 38, 7); ctx.fill();
  ctx.fillStyle = state.keypadOpen ? TIDE_GREEN : "#8fe3b0";
  ctx.font = "bold 25px 'Courier New', monospace";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(state.keypadOpen ? "OPEN" : "····", x + w / 2, y + 34);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const bx = x + 16 + col * 32, by = y + 64 + row * 25;
      roundedRect(ctx, bx, by, 26, 20, 5);
      ctx.fillStyle = "#2a4a63"; ctx.fill();
      ctx.strokeStyle = "rgba(240,196,106,0.65)"; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = PARCHMENT;
      ctx.font = "bold 13px 'Courier New', monospace";
      ctx.fillText(["1","2","3","4","5","6","7","8","9","*","0","#"][row * 3 + col], bx + 13, by + 11);
    }
  }
  ctx.beginPath();
  ctx.arc(x + w - 18, y + h - 16, 6, 0, Math.PI * 2);
  ctx.fillStyle = state.keypadOpen ? TIDE_GREEN : SEAL_RED;
  ctx.fill();
  lockStatusChip(ctx, x + w / 2, y - 26, state.keypadOpen ? "LOCK 2 · KEYPAD OPEN" : "LOCK 2 · KEYPAD", state.keypadOpen);
}

export function drawGearCabinet(ctx, state) {
  const x = 744, y = 404, w = 158, h = 166;
  roundedRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = state.keypadOpen ? "#12283c" : "#24384c"; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3.5; ctx.stroke();
  if (state.keypadOpen) {
    // Open doors, gears inside; the loose brass gear waits to be taken.
    ctx.fillStyle = "#0a1a2a"; ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
    drawGear(ctx, x + 48, y + 58, 30, BRASS);
    drawGear(ctx, x + 104, y + 104, 24, "#8a6420");
    if (!state.hasBrassGear) {
      drawGear(ctx, x + 96, y + 46, 21, BRASS_BRIGHT);
      ctx.fillStyle = PARCHMENT;
      ctx.font = "italic 15px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText("take the gear", x + w / 2, y + h - 16);
    } else {
      ctx.fillStyle = "rgba(239,227,194,0.75)";
      ctx.font = "italic 15px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText("gear taken", x + w / 2, y + h - 16);
    }
  } else {
    ctx.strokeStyle = "rgba(240,196,106,0.5)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 8); ctx.lineTo(x + w / 2, y + h - 8); ctx.stroke();
    drawGear(ctx, x + w / 2, y + 66, 34, "rgba(201,151,63,0.75)");
    ctx.fillStyle = PARCHMENT;
    ctx.font = "italic 16px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("gear cabinet", x + w / 2, y + h - 34);
    ctx.fillText("(keypad holds it)", x + w / 2, y + h - 13);
  }
}

export function drawGear(ctx, cx, cy, r, colour) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = colour;
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-r * 0.18, -r * 1.22, r * 0.36, r * 0.42);
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawDoorWithThreeLocks(ctx, state, t) {
  const x = 952, y = 84, w = 272, h = 486;
  // Arched iron door.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 120);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 120);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  const iron = ctx.createLinearGradient(x, 0, x + w, 0);
  if (state.escaped) { iron.addColorStop(0, "#f2b96e"); iron.addColorStop(1, "#d97f4e"); }
  else { iron.addColorStop(0, "#2b3f52"); iron.addColorStop(0.5, "#1a2c3f"); iron.addColorStop(1, "#122334"); }
  ctx.fillStyle = iron; ctx.fill();
  ctx.clip();
  if (state.escaped) {
    ctx.fillStyle = "#ffe9b8";
    ctx.beginPath(); ctx.arc(x + w / 2, y + 190, 74, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2e7d8c";
    ctx.fillRect(x, y + 330, w, h - 330);
    ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 12, y + 352 + i * 26);
      ctx.lineTo(x + w - 12, y + 352 + i * 26 + Math.sin(t * 0.003 + i) * 4);
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = "rgba(150,190,225,0.16)"; ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y); ctx.lineTo(x + (w / 4) * i, y + h); ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(x, y + 96 + i * 96); ctx.lineTo(x + w, y + 96 + i * 96); ctx.stroke();
    }
    // Tide water creeping under the door.
    ctx.fillStyle = "rgba(20,110,140,0.55)";
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let px = 0; px <= w; px += 16) {
      ctx.lineTo(x + px, y + h - 12 - state.locksOpened * 7 + Math.sin(t * 0.004 + px * 0.08) * 3);
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 120);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 120);
  ctx.lineTo(x + w, y + h);
  ctx.strokeStyle = BRASS; ctx.lineWidth = 7; ctx.stroke();
  // Rivets down both edges.
  ctx.fillStyle = BRASS_BRIGHT;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.arc(x + 16, y + 130 + i * 50, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w - 16, y + 130 + i * 50, 5, 0, Math.PI * 2); ctx.fill();
  }
  // The moon-phase dial: lock 3, with its crank socket beside it.
  const dx = x + w / 2, dy = y + 218;
  ctx.beginPath(); ctx.arc(dx, dy, 74, 0, Math.PI * 2);
  ctx.fillStyle = "#0d2036"; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = BRASS; ctx.stroke();
  const phaseGlyphs = ["☾", "◐", "●"];
  state.moonDial.forEach((phase, i) => {
    const a = -Math.PI / 2 + (i - 1) * 0.98;
    const mx = dx + Math.cos(a) * 44, my = dy + Math.sin(a) * 44;
    ctx.beginPath(); ctx.arc(mx, my, 25, 0, Math.PI * 2);
    ctx.fillStyle = "#173650"; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = BRASS_BRIGHT; ctx.stroke();
    ctx.fillStyle = "#f6ecd0";
    ctx.font = "34px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(phaseGlyphs[phase], mx, my + 2);
  });
  ctx.fillStyle = BRASS_BRIGHT;
  ctx.font = "bold 15px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("MOON DIAL", dx, dy + 58);
  // Crank socket / fitted crank.
  const sx = x + w - 52, sy = y + 330;
  ctx.beginPath(); ctx.arc(sx, sy, 19, 0, Math.PI * 2);
  ctx.fillStyle = "#0d2036"; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = BRASS; ctx.stroke();
  if (state.crankFitted || state.escaped) {
    ctx.strokeStyle = BRASS_BRIGHT; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 34, sy - 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx + 34, sy - 30); ctx.lineTo(sx + 34, sy - 58); ctx.stroke();
    ctx.fillStyle = "#6b4a24";
    roundedRect(ctx, sx + 24, sy - 84, 20, 30, 8); ctx.fill();
  } else {
    ctx.fillStyle = "rgba(239,227,194,0.8)";
    ctx.font = "italic 14px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("crank socket", sx, sy + 40);
  }
  // Wheel handle.
  ctx.beginPath(); ctx.arc(x + 62, y + 330, 34, 0, Math.PI * 2);
  ctx.lineWidth = 8; ctx.strokeStyle = state.escaped ? TIDE_GREEN : BRASS; ctx.stroke();
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + (state.escaped ? 0.9 : 0.2);
    ctx.beginPath();
    ctx.moveTo(x + 62, y + 330);
    ctx.lineTo(x + 62 + Math.cos(a) * 34, y + 330 + Math.sin(a) * 34);
    ctx.stroke();
  }
  lockStatusChip(ctx, dx, y + 52,
    state.escaped ? "LOCK 3 · DOOR OPEN" : "LOCK 3 · MOON DIAL", state.escaped);
  ctx.fillStyle = PARCHMENT;
  ctx.font = "italic 16px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(state.escaped ? "dawn, and the way out" : "the way out — three locks deep", dx, y + h - 18);
}

export function drawShelfAndBottles(ctx) {
  ctx.fillStyle = "#3a2812";
  ctx.fillRect(24, 300, 238, 12);
  const bottles = [
    [52, 52, "#1d5c4d"], [96, 68, "#274b73"], [146, 44, "#6e2f3a"], [196, 62, "#8a6420"],
  ];
  bottles.forEach(([bx, bh, colour]) => {
    ctx.fillStyle = colour;
    roundedRect(ctx, bx, 300 - bh, 30, bh, 7); ctx.fill();
    ctx.fillRect(bx + 9, 300 - bh - 16, 12, 18);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(bx + 5, 300 - bh + 8, 6, bh - 18);
  });
  ctx.fillStyle = "rgba(239,227,194,0.8)";
  ctx.font = "italic 15px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("lamp oil · star ink · rum (empty)", 28, 336);
}

export function drawObservatory(ctx, state, t, hoverHotspot) {
  drawWallAndFloor(ctx);
  drawTideWindow(ctx, state, t);
  drawShelfAndBottles(ctx);
  drawWallClock(ctx, state, t);
  drawChartDesk(ctx, state);
  drawTelescope(ctx);
  drawKeypadPanel(ctx, state);
  drawGearCabinet(ctx, state);
  drawDoorWithThreeLocks(ctx, state, t);
  if (hoverHotspot) {
    ctx.save();
    ctx.strokeStyle = "rgba(240,196,106,0.95)";
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 7]);
    roundedRect(ctx, hoverHotspot.x, hoverHotspot.y, hoverHotspot.w, hoverHotspot.h, 14);
    ctx.stroke();
    ctx.restore();
  }
}
