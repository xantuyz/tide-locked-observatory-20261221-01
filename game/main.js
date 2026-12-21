// Boot and input for The Tide-Locked Observatory: one room, one frame, three locks.
// Mouse explores the room; keyboard drives the keypad (digits), H hint, I inventory, Esc back.

import { drawObservatory, ROOM_WIDTH, ROOM_HEIGHT } from "./room.js";
import {
  ITEM_CATALOGUE, MOON_GLYPHS, MOON_NAMES, escapeRating, escapeThroughDoor,
  fitCrankAndGear, freshRoomState, hintForStalledRoom, inventoryOf,
  submitKeypadCode, takeBrassGear, takeBrassKey, turnMoonDial, unlockPadlockWithKey,
} from "./puzzles.js";
import {
  playBrassClick, playCrankRatchet, playDrawerCreak, playEscapeFanfare,
  playKeypadBeep, playLockClank, playLockRefusal, unlockAudioOnFirstGesture,
} from "./audio.js";

const canvas = document.getElementById("room-canvas");
const ctx = canvas.getContext("2d");
const hoverLabel = document.getElementById("hover-label");
const narrationLine = document.getElementById("narration-line");
const inventorySlots = document.getElementById("inventory-slots");
const escapeClock = document.getElementById("escape-clock");
const objectiveText = document.getElementById("objective-text");

let state = freshRoomState();
let hoverHotspot = null;
let keypadEntry = "";
let openOverlay = null;

const HOTSPOTS = [
  { id: "brass-key", x: 224, y: 92, w: 58, h: 104, label: () => "brass key on a hook — take it",
    visible: () => !state.hasBrassKey, act: () => { if (takeBrassKey(state)) playBrassClick(); } },
  { id: "wall-clock", x: 72, y: 62, w: 152, h: 168, label: () => "wall clock, stopped at 11:47",
    visible: () => true,
    act: () => { state.narration = "The clock stopped at 11:47 — the exact hour the tide chart calls high tide."; playBrassClick(); } },
  { id: "chart-drawer", x: 84, y: 420, w: 252, h: 140,
    label: () => (state.padlockOpen ? "chart drawer (open)" : "chart drawer — LOCK 1, brass padlock"),
    visible: () => true,
    act: () => {
      const result = unlockPadlockWithKey(state);
      if (result === "opened") { playLockClank(); playDrawerCreak(); }
      else if (result === "locked") playLockRefusal();
    } },
  { id: "telescope", x: 330, y: 300, w: 330, h: 310, label: () => "brass telescope, aimed at the moon",
    visible: () => true,
    act: () => { state.narration = "Through the telescope: a crescent moon, a half moon, a full moon — in that order, rising."; playBrassClick(); } },
  { id: "tide-window", x: 330, y: 46, w: 380, h: 392, label: () => "round tide window — the sea is climbing",
    visible: () => true,
    act: () => { state.narration = "Outside, the tide climbs the harbour wall. The frame is engraved: 11:47."; playBrassClick(); } },
  { id: "keypad-panel", x: 754, y: 164, w: 134, h: 208,
    label: () => (state.keypadOpen ? "keypad (open)" : "keypad — LOCK 2, four digits"),
    visible: () => true,
    act: () => { if (!state.keypadOpen) showOverlay("keypad"); else state.narration = "The keypad glows green: OPEN. The gear cabinet is yours."; } },
  { id: "gear-cabinet", x: 736, y: 396, w: 174, h: 182,
    label: () => (state.keypadOpen && !state.hasBrassGear ? "gear cabinet — take the brass gear" : "gear cabinet"),
    visible: () => true,
    act: () => { if (takeBrassGear(state)) playLockClank(); else if (!state.keypadOpen) playLockRefusal(); } },
  { id: "moon-dial-door", x: 944, y: 76, w: 288, h: 502,
    label: () => (state.escaped ? "the open door — dawn" : "iron door — LOCK 3, moon dial"),
    visible: () => true,
    act: () => {
      if (state.escaped) return;
      fitCrankAndGear(state);
      showOverlay("moon-dial");
    } },
];

function hotspotAt(px, py) {
  // Small, specific hotspots win over the big scenic ones behind them.
  const ordered = [...HOTSPOTS].sort((a, b) => a.w * a.h - b.w * b.h);
  return ordered.find((h) => h.visible() && px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) || null;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * ROOM_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * ROOM_HEIGHT,
  };
}

function refreshHud() {
  narrationLine.textContent = state.narration;
  const items = inventoryOf(state);
  inventorySlots.innerHTML = "";
  for (let i = 0; i < 4; i++) {
    const slot = document.createElement("div");
    slot.className = "inventory-slot";
    const itemId = items[i];
    if (itemId) {
      slot.classList.add("filled");
      if (state.heldItem === itemId) slot.classList.add("held");
      slot.innerHTML = `<span>${ITEM_CATALOGUE[itemId].icon}</span><small>${ITEM_CATALOGUE[itemId].label}</small>`;
      slot.title = itemId === "tideChart" ? "Read the tide chart" : `Hold the ${ITEM_CATALOGUE[itemId].label}`;
      slot.addEventListener("click", () => useInventoryItem(itemId));
    } else {
      slot.innerHTML = "<small>empty</small>";
    }
    inventorySlots.appendChild(slot);
  }
  const locks = state.locksOpened;
  objectiveText.textContent = state.escaped
    ? "Objective complete: out before the high tide."
    : `Objective: escape before high tide — locks open ${locks}/3.`;
}

function useInventoryItem(itemId) {
  unlockAudioOnFirstGesture();
  playBrassClick();
  if (itemId === "tideChart") { showOverlay("tide-chart"); drawTideChart(); return; }
  state.heldItem = state.heldItem === itemId ? null : itemId;
  state.narration = state.heldItem
    ? `Holding the ${ITEM_CATALOGUE[itemId].label}. Now click what it opens.`
    : `Put the ${ITEM_CATALOGUE[itemId].label} away.`;
  refreshHud();
}

const OVERLAYS = {
  keypad: document.getElementById("keypad-overlay"),
  "tide-chart": document.getElementById("tide-chart-overlay"),
  "moon-dial": document.getElementById("moon-dial-overlay"),
  escape: document.getElementById("escape-overlay"),
};

function showOverlay(name) {
  openOverlay = name;
  Object.entries(OVERLAYS).forEach(([key, el]) => { el.hidden = key !== name; });
  if (name === "keypad") { keypadEntry = ""; refreshKeypadDisplay(); }
  if (name === "moon-dial") refreshMoonDials();
  refreshHud();
}

function hideOverlays() {
  openOverlay = null;
  Object.values(OVERLAYS).forEach((el) => { el.hidden = true; });
  refreshHud();
}

function refreshKeypadDisplay() {
  document.getElementById("keypad-display").textContent =
    (keypadEntry + "____").slice(0, 4).split("").join(" ");
}

function pressKeypadDigit(digit) {
  unlockAudioOnFirstGesture();
  if (keypadEntry.length >= 4) return;
  keypadEntry += String(digit);
  playKeypadBeep(digit);
  refreshKeypadDisplay();
  if (keypadEntry.length === 4) {
    const result = submitKeypadCode(state, keypadEntry);
    if (result === "opened") {
      playLockClank();
      setTimeout(hideOverlays, 650);
    } else {
      playLockRefusal();
      keypadEntry = "";
      setTimeout(refreshKeypadDisplay, 450);
    }
    refreshHud();
  }
}

function buildKeypadKeys() {
  const keys = document.getElementById("keypad-keys");
  [1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, ""].forEach((digit) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = digit === "" ? "·" : String(digit);
    button.disabled = digit === "";
    if (digit !== "") button.addEventListener("click", () => pressKeypadDigit(digit));
    keys.appendChild(button);
  });
}

function refreshMoonDials() {
  const row = document.getElementById("moon-dial-row");
  row.innerHTML = "";
  state.moonDial.forEach((phase, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "moon-dial";
    button.innerHTML = `${MOON_GLYPHS[phase]}<small>${MOON_NAMES[phase]}</small>`;
    button.title = `Turn dial ${index + 1}`;
    button.addEventListener("click", () => {
      unlockAudioOnFirstGesture();
      turnMoonDial(state, index);
      playBrassClick();
      refreshMoonDials();
    });
    row.appendChild(button);
  });
}

function drawTideChart() {
  const chart = document.getElementById("tide-chart-canvas");
  const c = chart.getContext("2d");
  c.fillStyle = "#efe3c2";
  c.fillRect(0, 0, chart.width, chart.height);
  c.strokeStyle = "#123a44"; c.lineWidth = 3;
  c.strokeRect(10, 10, chart.width - 20, chart.height - 20);
  c.fillStyle = "#123a44";
  c.font = "bold 24px Georgia, serif"; c.textAlign = "center";
  c.fillText("HARBOUR TIDE CHART", chart.width / 2, 48);
  // Tide curve peaking at 11:47.
  c.strokeStyle = "#1d6f8c"; c.lineWidth = 4;
  c.beginPath();
  for (let x = 0; x <= 440; x += 8) {
    const y = 210 - Math.sin((x / 440) * Math.PI) * 110;
    if (x === 0) c.moveTo(40 + x, y); else c.lineTo(40 + x, y);
  }
  c.stroke();
  c.fillStyle = "#b33a2e";
  c.beginPath(); c.arc(40 + 330, 210 - Math.sin(0.75 * Math.PI) * 110, 8, 0, Math.PI * 2); c.fill();
  c.font = "bold 26px Georgia, serif";
  c.fillText("HIGH TIDE 11:47", 40 + 330, 84);
  c.fillStyle = "#123a44";
  c.font = "19px Georgia, serif";
  c.fillText("06:00        09:00        11:47        15:00", chart.width / 2, 246);
  c.font = "30px Georgia, serif";
  c.fillText("☾  →  ◐  →  ●", chart.width / 2, 284);
}

function windTheCrank() {
  unlockAudioOnFirstGesture();
  const result = escapeThroughDoor(state);
  if (result === "escaped") {
    playCrankRatchet();
    setTimeout(() => {
      playEscapeFanfare();
      const seconds = Math.floor((Date.now() - state.startedAt) / 1000);
      const stars = escapeRating(state, seconds);
      document.getElementById("escape-stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
      document.getElementById("escape-summary").textContent =
        `Out in ${formatClock(seconds)} with ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"}. ` +
        "Dawn over the harbour, and the tide goes out without you.";
      showOverlay("escape");
    }, 900);
  } else {
    playLockRefusal();
  }
  refreshHud();
}

function formatClock(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const s = String(totalSeconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function resetRoom() {
  state = freshRoomState();
  keypadEntry = "";
  hideOverlays();
  refreshHud();
}

canvas.addEventListener("pointermove", (event) => {
  const point = canvasPoint(event);
  hoverHotspot = openOverlay ? null : hotspotAt(point.x, point.y);
  if (hoverHotspot) {
    const rect = canvas.getBoundingClientRect();
    hoverLabel.hidden = false;
    hoverLabel.textContent = hoverHotspot.label();
    hoverLabel.style.left = `${event.clientX - rect.left + 16}px`;
    hoverLabel.style.top = `${event.clientY - rect.top + 14}px`;
    canvas.style.cursor = "pointer";
  } else {
    hoverLabel.hidden = true;
    canvas.style.cursor = "default";
  }
});

canvas.addEventListener("click", (event) => {
  unlockAudioOnFirstGesture();
  if (openOverlay) return;
  const point = canvasPoint(event);
  const hotspot = hotspotAt(point.x, point.y);
  if (hotspot) hotspot.act();
  else state.narration = "Stone, brass and salt air. The useful things here are labelled by their locks.";
  refreshHud();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { hideOverlays(); return; }
  if (openOverlay === "keypad" && /^[0-9]$/.test(event.key)) { pressKeypadDigit(Number(event.key)); return; }
  if (event.key.toLowerCase() === "h") askForHint();
  if (event.key.toLowerCase() === "i" && state.hasTideChart) { showOverlay("tide-chart"); drawTideChart(); }
});

function askForHint() {
  unlockAudioOnFirstGesture();
  const stalledSeconds = (Date.now() - state.lastProgressAt) / 1000;
  state.narration = stalledSeconds < 20 && state.hintsUsed === 0
    ? "The room is still talking. Give it a moment — or press Hint again if truly stuck."
    : hintForStalledRoom(state);
  if (stalledSeconds < 20 && state.hintsUsed === 0) state.hintsUsed = 1;
  playBrassClick();
  refreshHud();
}

document.getElementById("hint-button").addEventListener("click", askForHint);
document.getElementById("reset-button").addEventListener("click", resetRoom);
document.getElementById("keypad-clear").addEventListener("click", () => { keypadEntry = ""; refreshKeypadDisplay(); });
document.getElementById("keypad-close").addEventListener("click", hideOverlays);
document.getElementById("tide-chart-close").addEventListener("click", hideOverlays);
document.getElementById("moon-dial-close").addEventListener("click", hideOverlays);
document.getElementById("crank-turn-button").addEventListener("click", windTheCrank);
document.getElementById("play-again-button").addEventListener("click", resetRoom);

buildKeypadKeys();
refreshHud();

function frame(t) {
  drawObservatory(ctx, state, t, hoverHotspot);
  if (!state.escaped) {
    escapeClock.textContent = formatClock(Math.floor((Date.now() - state.startedAt) / 1000));
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
