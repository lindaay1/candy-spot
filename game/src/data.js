// CANDY SPOT — level palettes and the seven differences hunted in every level.
// The scene painter (scene.js) reads the same table, so a marker, a hint ring
// and the painted change always agree about where a difference lives.

export const VIEW_W = 640;
export const VIEW_H = 400;
export const LEVEL_SECONDS = 90;
export const HINTS_PER_LEVEL = 3;
export const POINTS_FOUND = 100;
export const POINTS_WRONG = 25;
export const SECONDS_WRONG = 5;
export const POINTS_HINT = 50;
export const BONUS_PER_SECOND = 10;

export const LEVELS = [
  {
    name: "Level 1 · Rainbow Candy Land",
    skyTop: "#7ed6ff",
    skyBottom: "#e3f7ff",
    hillBack: "#69d66f",
    hillFront: "#8ee388",
    roof: "#ff5c8a",
    roofChanged: "#00a8c9",
    page: "linear-gradient(180deg,#7ed6ff,#c9f2ff)",
  },
  {
    name: "Level 2 · Balloon Party Meadow",
    skyTop: "#ffd0ef",
    skyBottom: "#fff3d6",
    hillBack: "#8fd94f",
    hillFront: "#b5e97a",
    roof: "#8b5cf6",
    roofChanged: "#00b894",
    page: "linear-gradient(180deg,#ffd6f2,#fff0d9)",
  },
  {
    name: "Level 3 · Ice-Cream Garden",
    skyTop: "#aebfff",
    skyBottom: "#ffe3f3",
    hillBack: "#4fc98a",
    hillFront: "#7fe3ae",
    roof: "#ff8a3d",
    roofChanged: "#e84393",
    page: "linear-gradient(180deg,#b8c6ff,#ffe0f0)",
  },
];

// x/y are scene coordinates in the 640x400 viewBox; r is the generous tap
// radius, sized for thumbs. `label` is the cheer shown when one is found.
export const DIFFERENCES = [
  { id: "rainbow", x: 150, y: 92, r: 54, label: "One rainbow stripe changed colour" },
  { id: "sun", x: 550, y: 70, r: 48, label: "The sun put on cool sunglasses" },
  { id: "roof", x: 250, y: 208, r: 58, label: "The candy-house roof changed colour" },
  { id: "lollipop", x: 115, y: 262, r: 46, label: "The big lollipop changed flavour" },
  { id: "balloon", x: 455, y: 118, r: 48, label: "A yellow balloon floated away" },
  { id: "cherry", x: 505, y: 282, r: 42, label: "The cupcake cherry went missing" },
  { id: "bunny", x: 411, y: 326, r: 48, label: "The little bunny hopped off" },
];

export const FLOWER_COLOURS = ["#ff5c8a", "#ffd93d", "#9b5de5", "#ff8a3d", "#4d96ff"];
export const SPRINKLE_COLOURS = ["#ffffff", "#ffd93d", "#6bcb77", "#4d96ff", "#ff5c8a"];
