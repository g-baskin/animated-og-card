// Click-to-shoot duck game drawn on a 1200x560 canvas, using art from dist/game/.
const W = 1200, H = 560, CELL_W = 160, CELL_H = 120, DUCKS = 10, SHOTS = 3;
const GRASS_TOP = H - 150, FLY_AWAY_MS = 6000;
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const hud = {
  shots: document.getElementById("shots"),
  hits: document.getElementById("hits"),
  score: document.getElementById("score"),
  msg: document.getElementById("msg"),
  start: document.getElementById("start"),
};
const load = (src) => new Promise((ok, bad) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = bad;
  img.src = src;
});

let art, state, last = 0, aim = null;

function newDuck() {
  const fromLeft = Math.random() < 0.5;
  const speed = 0.25 + 0.03 * state.round + Math.random() * 0.1;
  const angle = (-0.25 - Math.random() * 0.5) * Math.PI;
  return {
    x: 100 + Math.random() * (W - 360), y: GRASS_TOP,
    vx: Math.cos(angle) * speed * (fromLeft ? 1 : -1), vy: Math.sin(angle) * speed,
    mode: "fly", t: 0,
  };
}

function reset() {
  state = { round: 0, score: 0, hits: [], shots: SHOTS, duck: null, wait: 600 };
  hud.start.hidden = true;
  say("");
  render();
}

function say(text) { hud.msg.textContent = text; }

function renderHud() {
  hud.shots.textContent = "▮".repeat(state.shots) + "▯".repeat(SHOTS - state.shots);
  hud.hits.innerHTML = Array.from({ length: DUCKS }, (_, i) =>
    `<span class="${state.hits[i] === true ? "hit" : state.hits[i] === false ? "miss" : ""}"></span>`).join("");
  hud.score.textContent = String(state.score).padStart(6, "0");
}

function finishDuck(hit) {
  state.hits.push(hit);
  state.duck = null;
  state.round += 1;
  state.shots = SHOTS;
  state.wait = 900;
  if (state.round >= DUCKS) {
    const n = state.hits.filter(Boolean).length;
    say(`${n} / ${DUCKS} ducks. ${n >= 6 ? "Sharp shooting!" : "Try again?"}`);
    hud.start.textContent = "Play again";
    hud.start.hidden = false;
    state.over = true;
  }
}

function update(dt) {
  if (!state || state.over) return;
  if (!state.duck) {
    state.wait -= dt;
    if (state.wait <= 0) { state.duck = newDuck(); say(""); }
    return;
  }
  const d = state.duck;
  d.t += dt;
  if (d.mode === "fly") {
    d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.x < 0 || d.x > W - CELL_W) { d.vx *= -1; d.x = Math.max(0, Math.min(W - CELL_W, d.x)); }
    if (d.y < 0 || d.y > GRASS_TOP - 40) { d.vy *= -1; d.y = Math.max(0, Math.min(GRASS_TOP - 40, d.y)); }
    if (d.t > FLY_AWAY_MS || state.shots === 0) { d.mode = "away"; say("FLY AWAY"); }
  } else if (d.mode === "away") {
    d.y -= 0.5 * dt;
    if (d.y < -CELL_H) finishDuck(false);
  } else if (d.mode === "hit") {
    if (d.t > 400) { d.mode = "fall"; d.t = 0; }
  } else if (d.mode === "fall") {
    d.y += 0.6 * dt;
    if (d.y > GRASS_TOP + 40) finishDuck(true);
  }
}

function pose(d) {
  if (d.mode === "hit") return 3;
  if (d.mode === "fall") return 4;
  return [0, 1, 2, 1][Math.floor(d.t / 120) % 4];
}

function render() {
  ctx.drawImage(art.bg, 0, 0);
  const d = state && state.duck;
  if (d) {
    ctx.save();
    const facingLeft = d.vx < 0 && d.mode !== "fall";
    ctx.translate(d.x + (facingLeft ? CELL_W : 0), d.y);
    if (facingLeft) ctx.scale(-1, 1);
    ctx.drawImage(art.duck, pose(d) * CELL_W, 0, CELL_W, CELL_H, 0, 0, CELL_W, CELL_H);
    ctx.restore();
  }
  ctx.drawImage(art.fg, 0, H - art.fg.height);
  if (aim) {
    ctx.strokeStyle = "#f83800";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, 22, 0, 2 * Math.PI);
    ctx.moveTo(aim.x - 34, aim.y); ctx.lineTo(aim.x + 34, aim.y);
    ctx.moveTo(aim.x, aim.y - 34); ctx.lineTo(aim.x, aim.y + 34);
    ctx.stroke();
  }
  if (state) renderHud();
}

function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
}

function shoot(e) {
  if (!state || state.over || !state.duck || state.duck.mode !== "fly" || state.shots === 0) return;
  e.preventDefault();
  const p = toCanvas(e);
  state.shots -= 1;
  const d = state.duck;
  // hitbox is the duck's body, a little forgiving for touch screens
  const pad = e.pointerType === "touch" ? 20 : 0;
  if (p.x > d.x - pad && p.x < d.x + CELL_W + pad && p.y > d.y - pad && p.y < d.y + CELL_H + pad) {
    d.mode = "hit"; d.t = 0;
    state.score += 500 + 250 * Math.floor(state.round / 3);
    say("HIT!");
  }
}

function frame(now) {
  const dt = Math.min(50, now - (last || now));
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

canvas.addEventListener("pointerdown", shoot);
canvas.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") aim = toCanvas(e); });
canvas.addEventListener("pointerleave", () => { aim = null; });
hud.start.addEventListener("click", reset);

Promise.all(["bg", "fg", "duck"].map((n) => load(`dist/game/${n}.png`)))
  .then(([bg, fg, duck]) => {
    art = { bg, fg, duck };
    hud.start.disabled = false;
    requestAnimationFrame(frame);
  })
  .catch(() => say("Couldn't load the game art."));
