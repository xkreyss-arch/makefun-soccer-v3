// through.js — THROUGH: the through-pass mechanic, pure geometry.
//
// One idea, one picture: the passer plays the ball into SPACE ahead of a
// running teammate, along a thick glowing lane. When that lane cuts
// through the opposition's defensive line — two or more defenders left
// behind the ball when the pass is released — it is a SPLIT: the defence
// is beaten, the receiver gets a speed boost, and it is one-on-one with
// the keeper.
//
// Everything here is pure functions over plain {x, y} points, so the
// tests can check the mechanic without a canvas or a game loop.

// Where the ball is played to: 60-80px ahead of the receiver, in the
// direction the receiver is running. The ball goes to space, not to feet.
export function leadPoint(receiver, leadDistance = 70) {
  const len = Math.hypot(receiver.vx, receiver.vy) || 1;
  return {
    x: receiver.x + (receiver.vx / len) * leadDistance,
    y: receiver.y + (receiver.vy / len) * leadDistance,
  };
}

// The pass lane: a straight segment from the passer's foot to the lead
// point, with its length, angle and arrowhead direction precomputed for
// the renderer.
export function computeLane(passer, target) {
  const dx = target.x - passer.x;
  const dy = target.y - passer.y;
  const length = Math.hypot(dx, dy);
  return {
    from: { x: passer.x, y: passer.y },
    to: { x: target.x, y: target.y },
    length,
    angle: Math.atan2(dy, dx),
  };
}

// Pick the receiver: the teammate furthest up the pitch (largest x when
// BLU attacks right, smallest x when RED attacks left) who is running
// into space. The goalkeeper is never a receiver.
export function pickReceiver(passer, teammates, attackingRight) {
  let best = null;
  let bestScore = -Infinity;
  for (const mate of teammates) {
    if (mate === passer || mate.role === "keeper") continue;
    const forward = attackingRight ? mate.x : -mate.x;
    const speed = Math.hypot(mate.vx, mate.vy);
    // Forward position matters most; a running teammate beats a static
    // one at the same spot, so speed breaks ties.
    const score = forward + speed * 0.6;
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

// Is this pass a SPLIT? Count the defenders standing between the passer
// and the receiver along the attacking direction when the pass is
// released. Two or more left behind the ball means the line is broken.
export function countDefendersBeaten(passer, receiver, defenders, attackingRight) {
  let beaten = 0;
  for (const def of defenders) {
    if (def.role === "keeper") continue;
    const behindBall = attackingRight ? def.x < receiver.x && def.x > passer.x
      : def.x > receiver.x && def.x < passer.x;
    if (behindBall) beaten++;
  }
  return beaten;
}

export function isSplit(passer, receiver, defenders, attackingRight) {
  return countDefendersBeaten(passer, receiver, defenders, attackingRight) >= 2;
}

// Where the receiver runs to meet the ball, and how fast: a split pass
// earns a burst of pace (the boost the brief promises), a plain pass
// does not.
export function receiverBoost(split) {
  return split ? 1.45 : 1.0;
}

// Can a defender cut the lane? A defender within 26px of the lane
// segment while the ball travels it intercepts: the ball turns over and
// the other team attacks. Distance from a point to a segment.
export function distanceToLane(point, lane) {
  const dx = lane.to.x - lane.from.x;
  const dy = lane.to.y - lane.from.y;
  const lenSq = dx * dx + dy * dy || 1;
  let t = ((point.x - lane.from.x) * dx + (point.y - lane.from.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = lane.from.x + t * dx;
  const cy = lane.from.y + t * dy;
  return Math.hypot(point.x - cx, point.y - cy);
}

export function laneIntercepted(lane, defenders, radius = 26) {
  for (const def of defenders) {
    if (distanceToLane(def, lane) < radius) return def;
  }
  return null;
}

// The shot: a straight, powerful strike toward a point (no curl — curl
// was v2's signature and is not repeated here). Returns the ball's
// velocity for a given power 0..1.
export function shotVelocity(from, target, power) {
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const speed = 420 + power * 520;
  return { vx: (dx / len) * speed, vy: (dy / len) * speed };
}

// Goal test: the ball crossed a goal line inside the mouth (424..592)
// and inside the net box (44px past the line).
export function crossedGoalLine(ball, goalLineX, attackingRight) {
  const inMouth = ball.y > 424 && ball.y < 592;
  if (!inMouth) return false;
  if (attackingRight) return ball.x > goalLineX && ball.x <= goalLineX + 44;
  return ball.x < goalLineX && ball.x >= goalLineX - 44;
}
