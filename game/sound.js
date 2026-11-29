// Original chiptune-style sounds and music synthesized with WebAudio (no audio files).
const Sound = (() => {
  let ac = null, master = null, musicGain = null, musicTimer = null;
  let muted = localStorage.getItem("duck-muted") === "1";
  const ctx = () => {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(ac.destination);
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  };
  const midi = (n) => 440 * 2 ** ((n - 69) / 12);

  function tone(freq, start, dur, { type = "square", gain = 0.08, to, dest } = {}) {
    const a = ctx(), o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (to) o.frequency.exponentialRampToValueAtTime(to, start + dur);
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(dest || master);
    o.start(start);
    o.stop(start + dur + 0.02);
  }

  function noise(start, len, gain, from, to) {
    const a = ctx();
    const buf = a.createBuffer(1, a.sampleRate * len, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    const src = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain();
    src.buffer = buf;
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(from, start);
    lp.frequency.exponentialRampToValueAtTime(to, start + len);
    g.gain.value = gain;
    src.connect(lp).connect(g).connect(master);
    src.start(start);
  }

  // Play loop: 16 eighth notes of arpeggio over a walking bass, two bars that alternate.
  const STEP = 0.15;
  const BARS = [
    { lead: [72, 76, 79, 76, 81, 79, 76, 79, 72, 76, 79, 84, 83, 79, 76, 79], bass: [48, 55, 57, 55, 48, 55, 59, 55] },
    { lead: [77, 81, 84, 81, 79, 83, 86, 83, 76, 79, 84, 79, 74, 77, 79, 83], bass: [53, 60, 55, 62, 48, 55, 55, 59] },
  ];
  function scheduleBar(t0, n) {
    const bar = BARS[n % BARS.length];
    bar.lead.forEach((m, i) => tone(midi(m), t0 + i * STEP, STEP * 0.8, { gain: 0.03, dest: musicGain }));
    bar.bass.forEach((m, i) => tone(midi(m), t0 + i * STEP * 2, STEP * 1.7, { type: "triangle", gain: 0.07, dest: musicGain }));
    const len = bar.lead.length * STEP;
    musicTimer = setTimeout(() => scheduleBar(t0 + len, n + 1), (t0 + len - ac.currentTime - 0.25) * 1000);
  }

  return {
    get muted() { return muted; },
    setMuted(m) {
      muted = m;
      localStorage.setItem("duck-muted", m ? "1" : "0");
      if (master) master.gain.value = m ? 0 : 1;
    },
    unlock() { ctx(); },
    intro() {
      const a = ctx(), t0 = a.currentTime + 0.05, step = 0.16;
      const lead = [72, 76, 79, 84, 83, 79, 76, 79, 77, 81, 84, 89, 88, 84, 79, 84];
      const bass = [48, 48, 55, 55, 53, 53, 55, 55];
      lead.forEach((n, i) => tone(midi(n), t0 + i * step, step * 0.9, { gain: 0.06 }));
      bass.forEach((n, i) => tone(midi(n), t0 + i * step * 2, step * 1.8, { type: "triangle", gain: 0.12 }));
      return lead.length * step * 1000;
    },
    musicStart() {
      this.musicStop();
      const a = ctx();
      musicGain = a.createGain();
      musicGain.connect(master);
      scheduleBar(a.currentTime + 0.05, 0);
    },
    musicStop() {
      clearTimeout(musicTimer);
      musicTimer = null;
      if (musicGain) {
        musicGain.gain.setTargetAtTime(0, ac.currentTime, 0.05);
        musicGain = null;
      }
    },
    get musicOn() { return musicTimer !== null; },
    outro(won) {
      const t = ctx().currentTime + 0.15;
      const notes = won ? [72, 76, 79, 84, 79, 84, 88, 91] : [72, 71, 69, 67, 65, 64, 62, 60];
      const step = won ? 0.14 : 0.2;
      notes.forEach((n, i) => tone(midi(n), t + i * step, step * (i === notes.length - 1 ? 4 : 0.9), { gain: 0.06 }));
      tone(midi(won ? 48 : 36), t, notes.length * step, { type: "triangle", gain: 0.12 });
    },
    shot() {
      const t = ctx().currentTime;
      noise(t, 0.3, 0.5, 3000, 300);
      tone(140, t, 0.15, { type: "triangle", gain: 0.3, to: 50 });
    },
    bark() {
      const t = ctx().currentTime;
      for (const at of [0, 0.22]) {
        tone(520, t + at, 0.11, { type: "sawtooth", gain: 0.16, to: 240 });
        noise(t + at, 0.1, 0.18, 2500, 600);
      }
    },
    fall() { tone(1200, ctx().currentTime, 0.6, { gain: 0.05, to: 250 }); },
    chomp() {
      const t = ctx().currentTime;
      tone(300, t, 0.07, { type: "sawtooth", gain: 0.14, to: 120 });
      [76, 79, 84].forEach((n, i) => tone(midi(n), t + 0.1 + i * 0.09, 0.11, { gain: 0.06 }));
    },
    laugh() {
      const t = ctx().currentTime;
      for (let i = 0; i < 6; i++) tone(midi(i % 2 ? 62 : 65), t + i * 0.13, 0.1, { type: "triangle", gain: 0.12 });
    },
  };
})();
