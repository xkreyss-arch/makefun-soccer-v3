// render.js — THROUGH: one frame of the match.
//
// Draw order is the composition: stands, hoardings, pitch, lane, players
// (sorted by feet so nearer players overlap further ones), ball, then the
// scoreboard and banners on top. Nothing that belongs to the pitch ever
// covers the hoarding text, and no banner ever covers the middle of the
// pitch (v2's #4652 lesson: a giant GOAL! bar hid a third of the game).

import { SCOREBOARD, PLAYER, GOAL_LINE_LEFT, GOAL_LINE_RIGHT } from "./config.js";
import { drawStands, drawHoardings, drawPitch, drawLane, drawRunArrow, drawBall, drawConfetti } from "./pitch.js";
import { drawPlayer } from "./humanoid.js";
import { formatClock } from "./match.js";

// The gold ring under the player the human controls.
export function drawControlRing(ctx, player) {
  ctx.save();
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 3;
  ctx.shadowColor = "#facc15";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 2, 24, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Stamina bar: a thin strip under the controlled player. Small, and it
// lives on the pitch, never in the scoreboard.
export function drawStamina(ctx, player) {
  const w = 40;
  const x = player.x - w / 2;
  const y = player.y + 12;
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(x, y, w, 5);
  ctx.fillStyle = player.stamina > 30 ? "#4ade80" : "#f87171";
  ctx.fillRect(x, y, (w * player.stamina) / 100, 5);
}

export function drawScoreboard(ctx, match, shotMode) {
  const { x, y, width, height } = SCOREBOARD;
  // Dark bar with a gold underline.
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = "#facc15";
  ctx.fillRect(x, y + height - 4, width, 4);

  ctx.textBaseline = "middle";

  // Left: the title.
  ctx.fillStyle = "#facc15";
  ctx.font = "900 30px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("THROUGH", 24, y + height / 2 - 1);

  // Centre: the live score, 40px.
  ctx.fillStyle = "#f8fafc";
  ctx.font = "900 40px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`BLU ${match.score.blu}–${match.score.red} RED`, 640, y + height / 2 - 1);

  // Right: the clock.
  ctx.fillStyle = "#f8fafc";
  ctx.font = "900 32px Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(formatClock(match), 1256, y + height / 2 - 1);

  // Full time: the state is written on the scoreboard itself.
  if (match.phase === "fulltime") {
    ctx.fillStyle = "#facc15";
    ctx.font = "900 20px Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("FULL TIME", 300, y + height / 2 - 1);
  }
}

// A banner across the top of the stands: at most 90px tall, centred, and
// it never drops onto the pitch. GOAL! is gold; FULL TIME is white on dark.
export function drawBanner(ctx, banner) {
  if (!banner) return;
  const isGoal = banner.text === "GOAL!";
  const w = 460;
  const h = 76;
  const x = 640 - w / 2;
  const y = 66;
  ctx.save();
  ctx.fillStyle = isGoal ? "#facc15" : "#0f172a";
  ctx.strokeStyle = isGoal ? "#92400e" : "#facc15";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isGoal ? "#111827" : "#f8fafc";
  ctx.font = "900 44px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(banner.text, 640, y + (banner.sub ? 30 : h / 2 + 1));
  if (banner.sub) {
    ctx.font = "700 17px Arial, sans-serif";
    ctx.fillStyle = isGoal ? "#451a03" : "#facc15";
    ctx.fillText(banner.sub, 640, y + h - 18);
  }
  ctx.restore();
}

// The one-word SPLIT! tag: small (<=36px), pinned to the broken defensive
// line — the v1 "GASSED" precedent: one word, stuck to the action, never
// a floating subtitle.
export function drawSplitTag(ctx, x, y) {
  ctx.save();
  ctx.font = "900 34px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#111827";
  ctx.strokeText("SPLIT!", x, y);
  ctx.fillStyle = "#facc15";
  ctx.fillText("SPLIT!", x, y);
  ctx.restore();
}

// The whole frame, from a match object. `shotMode` hides the live-only
// help line (the brief forbids instructional text in the shots).
export function drawFrame(ctx, match, shotMode = false) {
  drawStands(ctx, match.celebrating);
  drawHoardings(ctx);
  drawPitch(ctx);

  // The through-pass lane, while a pass is travelling — or, in the cover
  // shot, the lane that made the goal, still visible after the finish.
  drawLane(ctx, match.lane);

  // Run arrow ahead of the receiver sprinting to meet the ball.
  if (match.pass && match.pass.receiver) {
    const r = match.pass.receiver;
    const angle = Math.atan2(r.vy, r.vx) || 0;
    drawRunArrow(ctx, r.x + Math.cos(angle) * 34, r.y + Math.sin(angle) * 34 - 40, angle);
  }

  // Players, nearest (lowest feet) last so they overlap correctly.
  const sorted = [...match.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) {
    if (p === match.controlled && !shotMode) drawControlRing(ctx, p);
    drawPlayer(ctx, p, { height: PLAYER.height });
  }
  if (!shotMode && match.controlled) drawStamina(ctx, match.controlled);

  // The ball always sits on top of the players' feet, never hidden.
  drawBall(ctx, match.ball.x, match.ball.y);

  // SPLIT! tag, pinned to the broken line.
  if (match.splitShown && match.splitTag) {
    drawSplitTag(ctx, match.splitTag.x, match.splitTag.y);
  }

  drawScoreboard(ctx, match, shotMode);

  // Banner + confetti on a goal or at full time.
  if (match.banner) drawBanner(ctx, match.banner);
  if (match.celebrating) drawConfetti(ctx, 7);

  // Live-only help line, small, at the very bottom of the pitch — never
  // in a screenshot.
  if (!shotMode) {
    ctx.fillStyle = "rgba(15,23,42,0.75)";
    ctx.fillRect(340, 772, 600, 22);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 14px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("WASD move · X through pass · SPACE shoot (hold = power) · SHIFT sprint · P pause · R restart", 640, 783);
  }
}
