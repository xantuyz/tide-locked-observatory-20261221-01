// The puzzle chain of the Tide-Locked Observatory: three locks that answer each other.
// 1. Brass padlock on the chart drawer — its key hangs in plain sight beside the clock.
// 2. Keypad on the wall — the stopped clock and the tide chart agree: high tide 11:47.
// 3. Moon dial on the door — crescent, half, full, the order the tide chart draws,
//    wound with the crank from the drawer and the gear from the keypad's cabinet.

export const KEYPAD_CODE = "1147";
export const MOON_ORDER = [0, 1, 2]; // crescent, half, full
export const MOON_NAMES = ["crescent", "half", "full"];
export const MOON_GLYPHS = ["☾", "◐", "●"];

export const ITEM_CATALOGUE = {
  brassKey: { icon: "🗝", label: "brass key" },
  tideChart: { icon: "🗺", label: "tide chart" },
  crankHandle: { icon: "⚙", label: "crank" },
  brassGear: { icon: "✦", label: "brass gear" },
};

export function freshRoomState() {
  return {
    startedAt: Date.now(),
    lastProgressAt: Date.now(),
    hintsUsed: 0,
    hasBrassKey: false,
    padlockOpen: false,
    hasTideChart: false,
    hasCrankHandle: false,
    keypadOpen: false,
    hasBrassGear: false,
    crankFitted: false,
    moonDial: [2, 0, 1], // deliberately scrambled: full, crescent, half
    escaped: false,
    locksOpened: 0,
    heldItem: null,
    narration: "The iron door has three locks. Somewhere in plain sight, this room keeps its answers.",
  };
}

export function inventoryOf(state) {
  const items = [];
  if (state.hasBrassKey && !state.padlockOpen) items.push("brassKey");
  if (state.hasTideChart) items.push("tideChart");
  if (state.hasCrankHandle && !state.crankFitted) items.push("crankHandle");
  if (state.hasBrassGear && !state.crankFitted) items.push("brassGear");
  return items;
}

function progress(state, narration) {
  state.lastProgressAt = Date.now();
  state.narration = narration;
  state.locksOpened =
    (state.padlockOpen ? 1 : 0) + (state.keypadOpen ? 1 : 0) + (state.escaped ? 1 : 0);
}

export function takeBrassKey(state) {
  if (state.hasBrassKey) return false;
  state.hasBrassKey = true;
  progress(state, "Taken: the little brass key that hung beside the clock, in plain sight all along.");
  return true;
}

export function unlockPadlockWithKey(state) {
  if (state.padlockOpen) {
    state.narration = "The drawer stands open: tide chart and crank already taken.";
    return "already";
  }
  if (!state.hasBrassKey) {
    state.narration = "A brass padlock on the chart drawer. Its key must hang somewhere obvious…";
    return "locked";
  }
  state.padlockOpen = true;
  state.hasTideChart = true;
  state.hasCrankHandle = true;
  state.heldItem = null;
  progress(state, "Lock 1 open. Inside: a tide chart (high tide 11:47, moon order drawn) and a crank handle.");
  return "opened";
}

export function submitKeypadCode(state, entered) {
  if (state.keypadOpen) return "already";
  if (entered !== KEYPAD_CODE) {
    state.narration = "The keypad buzzes, unimpressed. The room remembers the hour of the tide.";
    return "refused";
  }
  state.keypadOpen = true;
  progress(state, "Lock 2 open — 11:47, the stopped clock's hour. The gear cabinet clicks unlocked.");
  return "opened";
}

export function takeBrassGear(state) {
  if (!state.keypadOpen) {
    state.narration = "The gear cabinet is held shut by the keypad lock beside it.";
    return false;
  }
  if (state.hasBrassGear) return false;
  state.hasBrassGear = true;
  progress(state, "Taken: a heavy brass gear, exactly the door dial's missing tooth.");
  return true;
}

export function fitCrankAndGear(state) {
  if (state.crankFitted) return "fitted";
  if (!state.hasCrankHandle && !state.hasBrassGear) {
    state.narration = "The door dial wants a crank and a gear before it will turn. Both are locked away in this room.";
    return "missing-both";
  }
  if (!state.hasCrankHandle) {
    state.narration = "The gear fits, but there is no crank to wind it. Something padlocked must hold one.";
    return "missing-crank";
  }
  if (!state.hasBrassGear) {
    state.narration = "The crank fits its socket, but the dial has no gear to bite. A cabinet somewhere keeps one.";
    return "missing-gear";
  }
  state.crankFitted = true;
  state.heldItem = null;
  progress(state, "Crank fitted, gear seated. Now align the three moons the way the tide chart orders them.");
  return "fitted";
}

export function turnMoonDial(state, index) {
  state.moonDial[index] = (state.moonDial[index] + 1) % 3;
  return state.moonDial[index];
}

export function alignMoonDial(state) {
  return state.moonDial.every((phase, i) => phase === MOON_ORDER[i]);
}

export function escapeThroughDoor(state) {
  if (!state.crankFitted) return fitCrankAndGear(state);
  if (!alignMoonDial(state)) {
    state.narration =
      "The crank strains and the dial refuses: the moons are out of the tide chart's order (crescent → half → full).";
    return "refused";
  }
  state.escaped = true;
  progress(state, "Lock 3 open. The iron door swings wide on dawn and harbour air. You escaped.");
  return "escaped";
}

export function hintForStalledRoom(state) {
  state.hintsUsed += 1;
  if (!state.hasBrassKey) return "Hint: look beside the stopped clock. Something small and brass glints there.";
  if (!state.padlockOpen) return "Hint: hold the brass key (click it in your inventory), then click the drawer's padlock.";
  if (!state.keypadOpen) return "Hint: the clock stopped at 11:47 and the tide chart agrees. Four digits, no colon.";
  if (!state.hasBrassGear) return "Hint: the keypad held the gear cabinet. Open it and take the brass gear.";
  if (!state.crankFitted) return "Hint: click the door's moon dial — crank and gear fit themselves once you carry both.";
  if (!state.escaped) return "Hint: turn each moon dial to crescent, half, full — left to right — then wind the crank.";
  return "You are already out. The tide cannot have you now.";
}

export function escapeRating(state, elapsedSeconds) {
  if (elapsedSeconds <= 180 && state.hintsUsed === 0) return 3;
  if (elapsedSeconds <= 420 && state.hintsUsed <= 2) return 2;
  return 1;
}
