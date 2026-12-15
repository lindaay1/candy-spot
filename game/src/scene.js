// Procedural SVG painter for the candy-land picture. Both panels come from
// this one function: `changed` flips exactly the seven hunted differences,
// everything else is painted identically so the hunt stays fair.

import { LEVELS, FLOWER_COLOURS, SPRINKLE_COLOURS } from "./data.js";

const rect = (x, y, w, h, fill, rx = 0, opacity) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"` +
  (opacity === undefined ? "" : ` opacity="${opacity}"`) + "/>";
const circ = (x, y, r, fill, opacity) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"` +
  (opacity === undefined ? "" : ` opacity="${opacity}"`) + "/>";
const ell = (x, y, rx, ry, fill, opacity) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"` +
  (opacity === undefined ? "" : ` opacity="${opacity}"`) + "/>";
const path = (d, fill, opacity) =>
  `<path d="${d}" fill="${fill}"` + (opacity === undefined ? "" : ` opacity="${opacity}"`) + "/>";
const line = (x1, y1, x2, y2, stroke, w = 2, opacity) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"` +
  (opacity === undefined ? "" : ` opacity="${opacity}"`) + "/>";
const strokePath = (d, stroke, w, opacity) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"` +
  (opacity === undefined ? "" : ` opacity="${opacity}"`) + "/>";

function smilingCloud(x, y, s) {
  let out = ell(x, y, 36 * s, 16 * s, "#ffffff", 0.97);
  out += ell(x - 25 * s, y + 5 * s, 24 * s, 11 * s, "#ffffff", 0.97);
  out += ell(x + 26 * s, y + 5 * s, 26 * s, 12 * s, "#ffffff", 0.97);
  out += ell(x + 2 * s, y - 10 * s, 24 * s, 14 * s, "#ffffff", 0.97);
  out += circ(x - 10 * s, y - 2 * s, 3 * s, "#37474f");
  out += circ(x + 10 * s, y - 2 * s, 3 * s, "#37474f");
  out += strokePath(
    `M${x - 8 * s} ${y + 5 * s} Q${x} ${y + 12 * s} ${x + 8 * s} ${y + 5 * s}`,
    "#37474f", 2.5 * s);
  out += circ(x - 20 * s, y + 5 * s, 5 * s, "rgba(255,150,180,.6)");
  out += circ(x + 20 * s, y + 5 * s, 5 * s, "rgba(255,150,180,.6)");
  return out;
}

function sparkles(seed) {
  let out = "";
  for (let i = 0; i < 16; i++) {
    const x = ((i * 97 + seed * 61) % 610) + 14;
    const y = ((i * 53 + seed * 37) % 300) + 20;
    const r = 2 + (i % 3);
    out += path(`M${x} ${y - r * 2} L${x + r} ${y} L${x} ${y + r * 2} L${x - r} ${y} Z`, "#ffffff", 0.75);
  }
  return out;
}

function balloon(x, y, colour) {
  let out = strokePath(`M${x} ${y + 34} q6 18 -2 34`, "#8d6e63", 2);
  out += ell(x, y, 24, 30, colour);
  out += ell(x - 8, y - 11, 7, 11, "rgba(255,255,255,.55)");
  out += path(`M${x - 5} ${y + 29} L${x + 5} ${y + 29} L${x} ${y + 38} Z`, colour);
  return out;
}

function flower(x, y, petal) {
  let out = line(x, y, x, y + 16, "#2e9e4f", 3);
  out += ell(x - 7, y + 10, 7, 4, "#4fbf67");
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    out += circ(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 6, petal);
  }
  out += circ(x, y, 5, "#fff3c4");
  return out;
}

function rainbow(changed) {
  const stripes = ["#ff5c5c", "#ff9f43", "#ffd93d",
    changed ? "#b388ff" : "#6bcb77", "#4d96ff", "#9b5de5"];
  let out = "";
  stripes.forEach((colour, i) => {
    const r = 150 - i * 17;
    out += `<path d="M${28 + i * 17} 212 A${r} ${r} 0 0 1 ${328 - i * 17} 212" ` +
      `fill="none" stroke="${colour}" stroke-width="16"/>`;
  });
  return out;
}

function sunFace(changed, suffix) {
  let out = "";
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    out += line(550 + Math.cos(a) * 42, 70 + Math.sin(a) * 42,
      550 + Math.cos(a) * 55, 70 + Math.sin(a) * 55, "#ffb300", 7);
  }
  out += circ(550, 70, 40, `url(#sun${suffix})`);
  out += circ(531, 83, 7, "rgba(255,120,150,.55)");
  out += circ(569, 83, 7, "rgba(255,120,150,.55)");
  if (!changed) {
    out += circ(536, 64, 4.5, "#5d4037") + circ(564, 64, 4.5, "#5d4037");
    out += strokePath("M536 80 Q550 94 564 80", "#5d4037", 4);
  } else {
    out += rect(517, 51, 29, 19, "#263238", 8) + rect(554, 51, 29, 19, "#263238", 8);
    out += line(546, 60, 554, 60, "#263238", 5);
    out += line(523, 57, 536, 57, "rgba(255,255,255,.75)", 4);
    out += line(560, 57, 573, 57, "rgba(255,255,255,.75)", 4);
    out += strokePath("M538 86 Q550 94 562 86", "#5d4037", 4);
  }
  return out;
}

function candyHouse(level, changed) {
  let out = ell(250, 350, 108, 13, "rgba(0,0,0,.14)");
  out += rect(178, 238, 144, 104, "#fff3e0", 14);
  for (let i = 0; i < 5; i++) {
    out += line(196 + i * 28, 246, 196 + i * 28, 334, "rgba(255,150,180,.35)", 7);
  }
  const roofColour = changed ? level.roofChanged : level.roof;
  const roofShape = "M156 248 L250 170 L344 248 Q319 229 296 248 Q272 229 250 248 " +
    "Q228 229 204 248 Q181 229 156 248 Z";
  out += path(roofShape, roofColour);
  out += path(roofShape, "rgba(255,255,255,.16)");
  const sprinkles = [[212, 222], [248, 200], [284, 222], [230, 233], [268, 233], [250, 185]];
  sprinkles.forEach((spot, i) => {
    out += rect(spot[0], spot[1], 13, 5, SPRINKLE_COLOURS[i % SPRINKLE_COLOURS.length], 2.5);
  });
  out += rect(238, 148, 24, 36, "#b08968", 5);
  out += smilingCloud(250, 136, 0.55);
  out += path("M228 342 L228 292 A22 22 0 0 1 272 292 L272 342 Z", "#8d5a3b");
  out += circ(262, 318, 4, "#ffd93d");
  out += circ(250, 292, 9, "#bfe9ff");
  out += `<circle cx="250" cy="292" r="9" fill="none" stroke="#ffffff" stroke-width="3"/>`;
  for (const wx of [196, 304]) {
    out += circ(wx, 272, 19, "#bfe9ff");
    out += `<circle cx="${wx}" cy="272" r="19" fill="none" stroke="#ff8fb8" stroke-width="6"/>`;
    out += line(wx - 19, 272, wx + 19, 272, "#ffffff", 3);
    out += line(wx, 253, wx, 291, "#ffffff", 3);
    out += circ(wx - 6, 265, 4, "rgba(255,255,255,.85)");
  }
  return out;
}

function lollipopTree(changed) {
  let out = rect(109, 292, 12, 54, "#ffffff", 6);
  for (let i = 0; i < 4; i++) out += line(109, 303 + i * 11, 121, 297 + i * 11, "#ff5c8a", 4);
  const flavour = changed ? "#00a8c9" : "#ff5c8a";
  out += circ(115, 262, 37, flavour);
  out += strokePath(
    "M115 262 m-26 0 a26 26 0 1 1 26 26 a18 18 0 1 0 -18 -18 a10 10 0 1 1 10 10",
    "#ffffff", 8);
  out += ell(100, 245, 9, 6, "rgba(255,255,255,.65)");
  // A small purple lollipop and a candy cane keep it company.
  out += rect(54, 336, 8, 28, "#ffffff", 4);
  out += circ(58, 318, 20, "#9b5de5");
  out += strokePath("M58 318 m-13 0 a13 13 0 1 1 13 13 a7 7 0 1 0 -7 -7", "#ffffff", 5);
  out += strokePath("M600 346 L600 292 A14 14 0 0 1 628 292", "#ffffff", 13);
  out += strokePath("M600 330 L614 322 M600 308 L614 300 M606 286 L618 280", "#ff5c5c", 7);
  return out;
}

function mushroomHouse() {
  let out = rect(548, 252, 52, 60, "#fff3e0", 10);
  out += path("M530 260 A44 36 0 0 1 618 260 Z", "#ff5c5c");
  out += circ(560, 238, 8, "#ffffff") + circ(592, 230, 10, "#ffffff") + circ(578, 250, 6, "#ffffff");
  out += path("M562 312 L562 286 A12 12 0 0 1 586 286 L586 312 Z", "#8d5a3b");
  out += circ(580, 300, 3, "#ffd93d");
  return out;
}

function cupcake(changed) {
  let out = ell(505, 350, 54, 9, "rgba(0,0,0,.14)");
  out += path("M466 306 L544 306 L531 348 L479 348 Z", "#ff9f43");
  for (let i = 0; i < 4; i++) {
    out += line(481 + i * 16, 309, 488 + i * 13, 345, "rgba(160,80,20,.45)", 4);
  }
  out += circ(482, 302, 22, "#ffb7d5") + circ(505, 289, 27, "#ffd3e6");
  out += circ(528, 302, 22, "#ffb7d5") + circ(505, 271, 18, "#fff0f6");
  const dots = [[486, 295], [512, 281], [525, 300], [497, 306]];
  dots.forEach((spot, i) => {
    out += rect(spot[0], spot[1], 11, 4.5, SPRINKLE_COLOURS[(i + 2) % SPRINKLE_COLOURS.length], 2);
  });
  if (!changed) {
    out += line(505, 258, 515, 239, "#2e7d32", 3.5);
    out += circ(505, 266, 13, "#e53935");
    out += circ(500, 261, 4, "rgba(255,255,255,.8)");
  }
  return out;
}

function bunny() {
  let out = ell(411, 354, 32, 9, "rgba(0,0,0,.14)");
  out += ell(397, 304, 9, 31, "#ffffff") + ell(397, 306, 4.5, 21, "#ffb7d5");
  out += ell(425, 304, 9, 31, "#ffffff") + ell(425, 306, 4.5, 21, "#ffb7d5");
  out += ell(411, 341, 28, 22, "#ffffff") + circ(411, 322, 21, "#ffffff");
  out += circ(403, 320, 3.2, "#263238") + circ(419, 320, 3.2, "#263238");
  out += path("M407 328 L415 328 L411 333 Z", "#ff8fa3");
  out += circ(394, 330, 6, "rgba(255,150,180,.65)");
  out += circ(428, 330, 6, "rgba(255,150,180,.65)");
  out += ell(391, 357, 13, 7, "#ffffff") + ell(431, 357, 13, 7, "#ffffff");
  out += ell(411, 345, 9, 8, "#ffd3e6");
  return out;
}

function turtleAndButterfly() {
  let out = ell(120, 373, 34, 18, "#4fbf67");
  out += circ(153, 365, 11, "#8ee388") + circ(156, 362, 2.4, "#263238");
  out += circ(112, 367, 8, "#2e9e4f") + circ(132, 375, 7, "#2e9e4f");
  out += ell(103, 389, 11, 6, "#8ee388") + ell(141, 389, 11, 6, "#8ee388");
  out += ell(351, 148, 15, 9, "#9b5de5") + ell(383, 148, 15, 9, "#ff8fb8");
  out += ell(355, 164, 11, 7, "#4d96ff") + ell(379, 164, 11, 7, "#ffd93d");
  out += ell(367, 156, 4, 13, "#37474f") + circ(367, 141, 5, "#37474f");
  out += strokePath("M364 138 q-7 -9 -13 -10 M370 138 q7 -9 13 -10", "#37474f", 2);
  return out;
}

export function sceneSVG(levelIndex, changed, suffix) {
  const level = LEVELS[levelIndex];
  let s = `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" ` +
    `role="img" aria-label="Candy land picture">`;
  s += `<defs><linearGradient id="sky${suffix}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${level.skyTop}"/>` +
    `<stop offset="1" stop-color="${level.skyBottom}"/></linearGradient>` +
    `<radialGradient id="sun${suffix}"><stop offset="0" stop-color="#fff7ae"/>` +
    `<stop offset="1" stop-color="#ffb300"/></radialGradient></defs>`;
  s += rect(0, 0, 640, 400, `url(#sky${suffix})`);
  s += rainbow(changed);
  s += sunFace(changed, suffix);
  s += smilingCloud(362, 56, 1) + smilingCloud(86, 148, 0.72) + smilingCloud(618, 166, 0.68);
  s += sparkles(levelIndex + 7);
  s += balloon(418, 142, "#ff5c8a") + balloon(494, 152, "#4d96ff");
  if (!changed) s += balloon(455, 112, "#ffd93d");
  s += circ(455, 208, 7, "#8d6e63");
  s += ell(80, 432, 270, 132, level.hillBack);
  s += ell(570, 438, 310, 142, level.hillBack);
  s += ell(320, 458, 350, 122, level.hillFront);
  s += path("M290 400 L317 320 L349 320 L388 400 Z", "#ffe3ae");
  s += ell(330, 352, 16, 6, "#f5c97b") + ell(345, 379, 20, 7, "#f5c97b");
  s += candyHouse(level, changed);
  s += lollipopTree(changed);
  s += mushroomHouse();
  s += cupcake(changed);
  if (!changed) s += bunny();
  s += turtleAndButterfly();
  for (let i = 0; i < 12; i++) {
    const x = 24 + ((i * 57 + levelIndex * 23) % 600);
    const y = 358 + ((i * 29) % 32);
    if (x > 272 && x < 398) continue;
    s += flower(x, y, FLOWER_COLOURS[i % FLOWER_COLOURS.length]);
  }
  for (let i = 0; i < 5; i++) s += rect(16 + i * 30, 332, 9, 34, "#ffffff", 4);
  s += rect(10, 342, 152, 7, "#ffe3ae", 3.5);
  s += "</svg>";
  return s;
}
