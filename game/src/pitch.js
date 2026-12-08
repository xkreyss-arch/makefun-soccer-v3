// pitch.js — THROUGH: the stadium and the ball.
//
// Broadcast view, full pitch: both goals in one frame (the v1 cover won
// its blind-picks on exactly that). Stands stay under 25% of the frame so
// the players keep their size at 300px. The hoardings sit between the
// stands and the pitch, and nothing — no lane, no arc — ever crosses
// them, so their text stays whole.

import { PITCH, STANDS, HOARDING, GOAL, GOAL_LINE_LEFT, GOAL_LINE_RIGHT, HOARDINGS, CROWD_COLORS, LANE, BALL } from "./config.js";
import { drawCrowdFigure } from "./humanoid.js";
import { makeRng } from "./rng.js";

export function drawStands(ctx, celebrating) {
  // Sky strip above the stands.
  const sky = ctx.createLinearGradient(0, STANDS.topY, 0, STANDS.bottomY);
  sky.addColorStop(0, "#7dd3fc");
  sky.addColorStop(1, "#bae6fd");
  ctx.fillStyle = sky;
  ctx.fillRect(0, STANDS.topY, 1280, STANDS.bottomY - STANDS.topY);

  // Stand base: dark tiers behind the crowd.
  ctx.fillStyle = "#334155";
  ctx.fillRect(0, STANDS.topY + 34, 1280, STANDS.bottomY - STANDS.topY - 34);
  ctx.fillStyle = "#475569";
  ctx.fillRect(0, STANDS.topY + 34, 1280, 4);

  // Crowd: fixed seed, so the same frame always draws the same crowd.
  const rng = makeRng(20261208);
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    const y = STANDS.topY + 52 + r * 34;
    const step = 13 + (r % 2) * 4;
    for (let x = 8; x < 1280; x += step) {
      const color = CROWD_COLORS[Math.floor(rng() * CROWD_COLORS.length)];
      // In a goal moment every second figure jumps with arms up.
      const up = celebrating && rng() > 0.45;
      drawCrowdFigure(ctx, x + (rng() - 0.5) * 4, y, color, up, 1.15);
    }
  }
}

export function drawHoardings(ctx) {
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, HOARDING.topY, 1280, HOARDING.height);
  ctx.font = "900 20px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const slot = 1280 / HOARDINGS.length;
  HOARDINGS.forEach((text, i) => {
    const x = slot * i + slot / 2;
    ctx.fillStyle = i % 2 === 0 ? "#facc15" : "#f8fafc";
    ctx.fillText(text, x, HOARDING.topY + HOARDING.height / 2 + 1);
  });
}

export function drawPitch(ctx) {
  const { x, y, width, height } = PITCH;
  // Vertical mowing stripes: a flat green was called out in the P&C
  // lesson — stripes break it up and give the ball a readable ground.
  const stripes = 12;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#16a34a" : "#15803d";
    ctx.fillRect(x + (width / stripes) * i, y, width / stripes + 1, height);
  }
  // Border.
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, width, height);

  // Halfway line + centre circle + spot.
  ctx.beginPath();
  ctx.moveTo(x + width / 2, y);
  ctx.lineTo(x + width / 2, y + height);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + width / 2, y + height / 2, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath();
  ctx.arc(x + width / 2, y + height / 2, 5, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes at both ends (the attacking thirds, where the goals are).
  ctx.strokeRect(x, y + height / 2 - 130, 150, 260);
  ctx.strokeRect(x + width - 150, y + height / 2 - 130, 150, 260);
  // Six-yard boxes.
  ctx.strokeRect(x, y + height / 2 - 84, 62, 168);
  ctx.strokeRect(x + width - 62, y + height / 2 - 84, 62, 168);
  // Penalty spots.
  ctx.beginPath();
  ctx.arc(x + 108, y + height / 2, 4, 0, Math.PI * 2);
  ctx.arc(x + width - 108, y + height / 2, 4, 0, Math.PI * 2);
  ctx.fill();

  drawGoal(ctx, GOAL_LINE_LEFT, "left");
  drawGoal(ctx, GOAL_LINE_RIGHT, "right");
}

// One goal: white posts on the goal line, net box extending outwards,
// mesh lines so the net reads as a net — and so a ball inside it reads
// as IN the goal, not in front of it.
function drawGoal(ctx, lineX, side) {
  const dir = side === "left" ? -1 : 1; // net extends away from the pitch
  const { topY, bottomY, netDepth, postWidth } = GOAL;
  const farX = lineX + dir * netDepth;

  // Net box: translucent white fill + mesh.
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(Math.min(lineX, farX), topY, netDepth, bottomY - topY);
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 1;
  for (let gy = topY + 14; gy < bottomY; gy += 14) {
    ctx.beginPath();
    ctx.moveTo(lineX, gy);
    ctx.lineTo(farX, gy - dir * 0);
    ctx.stroke();
  }
  for (let gx = 0; gx <= netDepth; gx += 11) {
    ctx.beginPath();
    ctx.moveTo(lineX + dir * gx, topY);
    ctx.lineTo(lineX + dir * gx, bottomY);
    ctx.stroke();
  }
  // Net frame (the back edge of the box).
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 2;
  ctx.strokeRect(Math.min(lineX, farX), topY, netDepth, bottomY - topY);

  // Posts + crossbar: thick white, on the goal line.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(lineX - postWidth / 2, topY - 4, postWidth, bottomY - topY + 4);
  ctx.fillRect(lineX - postWidth / 2, topY - 4, postWidth, 4);
  // Crossbar across the mouth.
  ctx.fillRect(lineX - postWidth / 2, topY - 4, postWidth, 8);
  // The mouth itself: a bright white line down the goal line.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(lineX - 2, topY, 4, bottomY - topY);
}

// The through-pass lane: a thick glowing gold line from the passer's foot
// to the lead point, with a 28px arrowhead. Drawn AFTER the pitch and
// BEFORE the players, so the players stand on it, not under it.
export function drawLane(ctx, lane) {
  if (!lane) return;
  ctx.save();
  ctx.strokeStyle = LANE.color;
  ctx.lineWidth = LANE.width;
  ctx.lineCap = "round";
  ctx.shadowColor = LANE.color;
  ctx.shadowBlur = LANE.glow;
  ctx.beginPath();
  ctx.moveTo(lane.from.x, lane.from.y);
  ctx.lineTo(lane.to.x, lane.to.y);
  ctx.stroke();
  ctx.restore();

  // Arrowhead at the far end: a solid gold triangle, 28px long.
  const a = lane.angle;
  const tipX = lane.to.x;
  const tipY = lane.to.y;
  ctx.save();
  ctx.fillStyle = LANE.color;
  ctx.shadowColor = LANE.color;
  ctx.shadowBlur = LANE.glow;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(tipX - Math.cos(a - 0.42) * LANE.arrowSize, tipY - Math.sin(a - 0.42) * LANE.arrowSize);
  ctx.lineTo(tipX - Math.cos(a + 0.42) * LANE.arrowSize, tipY - Math.sin(a + 0.42) * LANE.arrowSize);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Small gold run-arrow ahead of a receiver sprinting to meet the ball:
// "the ball goes to space, not to feet" needs a visible cue.
export function drawRunArrow(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = "#facc15";
  ctx.shadowColor = "#facc15";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(LANE.runArrowSize, 0);
  ctx.lineTo(-LANE.runArrowSize * 0.6, -LANE.runArrowSize * 0.55);
  ctx.lineTo(-LANE.runArrowSize * 0.1, 0);
  ctx.lineTo(-LANE.runArrowSize * 0.6, LANE.runArrowSize * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// The ball: white with black pentagons, a gold glow ring so it is never
// lost against the green, and a small shadow so it sits on the pitch.
export function drawBall(ctx, x, y) {
  ctx.fillStyle = "rgba(0,0,0,0.30)";
  ctx.beginPath();
  ctx.ellipse(x + 2, y + BALL.radius - 1, BALL.radius, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glow ring.
  ctx.save();
  ctx.strokeStyle = "rgba(250,204,21,0.9)";
  ctx.lineWidth = 2.5;
  ctx.shadowColor = "#facc15";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(x, y, BALL.glowRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Ball body.
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(x, y, BALL.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1f2937";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Pentagon in the middle + spots around it: the classic ball read.
  ctx.fillStyle = "#111827";
  drawPentagon(ctx, x, y, 4.5);
  const spots = [
    [0, -9], [8, -3], [5, 8], [-5, 8], [-8, -3],
  ];
  for (const [dx, dy] of spots) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPentagon(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// Confetti: seeded, so a goal frame always shows the same burst.
export function drawConfetti(ctx, seed = 7) {
  const rng = makeRng(seed);
  const colors = ["#facc15", "#f472b6", "#60a5fa", "#34d399", "#f8fafc", "#fb923c"];
  for (let i = 0; i < 130; i++) {
    const x = rng() * 1280;
    const y = 60 + rng() * 700;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rng() * Math.PI);
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
}
