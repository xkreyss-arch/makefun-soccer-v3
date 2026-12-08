// main.js — THROUGH: boot + the game loop.
//
// Two modes, one renderer:
//   - ?shot=1..4: a frozen, deterministic screenshot state (shots.js).
//     Rendered once, no ticking, no audio, no input — the same URL always
//     draws the same pixels.
//   - no query: the live match (match.js). WASD moves the gold-ringed
//     player, X plays the through pass, Space shoots, Shift sprints.

import { VIEW } from "./config.js";
import { createMatch, updateMatch, shoot } from "./match.js";
import { drawFrame } from "./render.js";
import { createInput } from "./input.js";
import { createAudio } from "./audio.js";
import { buildShotMatch, shotIdFromUrl } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const audio = createAudio();
const shotId = shotIdFromUrl();

if (shotId > 0) {
  // Screenshot mode: one frame, frozen, deterministic.
  const match = buildShotMatch(shotId);
  drawFrame(ctx, match, true);
  document.title = `THROUGH — shot ${shotId}`;
} else {
  // Live mode: the playable match.
  let match = createMatch();
  const input = createInput(canvas);
  let lastTime = performance.now();
  let lastEvent = null;

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (input.consume("restart")) {
      match = createMatch();
      audio.whistle();
    }
    if (!input.paused) {
      // Hold Space to charge the shot, release to strike.
      if (input.pressed.has("shootStart")) {
        input.pressed.delete("shootStart");
        match.shotCharging = true;
      }
      if (match.shotCharging && match.ball.owner) {
        match.shotPower = Math.min(1, match.shotPower + dt * 1.4);
      }
      if (input.consume("shoot") && match.shotCharging) {
        shoot(match);
        audio.kick();
      }
      updateMatch(match, input, dt);
      if (match.lastEvent !== lastEvent) {
        lastEvent = match.lastEvent;
        if (lastEvent === "goal") {
          audio.cheer();
          audio.whistle();
        }
      }
      if (match.phase === "fulltime" && !match.whistled) {
        match.whistled = true;
        audio.whistle();
      }
    }
    drawFrame(ctx, match, false);
    requestAnimationFrame(frame);
  }

  audio.whistle();
  requestAnimationFrame(frame);
}
