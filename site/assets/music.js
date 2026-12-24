// Soft ambient background music, generated in the browser (no audio file).
// Browsers only allow sound after a click, tap or key press, so it starts then.
(() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const get = () => { try { return localStorage.getItem('fg-music'); } catch (e) { return null; } };
  const set = v => { try { localStorage.setItem('fg-music', v); } catch (e) {} };
  let ctx, out, meter, next = 0, step = 0, on = false;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const chords = [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 52, 59]];
  const bells = [72, 74, 76, 79, 81, 84];

  const note = (midi, at, len, vol, type, attack) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = hz(midi);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g); g.connect(out); o.start(at); o.stop(at + len + 0.1);
  };
  const schedule = () => {
    if (!on) return;
    while (next < ctx.currentTime + 2) {
      chords[step % chords.length].forEach(m => note(m, next, 9.5, 0.09, 'sine', 2.5));
      for (let i = 0; i < 4; i++) if (Math.random() < 0.7)
        note(bells[Math.floor(Math.random() * bells.length)], next + i * 2 + 0.5, 3, 0.035, 'triangle', 0.03);
      next += 8; step++;
    }
  };
  const build = () => {
    ctx = new AC();
    out = ctx.createBiquadFilter(); out.type = 'lowpass'; out.frequency.value = 2200;
    const master = ctx.createGain(); master.gain.value = 0.5;
    meter = ctx.createAnalyser();
    out.connect(master); master.connect(meter); meter.connect(ctx.destination);
    setInterval(schedule, 500);
  };

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'music-btn';
  const paint = () => {
    btn.textContent = on ? '♫ Music on' : '♫ Music off';
    btn.setAttribute('aria-pressed', String(on));
  };
  const play = () => {
    if (!ctx) build();
    ctx.resume();
    on = true; next = Math.max(next, ctx.currentTime + 0.1); schedule(); paint();
  };
  const stop = () => { on = false; if (ctx) ctx.suspend(); paint(); };
  btn.addEventListener('click', () => { if (on) { set('off'); stop(); } else { set('on'); play(); } });

  const events = ['pointerup', 'keydown'];
  const first = e => {
    if (e.target === btn) return;
    events.forEach(n => removeEventListener(n, first));
    if (get() !== 'off') play();
  };
  events.forEach(n => addEventListener(n, first));
  document.addEventListener('visibilitychange', () => { if (ctx && on) document.hidden ? ctx.suspend() : ctx.resume(); });
  paint(); document.body.appendChild(btn);

  window.fgMusic = { level: () => { if (!meter) return 0; const d = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)); }, state: () => ctx ? ctx.state : 'not started' };
})();
