// Click-to-shoot duck game drawn on a 1200x560 canvas, using art from dist/game/.
const W = 1200, H = 560, CELL_W = 160, CELL_H = 120, DUCKS = 10, SHOTS = 3;
const DOG_W = 180, DOG_H = 140, GRASS_TOP = H - 150, GROUND = H - 40, FLY_AWAY_MS = 6000;
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const ui = {
  shots: document.getElementById("shots"),
  hits: document.getElementById("hits"),
  score: document.getElementById("score"),
  msg: document.getElementById("msg"),
  start: document.getElementById("start"),
  mute: document.getElementById("mute"),
};
const load = (src) => new Promise((ok, bad) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = bad;
  img.src = src;
});

let art, state = null, last = 0, aim = null;

const say = (text) => { ui.msg.textContent = text; };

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

function start() {
  Sound.unlock();
  state = { round: 0, score: 0, hits: [], shots: SHOTS, duck: null, phase: "intro", t: 0,
            dog: { x: -DOG_W, y: GROUND - DOG_H, mode: "walk", t: 0 } };
  state.introMs = Math.max(2600, Sound.intro());
  ui.start.hidden = true;
  say("");
}

function nextDuck() {
  state.phase = "wait";
  state.t = 0;
  state.shots = SHOTS;
}

function dogPopup(mode, x) {
  state.phase = "dog";
  state.t = 0;
  state.dog = { x: Math.max(0, Math.min(W - DOG_W, x)), y: GRASS_TOP + 20, mode, t: 0 };
  if (mode === "laugh") Sound.laugh(); else Sound.gotIt();
}

function finishDuck(hit, x) {
  state.hits.push(hit);
  state.round += 1;
  state.duck = null;
  dogPopup(hit ? "hold" : "laugh", x - 10);
}

function endRound() {
  const n = state.hits.filter(Boolean).length;
  say(`${n} / ${DUCKS} ducks. ${n >= 6 ? "Sharp shooting!" : "Try again?"}`);
  ui.start.textContent = "Play again";
  ui.start.hidden = false;
  state.phase = "over";
}

function update(dt) {
  if (!state || state.phase === "over") return;
  state.t += dt;
  const dog = state.dog;
  if (state.phase === "intro") {
    dog.t += dt;
    const walkEnd = state.introMs - 900;
    if (state.t < walkEnd) {
      dog.mode = "walk";
      dog.x = -DOG_W + (W / 2 - DOG_W / 2 + DOG_W) * (state.t / walkEnd);
    } else {
      // hop up and dive into the grass
      const k = (state.t - walkEnd) / 900;
      dog.mode = "jump";
      dog.y = GROUND - DOG_H - Math.sin(Math.PI * Math.min(k, 1)) * 160 + Math.max(0, k - 0.5) * 220;
    }
    if (state.t >= state.introMs) { state.dog = null; nextDuck(); }
    return;
  }
  if (state.phase === "wait") {
    if (state.t > 700) { state.duck = newDuck(); state.phase = "duck"; say(""); }
    return;
  }
  if (state.phase === "dog") {
    dog.t += dt;
    const up = 150;
    const rise = Math.min(1, dog.t / 400), sink = Math.max(0, (dog.t - 1500) / 400);
    dog.y = GRASS_TOP + 20 - up * rise + up * sink;
    if (dog.t > 1900) {
      state.dog = null;
      if (state.round >= DUCKS) endRound(); else nextDuck();
    }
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
    if (d.y < -CELL_H) finishDuck(false, d.x);
  } else if (d.mode === "hit") {
    if (d.t > 400) { d.mode = "fall"; d.t = 0; Sound.fall(); }
  } else if (d.mode === "fall") {
    d.y += 0.6 * dt;
    if (d.y > GRASS_TOP + 40) finishDuck(true, d.x);
  }
}

function duckPose(d) {
  if (d.mode === "hit") return 3;
  if (d.mode === "fall") return 4;
  return [0, 1, 2, 1][Math.floor(d.t / 120) % 4];
}

function drawDog(dog) {
  let cell;
  if (dog.mode === "walk") cell = Math.floor(dog.t / 180) % 2;
  else if (dog.mode === "jump") cell = 1;
  else if (dog.mode === "hold") cell = 2;
  else cell = 3 + (Math.floor(dog.t / 130) % 2);
  ctx.drawImage(art.dog, cell * DOG_W, 0, DOG_W, DOG_H, dog.x, dog.y, DOG_W, DOG_H);
  if (dog.mode === "hold") {
    // the duck dangles from the dog's paw
    ctx.drawImage(art.duck, 4 * CELL_W, 0, CELL_W, CELL_H, dog.x + DOG_W - 40, dog.y - 30, CELL_W * 0.7, CELL_H * 0.7);
  }
}

function render() {
  ctx.drawImage(art.bg, 0, 0);
  const s = state;
  const dog = s && s.dog;
  // the dog walks in front of the grass, but pops up from (and dives into) it
  const dogBehind = dog && (s.phase === "dog" || (dog.mode === "jump" && s.t > s.introMs - 450));
  if (dog && dogBehind) drawDog(dog);
  if (s && s.duck) {
    const d = s.duck;
    ctx.save();
    const facingLeft = d.vx < 0 && d.mode !== "fall";
    ctx.translate(d.x + (facingLeft ? CELL_W : 0), d.y);
    if (facingLeft) ctx.scale(-1, 1);
    ctx.drawImage(art.duck, duckPose(d) * CELL_W, 0, CELL_W, CELL_H, 0, 0, CELL_W, CELL_H);
    ctx.restore();
  }
  ctx.drawImage(art.fg, 0, H - art.fg.height);
  if (dog && !dogBehind) drawDog(dog);
  if (aim) {
    ctx.strokeStyle = "#f83800";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, 22, 0, 2 * Math.PI);
    ctx.moveTo(aim.x - 34, aim.y); ctx.lineTo(aim.x + 34, aim.y);
    ctx.moveTo(aim.x, aim.y - 34); ctx.lineTo(aim.x, aim.y + 34);
    ctx.stroke();
  }
  if (s) {
    ui.shots.textContent = "▮".repeat(s.shots) + "▯".repeat(SHOTS - s.shots);
    ui.hits.innerHTML = Array.from({ length: DUCKS }, (_, i) =>
      `<span class="${s.hits[i] === true ? "hit" : s.hits[i] === false ? "miss" : ""}"></span>`).join("");
    ui.score.textContent = String(s.score).padStart(6, "0");
  }
}

function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
}

function shoot(e) {
  if (!state || state.phase !== "duck" || state.duck.mode !== "fly" || state.shots === 0) return;
  e.preventDefault();
  Sound.shot();
  const p = toCanvas(e);
  state.shots -= 1;
  const d = state.duck;
  // a little forgiving for touch screens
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

function syncMute() {
  ui.mute.textContent = Sound.muted ? "Sound: off" : "Sound: on";
  ui.mute.setAttribute("aria-pressed", String(!Sound.muted));
}

canvas.addEventListener("pointerdown", shoot);
canvas.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") aim = toCanvas(e); });
canvas.addEventListener("pointerleave", () => { aim = null; });
ui.start.addEventListener("click", start);
ui.mute.addEventListener("click", () => { Sound.setMuted(!Sound.muted); syncMute(); });
syncMute();

Promise.all(["bg", "fg", "duck", "dog"].map((n) => load(`dist/game/${n}.png`)))
  .then(([bg, fg, duck, dog]) => {
    art = { bg, fg, duck, dog };
    ui.start.disabled = false;
    requestAnimationFrame(frame);
  })
  .catch(() => say("Couldn't load the game art."));
