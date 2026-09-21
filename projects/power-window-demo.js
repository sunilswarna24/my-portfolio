/* ============================================================
   Power-window anti-pinch demo (project detail page)
   Soft mid-stroke scenario ≈ validated soft case (peak ~46 N, ~66 ms)
   ============================================================ */
(function () {
  'use strict';

  const demo = document.getElementById('pwDemo');
  if (!demo) return;

  const glass = document.getElementById('pwGlass');
  const ball = document.getElementById('pwBall');
  const phaseEl = document.getElementById('pwPhase');
  const tripFlash = document.getElementById('pwTripFlash');
  const line1 = document.getElementById('pwGlassLine1');
  const line2 = document.getElementById('pwGlassLine2');
  const replayBtn = document.getElementById('pwReplay');
  const canvas = document.getElementById('pwChart');
  const ctx = canvas ? canvas.getContext('2d') : null;

  const tm = {
    state: document.getElementById('tmState'),
    x: document.getElementById('tmX'),
    v: document.getElementById('tmV'),
    i: document.getElementById('tmI'),
    fhat: document.getElementById('tmFhat'),
    fc: document.getElementById('tmFc'),
    tripF: document.getElementById('tmTripF'),
    lat: document.getElementById('tmLat'),
    peak: document.getElementById('tmPeak'),
  };

  const L = 0.40;
  const X_OBS = 0.25;
  const K_OBST = 6400;
  const V_CLOSE = 0.085 * 1.85;
  const V_REV = 0.12 * 1.85;
  const F_TRIP = 28;
  const F_CEIL = 50;
  const DEBOUNCE = 0.004;
  const TAU_OBS = 0.012;
  const GLASS_Y_OPEN = 310;
  const GLASS_TRAVEL = 240;
  const BALL_PARK_X = 198; // parked in the aperture once engaged
  const BALL_PARK_Y = 220;
  const F_AXIS_MAX = 80;

  let raf = 0;
  let running = false;
  let series = [];       // {t, fhat}
  let tripMark = null;   // {t, f} when trip fires
  let t0 = 0;

  function setGlass(x) {
    const frac = Math.max(0, Math.min(1, x / L));
    const y = GLASS_Y_OPEN - frac * GLASS_TRAVEL;
    glass.setAttribute('y', String(y));
    if (line1 && line2) {
      const y1 = y + 70;
      const y2 = y + 140;
      line1.setAttribute('y1', String(y1));
      line1.setAttribute('y2', String(y1));
      line2.setAttribute('y1', String(y2));
      line2.setAttribute('y2', String(y2));
    }
  }

  // Ball approaches once, then STAYS parked in the aperture through trip + reverse.
  function setBall(mode, delta) {
    if (mode === 'hidden') {
      ball.style.opacity = '0';
      ball.setAttribute('transform', 'translate(300, 220)');
      return;
    }
    ball.style.opacity = '1';
    if (mode === 'approach') {
      const approach = Math.max(0, Math.min(1, delta)); // 0..1 approach progress
      const bx = 300 - approach * (300 - BALL_PARK_X);
      ball.setAttribute('transform', `translate(${bx}, ${BALL_PARK_Y})`);
      return;
    }
    // parked / squeezed — never leaves the gap
    const compress = Math.min(16, Math.max(0, delta) * 900);
    ball.setAttribute('transform', `translate(${BALL_PARK_X}, ${BALL_PARK_Y - compress})`);
  }

  function setPhase(name) {
    phaseEl.textContent = name;
    phaseEl.dataset.state = name;
    tm.state.textContent = name;
    tm.state.dataset.state = name;
  }

  function setTelemetry(s) {
    tm.x.textContent = s.x.toFixed(3);
    tm.v.textContent = s.v.toFixed(3);
    tm.i.textContent = s.i.toFixed(2);
    tm.fhat.textContent = s.fhat.toFixed(1);
    tm.fc.textContent = s.fc.toFixed(1);
    tm.peak.textContent = s.peak.toFixed(1);
    tm.tripF.textContent = s.tripF == null ? '—' : `${s.tripF.toFixed(1)} N`;
    tm.lat.textContent = s.latMs == null ? '—' : `${s.latMs.toFixed(0)} ms`;
  }

  function flashTrip() {
    tripFlash.classList.add('show');
    window.setTimeout(() => tripFlash.classList.remove('show'), 700);
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.floor(rect.width));
    const h = 220;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    canvas.style.height = `${h}px`;
    drawChart();
  }

  function drawChart() {
    if (!ctx || !canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = canvas.width / dpr;
    const H = canvas.height / dpr;
    const pad = { l: 44, r: 16, t: 16, b: 32 };
    const plotW = W - pad.l - pad.r;
    const plotH = H - pad.t - pad.b;

    ctx.clearRect(0, 0, W, H);

    // Panel
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    const tMax = Math.max(3.5, series.length ? series[series.length - 1].t : 3.5);
    const xOf = (t) => pad.l + (t / tMax) * plotW;
    const yOf = (f) => pad.t + plotH - (f / F_AXIS_MAX) * plotH;

    // Grid
    ctx.strokeStyle = '#e6e4df';
    ctx.lineWidth = 1;
    [0, 20, 40, 60, 80].forEach((f) => {
      const y = yOf(f);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(pad.l + plotW, y);
      ctx.stroke();
      ctx.fillStyle = '#888';
      ctx.font = '11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${f}`, pad.l - 8, y + 3);
    });

    // Trip threshold
    const yTrip = yOf(F_TRIP);
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#8f3a22';
    ctx.beginPath();
    ctx.moveTo(pad.l, yTrip);
    ctx.lineTo(pad.l + plotW, yTrip);
    ctx.stroke();
    ctx.setLineDash([]);

    // Force trace
    if (series.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      series.forEach((p, i) => {
        const x = xOf(p.t);
        const y = yOf(Math.min(F_AXIS_MAX, p.fhat));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Trip marker
    if (tripMark) {
      const tx = xOf(tripMark.t);
      const ty = yOf(Math.min(F_AXIS_MAX, tripMark.f));
      ctx.fillStyle = '#c45c3a';
      ctx.beginPath();
      ctx.arc(tx, ty, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8f3a22';
      ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('TRIP', tx + 8, ty - 8);
    }

    // Axes labels
    ctx.fillStyle = '#888';
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('time [s]', pad.l + plotW / 2, H - 8);
    ctx.save();
    ctx.translate(14, pad.t + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('F̂_ext [N]', 0, 0);
    ctx.restore();

    // Time ticks
    const nTicks = 5;
    for (let i = 0; i <= nTicks; i++) {
      const t = (tMax * i) / nTicks;
      const x = xOf(t);
      ctx.fillStyle = '#888';
      ctx.textAlign = 'center';
      ctx.fillText(t.toFixed(1), x, pad.t + plotH + 16);
    }
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function run() {
    stop();
    running = true;
    replayBtn.disabled = true;

    let x = 0;
    let v = 0;
    let i = 0;
    let state = 'CLOSING';
    let fhat = 0;
    let fc = 0;
    let peak = 0;
    let tAbove = 0;
    let tContact = null;
    let latMs = null;
    let tripF = null;
    let ballParked = false;
    let holdOpen = 0;
    let last = performance.now();
    t0 = last;
    series = [];
    tripMark = null;
    drawChart();

    setPhase('CLOSING');
    setGlass(0);
    setBall('hidden', 0);
    setTelemetry({ x: 0, v: 0, i: 0, fhat: 0, fc: 0, peak: 0, tripF: null, latMs: null });
    tripFlash.classList.remove('show');

    function frame(now) {
      if (!running) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const tSim = (now - t0) / 1000;

      if (state === 'CLOSING') {
        const loadFactor = fc > 1 ? Math.max(0.35, 1 - fc / 140) : 1;
        v = V_CLOSE * loadFactor;
        x = Math.min(L, x + v * dt);
        i = 5.1 + (fc > 1 ? fc / 18 : 0.15 * Math.sin(now / 200));
      } else if (state === 'REVERSING') {
        v = -V_REV;
        x = Math.max(0, x + v * dt);
        i = -9.2;
        if (x <= 0.003) {
          x = 0;
          v = 0;
          i = 0;
          state = 'IDLE';
          setPhase('IDLE');
          holdOpen = 1.1;
        }
      } else {
        v = 0;
        i = 0;
        holdOpen -= dt;
        if (holdOpen <= 0) {
          replayBtn.disabled = false;
          running = false;
          drawChart();
          return;
        }
      }

      // Contact only while glass is pressing the parked ball
      if (x >= X_OBS) {
        const delta = x - X_OBS;
        fc = K_OBST * delta;
        if (tContact == null && fc > 1) tContact = now;
      } else {
        fc = 0;
      }

      const a = 1 - Math.exp(-dt / TAU_OBS);
      fhat += a * (fc - fhat);
      if (fhat > peak) peak = fhat;

      if (state === 'CLOSING' && x > 0.02 && x < L - 0.006) {
        if (fhat > F_TRIP) tAbove += dt;
        else tAbove = 0;

        if (tAbove >= DEBOUNCE || fhat > F_CEIL) {
          if (tContact != null) latMs = now - tContact;
          tripF = fhat; // latched trip force
          tripMark = { t: tSim, f: fhat };
          state = 'REVERSING';
          setPhase('REVERSING');
          flashTrip();
        }
      }

      // Ball: approach → park permanently (stays through reverse + idle)
      if (!ballParked) {
        if (x > 0.12) {
          const prog = Math.min(1, (x - 0.12) / (X_OBS - 0.12));
          setBall('approach', prog);
          if (prog >= 1) ballParked = true;
        } else {
          setBall('hidden', 0);
        }
      } else {
        setBall('parked', Math.max(0, x - X_OBS));
      }

      setGlass(x);
      setTelemetry({ x, v, i, fhat, fc, peak, tripF, latMs });

      // Sample chart ~every 20 ms of sim time
      if (!series.length || tSim - series[series.length - 1].t >= 0.02) {
        series.push({ t: tSim, fhat });
        drawChart();
      }

      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
  }

  replayBtn.addEventListener('click', run);
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          run();
          io.disconnect();
        }
      });
    },
    { threshold: 0.3 }
  );
  io.observe(demo);
})();
