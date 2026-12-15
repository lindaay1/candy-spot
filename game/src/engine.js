// CANDY SPOT game engine: state, rendering, tapping, keyboard target,
// hints, timer, level flow, screenshot poses and a headless self-test.

import {
  VIEW_W, VIEW_H, LEVEL_SECONDS, HINTS_PER_LEVEL,
  POINTS_FOUND, POINTS_WRONG, SECONDS_WRONG, POINTS_HINT, BONUS_PER_SECOND,
  LEVELS, DIFFERENCES,
} from "./data.js";
import { sceneSVG } from "./scene.js";
import { sfx } from "./audio.js";

const $ = (id) => document.getElementById(id);

export const state = {
  level: 0,
  found: new Set(),
  score: 0,
  hints: HINTS_PER_LEVEL,
  timeLeft: LEVEL_SECONDS,
  playing: false,
  hintIndex: -1,
  wrong: null,
  cursor: { x: 320, y: 200, panel: 0, show: false },
  timerId: null,
  frozen: false,
};

function markersFor(panel) {
  let out = "";
  state.found.forEach((i) => {
    const d = DIFFERENCES[i];
    const size = (d.r * 1.55) / VIEW_W * 100;
    out += `<div class="ring" style="left:${d.x / VIEW_W * 100}%;top:${d.y / VIEW_H * 100}%;` +
      `width:${size}%;padding-top:${size}%"><span>✓</span></div>`;
  });
  if (state.hintIndex >= 0) {
    const d = DIFFERENCES[state.hintIndex];
    const size = (d.r * 1.95) / VIEW_W * 100;
    out += `<div class="ring hintring" style="left:${d.x / VIEW_W * 100}%;top:${d.y / VIEW_H * 100}%;` +
      `width:${size}%;padding-top:${size}%"></div>`;
  }
  if (state.wrong && state.wrong.panel === panel) {
    out += `<div class="wrongx" style="left:${state.wrong.x / VIEW_W * 100}%;` +
      `top:${state.wrong.y / VIEW_H * 100}%">✕</div>`;
  }
  if (state.cursor.show && state.cursor.panel === panel) {
    out += `<div class="cursor" style="left:${state.cursor.x / VIEW_W * 100}%;` +
      `top:${state.cursor.y / VIEW_H * 100}%"></div>`;
  }
  return out;
}

export function render() {
  $("panelA").innerHTML =
    `<span class="tag">ORIGINAL</span>` + sceneSVG(state.level, false, "a") + markersFor(0);
  $("panelB").innerHTML =
    `<span class="tag">CHANGED</span>` + sceneSVG(state.level, true, "b") + markersFor(1);
  document.body.style.background = LEVELS[state.level].page;
  $("levelName").textContent = LEVELS[state.level].name;
  $("found").textContent = `Found ${state.found.size} / ${DIFFERENCES.length}`;
  const left = DIFFERENCES.length - state.found.size;
  $("remain").textContent = left === 1 ? "1 still hiding" : `${left} still hiding`;
  $("score").textContent = `Score ${state.score}`;
  $("hints").textContent = `💡 Hints ${state.hints}`;
  $("timer").textContent = `⏱ ${state.timeLeft}s`;
  $("timer").classList.toggle("low", state.timeLeft <= 15);
  $("dots").innerHTML = DIFFERENCES
    .map((_, i) => `<div class="dot${state.found.has(i) ? " on" : ""}"></div>`)
    .join("");
}

function stopTimer() {
  if (state.timerId !== null) clearInterval(state.timerId);
  state.timerId = null;
}

export function startLevel(keepScore) {
  state.found = new Set();
  state.hints = HINTS_PER_LEVEL;
  state.timeLeft = LEVEL_SECONDS;
  state.hintIndex = -1;
  state.wrong = null;
  state.playing = true;
  if (!keepScore) state.score = 0;
  $("nextBtn").style.display = "none";
  $("overlay").style.display = "none";
  $("msg").textContent = "Tap every difference — in either picture!";
  stopTimer();
  if (!state.frozen) {
    state.timerId = setInterval(() => {
      if (!state.playing) return;
      state.timeLeft -= 1;
      render();
      if (state.timeLeft <= 0) gameOver(false);
    }, 1000);
  }
  render();
}

function gameOver(won) {
  state.playing = false;
  stopTimer();
  $("ovTitle").textContent = won ? "🏆 You win!" : "⏰ Time is up!";
  $("ovText").textContent = won
    ? `All 3 levels cleared! Final score: ${state.score}. Sharp eyes, candy detective!`
    : `You found ${state.found.size} of ${DIFFERENCES.length} in ` +
      `${LEVELS[state.level].name}. Score: ${state.score}. Try again!`;
  $("ovBtn").textContent = won ? "Play again" : "Retry level";
  $("overlay").style.display = "flex";
  if (won) sfx.win(); else sfx.lose();
}

function levelDone() {
  state.playing = false;
  stopTimer();
  const bonus = state.timeLeft * BONUS_PER_SECOND;
  state.score += bonus;
  $("msg").textContent = `🎉 Level clear! Time bonus +${bonus}`;
  sfx.levelDone();
  render();
  if (state.level >= LEVELS.length - 1) {
    setTimeout(() => gameOver(true), 750);
  } else {
    $("nextBtn").style.display = "";
  }
}

export function tapAt(x, y, panel) {
  if (!state.playing) return "idle";
  let hit = -1;
  let best = Infinity;
  DIFFERENCES.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < d.r && dist < best) {
      best = dist;
      hit = i;
    }
  });
  if (hit >= 0) {
    state.found.add(hit);
    state.hintIndex = -1;
    state.wrong = null;
    state.score += POINTS_FOUND;
    $("msg").textContent = `✅ ${DIFFERENCES[hit].label} (+${POINTS_FOUND})`;
    sfx.found();
    render();
    if (state.found.size === DIFFERENCES.length) levelDone();
    return "found";
  }
  state.wrong = { x, y, panel };
  state.timeLeft = Math.max(0, state.timeLeft - SECONDS_WRONG);
  state.score = Math.max(0, state.score - POINTS_WRONG);
  $("msg").textContent = `❌ Not there — minus ${SECONDS_WRONG} seconds!`;
  sfx.wrong();
  render();
  setTimeout(() => {
    state.wrong = null;
    render();
  }, 560);
  if (state.timeLeft <= 0) gameOver(false);
  return "wrong";
}

function panelTap(event, panel) {
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width * VIEW_W;
  const y = (event.clientY - box.top) / box.height * VIEW_H;
  tapAt(x, y, panel);
}

export function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const left = DIFFERENCES.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!left.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - POINTS_HINT);
  state.hintIndex = left[0];
  $("msg").textContent = `💡 Look inside the dashed ring… (−${POINTS_HINT})`;
  sfx.hint();
  render();
  setTimeout(() => {
    state.hintIndex = -1;
    render();
  }, 2600);
}

function onKey(event) {
  const step = event.shiftKey ? 42 : 18;
  const c = state.cursor;
  let used = true;
  if (event.key === "ArrowLeft") c.x = Math.max(10, c.x - step);
  else if (event.key === "ArrowRight") c.x = Math.min(VIEW_W - 10, c.x + step);
  else if (event.key === "ArrowUp") c.y = Math.max(10, c.y - step);
  else if (event.key === "ArrowDown") c.y = Math.min(VIEW_H - 10, c.y + step);
  else if (event.key === "Tab") c.panel = 1 - c.panel;
  else if (event.key === "Enter" || event.key === " ") {
    c.show = true;
    tapAt(c.x, c.y, c.panel);
    event.preventDefault();
    return;
  } else used = false;
  if (used) {
    event.preventDefault();
    c.show = true;
    render();
  }
}

// Screenshot poses: ?shot=play|level2|level3|hint freezes the clock and
// pre-finds some differences so rings, counter and remaining count all show.
function applyShotPose(pose) {
  const poses = {
    play: { level: 0, found: [1, 4, 6], score: 300, time: 64 },
    level2: { level: 1, found: [0, 3], score: 620, time: 71 },
    level3: { level: 2, found: [1, 2, 5, 6], score: 1040, time: 48 },
    hint: { level: 0, found: [2], score: 150, time: 77, hint: 4 },
  };
  const p = poses[pose];
  if (!p) return false;
  state.frozen = true;
  state.level = p.level;
  startLevel(true);
  state.found = new Set(p.found);
  state.score = p.score;
  state.timeLeft = p.time;
  if (p.hint !== undefined) {
    state.hintIndex = p.hint;
    state.hints = HINTS_PER_LEVEL - 1;
  }
  $("msg").textContent = "Tap every difference — in either picture!";
  render();
  return true;
}

export function selfTest() {
  const checks = [];
  const ok = (name, cond) => checks.push(`${cond ? "ok" : "FAIL"} ${name}`);
  state.frozen = true;
  state.level = 0;
  startLevel(false);
  ok("seven differences", DIFFERENCES.length === 7);
  ok("three levels", LEVELS.length === 3);
  const first = DIFFERENCES[0];
  ok("tap finds difference", tapAt(first.x, first.y, 0) === "found");
  ok("found counted", state.found.size === 1 && state.score === POINTS_FOUND);
  const before = state.timeLeft;
  ok("wrong tap penalised", tapAt(320, 60, 1) === "wrong" &&
    state.timeLeft === before - SECONDS_WRONG);
  const hintsBefore = state.hints;
  useHint();
  ok("hint consumed", state.hints === hintsBefore - 1 && state.hintIndex >= 0);
  DIFFERENCES.forEach((d, i) => {
    if (!state.found.has(i)) tapAt(d.x, d.y, i % 2);
  });
  ok("level completes", state.found.size === 7 && !state.playing);
  ok("scenes differ", sceneSVG(0, false, "x") !== sceneSVG(0, true, "x"));
  ok("scene is svg", sceneSVG(1, false, "y").startsWith("<svg"));
  const passed = checks.every((c) => c.startsWith("ok"));
  const line = `SELFTEST ${passed ? "PASS" : "FAIL"} ${checks.join("; ")}`;
  $("selftest").textContent = line;
  document.title = line;
  return passed;
}

export function boot() {
  $("panelA").addEventListener("pointerdown", (e) => panelTap(e, 0));
  $("panelB").addEventListener("pointerdown", (e) => panelTap(e, 1));
  document.addEventListener("keydown", onKey);
  $("hintBtn").addEventListener("click", useHint);
  $("restartBtn").addEventListener("click", () => startLevel(true));
  $("nextBtn").addEventListener("click", () => {
    state.level += 1;
    startLevel(true);
  });
  $("ovBtn").addEventListener("click", () => {
    if (state.level >= LEVELS.length - 1 && state.found.size === DIFFERENCES.length) {
      state.level = 0;
      startLevel(false);
    } else {
      startLevel(state.level > 0);
    }
  });
  const params = new URLSearchParams(location.search);
  if (params.has("selftest")) {
    selfTest();
    return;
  }
  if (params.has("shot") && applyShotPose(params.get("shot"))) return;
  startLevel(false);
}
