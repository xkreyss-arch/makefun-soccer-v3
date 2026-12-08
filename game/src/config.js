// config.js — THROUGH: every fixed number the game draws from.
//
// One source of truth for the frame geometry, the kits and the palette, so
// render, match and shots all agree on where things are. All coordinates
// are in the game's fixed 1280x800 canvas space; the page scales the
// canvas to the browser window.
export const VIEW = { width: 1280, height: 800 };

// Scoreboard bar across the top. 56px tall: tall enough for 40px score
// text, short enough to leave the pitch the star of the frame.
export const SCOREBOARD = { x: 0, y: 0, width: 1280, height: 56 };

// Stands: 140px tall (17.5% of the frame, under the 25% ceiling from the
// v2 lesson — a taller crowd shrinks the players to dots at 300px).
export const STANDS = { topY: 56, bottomY: 196 };
export const HOARDING = { topY: 196, bottomY: 224, height: 28 };

// The pitch proper: full width, both goals in one frame.
export const PITCH = { x: 24, y: 224, width: 1232, height: 568 };
export const GOAL_LINE_LEFT = 120;
export const GOAL_LINE_RIGHT = 1160;
export const GOAL = {
  topY: 424, // goal mouth: 424..592, 168px tall, readable at 300px
  bottomY: 592,
  netDepth: 44, // net box extends 44px outwards from the goal line
  postWidth: 7,
};
export const CENTER = { x: 640, y: 508 };

// Teams. Keeper kit is yellow on purpose: in v2 the keeper wore the same
// red as the wall and read as a fallen outfield player at 300px.
export const KITS = {
  blu: {
    name: "BLU",
    shirt: "#2563eb",
    shirtDark: "#1d4ed8",
    shorts: "#f8fafc",
    socks: "#1e40af",
    skin: "#e8b98a",
    hair: "#1f2937",
  },
  red: {
    name: "RED",
    shirt: "#dc2626",
    shirtDark: "#b91c1c",
    shorts: "#f8fafc",
    socks: "#7f1d1d",
    skin: "#c98d5f",
    hair: "#111827",
  },
  keeper: {
    name: "GK",
    shirt: "#facc15",
    shirtDark: "#eab308",
    shorts: "#111827",
    socks: "#facc15",
    skin: "#e8b98a",
    hair: "#78350f",
  },
};

// The through-pass lane: 11px thick gold with a glow, far thicker than the
// 2px pitch lines, so it survives the 300px downscale (v1's thin trails
// died there). Arrowhead 28px at the far end.
export const LANE = {
  width: 11,
  color: "#facc15",
  glow: 16,
  arrowSize: 28,
  runArrowSize: 18,
};

// Ball: 24px across with a 34px glow ring, always inside the pitch and
// inside the frame (never past x 1180 — v1 lost its ball off the edge).
export const BALL = { radius: 12, glowRadius: 17 };

// Humanoid players: one scale for everyone, 96px tall (v2's #8 was half
// size by accident). At 300px that is ~22px — still a figure, not a dot.
export const PLAYER = { height: 96, width: 34 };

// Match clock: 120 seconds of real time play out a 90-minute match.
export const MATCH = {
  realSeconds: 120,
  simMinutes: 90,
  playersPerTeam: 5, // goalkeeper + 4 outfield, 5-a-side
};

// Hoarding slogans (original copy; the lane never crosses the hoardings,
// so no slogan is ever covered — v2's "TOP BIN" was eaten by its arc).
export const HOARDINGS = ["THROUGH", "MAKE.FUN CUP", "SPLIT THE LINE", "BLU FC"];

// Crowd palette: many small distinct colours, no single flat block.
export const CROWD_COLORS = [
  "#f87171", "#fbbf24", "#34d399", "#60a5fa", "#f472b6",
  "#a78bfa", "#f8fafc", "#fb923c", "#2dd4bf", "#e879f9",
];
