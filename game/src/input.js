// input.js — THROUGH: keyboard + mouse, nothing else.
//
// WASD/arrows move · X or K (or click) plays the through pass · Space
// (hold = power, release = shoot) · Shift sprints · P pauses · R restarts.
// Clicking also aims the shot: the mouse position is the shot's target
// direction. Input is an edge-triggered queue (consume()) so a single
// keypress plays exactly one pass, even across slow frames.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    mouse: { x: 900, y: 508 },
    pressed: new Set(), // edge-triggered actions, drained by consume()
    paused: false,
  };

  input.consume = function consume(action) {
    if (input.pressed.has(action)) {
      input.pressed.delete(action);
      return true;
    }
    return false;
  };

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 800,
    };
  }

  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    input.keys.add(event.code);
    if (event.code === "KeyX" || event.code === "KeyK") input.pressed.add("through");
    if (event.code === "Space") {
      input.pressed.add("shootStart");
      event.preventDefault();
    }
    if (event.code === "KeyP") input.paused = !input.paused;
    if (event.code === "KeyR") input.pressed.add("restart");
  });
  window.addEventListener("keyup", (event) => {
    input.keys.delete(event.code);
    if (event.code === "Space") input.pressed.add("shoot");
  });

  canvas.addEventListener("mousemove", (event) => {
    input.mouse = canvasPos(event);
  });
  canvas.addEventListener("mousedown", (event) => {
    input.mouse = canvasPos(event);
    // Click = through pass (quick tap); hold + release = shot.
    input.pressed.add("through");
  });

  return input;
}
