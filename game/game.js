// Click-to-shoot duck game drawn on a 1200x560 canvas, using art from dist/game/.
const W = 1200, H = 560, CELL_W = 160, CELL_H = 120, ROUNDS = 10, SHOTS = 3, DOUBLE_FROM = ROUNDS - 3;
const TOTAL_DUCKS = ROUNDS + (ROUNDS - DOUBLE_FROM);
const DOG_W = 180, DOG_H = 140, MOUTH_Y = 65, GRASS_TOP = H - 150, GROUND = H - 40, FLY_AWAY_MS = 6000;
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

// Ducks get faster every round.
const duckSpeed = (round) => 0.22 + 0.035 * round;

function newDuck(slot, count) {
  const dir = Math.random() < 0.5 ? 1 : -1;
  const speed = duckSpeed(state.round) * (0.9 + Math.random() * 0.2);
  const angle = (-0.25 - Math.random() * 0.5) * Math.PI;
  const lane = (W - 360) / count;
  return {
    x: 100 + lane * slot + Math.random() * lane, y: GRASS_TOP,
    vx: Math.cos(angle) * speed * dir, vy: Math.sin(angle) * speed,
    mode: "fly", t: 0, scale: 1,
  };
}

function start() {
  Sound.unlock();
  state = { round: 0, score: 0, hits: [], shots: SHOTS, ducks: [], phase: "intro", t: 0, barked: false,
            dog: { x: -DOG_W, y: GROUND - DOG_H, mode: "walk", t: 0 } };
  state.introMs = Math.max(2600, Sound.intro());
  ui.start.hidden = true;
  say("");
}

function nextRound() {
  state.phase = "wait";
  state.t = 0;
  state.shots = SHOTS;
  state.ducks = [];
}

function afterRound() {
  if (state.round >= ROUNDS) endGame(); else nextRound();
}

function endGame() {
  const n = state.hits.filter(Boolean).length;
  const won = n >= Math.ceil(TOTAL_DUCKS * 0.6);
  Sound.musicStop();
  Sound.outro(won);
  say(`${n} / ${TOTAL_DUCKS} ducks. ${won ? "Sharp shooting!" : "Try again?"}`);
  ui.start.textContent = "Play again";
  ui.start.hidden = false;
  state.phase = "over";
}

function startCatch(d) {
  // the dog rises under the duck so it drops into his open mouth
  const mouthY = Math.min(GRASS_TOP + 30, Math.max(GRASS_TOP - 65, d.y + CELL_H / 2 + 60));
  state.dog = { x: Math.max(0, Math.min(W - DOG_W, d.x + CELL_W / 2 - DOG_W / 2)), baseY: GRASS_TOP + 20,
                topY: mouthY - MOUTH_Y, y: GRASS_TOP + 20, mode: "catch", t: 0 };
  d.mode = "fall"; d.t = 0; d.fallFrom = d.y; d.mouthY = mouthY;
  d.x = state.dog.x + DOG_W / 2 - CELL_W / 2;
  Sound.fall();
}

function updateDuck(d, dt) {
  d.t += dt;
  if (d.mode === "fly") {
    d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.x < 0 || d.x > W - CELL_W) { d.vx *= -1; d.x = Math.max(0, Math.min(W - CELL_W, d.x)); }
    if (d.y < 0 || d.y > GRASS_TOP - 40) { d.vy *= -1; d.y = Math.max(0, Math.min(GRASS_TOP - 40, d.y)); }
  } else if (d.mode === "away") {
    d.y -= 0.5 * dt;
    if (d.y < -CELL_H) { d.mode = "done"; state.hits.push(false); }
  } else if (d.mode === "hit") {
    // one catch at a time: a second duck hangs in the air until the dog is free
    if (d.t > 400 && !state.dog) startCatch(d);
  } else if (d.mode === "fall") {
    // wait for the dog to be up with his mouth open
    if (state.dog.t < 300) return;
    d.y += 0.5 * dt;
    const end = d.mouthY - CELL_H / 2;
    d.scale = 1 - 0.6 * Math.min(1, (d.y - d.fallFrom) / Math.max(1, end - d.fallFrom));
    if (d.y >= end) {
      d.mode = "done";
      state.hits.push(true);
      state.dog.mode = "mouthful";
      state.dog.t = 0;
      Sound.chomp();
    }
  }
}

function updateDog(dog, dt) {
  dog.t += dt;
  if (dog.mode === "catch") {
    dog.y = dog.baseY - (dog.baseY - dog.topY) * Math.min(1, dog.t / 300);
  } else if (dog.mode === "mouthful") {
    dog.y = dog.topY + (dog.baseY - dog.topY) * Math.max(0, (dog.t - 900) / 350);
    if (dog.t > 1250) state.dog = null;
  } else if (dog.mode === "laugh") {
    const rise = Math.min(1, dog.t / 400), sink = Math.max(0, (dog.t - 1500) / 400);
    dog.y = GRASS_TOP + 20 - 150 * rise + 150 * sink;
    if (dog.t > 1900) { state.dog = null; afterRound(); }
  }
}

function update(dt) {
  if (!state || state.phase === "over") return;
  state.t += dt;
  const dog = state.dog;
  if (state.phase === "intro") {
    dog.t += dt;
    const walkEnd = state.introMs - 900;
    if (state.t < walkEnd) {
      dog.x = -DOG_W + (W / 2 - DOG_W / 2 + DOG_W) * (state.t / walkEnd);
    } else {
      // bark, hop up and dive into the grass
      if (!state.barked) { state.barked = true; Sound.bark(); }
      const k = (state.t - walkEnd) / 900;
      dog.mode = "jump";
      dog.y = GROUND - DOG_H - Math.sin(Math.PI * Math.min(k, 1)) * 160 + Math.max(0, k - 0.5) * 220;
    }
    if (state.t >= state.introMs) { state.dog = null; Sound.musicStart(); nextRound(); }
    return;
  }
  if (state.phase === "wait") {
    if (state.t > 700) {
      const count = state.round >= DOUBLE_FROM ? 2 : 1;
      state.ducks = Array.from({ length: count }, (_, i) => newDuck(i, count));
      state.phase = "play";
      state.t = 0;
      state.roundHits = 0;
      say(count === 2 ? "DOUBLE!" : "");
    }
    return;
  }
  if (state.phase === "laugh") { updateDog(dog, dt); return; }
  // play
  const flying = state.ducks.filter((d) => d.mode === "fly");
  if (flying.length && (state.t > FLY_AWAY_MS || state.shots === 0)) {
    flying.forEach((d) => { d.mode = "away"; });
    say("FLY AWAY");
  }
  state.ducks.forEach((d) => updateDuck(d, dt));
  if (state.dog) updateDog(state.dog, dt);
  if (state.ducks.every((d) => d.mode === "done") && !state.dog) {
    state.round += 1;
    if (state.roundHits === 0) {
      state.phase = "laugh";
      state.dog = { x: W / 2 - DOG_W / 2, y: GRASS_TOP + 20, mode: "laugh", t: 0 };
      Sound.laugh();
    } else {
      afterRound();
    }
  }
}

function duckPose(d) {
  if (d.mode === "hit") return 3;
  if (d.mode === "fall") return d.y === d.fallFrom ? 3 : 4;
  return [0, 1, 2, 1][Math.floor(d.t / 120) % 4];
}

function drawDog(dog) {
  let cell;
  if (dog.mode === "walk") cell = Math.floor(dog.t / 180) % 2;
  else if (dog.mode === "jump") cell = 1;
  else if (dog.mode === "catch") cell = 5;
  else if (dog.mode === "mouthful") cell = 2;
  else cell = 3 + (Math.floor(dog.t / 130) % 2);
  ctx.drawImage(art.dog, cell * DOG_W, 0, DOG_W, DOG_H, dog.x, dog.y, DOG_W, DOG_H);
  if (dog.mode === "mouthful") {
    // the caught duck sticks out of his mouth
    const s = 0.4;
    ctx.drawImage(art.duck, 4 * CELL_W, 0, CELL_W, CELL_H,
      dog.x + DOG_W / 2 - (CELL_W * s) / 2, dog.y + MOUTH_Y - (CELL_H * s) / 2 + 6, CELL_W * s, CELL_H * s);
  }
}

function drawDuck(d) {
  ctx.save();
  const facingLeft = d.vx < 0 && d.mode !== "fall";
  ctx.translate(d.x + CELL_W / 2, d.y + CELL_H / 2);
  ctx.scale((facingLeft ? -1 : 1) * d.scale, d.scale);
  ctx.drawImage(art.duck, duckPose(d) * CELL_W, 0, CELL_W, CELL_H, -CELL_W / 2, -CELL_H / 2, CELL_W, CELL_H);
  ctx.restore();
}

function render() {
  ctx.drawImage(art.bg, 0, 0);
  const s = state;
  const dog = s && s.dog;
  // the dog walks in front of the grass, but pops up from (and dives into) it
  const dogBehind = dog && (dog.mode !== "walk" && (dog.mode !== "jump" || s.t > s.introMs - 450));
  if (dog && dogBehind) drawDog(dog);
  if (s) s.ducks.forEach((d) => { if (d.mode !== "done") drawDuck(d); });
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
    ui.hits.innerHTML = Array.from({ length: TOTAL_DUCKS }, (_, i) =>
      `<span class="${s.hits[i] === true ? "hit" : s.hits[i] === false ? "miss" : ""}"></span>`).join("");
    ui.score.textContent = String(s.score).padStart(6, "0");
  }
}

function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
}

function shoot(e) {
  if (!state || state.phase !== "play" || state.shots === 0) return;
  if (!state.ducks.some((d) => d.mode === "fly")) return;
  e.preventDefault();
  Sound.shot();
  const p = toCanvas(e);
  state.shots -= 1;
  // a little forgiving for touch screens
  const pad = e.pointerType === "touch" ? 20 : 0;
  const d = state.ducks.find((k) => k.mode === "fly" &&
    p.x > k.x - pad && p.x < k.x + CELL_W + pad && p.y > k.y - pad && p.y < k.y + CELL_H + pad);
  if (d) {
    d.mode = "hit"; d.t = 0;
    state.roundHits += 1;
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
