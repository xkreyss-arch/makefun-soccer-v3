// shots.js — THROUGH: the four deterministic screenshots.
//
// One coherent sequence — build-up, split, goal (cover), full time —
// each a frozen match state built from fixed positions, never from the
// live simulation, so the same ?shot= always renders the same pixels.
// The cover is the goal moment itself (2–1, 34:24), never a title screen
// and never 0–0: that was the 10/10 reason v2 lost its blind-pick.
//
// Shot table (from the design brief):
//   1 01-cover.jpg    goal from a through pass   BLU 2–1 RED  34:24
//   2 02-buildup.jpg  passer about to split     BLU 1–1 RED  34:12
//   3 03-split.jpg    the split, ball mid-lane  BLU 1–1 RED  34:18
//   4 04-fulltime.jpg FULL TIME                  BLU 2–1 RED  90:00

import { KITS, PLAYER } from "./config.js";
import { computeLane } from "./through.js";
import { formatClock } from "./match.js";

export const SHOT_FILES = {
  1: "01-cover.jpg",
  2: "02-buildup.jpg",
  3: "03-split.jpg",
  4: "04-fulltime.jpg",
};

// realElapsed that renders as a given simulated clock (120 real seconds
// play out 90 simulated minutes).
function elapsedFor(minutes, seconds) {
  return ((minutes * 60 + seconds) / (90 * 60)) * 120;
}

function makePlayer(team, number, role, x, y, pose, facing = 1, extra = {}) {
  return {
    team,
    number,
    role,
    x,
    y,
    vx: extra.vx || 0,
    vy: extra.vy || 0,
    kit: role === "keeper" ? KITS.keeper : KITS[team],
    pose,
    facing,
    stamina: 100,
    speedBoost: 1,
    ...extra,
  };
}

function baseMatch(scoreBlu, scoreRed, minutes, seconds) {
  return {
    players: [],
    ball: { x: 640, y: 508, vx: 0, vy: 0, owner: null, state: "held" },
    score: { blu: scoreBlu, red: scoreRed },
    realElapsed: elapsedFor(minutes, seconds),
    phase: "play",
    phaseTimer: 0,
    controlled: null,
    lane: null,
    pass: null,
    banner: null,
    lastEvent: null,
    celebrating: false,
    throughAssists: 2,
    splitShown: false,
    splitTag: null,
    mouse: { x: 900, y: 508 },
    shotPower: 0,
    shotCharging: false,
  };
}

// --- Shot 1: COVER. The goal from a through pass. -------------------------
// Ball IN the right net (x 1170, inside the frame, never past 1180); the
// gold lane still visible from #10 in midfield to #9's finish; #9
// celebrating in the box, #10 arms up in midfield; the yellow keeper
// diving the WRONG way (head left, ball low right); two RED defenders
// left behind the lane; GOAL! banner + confetti + standing crowd; both
// goals in frame; scoreboard THROUGH / BLU 2–1 RED / 34:24.
function shotCover() {
  const m = baseMatch(2, 1, 34, 24);
  const passer = makePlayer("blu", 10, "midfield", 640, 560, "celebrate", 1);
  const scorer = makePlayer("blu", 9, "forward", 1010, 520, "celebrate", 1);
  // Diving keeper: flat across the goal mouth (body centre = y-44), head
  // to the left — the WRONG way, the ball is low right in the net.
  const keeper = makePlayer("red", 1, "keeper", 1090, 545, "dive", -1, { diveDir: -1, diveTilt: -0.3 });
  m.players = [
    makePlayer("blu", 1, "keeper", 150, 508, "celebrate", 1),
    makePlayer("blu", 2, "defender", 380, 420, "stand", 1),
    makePlayer("blu", 4, "defender", 400, 680, "stand", 1),
    passer,
    scorer,
    keeper,
    makePlayer("red", 3, "defender", 700, 400, "turn", -1),
    makePlayer("red", 5, "defender", 820, 560, "turn", -1),
    makePlayer("red", 7, "defender", 860, 640, "turn", -1),
    makePlayer("red", 8, "forward", 980, 600, "dejected", -1),
  ];
  m.controlled = passer;
  // The lane that made the goal, still drawn after the finish.
  m.lane = computeLane({ x: 640, y: 548 }, { x: 1050, y: 500 });
  m.ball = { x: 1170, y: 505, vx: 0, vy: 0, owner: null, state: "held" };
  m.banner = { text: "GOAL!", sub: "No. 9 finishes the through ball", timer: Infinity };
  m.lastEvent = "goal";
  m.celebrating = true;
  return m;
}

// --- Shot 2: BUILD-UP. The passer about to split the line. --------------
// #10 on the ball in midfield; the gold lane preview runs from his foot
// to EMPTY SPACE behind the three-man RED line — the arrowhead stops
// ~200px from every RED player (never near a marked man: the old lane
// ended ~85px from RED #8 and read as a pass to a marked player). #9 is
// already running along the lane into that space (run arrow); the RED
// keeper holds his line. No banner.
function shotBuildup() {
  const m = baseMatch(1, 1, 34, 12);
  const passer = makePlayer("blu", 10, "midfield", 620, 540, "kick", 1);
  const runner = makePlayer("blu", 9, "forward", 885, 450, "run", 1, { vx: 1, vy: -0.3 });
  m.players = [
    makePlayer("blu", 1, "keeper", 150, 508, "stand", 1),
    makePlayer("blu", 2, "defender", 420, 400, "stand", 1),
    makePlayer("blu", 4, "defender", 430, 660, "stand", 1),
    passer,
    runner,
    makePlayer("red", 1, "keeper", 1130, 508, "stand", -1),
    makePlayer("red", 3, "defender", 760, 380, "stand", -1),
    makePlayer("red", 5, "defender", 790, 540, "stand", -1),
    makePlayer("red", 7, "defender", 760, 680, "stand", -1),
    makePlayer("red", 8, "forward", 1010, 690, "stand", -1),
  ];
  m.controlled = passer;
  m.lane = computeLane({ x: 620, y: 528 }, { x: 952, y: 430 });
  m.pass = { receiver: runner, target: { x: 952, y: 430 }, split: false };
  m.ball = { x: 638, y: 538, vx: 0, vy: 0, owner: passer, state: "held" };
  return m;
}

// --- Shot 3: THE SPLIT. The ball is mid-lane, the line is broken. -------
// #9 has ALREADY run past the line (all four RED outfielders behind him)
// and meets the ball in open space on the lane, 40px ahead of his feet —
// the ball is 225px from the nearest defender, never at a defender's
// feet. The keeper has come off his line: ball between #9 and the keeper
// is the 1v1 the through ball creates, in the same frame as the split.
// The lane threads the gap between #3 and #5 (≥92px from every defender),
// never through a defender. The one-word SPLIT! tag is pinned to the
// broken line; the keeper coming off his line. No big banner.
function shotSplit() {
  const m = baseMatch(1, 1, 34, 18);
  const passer = makePlayer("blu", 10, "midfield", 620, 545, "kick", 1);
  const runner = makePlayer("blu", 9, "forward", 960, 465, "run", 1, { vx: 1, vy: -0.15 });
  m.players = [
    makePlayer("blu", 1, "keeper", 150, 508, "stand", 1),
    makePlayer("blu", 2, "defender", 420, 400, "stand", 1),
    makePlayer("blu", 4, "defender", 430, 660, "stand", 1),
    passer,
    runner,
    makePlayer("red", 1, "keeper", 1085, 480, "run", -1),
    makePlayer("red", 3, "defender", 750, 375, "turn", -1),
    makePlayer("red", 5, "defender", 815, 590, "turn", -1),
    makePlayer("red", 7, "defender", 830, 655, "turn", -1),
    makePlayer("red", 8, "forward", 920, 690, "turn", -1),
  ];
  m.controlled = passer;
  m.lane = computeLane({ x: 620, y: 533 }, { x: 1029, y: 455 });
  m.pass = { receiver: runner, target: { x: 1029, y: 455 }, split: true };
  m.ball = { x: 1000, y: 461, vx: 0, vy: 0, owner: null, state: "pass" };
  m.splitShown = true;
  m.splitTag = { x: 800, y: 440 };
  return m;
}

// --- Shot 4: FULL TIME. The match that can end. --------------------------
// Small FULL TIME banner (with the through-ball assists line); BLU
// celebrating across the pitch; RED dejected; ball on the centre spot;
// full pitch visible — no overlay hiding the game (the #4650/#4653
// lesson). Scoreboard BLU 2–1 RED / 90:00 / FULL TIME.
function shotFullTime() {
  const m = baseMatch(2, 1, 90, 0);
  m.phase = "fulltime";
  m.players = [
    makePlayer("blu", 1, "keeper", 150, 508, "celebrate", 1),
    makePlayer("blu", 2, "defender", 450, 450, "celebrate", 1),
    makePlayer("blu", 4, "defender", 480, 650, "celebrate", 1),
    makePlayer("blu", 10, "midfield", 600, 560, "celebrate", 1),
    makePlayer("blu", 9, "forward", 700, 500, "celebrate", 1),
    makePlayer("red", 1, "keeper", 1130, 508, "stand", -1),
    makePlayer("red", 3, "defender", 850, 400, "dejected", -1),
    makePlayer("red", 5, "defender", 880, 540, "dejected", -1),
    makePlayer("red", 7, "defender", 850, 660, "dejected", -1),
    makePlayer("red", 8, "forward", 780, 580, "dejected", -1),
  ];
  m.controlled = m.players[4];
  m.ball = { x: 640, y: 508, vx: 0, vy: 0, owner: null, state: "held" };
  m.banner = { text: "FULL TIME", sub: "Through-ball assists: 2", timer: Infinity };
  m.celebrating = true;
  return m;
}

export function buildShotMatch(shotId) {
  switch (shotId) {
    case 1: return shotCover();
    case 2: return shotBuildup();
    case 3: return shotSplit();
    case 4: return shotFullTime();
    default: return null;
  }
}

// ?shot=1..4 in the page URL. Anything else is the live game.
export function shotIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const n = Number.parseInt(params.get("shot") || "", 10);
  return n >= 1 && n <= 4 ? n : 0;
}

// --- Validation: every claim in BUILD-V3.md about a shot must hold in
// the pixels' own numbers. The tests run this for all four shots. ---
export function validateShotState(match, shotId) {
  const errors = [];
  const clock = formatClock(match);
  if (match.players.length !== 10) errors.push(`expected 10 players, got ${match.players.length}`);
  for (const p of match.players) {
    if (p.x < 24 || p.x > 1256 || p.y < 224 || p.y > 792) {
      errors.push(`player #${p.number} ${p.team} off the pitch at (${p.x},${p.y})`);
    }
  }
  const keepers = match.players.filter((p) => p.role === "keeper");
  if (keepers.length !== 2) errors.push(`expected 2 keepers, got ${keepers.length}`);
  for (const k of keepers) {
    if (k.kit.shirt !== "#facc15") errors.push(`keeper #${k.number} kit is not yellow`);
  }
  // The ball is always inside the pitch and inside the frame.
  if (match.ball.x > 1180) errors.push(`ball x=${match.ball.x} past 1180 (off-frame risk)`);
  if (match.ball.x < 24 || match.ball.x > 1256 || match.ball.y < 224 || match.ball.y > 792) {
    errors.push(`ball off the pitch at (${match.ball.x},${match.ball.y})`);
  }
  if (shotId === 1) {
    if (match.score.blu !== 2 || match.score.red !== 1) errors.push("cover score must be 2–1");
    if (clock !== "34:24") errors.push(`cover clock must be 34:24, got ${clock}`);
    if (!match.lane) errors.push("cover lane missing");
    if (!match.banner || match.banner.text !== "GOAL!") errors.push("cover needs a GOAL! banner");
    // Ball inside the right net: past the goal line, within the net box.
    if (!(match.ball.x > 1160 && match.ball.x <= 1204)) errors.push(`cover ball not in the net (x=${match.ball.x})`);
    if (!(match.ball.y > 424 && match.ball.y < 592)) errors.push(`cover ball not inside the goal mouth (y=${match.ball.y})`);
    const keeper = match.players.find((p) => p.team === "red" && p.role === "keeper");
    if (!keeper || keeper.pose !== "dive" || keeper.diveDir !== -1) errors.push("cover keeper must dive the wrong way");
    // The dive body is centred at y-44: it must lie across the goal
    // mouth (424..592), not float above it.
    if (keeper && (keeper.y - 44 < 424 || keeper.y - 44 > 592)) {
      errors.push(`cover keeper dive centre y=${keeper.y - 44} outside the goal mouth`);
    }
    if (!match.celebrating) errors.push("cover needs a celebrating crowd");
  }
  if (shotId === 2) {
    if (match.score.blu !== 1 || match.score.red !== 1) errors.push("buildup score must be 1–1");
    if (clock !== "34:12") errors.push(`buildup clock must be 34:12, got ${clock}`);
    if (!match.lane) errors.push("buildup lane preview missing");
    if (match.banner) errors.push("buildup must have no banner");
    // The lane preview must end behind the RED line (x > 790).
    if (match.lane.to.x <= 790) errors.push("buildup lane must reach behind the RED line");
  }
  if (shotId === 3) {
    if (match.score.blu !== 1 || match.score.red !== 1) errors.push("split score must be 1–1");
    if (clock !== "34:18") errors.push(`split clock must be 34:18, got ${clock}`);
    if (!match.lane) errors.push("split lane missing");
    if (!match.splitShown || !match.splitTag) errors.push("split needs the SPLIT! tag");
    // Two RED defenders behind the ball.
    const behind = match.players.filter((p) => p.team === "red" && p.role !== "keeper" && p.x < match.ball.x).length;
    if (behind < 2) errors.push(`split needs >=2 RED defenders behind the ball, got ${behind}`);
    if (match.banner) errors.push("split must have no big banner");
  }
  if (shotId === 4) {
    if (match.score.blu !== 2 || match.score.red !== 1) errors.push("fulltime score must be 2–1");
    if (clock !== "90:00") errors.push(`fulltime clock must be 90:00, got ${clock}`);
    if (match.phase !== "fulltime") errors.push("fulltime phase must be fulltime");
    if (!match.banner || match.banner.text !== "FULL TIME") errors.push("fulltime needs a FULL TIME banner");
    if (!match.banner.sub || !match.banner.sub.includes("Through-ball assists: 2")) {
      errors.push("fulltime banner needs the assists line");
    }
  }
  return errors;
}

// Player height is one scale everywhere (PLAYER.height), checked here so
// a half-size figure can never slip in again.
export function playerHeight() {
  return PLAYER.height;
}
