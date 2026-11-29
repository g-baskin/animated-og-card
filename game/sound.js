// Original chiptune-style sounds synthesized with WebAudio (no audio files).
const Sound = (() => {
  let ac = null;
  let muted = localStorage.getItem("duck-muted") === "1";
  const ctx = () => {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    return ac;
  };
  const midi = (n) => 440 * 2 ** ((n - 69) / 12);

  function tone(freq, start, dur, { type = "square", gain = 0.08, to } = {}) {
    const a = ctx(), o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (to) o.frequency.exponentialRampToValueAtTime(to, start + dur);
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(a.destination);
    o.start(start);
    o.stop(start + dur + 0.02);
  }

  return {
    get muted() { return muted; },
    setMuted(m) { muted = m; localStorage.setItem("duck-muted", m ? "1" : "0"); },
    unlock() { ctx(); },
    intro() {
      if (muted) return 0;
      const a = ctx(), t0 = a.currentTime + 0.05, step = 0.16;
      const lead = [72, 76, 79, 84, 83, 79, 76, 79, 77, 81, 84, 89, 88, 84, 79, 84];
      const bass = [48, 48, 55, 55, 53, 53, 55, 55];
      lead.forEach((n, i) => tone(midi(n), t0 + i * step, step * 0.9, { gain: 0.06 }));
      bass.forEach((n, i) => tone(midi(n), t0 + i * step * 2, step * 1.8, { type: "triangle", gain: 0.12 }));
      return lead.length * step * 1000;
    },
    shot() {
      if (muted) return;
      const a = ctx(), t = a.currentTime, len = 0.3;
      const buf = a.createBuffer(1, a.sampleRate * len, a.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
      const src = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf;
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(3000, t);
      lp.frequency.exponentialRampToValueAtTime(300, t + len);
      g.gain.value = 0.5;
      src.connect(lp).connect(g).connect(a.destination);
      src.start(t);
      tone(140, t, 0.15, { type: "triangle", gain: 0.3, to: 50 });
    },
    fall() {
      if (!muted) tone(1200, ctx().currentTime, 0.7, { gain: 0.05, to: 200 });
    },
    gotIt() {
      if (muted) return;
      const t = ctx().currentTime;
      [76, 79, 84].forEach((n, i) => tone(midi(n), t + i * 0.1, 0.12, { gain: 0.06 }));
    },
    laugh() {
      if (muted) return;
      const t = ctx().currentTime;
      for (let i = 0; i < 6; i++) tone(midi(i % 2 ? 62 : 65), t + i * 0.13, 0.1, { type: "triangle", gain: 0.12 });
    },
  };
})();
