// Jede Platte hat einen eigenen Takt, der hier live erzeugt wird: keine Audiodateien, keine Samples.
// Notation in data.js: 16 Schritte pro Takt, "x" = spielen, "o" = eine Oktave höher, "." = Pause.
const Sound = (() => {
  let ctx, bus, timer, noise, beat, step = 0, next = 0, listener = () => {};
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

  function setup(context) {
    const out = context.createDynamicsCompressor();
    out.threshold.value = -14; out.ratio.value = 5;
    const vol = context.createGain(); vol.gain.value = 0.62;
    vol.connect(out).connect(context.destination);
    const buf = context.createBuffer(1, context.sampleRate * 0.4, context.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return { vol, buf };
  }
  function env(c, t, peak, len) {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    return g;
  }
  function osc(c, out, type, f, t, len, peak, cut) {
    const o = c.createOscillator(), g = env(c, t, peak, len);
    o.type = type; o.frequency.value = f;
    if (cut) {
      const l = c.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = 4;
      l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(cut / 4, t + len);
      o.connect(l).connect(g);
    } else o.connect(g);
    g.connect(out); o.start(t); o.stop(t + len + 0.05);
    return o;
  }
  function hiss(c, out, buf, t, len, peak, type, f) {
    const s = c.createBufferSource(), b = c.createBiquadFilter(), g = env(c, t, peak, len);
    s.buffer = buf; b.type = type; b.frequency.value = f;
    s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + len + 0.02);
  }
  // Einen Sechzehntel-Schritt einplanen. Läuft auch in einem OfflineAudioContext.
  function play(c, out, buf, b, n, t) {
    const i = n % 16, bar = Math.floor(n / 16), root = b.root + b.prog[bar % b.prog.length], s16 = 15 / b.bpm;
    const third = b.minor ? 3 : 4;
    if (b.kick[i] === 'x') osc(c, out, 'sine', 150, t, 0.3, 0.95).frequency.exponentialRampToValueAtTime(44, t + 0.11);
    if (b.clap[i] === 'x') { hiss(c, out, buf, t, 0.17, 0.42, 'bandpass', 1700); hiss(c, out, buf, t + 0.013, 0.12, 0.3, 'bandpass', 2300); }
    if (b.hat[i] === 'x') hiss(c, out, buf, t, i % 4 === 2 ? 0.11 : 0.045, 0.16, 'highpass', 7800);
    if (b.bass[i] !== '.') osc(c, out, 'sawtooth', hz(root + (b.bass[i] === 'o' ? 12 : 0)), t, s16 * 1.6, 0.36, 900);
    if (b.keys && b.keys[i] === 'x') [0, third, 7, b.minor ? 10 : 11].forEach((k, v) => osc(c, out, 'triangle', hz(root + 24 + k), t + v * 0.004, 0.32, 0.1));
    if (b.arp && b.arp[i] === 'x') osc(c, out, 'square', hz(root + 36 + [0, third, 7, 12, 7, third][n % 6]), t, 0.13, 0.05, 3200);
  }
  function tick() {
    // Nach einer Pause im Hintergrund-Tab nicht alles nachholen
    if (next < ctx.currentTime - 0.2) next = ctx.currentTime + 0.05;
    while (next < ctx.currentTime + 0.14) {
      play(ctx, bus, noise, beat, step, next);
      if (step % 4 === 0) { const s = step / 4; setTimeout(() => timer && listener(s), Math.max(0, (next - ctx.currentTime) * 1000)); }
      next += 15 / beat.bpm; step++;
    }
  }
  return {
    get on() { return !!timer; },
    onBeat(f) { listener = f; },
    start(b) {
      if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); const s = setup(ctx); bus = s.vol; noise = s.buf; }
      ctx.resume(); beat = b; step = 0; next = ctx.currentTime + 0.06;
      clearInterval(timer); timer = setInterval(tick, 30); tick();
    },
    stop() { clearInterval(timer); timer = 0; if (ctx) ctx.suspend(); },
    async render(b, bars) {
      const len = (bars * 240) / b.bpm, c = new OfflineAudioContext(1, Math.ceil(len * 44100), 44100), s = setup(c);
      for (let n = 0; n < bars * 16; n++) play(c, s.vol, s.buf, b, n, 0.02 + (n * 15) / b.bpm);
      return c.startRendering();
    },
  };
})();
