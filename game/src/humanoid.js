// humanoid.js — THROUGH: every person on screen is a humanoid.
//
// Head, torso, arms, legs, shoes, shirt number — one scale for everyone
// (v2's half-size #8 is not repeated). Poses are extreme on purpose: at
// 300px a figure is ~22px tall, so the pose has to read from the
// silhouette — arms thrown wide, a leg swung through, a keeper flat in
// the air. A disc with a number would vanish at that size; a running
// figure does not.
//
// drawPlayer(ctx, player, opts): player is {x, y, kit, number, pose,
// facing} where (x, y) is the feet, facing is 1 (right) or -1 (left).

// Draw one limb as a thick line with a round cap.
function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawHead(ctx, x, y, r, kit, facing) {
  ctx.fillStyle = kit.skin;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // Hair: a cap on top, swept to the facing side.
  ctx.fillStyle = kit.hair;
  ctx.beginPath();
  ctx.arc(x + facing * r * 0.15, y - r * 0.35, r * 0.92, Math.PI, Math.PI * 2);
  ctx.fill();
}

// The upright body: legs, torso, arms, head. All poses share it; only the
// limb angles change. h is the full height in px (feet to top of head).
export function drawPlayer(ctx, player, opts = {}) {
  const h = opts.height || 96;
  const { x, y } = player;
  const kit = player.kit;
  const facing = player.facing || 1;
  const pose = player.pose || "stand";
  const s = h / 96; // scale factor against the reference drawing

  // Ground shadow: anchors the figure to the pitch.
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(x, y + 2 * s, 20 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  if (pose === "dive") {
    drawDivingPlayer(ctx, player, opts);
    return;
  }

  const hipY = y - 46 * s;
  const shoulderY = y - 76 * s;
  const headY = y - 86 * s;
  const headR = 9.5 * s;
  const lean = pose === "run" ? facing * 8 * s : pose === "kick" ? facing * 4 * s : 0;

  // --- Legs (socks + shoes) ---
  const legColor = kit.socks;
  if (pose === "run") {
    // One leg driving forward, one trailing back — the running silhouette.
    limb(ctx, x, hipY, x + facing * 16 * s, y - 8 * s, 7 * s, legColor);
    limb(ctx, x, hipY, x - facing * 14 * s, y - 16 * s, 7 * s, legColor);
    shoe(ctx, x + facing * 16 * s, y - 8 * s, facing, s, "#111827");
    shoe(ctx, x - facing * 14 * s, y - 16 * s, facing, s, "#111827");
  } else if (pose === "kick") {
    // Striking leg swung high through the ball, standing leg planted.
    limb(ctx, x, hipY, x + facing * 4 * s, y, 7 * s, legColor);
    limb(ctx, x, hipY, x + facing * 26 * s, y - 26 * s, 7 * s, legColor);
    shoe(ctx, x + facing * 4 * s, y, facing, s, "#111827");
    shoe(ctx, x + facing * 26 * s, y - 26 * s, facing, s, "#111827");
  } else if (pose === "celebrate") {
    // Both feet planted wide, mid-jump: knees bent, feet off the ground.
    limb(ctx, x, hipY, x - 12 * s, y - 10 * s, 7 * s, legColor);
    limb(ctx, x, hipY, x + 12 * s, y - 10 * s, 7 * s, legColor);
    shoe(ctx, x - 12 * s, y - 10 * s, facing, s, "#111827");
    shoe(ctx, x + 12 * s, y - 10 * s, facing, s, "#111827");
  } else {
    // Stand / turn: feet apart, knees straight.
    limb(ctx, x, hipY, x - 9 * s, y, 7 * s, legColor);
    limb(ctx, x, hipY, x + 9 * s, y, 7 * s, legColor);
    shoe(ctx, x - 9 * s, y, facing, s, "#111827");
    shoe(ctx, x + 9 * s, y, facing, s, "#111827");
  }

  // --- Shorts ---
  ctx.fillStyle = kit.shorts;
  ctx.fillRect(x - 11 * s, hipY - 8 * s, 22 * s, 12 * s);

  // --- Torso (shirt): a broad rounded slab, the biggest colour block. ---
  const torsoX = x - 13 * s + lean;
  const torsoY = shoulderY;
  const torsoW = 26 * s;
  const torsoH = 32 * s;
  ctx.fillStyle = kit.shirt;
  ctx.beginPath();
  ctx.roundRect(torsoX, torsoY, torsoW, torsoH, 6 * s);
  ctx.fill();
  // Shirt shading: a darker side strip so the torso is not a flat slab.
  ctx.fillStyle = kit.shirtDark;
  ctx.fillRect(torsoX + torsoW - 6 * s, torsoY + 2 * s, 6 * s, torsoH - 4 * s);

  // --- Shirt number: big, white, centred — the 300px anchor. ---
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${Math.round(22 * s)}px Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(player.number), torsoX + torsoW / 2, torsoY + torsoH / 2 + 1);

  // --- Arms ---
  const armColor = kit.shirt;
  const shoulderX = x + lean;
  if (pose === "celebrate") {
    // Both arms thrown up in a V — the goal silhouette.
    limb(ctx, shoulderX - 10 * s, shoulderY + 4 * s, shoulderX - 24 * s, shoulderY - 22 * s, 6 * s, armColor);
    limb(ctx, shoulderX + 10 * s, shoulderY + 4 * s, shoulderX + 24 * s, shoulderY - 22 * s, 6 * s, armColor);
    hand(ctx, shoulderX - 24 * s, shoulderY - 22 * s, s, kit.skin);
    hand(ctx, shoulderX + 24 * s, shoulderY - 22 * s, s, kit.skin);
  } else if (pose === "kick") {
    // Arms flung wide for balance.
    limb(ctx, shoulderX - 10 * s, shoulderY + 4 * s, shoulderX - 26 * s, shoulderY - 2 * s, 6 * s, armColor);
    limb(ctx, shoulderX + 10 * s, shoulderY + 4 * s, shoulderX + 26 * s, shoulderY + 10 * s, 6 * s, armColor);
    hand(ctx, shoulderX - 26 * s, shoulderY - 2 * s, s, kit.skin);
    hand(ctx, shoulderX + 26 * s, shoulderY + 10 * s, s, kit.skin);
  } else if (pose === "run") {
    // Arms pumping opposite the legs.
    limb(ctx, shoulderX - 10 * s, shoulderY + 4 * s, shoulderX - 18 * s, shoulderY + 16 * s, 6 * s, armColor);
    limb(ctx, shoulderX + 10 * s, shoulderY + 4 * s, shoulderX + 20 * s, shoulderY - 6 * s, 6 * s, armColor);
    hand(ctx, shoulderX - 18 * s, shoulderY + 16 * s, s, kit.skin);
    hand(ctx, shoulderX + 20 * s, shoulderY - 6 * s, s, kit.skin);
  } else if (pose === "dejected") {
    // Head bowed, arms hanging straight down.
    limb(ctx, shoulderX - 10 * s, shoulderY + 4 * s, shoulderX - 12 * s, shoulderY + 30 * s, 6 * s, armColor);
    limb(ctx, shoulderX + 10 * s, shoulderY + 4 * s, shoulderX + 12 * s, shoulderY + 30 * s, 6 * s, armColor);
    hand(ctx, shoulderX - 12 * s, shoulderY + 30 * s, s, kit.skin);
    hand(ctx, shoulderX + 12 * s, shoulderY + 30 * s, s, kit.skin);
  } else {
    // Stand / turn: arms relaxed at the sides, slightly out.
    limb(ctx, shoulderX - 11 * s, shoulderY + 4 * s, shoulderX - 15 * s, shoulderY + 26 * s, 6 * s, armColor);
    limb(ctx, shoulderX + 11 * s, shoulderY + 4 * s, shoulderX + 15 * s, shoulderY + 26 * s, 6 * s, armColor);
    hand(ctx, shoulderX - 15 * s, shoulderY + 26 * s, s, kit.skin);
    hand(ctx, shoulderX + 15 * s, shoulderY + 26 * s, s, kit.skin);
  }

  // --- Head ---
  // A beaten defender (turn) looks back over his shoulder: head turned
  // against the facing direction. A dejected player bows his head.
  const headOffset = pose === "turn" ? -facing * 4 * s : lean * 0.5;
  const bowedY = pose === "dejected" ? headY + 6 * s : headY;
  drawHead(ctx, x + headOffset + lean, bowedY, headR, kit, facing);
}

function shoe(ctx, x, y, facing, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x + facing * 3 * s, y, 7 * s, 3.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function hand(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 3.5 * s, 0, Math.PI * 2);
  ctx.fill();
}

// The diving keeper: the whole body horizontal, stretched full length,
// gloves reaching for a ball that is not there. Drawn by rotating the
// upright figure, so it stays the same humanoid at the same scale.
function drawDivingPlayer(ctx, player, opts = {}) {
  const h = opts.height || 96;
  const s = h / 96;
  const { x, y } = player;
  const kit = player.kit;
  const diveDir = player.diveDir || 1; // 1: head to the right, -1: left
  const tilt = player.diveTilt || -0.35; // how far past horizontal

  ctx.save();
  ctx.translate(x, y - 44 * s);
  // Rotate so the head-end points diveDir and slightly up/down.
  ctx.rotate(diveDir > 0 ? Math.PI / 2 + tilt : -Math.PI / 2 - tilt);
  ctx.translate(0, 44 * s);

  // Reuse the upright drawing with a stretched-out pose: legs together
  // behind, arms reaching ahead (toward the head end, i.e. up in the
  // rotated frame).
  const fake = { ...player, pose: "diveBody", x: 0, y: 0, facing: 1 };
  drawUprightDiveBody(ctx, fake, s, kit);
  ctx.restore();

  // Gloves: two yellow-gloved hands reaching past the head.
  ctx.fillStyle = "#fef08a";
  const gx = x + diveDir * 46 * s;
  const gy = y - 44 * s + tilt * 30 * s;
  ctx.beginPath();
  ctx.arc(gx, gy - 6 * s, 5 * s, 0, Math.PI * 2);
  ctx.arc(gx + diveDir * 4 * s, gy + 5 * s, 5 * s, 0, Math.PI * 2);
  ctx.fill();
}

// Upright body drawn in the rotated frame: legs trailing, torso long,
// arms stretched overhead toward the ball.
function drawUprightDiveBody(ctx, player, s, kit) {
  const { x, y } = player;
  const hipY = y - 46 * s;
  const shoulderY = y - 76 * s;
  const headY = y - 86 * s;
  // Legs together, trailing down.
  limb(ctx, x, hipY, x - 5 * s, y - 2 * s, 7 * s, kit.socks);
  limb(ctx, x, hipY, x + 5 * s, y - 2 * s, 7 * s, kit.socks);
  shoe(ctx, x - 5 * s, y - 2 * s, 1, s, "#111827");
  shoe(ctx, x + 5 * s, y - 2 * s, 1, s, "#111827");
  ctx.fillStyle = kit.shorts;
  ctx.fillRect(x - 11 * s, hipY - 8 * s, 22 * s, 12 * s);
  ctx.fillStyle = kit.shirt;
  ctx.beginPath();
  ctx.roundRect(x - 13 * s, shoulderY, 26 * s, 32 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${Math.round(22 * s)}px Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(player.number), x, shoulderY + 16 * s);
  // Arms stretched overhead (up in this frame = toward the ball).
  limb(ctx, x - 10 * s, shoulderY + 4 * s, x - 14 * s, shoulderY - 24 * s, 6 * s, kit.shirt);
  limb(ctx, x + 10 * s, shoulderY + 4 * s, x + 14 * s, shoulderY - 24 * s, 6 * s, kit.shirt);
  drawHead(ctx, x, headY, 9.5 * s, kit, 1);
}

// One crowd figure in the stands: head + shoulders + (when celebrating)
// arms thrown up. Small by design — the crowd is texture, not the game.
export function drawCrowdFigure(ctx, x, y, color, celebrating, s = 1) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - 7 * s, 3.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x - 4 * s, y - 4 * s, 8 * s, 9 * s, 2 * s);
  ctx.fill();
  if (celebrating) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8 * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 3 * s, y - 2 * s);
    ctx.lineTo(x - 7 * s, y - 10 * s);
    ctx.moveTo(x + 3 * s, y - 2 * s);
    ctx.lineTo(x + 7 * s, y - 10 * s);
    ctx.stroke();
  }
}
