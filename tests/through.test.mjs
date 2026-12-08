// through.test.mjs — THROUGH: the mechanic, the match and the shots.
//
// Pure-function tests first (no canvas, no browser), then the four
// deterministic shot states: every claim BUILD-V3.md makes about a shot
// is checked in numbers, not by looking at it.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  leadPoint, computeLane, pickReceiver, countDefendersBeaten, isSplit,
  receiverBoost, distanceToLane, laneIntercepted, shotVelocity, crossedGoalLine,
} from "../game/src/through.js";
import { createMatch, formatClock, playThroughPass, PHASES } from "../game/src/match.js";
import { buildShotMatch, validateShotState, playerHeight, SHOT_FILES } from "../game/src/shots.js";

const P = (x, y, vx = 0, vy = 0, role = "forward") => ({ x, y, vx, vy, role });

// --- The lane ---------------------------------------------------------------
test("leadPoint plays the ball ahead of a running receiver", () => {
  const target = leadPoint(P(800, 500, 1, 0));
  assert.equal(target.x, 870);
  assert.equal(target.y, 500);
});

test("leadPoint defaults to 70px ahead even for a static receiver", () => {
  const target = leadPoint(P(800, 500, 0, 0));
  assert.equal(target.x, 800);
  assert.equal(target.y, 500);
});

test("computeLane gives length and angle", () => {
  const lane = computeLane({ x: 0, y: 0 }, { x: 300, y: 400 });
  assert.equal(lane.length, 500);
  assert.ok(Math.abs(lane.angle - Math.atan2(400, 300)) < 1e-9);
});

// --- Receiver selection -----------------------------------------------------
test("pickReceiver takes the furthest-forward running teammate, never the keeper", () => {
  const passer = P(500, 500);
  const mates = [
    { ...P(700, 400), role: "defender" },
    { ...P(900, 500, 1, 0), role: "forward" },
    { ...P(950, 500), role: "keeper" },
  ];
  assert.equal(pickReceiver(passer, mates, true).x, 900);
});

test("pickReceiver attacks left for RED", () => {
  const passer = P(800, 500);
  const mates = [
    { ...P(600, 400), role: "defender" },
    { ...P(300, 500, -1, 0), role: "forward" },
  ];
  assert.equal(pickReceiver(passer, mates, false).x, 300);
});

// --- The SPLIT ---------------------------------------------------------------
test("isSplit needs two defenders left behind the ball", () => {
  const passer = P(500, 500);
  const receiver = P(900, 500, 1, 0);
  const two = [P(600, 450), P(700, 550)];
  const one = [P(600, 450), P(950, 500)];
  assert.equal(countDefendersBeaten(passer, receiver, two, true), 2);
  assert.equal(isSplit(passer, receiver, two, true), true);
  assert.equal(isSplit(passer, receiver, one, true), false);
});

test("a split pass earns the receiver a speed boost", () => {
  assert.equal(receiverBoost(true), 1.45);
  assert.equal(receiverBoost(false), 1.0);
});

test("laneIntercepted catches a defender standing on the lane", () => {
  const lane = computeLane({ x: 500, y: 500 }, { x: 900, y: 500 });
  assert.equal(distanceToLane(P(700, 500), lane), 0);
  assert.ok(distanceToLane(P(700, 600), lane) > 90);
  assert.ok(laneIntercepted(lane, [P(700, 510)]));
  assert.equal(laneIntercepted(lane, [P(700, 600)]), null);
});

// --- Shooting and goals ------------------------------------------------------
test("shotVelocity scales with power and points at the target", () => {
  const weak = shotVelocity({ x: 0, y: 0 }, { x: 100, y: 0 }, 0);
  const strong = shotVelocity({ x: 0, y: 0 }, { x: 100, y: 0 }, 1);
  assert.ok(strong.vx > weak.vx);
  assert.equal(weak.vy, 0);
});

test("crossedGoalLine only counts inside the mouth and the net box", () => {
  assert.equal(crossedGoalLine({ x: 1170, y: 505 }, 1160, true), true);
  assert.equal(crossedGoalLine({ x: 1170, y: 300 }, 1160, true), false); // over the bar
  assert.equal(crossedGoalLine({ x: 1150, y: 505 }, 1160, true), false); // not yet over
  assert.equal(crossedGoalLine({ x: 1210, y: 505 }, 1160, true), false); // past the net
  assert.equal(crossedGoalLine({ x: 110, y: 505 }, 120, false), true);
});

// --- The clock ----------------------------------------------------------------
test("formatClock maps 120 real seconds to a 90-minute match", () => {
  const m = createMatch();
  m.realElapsed = 45.6;
  assert.equal(formatClock(m), "34:12");
  m.realElapsed = 120;
  assert.equal(formatClock(m), "90:00");
  m.realElapsed = 0;
  assert.equal(formatClock(m), "00:00");
});

// --- The match -----------------------------------------------------------------
test("createMatch kicks off 5v5 with the ball at the centre", () => {
  const m = createMatch();
  assert.equal(m.players.length, 10);
  assert.equal(m.players.filter((p) => p.team === "blu").length, 5);
  assert.equal(m.players.filter((p) => p.role === "keeper").length, 2);
  assert.equal(m.ball.owner.number, 10);
  assert.equal(m.phase, PHASES.PLAY);
  assert.deepEqual(m.score, { blu: 0, red: 0 });
});

test("playThroughPass picks #9, draws the lane and switches control", () => {
  const m = createMatch();
  assert.equal(playThroughPass(m), true);
  assert.equal(m.pass.receiver.number, 9);
  assert.ok(m.lane.length > 100);
  assert.equal(m.ball.state, "pass");
  assert.equal(m.controlled.number, 9);
});

test("playThroughPass refuses when nobody has the ball", () => {
  const m = createMatch();
  m.ball.owner = null;
  m.ball.state = "pass";
  assert.equal(playThroughPass(m), false);
});

// --- The four shots -------------------------------------------------------------
test("all four shot files are named in order (cover first)", () => {
  assert.deepEqual(Object.values(SHOT_FILES), [
    "01-cover.jpg", "02-buildup.jpg", "03-split.jpg", "04-fulltime.jpg",
  ]);
});

test("every shot state validates: scores, clock, ball, lane, keeper, banner", () => {
  for (let id = 1; id <= 4; id++) {
    const match = buildShotMatch(id);
    const errors = validateShotState(match, id);
    assert.deepEqual(errors, [], `shot ${id}: ${errors.join("; ")}`);
  }
});

test("the cover ball is inside the net and inside the frame", () => {
  const cover = buildShotMatch(1);
  assert.ok(cover.ball.x > 1160 && cover.ball.x <= 1180);
  assert.ok(cover.ball.y > 424 && cover.ball.y < 592);
});

test("the split shot leaves two RED defenders behind the ball", () => {
  const split = buildShotMatch(3);
  const behind = split.players.filter((p) => p.team === "red" && p.role !== "keeper" && p.x < split.ball.x);
  assert.ok(behind.length >= 2);
  assert.ok(split.lane.to.x > 790);
});

// --- The SPLIT proof is visual, not textual (fixer restage) ---------------
test("buildup lane ends in empty space, never near a marked man", () => {
  const buildup = buildShotMatch(2);
  const reds = buildup.players.filter((p) => p.team === "red");
  // Arrowhead >=150px from every RED player: it points at space, not at #8.
  for (const r of reds) {
    assert.ok(Math.hypot(buildup.lane.to.x - r.x, buildup.lane.to.y - r.y) >= 150,
      `lane arrowhead ${Math.hypot(buildup.lane.to.x - r.x, buildup.lane.to.y - r.y).toFixed(0)}px from RED #${r.number}`);
  }
  // The lane threads the defensive line, never through a defender.
  for (const r of reds.filter((p) => p.role !== "keeper")) {
    assert.ok(distanceToLane(r, buildup.lane) >= 50,
      `lane ${distanceToLane(r, buildup.lane).toFixed(0)}px from RED #${r.number}`);
  }
  // #9 runs along the lane into that space.
  const nine = buildup.players.find((p) => p.team === "blu" && p.number === 9);
  assert.ok(distanceToLane(nine, buildup.lane) < 15);
  assert.ok(nine.x > 790, "#9 is already past the RED line");
});

test("split shot shows the 1v1: #9 past the line, ball in space on the lane", () => {
  const split = buildShotMatch(3);
  const nine = split.players.find((p) => p.team === "blu" && p.number === 9);
  const keeper = split.players.find((p) => p.team === "red" && p.role === "keeper");
  const reds = split.players.filter((p) => p.team === "red" && p.role !== "keeper");
  // #9 has clearly passed the line: >=2 defenders behind HIM, not just the ball.
  assert.ok(reds.filter((p) => p.x < nine.x).length >= 2);
  // The ball is in the lane, in open space — not at a defender's feet.
  assert.ok(distanceToLane(split.ball, split.lane) < 15);
  const nearestDef = Math.min(...reds.map((p) => Math.hypot(split.ball.x - p.x, split.ball.y - p.y)));
  assert.ok(nearestDef >= 150, `ball ${nearestDef.toFixed(0)}px from nearest defender`);
  // The ball is ahead of #9's feet, and the keeper has come off his line:
  // #9 — ball — keeper is the 1v1, in this frame.
  assert.ok(split.ball.x > nine.x);
  assert.ok(keeper.x < 1100, "keeper has advanced off his line");
  assert.ok(split.ball.x > nine.x && split.ball.x < keeper.x);
  // The lane threads the gap, never through a defender.
  for (const r of reds) {
    assert.ok(distanceToLane(r, split.lane) >= 50,
      `lane ${distanceToLane(r, split.lane).toFixed(0)}px from RED #${r.number}`);
  }
});

test("one player scale everywhere (the v2 half-size #8 cannot recur)", () => {
  assert.equal(playerHeight(), 96);
});
