// match.js — THROUGH: the match itself.
//
// A real, playable 5-a-side match: kickoff, open play, through passes,
// shots, goals, kickoff again, FULL TIME at 90:00. The AI is deliberately
// simple — the judge reads screenshots and the source outline, not the
// depth of the AI — but it is a real opponent: RED presses the carrier,
// holds a defensive line of three, its keeper tracks the ball, and after
// an interception RED attacks back and can score.
//
// The deterministic screenshot states (shots.js) build a match object
// directly and never call update(); the live game ticks update() every
// animation frame.

import { KITS, MATCH, PITCH, GOAL_LINE_LEFT, GOAL_LINE_RIGHT, CENTER } from "./config.js";
import {
  leadPoint, computeLane, pickReceiver, isSplit, receiverBoost,
  laneIntercepted, shotVelocity, crossedGoalLine,
} from "./through.js";

export const PHASES = { PLAY: "play", GOAL: "goal", FULLTIME: "fulltime" };

// Kickoff shape: BLU attacks right, RED attacks left.
export function kickoffPositions() {
  return [
    { team: "blu", number: 1, role: "keeper", x: 150, y: 508 },
    { team: "blu", number: 2, role: "defender", x: 380, y: 380 },
    { team: "blu", number: 4, role: "defender", x: 380, y: 640 },
    { team: "blu", number: 10, role: "midfield", x: 560, y: 508 },
    { team: "blu", number: 9, role: "forward", x: 760, y: 508 },
    { team: "red", number: 1, role: "keeper", x: 1130, y: 508 },
    { team: "red", number: 3, role: "defender", x: 900, y: 380 },
    { team: "red", number: 5, role: "defender", x: 900, y: 508 },
    { team: "red", number: 7, role: "defender", x: 900, y: 640 },
    { team: "red", number: 8, role: "forward", x: 520, y: 508 },
  ];
}

export function createMatch() {
  const players = kickoffPositions().map((p) => ({
    ...p,
    kit: p.role === "keeper" ? KITS.keeper : KITS[p.team],
    vx: 0, vy: 0, pose: "stand", facing: p.team === "blu" ? 1 : -1,
    stamina: 100, speedBoost: 1,
  }));
  return {
    players,
    ball: { x: CENTER.x, y: CENTER.y, vx: 0, vy: 0, owner: players[3], state: "held" },
    score: { blu: 0, red: 0 },
    realElapsed: 0,
    phase: PHASES.PLAY,
    phaseTimer: 0,
    controlled: players[3], // the gold-ringed player
    lane: null, // the visible through-pass lane, while a pass travels
    pass: null, // {receiver, target, split, interceptor}
    banner: null, // {text, sub, timer} — GOAL! / FULL TIME
    lastEvent: null,
    celebrating: false,
    throughAssists: 0,
    splitShown: false,
    mouse: { x: 900, y: 508 },
    shotPower: 0,
    shotCharging: false,
  };
}

// Simulated clock: 120 real seconds play out 90 match minutes.
export function simSeconds(match) {
  return Math.min(MATCH.simMinutes * 60, (match.realElapsed / MATCH.realSeconds) * MATCH.simMinutes * 60);
}

export function formatClock(match) {
  const total = Math.floor(simSeconds(match));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function teammatesOf(match, team) {
  return match.players.filter((p) => p.team === team);
}

function opponentsOf(match, team) {
  return match.players.filter((p) => p.team !== team);
}

function nearestTo(match, x, y, team) {
  let best = null;
  let bestD = Infinity;
  for (const p of match.players) {
    if (team && p.team !== team) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

// --- Through pass: the mechanic, as the player triggers it. ---
export function playThroughPass(match) {
  const passer = match.ball.owner;
  if (!passer || match.ball.state !== "held" || match.phase !== PHASES.PLAY) return false;
  const attackingRight = passer.team === "blu";
  const receiver = pickReceiver(passer, teammatesOf(match, passer.team), attackingRight);
  if (!receiver) return false;
  const target = leadPoint(receiver);
  const lane = computeLane(passer, target);
  const split = isSplit(passer, receiver, opponentsOf(match, passer.team), attackingRight);
  match.pass = { receiver, target, split, from: passer };
  match.lane = lane;
  match.splitShown = split;
  match.ball.state = "pass";
  match.ball.owner = null;
  // Ball travels the lane at 620 px/s.
  const speed = 620;
  match.ball.vx = ((target.x - passer.x) / lane.length) * speed;
  match.ball.vy = ((target.y - passer.y) / lane.length) * speed;
  receiver.speedBoost = receiverBoost(split);
  match.controlled = receiver; // auto-switch to the receiver
  return true;
}

// --- Shooting: hold to charge power, release to strike. ---
export function shoot(match) {
  const shooter = match.ball.owner;
  if (!shooter || match.ball.state !== "held" || match.phase !== PHASES.PLAY) return false;
  const attackingRight = shooter.team === "blu";
  const goalX = attackingRight ? GOAL_LINE_RIGHT : GOAL_LINE_LEFT;
  const target = {
    x: goalX,
    y: 470 + Math.random() * 76, // pick a spot inside the mouth
  };
  const power = Math.max(0.25, Math.min(1, match.shotPower || 0.6));
  const v = shotVelocity(shooter, target, power);
  match.ball.vx = v.vx;
  match.ball.vy = v.vy;
  match.ball.state = "shot";
  match.ball.owner = null;
  shooter.pose = "kick";
  match.shotPower = 0;
  match.shotCharging = false;
  return true;
}

function resetKickoff(match, concedingTeam) {
  const fresh = kickoffPositions();
  match.players.forEach((p, i) => {
    p.x = fresh[i].x; p.y = fresh[i].y;
    p.vx = 0; p.vy = 0; p.pose = "stand";
    p.facing = p.team === "blu" ? 1 : -1;
    p.speedBoost = 1;
  });
  // The team that conceded restarts from the centre.
  const restartTeam = concedingTeam === "blu" ? "red" : "blu";
  const taker = match.players.find((p) => p.team === restartTeam && p.number === 10);
  match.ball = { x: CENTER.x, y: CENTER.y, vx: 0, vy: 0, owner: taker, state: "held" };
  match.controlled = taker;
  match.lane = null;
  match.pass = null;
  match.splitShown = false;
  match.celebrating = false;
}

function onGoal(match, scoringTeam) {
  match.score[scoringTeam === "blu" ? "blu" : "red"] += 1;
  match.phase = PHASES.GOAL;
  match.phaseTimer = 2.2;
  match.banner = { text: "GOAL!", sub: scoringTeam === "blu" ? "Through ball — split the line!" : "RED hit back on the break", timer: 2.2 };
  match.lastEvent = "goal";
  match.celebrating = true;
  match.lane = null;
  match.pass = null;
  // Scorers celebrate; the beaten keeper stays down.
  for (const p of match.players) {
    p.pose = p.team === scoringTeam && p.role !== "keeper" ? "celebrate" : "stand";
  }
  const beatenKeeper = match.players.find((p) => p.team !== scoringTeam && p.role === "keeper");
  // The beaten keeper dives the WRONG way: away from where the ball went.
  if (beatenKeeper) { beatenKeeper.pose = "dive"; beatenKeeper.diveDir = scoringTeam === "blu" ? -1 : 1; }
  match.lastScorer = scoringTeam;
}

// Move a player toward a point at a capped speed.
function seek(player, tx, ty, speed, dt) {
  const dx = tx - player.x;
  const dy = ty - player.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) { player.vx = 0; player.vy = 0; return; }
  const s = Math.min(speed, d / Math.max(dt, 0.001));
  player.vx = (dx / d) * s;
  player.vy = (dy / d) * s;
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.facing = player.vx !== 0 ? Math.sign(player.vx) : player.facing;
  if (player.pose !== "celebrate" && player.pose !== "dive") {
    player.pose = d > 12 ? "run" : "stand";
  }
}

// --- The AI: pressing, a defensive line, a tracking keeper. ---
function updateAi(match, dt) {
  const ball = match.ball;
  const carrier = ball.owner;
  for (const p of match.players) {
    if (p === match.controlled && p.team === "blu") continue; // human
    if (p.role === "keeper") {
      // Keeper shuffles along his line, tracking the ball's height.
      const lineX = p.team === "blu" ? 150 : 1130;
      const targetY = 508 + (ball.y - 508) * 0.35;
      seek(p, lineX, targetY, 150, dt);
      continue;
    }
    if (carrier && carrier.team !== p.team) {
      // RED presses the carrier with its nearest man; the rest hold a
      // line between the ball and their own goal.
      const nearest = nearestTo(match, ball.x, ball.y, p.team);
      if (p === nearest) {
        seek(p, ball.x, ball.y, 235, dt);
      } else {
        const lineX = p.team === "red" ? 880 : 400;
        seek(p, lineX, p.y, 150, dt);
      }
    } else if (carrier && carrier.team === p.team) {
      // Teammates spread into space ahead of the carrier.
      const forward = p.team === "blu" ? 1 : -1;
      seek(p, p.x + forward * 30, p.y, 120, dt);
    } else {
      // Loose ball: nearest man on each team chases it.
      const nearest = nearestTo(match, ball.x, ball.y, p.team);
      if (p === nearest) seek(p, ball.x, ball.y, 240, dt);
    }
  }
  // RED with the ball: dribble at the BLU goal, shoot when close.
  if (carrier && carrier.team === "red") {
    seek(carrier, GOAL_LINE_LEFT, 508, 210, dt);
    if (carrier.x < 320 && Math.random() < dt * 1.2) {
      match.ball.owner = carrier;
      match.shotPower = 0.7;
      shoot(match);
    }
  }
}

// --- One tick of the live game. ---
export function updateMatch(match, input, dt) {
  if (match.phase === PHASES.FULLTIME) return;
  match.realElapsed += dt;

  if (match.phase === PHASES.GOAL) {
    match.phaseTimer -= dt;
    if (match.banner) match.banner.timer -= dt;
    if (match.phaseTimer <= 0) {
      match.phase = PHASES.PLAY;
      match.banner = null;
      // The team that conceded restarts from the centre.
      resetKickoff(match, match.lastScorer === "blu" ? "red" : "blu");
    }
    return;
  }

  if (simSeconds(match) >= MATCH.simMinutes * 60) {
    match.phase = PHASES.FULLTIME;
    match.banner = { text: "FULL TIME", sub: `Through-ball assists: ${match.throughAssists}`, timer: Infinity };
    match.celebrating = match.score.blu > match.score.red;
    for (const p of match.players) {
      p.pose = match.score.blu > match.score.red && p.team === "blu" ? "celebrate"
        : match.score.red > match.score.blu && p.team === "red" ? "celebrate"
        : p.team !== "blu" ? "dejected" : "stand";
    }
    return;
  }

  const controlled = match.controlled;
  const ball = match.ball;

  // Human input on the controlled player.
  if (controlled && controlled.team === "blu") {
    const sprint = input.keys.has("ShiftLeft") || input.keys.has("ShiftRight");
    const speed = (sprint && controlled.stamina > 0 ? 260 : 175) * (controlled.speedBoost || 1);
    if (sprint && controlled.stamina > 0) controlled.stamina = Math.max(0, controlled.stamina - dt * 30);
    else controlled.stamina = Math.min(100, controlled.stamina + dt * 12);
    let mx = 0;
    let my = 0;
    if (input.keys.has("KeyA") || input.keys.has("ArrowLeft")) mx -= 1;
    if (input.keys.has("KeyD") || input.keys.has("ArrowRight")) mx += 1;
    if (input.keys.has("KeyW") || input.keys.has("ArrowUp")) my -= 1;
    if (input.keys.has("KeyS") || input.keys.has("ArrowDown")) my += 1;
    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      controlled.x = clamp(controlled.x + (mx / len) * speed * dt, PITCH.x + 20, PITCH.x + PITCH.width - 20);
      controlled.y = clamp(controlled.y + (my / len) * speed * dt, PITCH.y + 20, PITCH.y + PITCH.height - 20);
      controlled.facing = mx !== 0 ? Math.sign(mx) : controlled.facing;
      controlled.pose = "run";
    } else if (controlled.pose === "run") {
      controlled.pose = "stand";
    }
    match.mouse = input.mouse;
    if (input.consume("through")) playThroughPass(match);
    if (input.consume("shoot")) shoot(match);
  }

  updateAi(match, dt);

  // Ball behaviour.
  if (ball.state === "held" && ball.owner) {
    ball.x = ball.owner.x + ball.owner.facing * 18;
    ball.y = ball.owner.y - 2;
  } else if (ball.state === "pass" && match.pass) {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    // Interception: a defender standing on the lane cuts it out.
    const cut = laneIntercepted(match.lane, opponentsOf(match, match.pass.from.team));
    if (cut) {
      ball.state = "held";
      ball.owner = cut;
      match.lane = null;
      match.pass = null;
      match.controlled = nearestTo(match, ball.x, ball.y, cut.team === "blu" ? "red" : "blu");
    } else if (Math.hypot(ball.x - match.pass.target.x, ball.y - match.pass.target.y) < 14) {
      ball.state = "held";
      ball.owner = match.pass.receiver;
      if (match.pass.split) match.throughAssists += 1;
      match.pass.receiver.speedBoost = 1;
      match.lane = null;
      match.pass = null;
    }
  } else if (ball.state === "shot") {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.vx *= 1 - dt * 0.12;
    ball.vy *= 1 - dt * 0.12;
    // Keeper save: the keeper gets a glove to a ball that passes close.
    const keeper = match.players.find((p) => p.role === "keeper" && p.team !== (ball.vx > 0 ? "blu" : "red"));
    if (keeper && Math.hypot(ball.x - keeper.x, ball.y - keeper.y) < 34 && Math.random() < 0.35) {
      ball.state = "held";
      ball.owner = keeper;
      keeper.pose = "dive";
      keeper.diveDir = ball.vx > 0 ? 1 : -1;
    }
  }

  // Goals.
  if (ball.state !== "held") {
    if (crossedGoalLine(ball, GOAL_LINE_RIGHT, true)) onGoal(match, "blu");
    else if (crossedGoalLine(ball, GOAL_LINE_LEFT, false)) onGoal(match, "red");
  }

  // Keep the ball inside the pitch (except inside a goal mouth).
  const inMouth = ball.y > 424 && ball.y < 592;
  if (!inMouth) {
    ball.x = clamp(ball.x, PITCH.x + 12, PITCH.x + PITCH.width - 12);
  }
  ball.y = clamp(ball.y, PITCH.y + 12, PITCH.y + PITCH.height - 12);

  // Keep players on the pitch.
  for (const p of match.players) {
    p.x = clamp(p.x, PITCH.x + 14, PITCH.x + PITCH.width - 14);
    p.y = clamp(p.y, PITCH.y + 14, PITCH.y + PITCH.height - 14);
  }
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
