(() => {
  "use strict";

  const state = {
    currentPage: "home",
    data: null,
    isMuted: false,
    isPausedVoice: false,
    // GLB state (SI units: m, s, m/s, m/s^2)
    glb: {
      vKmh: 72,
      vMs: 20,
      s: 0,
      t: 0,
      a: 0,
      running: false,
      paused: false,
      lastTs: null,
      worldOffset: 0,
      history: [{ t: 0, s: 0, v: 20, a: 0 }]
    },
    // GLBB state (SI units)
    glbb: {
      mode: "accel", // "accel" | "decel"
      v0: 10,
      vt: 10,
      a: 2,
      s: 0,
      t: 0,
      running: false,
      paused: false,
      lastTs: null,
      worldOffset: 0,
      history: [{ t: 0, s: 0, v: 10, a: 2 }]
    },
    // Grafik page state
    grafik: {
      source: "glb", // "glb" | "glbb"
      running: false,
      paused: false,
      lastTs: null,
      t: 0,
      s: 0,
      v: 20,
      a: 0,
      history: [{ t: 0, s: 0, v: 20, a: 0 }]
    },
    // Quiz state
    quizAnswers: {}
  };

  const dom = {};

  function cacheDom() {
    dom.navButtons = Array.from(document.querySelectorAll("[data-nav]"));
    dom.pages = {
      home: document.getElementById("page-home"),
      glb: document.getElementById("page-glb"),
      glbb: document.getElementById("page-glbb"),
      materi: document.getElementById("page-materi"),
      grafik: document.getElementById("page-grafik"),
      latihan: document.getElementById("page-latihan")
    };

    // Voice controls
    dom.voiceDot = document.getElementById("voiceDot");
    dom.voiceStatusText = document.getElementById("voiceStatusText");
    dom.btnPlayVoice = document.getElementById("btnPlayVoice");
    dom.btnPauseVoice = document.getElementById("btnPauseVoice");
    dom.btnStopVoice = document.getElementById("btnStopVoice");
    dom.btnMuteVoice = document.getElementById("btnMuteVoice");

    // Home
    dom.btnStartLearning = document.getElementById("btnStartLearning");

    // GLB
    dom.glbCanvas = document.getElementById("glbCanvas");
    dom.glbSpeedSlider = document.getElementById("glbSpeedSlider");
    dom.glbSpeedLabel = document.getElementById("glbSpeedLabel");
    dom.glbVelDisplay = document.getElementById("glbVelDisplay");
    dom.glbDistDisplay = document.getElementById("glbDistDisplay");
    dom.glbTimeDisplay = document.getElementById("glbTimeDisplay");
    dom.glbAccDisplay = document.getElementById("glbAccDisplay");
    dom.glbPlayBtn = document.getElementById("glbPlayBtn");
    dom.glbPauseBtn = document.getElementById("glbPauseBtn");
    dom.glbResumeBtn = document.getElementById("glbResumeBtn");
    dom.glbResetBtn = document.getElementById("glbResetBtn");
    dom.glbChartST = document.getElementById("glbChartST");
    dom.glbChartVT = document.getElementById("glbChartVT");
    dom.glbChartAT = document.getElementById("glbChartAT");

    // GLBB
    dom.glbbCanvas = document.getElementById("glbbCanvas");
    dom.modeAccelBtn = document.getElementById("modeAccelBtn");
    dom.modeDecelBtn = document.getElementById("modeDecelBtn");
    dom.glbbV0Slider = document.getElementById("glbbV0Slider");
    dom.glbbAccSlider = document.getElementById("glbbAccSlider");
    dom.glbbV0Label = document.getElementById("glbbV0Label");
    dom.glbbAccLabel = document.getElementById("glbbAccLabel");
    dom.glbbAccLabelTitle = document.getElementById("glbbAccLabelTitle");
    dom.glbbV0Display = document.getElementById("glbbV0Display");
    dom.glbbVtDisplay = document.getElementById("glbbVtDisplay");
    dom.glbbAccDisplay = document.getElementById("glbbAccDisplay");
    dom.glbbDistDisplay = document.getElementById("glbbDistDisplay");
    dom.glbbTimeDisplay = document.getElementById("glbbTimeDisplay");
    dom.glbbPlayBtn = document.getElementById("glbbPlayBtn");
    dom.glbbPauseBtn = document.getElementById("glbbPauseBtn");
    dom.glbbResumeBtn = document.getElementById("glbbResumeBtn");
    dom.glbbResetBtn = document.getElementById("glbbResetBtn");
    dom.glbbChartST = document.getElementById("glbbChartST");
    dom.glbbChartVT = document.getElementById("glbbChartVT");
    dom.glbbChartAT = document.getElementById("glbbChartAT");

    // Materi
    dom.materiContent = document.getElementById("materiContent");

    // Grafik
    dom.grafikSourceGLB = document.getElementById("grafikSourceGLB");
    dom.grafikSourceGLBB = document.getElementById("grafikSourceGLBB");
    dom.grafikPlayBtn = document.getElementById("grafikPlayBtn");
    dom.grafikPauseBtn = document.getElementById("grafikPauseBtn");
    dom.grafikResumeBtn = document.getElementById("grafikResumeBtn");
    dom.grafikResetBtn = document.getElementById("grafikResetBtn");
    dom.mainChartST = document.getElementById("mainChartST");
    dom.mainChartVT = document.getElementById("mainChartVT");
    dom.mainChartAT = document.getElementById("mainChartAT");
    dom.liveSTVal = document.getElementById("liveSTVal");
    dom.liveVTVal = document.getElementById("liveVTVal");
    dom.liveATVal = document.getElementById("liveATVal");
    dom.descST = document.getElementById("descST");
    dom.descVT = document.getElementById("descVT");
    dom.descAT = document.getElementById("descAT");

    // Latihan
    dom.quizContainer = document.getElementById("quizContainer");
    dom.quizProgressBadge = document.getElementById("quizProgressBadge");
    dom.quizSummaryBox = document.getElementById("quizSummaryBox");
    dom.quizScoreText = document.getElementById("quizScoreText");
    dom.quizFeedbackText = document.getElementById("quizFeedbackText");
    dom.btnRetryQuiz = document.getElementById("btnRetryQuiz");
  }

  /* ==================== NAVIGATION ==================== */
  function navigateTo(pageKey) {
    if (!dom.pages[pageKey]) return;
    state.currentPage = pageKey;

    Object.keys(dom.pages).forEach((key) => {
      dom.pages[key].classList.toggle("active", key === pageKey);
    });

    document.querySelectorAll(".main-nav .nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === pageKey);
    });

    stopVoice();
    updateVoiceStatus(`Narator siap untuk halaman ${pageKey.toUpperCase()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ==================== WEB SPEECH API NARRATOR ==================== */
  function supportsSpeech() {
    return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
  }

  function updateVoiceStatus(msg, speaking = false) {
    dom.voiceStatusText.textContent = msg;
    dom.voiceDot.classList.toggle("speaking", speaking);
  }

  function getIndonesianVoice() {
    if (!supportsSpeech()) return null;
    const voices = window.speechSynthesis.getVoices();
    return voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("id")) || null;
  }

  function playVoice() {
    if (state.isMuted) {
      updateVoiceStatus("Narator sedang dimute. Klik MUTE untuk mengaktifkan suara.");
      return;
    }
    if (!supportsSpeech()) {
      updateVoiceStatus("Browser tidak mendukung Web Speech API.");
      return;
    }

    if (state.isPausedVoice && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      state.isPausedVoice = false;
      updateVoiceStatus("Narator dilanjutkan...", true);
      return;
    }

    window.speechSynthesis.cancel();
    const text = (state.data && state.data.narration && state.data.narration[state.currentPage]) ||
      "Selamat datang di MOTION LAB, laboratorium virtual gerak lurus.";

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    const idVoice = getIndonesianVoice();
    if (idVoice) utterance.voice = idVoice;
    utterance.rate = 0.98;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      state.isPausedVoice = false;
      updateVoiceStatus(`Sedang membacakan narasi (${state.currentPage.toUpperCase()})...`, true);
    };
    utterance.onend = () => {
      state.isPausedVoice = false;
      updateVoiceStatus("Narasi selesai dibacakan.", false);
    };
    utterance.onerror = () => {
      state.isPausedVoice = false;
      updateVoiceStatus("Narator tidak dapat memutar suara di perangkat ini.", false);
    };

    window.speechSynthesis.speak(utterance);
  }

  function pauseVoice() {
    if (!supportsSpeech()) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      state.isPausedVoice = true;
      updateVoiceStatus("Narator dijeda.", false);
    }
  }

  function stopVoice() {
    if (!supportsSpeech()) return;
    window.speechSynthesis.cancel();
    state.isPausedVoice = false;
    updateVoiceStatus("Narator dihentikan.", false);
  }

  function toggleMuteVoice() {
    state.isMuted = !state.isMuted;
    dom.btnMuteVoice.classList.toggle("muted", state.isMuted);
    dom.btnMuteVoice.textContent = state.isMuted ? "🔊 UNMUTE" : "🔇 MUTE";
    if (state.isMuted) {
      stopVoice();
      updateVoiceStatus("Suara narator dalam keadaan MUTE.", false);
    } else {
      updateVoiceStatus("Suara narator aktif kembali.", false);
    }
  }

  /* ==================== PHYSICS & DRAWING HELPERS ==================== */
  function kmhToMs(kmh) {
    return kmh / 3.6;
  }

  function drawScenery(ctx, w, h, groundY, offsetPx, isRoad) {
    // Sky
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, "#dff1ff");
    sky.addColorStop(1, "#f7f4ff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, groundY);

    // Sun
    ctx.fillStyle = "#ffe599";
    ctx.beginPath();
    ctx.arc(w - 90, 52, 26, 0, Math.PI * 2);
    ctx.fill();

    // Moving clouds
    const cloudSpan = w + 180;
    [0, 1, 2].forEach((idx) => {
      const cx = (((idx * 310 - offsetPx * 0.14) % cloudSpan) + cloudSpan) % cloudSpan - 90;
      const cy = 38 + (idx % 2) * 18;
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 5, 16, 0, Math.PI * 2);
      ctx.arc(cx + 34, cy + 2, 14, 0, Math.PI * 2);
      ctx.fill();
    });

    // Distant hills
    const hillSpan = w + 240;
    for (let i = -1; i < 4; i++) {
      const hx = i * 260 - ((offsetPx * 0.25) % 260);
      ctx.fillStyle = "#c8e7c5";
      ctx.beginPath();
      ctx.moveTo(hx - 140, groundY);
      ctx.quadraticCurveTo(hx, groundY - 78, hx + 140, groundY);
      ctx.fill();
    }

    // Trees along the horizon
    const treeStep = 145;
    const treeCount = Math.ceil(w / treeStep) + 3;
    const treeShift = ((offsetPx * 0.65) % treeStep + treeStep) % treeStep;
    for (let i = -1; i < treeCount; i++) {
      const tx = i * treeStep - treeShift;
      ctx.fillStyle = "#8d6e63";
      ctx.fillRect(tx - 3, groundY - 24, 6, 24);
      ctx.fillStyle = i % 2 === 0 ? "#8fd3a8" : "#a3dcc0";
      ctx.beginPath();
      ctx.arc(tx, groundY - 32, 16, 0, Math.PI * 2);
      ctx.arc(tx - 10, groundY - 25, 11, 0, Math.PI * 2);
      ctx.arc(tx + 10, groundY - 25, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground / Track / Highway
    if (!isRoad) {
      // Grass strip + straight railway track
      ctx.fillStyle = "#b7e4c7";
      ctx.fillRect(0, groundY, w, h - groundY);

      ctx.fillStyle = "#778da9";
      ctx.fillRect(0, groundY + 12, w, 18);

      // Sleepers
      const tieStep = 28;
      const tieShift = ((offsetPx) % tieStep + tieStep) % tieStep;
      ctx.fillStyle = "#5c4d3c";
      for (let x = -tieStep; x < w + tieStep; x += tieStep) {
        ctx.fillRect(x - tieShift, groundY + 14, 8, 14);
      }

      // Rails
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, groundY + 15);
      ctx.lineTo(w, groundY + 15);
      ctx.moveTo(0, groundY + 27);
      ctx.lineTo(w, groundY + 27);
      ctx.stroke();
    } else {
      // Highway road + dashed lane markings
      ctx.fillStyle = "#5c677d";
      ctx.fillRect(0, groundY, w, h - groundY);

      ctx.fillStyle = "#979dac";
      ctx.fillRect(0, groundY, w, 6);

      const dashStep = 64;
      const dashShift = ((offsetPx) % dashStep + dashStep) % dashStep;
      ctx.fillStyle = "#fff3b0";
      for (let x = -dashStep; x < w + dashStep; x += dashStep) {
        ctx.fillRect(x - dashShift, groundY + 34, 34, 5);
      }
    }
  }

  function drawTrain(ctx, x, bottomY, wheelAngle) {
    ctx.save();
    ctx.translate(x, bottomY);

    // Passenger Car 1
    ctx.fillStyle = "#8ecae6";
    ctx.strokeStyle = "#2b4c7e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(0, -48, 86, 36, 8);
    ctx.fill();
    ctx.stroke();

    // Locomotive Head
    ctx.fillStyle = "#ffb3c6";
    ctx.beginPath();
    ctx.roundRect(92, -52, 82, 40, [10, 22, 6, 8]);
    ctx.fill();
    ctx.stroke();

    // Windows
    ctx.fillStyle = "#ffffff";
    [12, 34, 56].forEach((wx) => {
      ctx.beginPath();
      ctx.roundRect(wx, -39, 14, 12, 3);
      ctx.fill();
    });
    [104, 130].forEach((wx) => {
      ctx.beginPath();
      ctx.roundRect(wx, -42, 16, 13, 3);
      ctx.fill();
    });

    // Rotating wheels
    [20, 66, 114, 154].forEach((cx) => {
      ctx.save();
      ctx.translate(cx, -8);
      ctx.rotate(wheelAngle);
      ctx.fillStyle = "#2b2d42";
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 6);
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  function drawCar(ctx, x, bottomY, wheelAngle, isAccel) {
    ctx.save();
    ctx.translate(x, bottomY);

    // Car body
    ctx.fillStyle = isAccel ? "#a2d2ff" : "#cdb4db";
    ctx.strokeStyle = "#2b4c7e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, -24);
    ctx.lineTo(22, -26);
    ctx.lineTo(42, -46);
    ctx.lineTo(94, -46);
    ctx.lineTo(114, -26);
    ctx.lineTo(132, -22);
    ctx.lineTo(132, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cabin windows
    ctx.fillStyle = "#f8fbff";
    ctx.beginPath();
    ctx.moveTo(46, -42);
    ctx.lineTo(68, -42);
    ctx.lineTo(68, -28);
    ctx.lineTo(31, -28);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(73, -42);
    ctx.lineTo(91, -42);
    ctx.lineTo(106, -28);
    ctx.lineTo(73, -28);
    ctx.closePath();
    ctx.fill();

    // Wheels
    [30, 104].forEach((cx) => {
      ctx.save();
      ctx.translate(cx, -10);
      ctx.rotate(wheelAngle);
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(9, 0);
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  function drawLineChart(canvas, history, key, color, unit, yLabel) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const padLeft = 44;
    const padRight = 14;
    const padTop = 14;
    const padBottom = 26;
    const plotW = Math.max(40, w - padLeft - padRight);
    const plotH = Math.max(30, h - padTop - padBottom);

    // Subtle background & grid
    ctx.fillStyle = "#fafcff";
    ctx.fillRect(padLeft, padTop, plotW, plotH);

    ctx.strokeStyle = "#e6eef8";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const gy = padTop + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padLeft, gy);
      ctx.lineTo(padLeft + plotW, gy);
      ctx.stroke();
    }

    const maxT = Math.max(10, history.length ? history[history.length - 1].t : 10);
    const vals = history.map((pt) => pt[key]);
    let minVal = Math.min(0, ...vals);
    let maxVal = Math.max(1, ...vals);
    if (minVal === maxVal) {
      maxVal = minVal + 1;
    }

    // Axes
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, padTop + plotH);
    ctx.lineTo(padLeft + plotW, padTop + plotH);
    ctx.stroke();

    // Axis labels & ticks
    ctx.fillStyle = "#475569";
    ctx.font = "600 10px Segoe UI";
    ctx.fillText(`${maxVal.toFixed(1)} ${unit}`, 4, padTop + 8);
    ctx.fillText(`${minVal.toFixed(1)}`, 8, padTop + plotH);
    ctx.fillText(`${yLabel} (t in s)`, padLeft + plotW / 2 - 28, h - 6);
    ctx.fillText(`${maxT.toFixed(0)}s`, padLeft + plotW - 18, padTop + plotH + 13);

    // Plot curve
    if (history.length > 0) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      history.forEach((pt, idx) => {
        const px = padLeft + (pt.t / maxT) * plotW;
        const normY = (pt[key] - minVal) / (maxVal - minVal);
        const py = padTop + plotH - normY * plotH;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      const last = history[history.length - 1];
      const lx = padLeft + (last.t / maxT) * plotW;
      const ly = padTop + plotH - ((last[key] - minVal) / (maxVal - minVal)) * plotH;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(lx, ly, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* ==================== GLB SIMULATION ==================== */
  function syncGlbSlider() {
    state.glb.vKmh = parseFloat(dom.glbSpeedSlider.value);
    state.glb.vMs = kmhToMs(state.glb.vKmh);
    state.glb.a = 0;
    dom.glbSpeedLabel.textContent = `${state.glb.vKmh.toFixed(0)} km/jam (${state.glb.vMs.toFixed(2)} m/s)`;
    if (!state.glb.running && state.glb.t === 0) {
      state.glb.history = [{ t: 0, s: 0, v: state.glb.vMs, a: 0 }];
    }
    renderGlb();
  }

  function glbPlay() {
    if (!state.glb.running) {
      state.glb.running = true;
      state.glb.paused = false;
      state.glb.lastTs = performance.now();
    }
  }

  function glbPause() {
    if (state.glb.running) {
      state.glb.running = false;
      state.glb.paused = true;
    }
  }

  function glbResume() {
    if (!state.glb.running && state.glb.paused) {
      state.glb.running = true;
      state.glb.paused = false;
      state.glb.lastTs = performance.now();
    }
  }

  function glbReset() {
    state.glb.running = false;
    state.glb.paused = false;
    state.glb.t = 0;
    state.glb.s = 0;
    state.glb.a = 0;
    state.glb.vKmh = parseFloat(dom.glbSpeedSlider.value);
    state.glb.vMs = kmhToMs(state.glb.vKmh);
    state.glb.worldOffset = 0;
    state.glb.history = [{ t: 0, s: 0, v: state.glb.vMs, a: 0 }];
    renderGlb();
  }

  function stepGlb(dt) {
    const g = state.glb;
    g.t += dt;
    g.a = 0;
    g.vMs = kmhToMs(g.vKmh);
    // s = v * t
    g.s = g.vMs * g.t;
    g.worldOffset += g.vMs * 14 * dt;

    const lastPt = g.history[g.history.length - 1];
    if (!lastPt || g.t - lastPt.t >= 0.15) {
      g.history.push({ t: g.t, s: g.s, v: g.vMs, a: 0 });
      if (g.history.length > 180) g.history.shift();
    }
  }

  function renderGlb() {
    const g = state.glb;
    dom.glbVelDisplay.textContent = `${g.vMs.toFixed(2)} m/s (${g.vKmh.toFixed(0)} km/jam)`;
    dom.glbDistDisplay.textContent = `${g.s.toFixed(2)} m`;
    dom.glbTimeDisplay.textContent = `${g.t.toFixed(2)} s`;
    dom.glbAccDisplay.textContent = `0.00 m/s²`;

    const ctx = dom.glbCanvas.getContext("2d");
    const w = dom.glbCanvas.width;
    const h = dom.glbCanvas.height;
    const groundY = h - 76;

    drawScenery(ctx, w, h, groundY, g.worldOffset, false);

    // Train stays comfortably within view while scenery & track scroll smoothly
    const maxTrainX = w - 230;
    const trainX = Math.min(80 + (g.s * 6) % Math.max(120, maxTrainX - 80), maxTrainX);
    const wheelAngle = g.worldOffset / 9;
    drawTrain(ctx, trainX, groundY + 21, wheelAngle);

    ctx.fillStyle = "#1e293b";
    ctx.font = "700 13px Segoe UI";
    ctx.fillText(`GLB | v = ${g.vMs.toFixed(2)} m/s (konstan) | s = ${g.s.toFixed(2)} m | t = ${g.t.toFixed(2)} s`, 18, 26);

    drawLineChart(dom.glbChartST, g.history, "s", "#4e89c9", "m", "s");
    drawLineChart(dom.glbChartVT, g.history, "v", "#2ec4b6", "m/s", "v");
    drawLineChart(dom.glbChartAT, g.history, "a", "#f4a261", "m/s²", "a");
  }

  /* ==================== GLBB SIMULATION ==================== */
  function setGlbbMode(newMode) {
    const b = state.glbb;
    b.mode = newMode;
    dom.modeAccelBtn.classList.toggle("active", newMode === "accel");
    dom.modeDecelBtn.classList.toggle("active", newMode === "decel");

    if (newMode === "accel") {
      dom.glbbAccLabelTitle.textContent = "Percepatan (a)";
      dom.glbbAccSlider.min = "0.5";
      dom.glbbAccSlider.max = "8";
      dom.glbbAccSlider.step = "0.5";
      if (parseFloat(dom.glbbAccSlider.value) <= 0) dom.glbbAccSlider.value = "2";
    } else {
      dom.glbbAccLabelTitle.textContent = "Besar Perlambatan (|a|)";
      dom.glbbAccSlider.min = "0.5";
      dom.glbbAccSlider.max = "8";
      dom.glbbAccSlider.step = "0.5";
      if (parseFloat(dom.glbbAccSlider.value) <= 0) dom.glbbAccSlider.value = "2.5";
    }
    glbbReset();
  }

  function syncGlbbSliders() {
    const b = state.glbb;
    b.v0 = parseFloat(dom.glbbV0Slider.value);
    const magA = parseFloat(dom.glbbAccSlider.value);
    b.a = b.mode === "accel" ? magA : -magA;

    dom.glbbV0Label.textContent = `${b.v0.toFixed(1)} m/s`;
    dom.glbbAccLabel.textContent = b.mode === "accel" ? `+${magA.toFixed(1)} m/s²` : `-${magA.toFixed(1)} m/s²`;

    if (!b.running && b.t === 0) {
      b.vt = b.v0;
      b.history = [{ t: 0, s: 0, v: b.vt, a: b.a }];
    }
    renderGlbb();
  }

  function glbbPlay() {
    if (!state.glbb.running) {
      state.glbb.running = true;
      state.glbb.paused = false;
      state.glbb.lastTs = performance.now();
    }
  }

  function glbbPause() {
    if (state.glbb.running) {
      state.glbb.running = false;
      state.glbb.paused = true;
    }
  }

  function glbbResume() {
    if (!state.glbb.running && state.glbb.paused) {
      state.glbb.running = true;
      state.glbb.paused = false;
      state.glbb.lastTs = performance.now();
    }
  }

  function glbbReset() {
    const b = state.glbb;
    b.running = false;
    b.paused = false;
    b.t = 0;
    b.s = 0;
    b.v0 = parseFloat(dom.glbbV0Slider.value);
    const magA = parseFloat(dom.glbbAccSlider.value);
    b.a = b.mode === "accel" ? magA : -magA;
    b.vt = b.v0;
    b.worldOffset = 0;
    b.history = [{ t: 0, s: 0, v: b.vt, a: b.a }];
    renderGlbb();
  }

  function stepGlbb(dt) {
    const b = state.glbb;
    if (b.mode === "decel" && b.a < 0) {
      // Time needed to reach vt = 0: tStop = -v0 / a
      const tStop = Math.max(0, -b.v0 / b.a);
      const nextT = b.t + dt;
      if (nextT >= tStop) {
        // Clamp exactly at stopping point so velocity never becomes negative
        b.t = tStop;
        b.vt = 0;
        b.s = b.v0 * tStop + 0.5 * b.a * tStop * tStop;
        b.worldOffset += Math.max(0, b.s) * 10;
        b.history.push({ t: b.t, s: b.s, v: 0, a: b.a });
        b.running = false;
        return;
      }
      b.t = nextT;
      b.vt = Math.max(0, b.v0 + b.a * b.t);
      b.s = Math.max(0, b.v0 * b.t + 0.5 * b.a * b.t * b.t);
      b.worldOffset += b.vt * 14 * dt;
    } else {
      b.t += dt;
      b.vt = b.v0 + b.a * b.t;
      b.s = Math.max(0, b.v0 * b.t + 0.5 * b.a * b.t * b.t);
      b.worldOffset += Math.max(0, b.vt) * 14 * dt;
    }

    const lastPt = b.history[b.history.length - 1];
    if (!lastPt || b.t - lastPt.t >= 0.15) {
      b.history.push({ t: b.t, s: b.s, v: b.vt, a: b.a });
      if (b.history.length > 180) b.history.shift();
    }
  }

  function renderGlbb() {
    const b = state.glbb;
    dom.glbbV0Display.textContent = `${b.v0.toFixed(2)} m/s`;
    dom.glbbVtDisplay.textContent = `${b.vt.toFixed(2)} m/s`;
    dom.glbbAccDisplay.textContent = `${b.a >= 0 ? "+" : ""}${b.a.toFixed(2)} m/s²`;
    dom.glbbDistDisplay.textContent = `${b.s.toFixed(2)} m`;
    dom.glbbTimeDisplay.textContent = `${b.t.toFixed(2)} s`;

    const ctx = dom.glbbCanvas.getContext("2d");
    const w = dom.glbbCanvas.width;
    const h = dom.glbbCanvas.height;
    const groundY = h - 84;

    drawScenery(ctx, w, h, groundY, b.worldOffset, true);

    const maxCarX = w - 180;
    const carX = Math.min(70 + (b.s * 6) % Math.max(120, maxCarX - 70), maxCarX);
    const wheelAngle = b.worldOffset / 11;
    drawCar(ctx, carX, groundY + 52, wheelAngle, b.mode === "accel");

    const modeLabel = b.mode === "accel" ? "GLBB Dipercepat" : "GLBB Diperlambat";
    ctx.fillStyle = "#1e293b";
    ctx.font = "700 13px Segoe UI";
    ctx.fillText(
      `${modeLabel} | v₀ = ${b.v0.toFixed(1)} m/s | vₜ = ${b.vt.toFixed(2)} m/s | a = ${b.a.toFixed(1)} m/s² | s = ${b.s.toFixed(2)} m`,
      18,
      26
    );

    drawLineChart(dom.glbbChartST, b.history, "s", "#4e89c9", "m", "s");
    drawLineChart(dom.glbbChartVT, b.history, "v", "#8b5cf6", "m/s", "v");
    drawLineChart(dom.glbbChartAT, b.history, "a", "#e76f51", "m/s²", "a");
  }

  /* ==================== GRAFIK INTERAKTIF PAGE ==================== */
  function setGrafikSource(src) {
    state.grafik.source = src;
    dom.grafikSourceGLB.classList.toggle("active", src === "glb");
    dom.grafikSourceGLBB.classList.toggle("active", src === "glbb");
    grafikReset();
  }

  function grafikPlay() {
    if (!state.grafik.running) {
      state.grafik.running = true;
      state.grafik.paused = false;
      state.grafik.lastTs = performance.now();
    }
  }

  function grafikPause() {
    if (state.grafik.running) {
      state.grafik.running = false;
      state.grafik.paused = true;
    }
  }

  function grafikResume() {
    if (!state.grafik.running && state.grafik.paused) {
      state.grafik.running = true;
      state.grafik.paused = false;
      state.grafik.lastTs = performance.now();
    }
  }

  function grafikReset() {
    const gr = state.grafik;
    gr.running = false;
    gr.paused = false;
    gr.t = 0;
    gr.s = 0;
    if (gr.source === "glb") {
      gr.v = state.glb.vMs;
      gr.a = 0;
    } else {
      gr.v = state.glbb.v0;
      gr.a = state.glbb.a;
    }
    gr.history = [{ t: 0, s: 0, v: gr.v, a: gr.a }];
    renderGrafikPage();
  }

  function stepGrafik(dt) {
    const gr = state.grafik;
    if (gr.source === "glb") {
      gr.t += dt;
      gr.a = 0;
      gr.v = state.glb.vMs;
      gr.s = gr.v * gr.t;
    } else {
      if (gr.a < 0) {
        const tStop = Math.max(0, -state.glbb.v0 / gr.a);
        const nextT = gr.t + dt;
        if (nextT >= tStop) {
          gr.t = tStop;
          gr.v = 0;
          gr.s = state.glbb.v0 * tStop + 0.5 * gr.a * tStop * tStop;
          gr.history.push({ t: gr.t, s: gr.s, v: 0, a: gr.a });
          gr.running = false;
          return;
        }
        gr.t = nextT;
        gr.v = Math.max(0, state.glbb.v0 + gr.a * gr.t);
        gr.s = Math.max(0, state.glbb.v0 * gr.t + 0.5 * gr.a * gr.t * gr.t);
      } else {
        gr.t += dt;
        gr.v = state.glbb.v0 + gr.a * gr.t;
        gr.s = Math.max(0, state.glbb.v0 * gr.t + 0.5 * gr.a * gr.t * gr.t);
      }
    }

    const lastPt = gr.history[gr.history.length - 1];
    if (!lastPt || gr.t - lastPt.t >= 0.15) {
      gr.history.push({ t: gr.t, s: gr.s, v: gr.v, a: gr.a });
      if (gr.history.length > 200) gr.history.shift();
    }
  }

  function renderGrafikPage() {
    const gr = state.grafik;
    dom.liveSTVal.textContent = `s = ${gr.s.toFixed(2)} m | t = ${gr.t.toFixed(2)} s`;
    dom.liveVTVal.textContent = `v = ${gr.v.toFixed(2)} m/s | t = ${gr.t.toFixed(2)} s`;
    dom.liveATVal.textContent = `a = ${gr.a.toFixed(2)} m/s² | t = ${gr.t.toFixed(2)} s`;

    if (gr.source === "glb") {
      dom.descST.textContent = "GLB: Posisi naik secara linier karena kecepatan tetap.";
      dom.descVT.textContent = "GLB: Kecepatan konstan sehingga garis mendatar.";
      dom.descAT.textContent = "GLB: Percepatan bernilai 0 m/s² sepanjang waktu.";
    } else if (gr.a >= 0) {
      dom.descST.textContent = "GLBB Dipercepat: Kurva s-t melengkung ke atas karena jarak per detik bertambah.";
      dom.descVT.textContent = "GLBB Dipercepat: Kecepatan meningkat linier sesuai vₜ = v₀ + at.";
      dom.descAT.textContent = "GLBB Dipercepat: Percepatan positif konstan (a > 0).";
    } else {
      dom.descST.textContent = "GLBB Diperlambat: Pertambahan jarak melambat hingga mobil berhenti.";
      dom.descVT.textContent = "GLBB Diperlambat: Kecepatan menurun beraturan hingga berhenti di 0 m/s.";
      dom.descAT.textContent = "GLBB Diperlambat: Percepatan bernilai negatif konstan (a < 0).";
    }

    drawLineChart(dom.mainChartST, gr.history, "s", "#4e89c9", "m", "s");
    drawLineChart(dom.mainChartVT, gr.history, "v", "#7b2cbf", "m/s", "v");
    drawLineChart(dom.mainChartAT, gr.history, "a", "#e76f51", "m/s²", "a");
  }

  /* ==================== MATERI RENDERING ==================== */
  function renderMateri() {
    if (!state.data || !state.data.materi) return;
    const m = state.data.materi;

    const glbFormulasHtml = m.glb.formulas
      .map((f) => `<div class="formula-row-item"><strong>${f.name}:</strong> <span class="math-txt">${f.eq}</span> — ${f.desc}</div>`)
      .join("");

    const glbbFormulasHtml = m.glbb.formulas
      .map((f) => `<div class="formula-row-item"><strong>${f.name}:</strong> <span class="math-txt">${f.eq}</span> — ${f.desc}</div>`)
      .join("");

    const compRows = m.comparison
      .map((r) => `<tr><td><strong>${r.aspect}</strong></td><td>${r.glb}</td><td>${r.glbb}</td></tr>`)
      .join("");

    const unitRows = m.units
      .map((u) => `<tr><td><span class="math-txt">${u.symbol}</span></td><td>${u.quantity}</td><td>${u.unit}</td></tr>`)
      .join("");

    const examplesHtml = m.examples
      .map((ex) => {
        const stepsLi = ex.steps.map((st) => `<li>${st}</li>`).join("");
        return `
          <div class="example-item">
            <strong>${ex.title}</strong>
            <p>${ex.problem}</p>
            <ul class="bullet-clean">${stepsLi}</ul>
            <p style="margin-top:6px;"><strong>Jawaban:</strong> ${ex.answer}</p>
          </div>
        `;
      })
      .join("");

    dom.materiContent.innerHTML = `
      <div class="prose-section">
        <h3>1. ${m.glb.title}</h3>
        <p>${m.glb.definition}</p>
        <ul class="bullet-clean" style="margin-top:8px;">
          ${m.glb.characteristics.map((c) => `<li>${c}</li>`).join("")}
        </ul>
        <div class="formula-list-inline">${glbFormulasHtml}</div>
      </div>

      <div class="prose-section">
        <h3>2. ${m.glbb.title}</h3>
        <p>${m.glbb.definition}</p>
        <ul class="bullet-clean" style="margin-top:8px;">
          ${m.glbb.characteristics.map((c) => `<li>${c}</li>`).join("")}
        </ul>
        <div class="formula-list-inline">${glbbFormulasHtml}</div>
      </div>

      <div class="prose-section">
        <h3>3. Perbedaan Utama GLB dan GLBB</h3>
        <table class="clean-table">
          <thead>
            <tr><th>Aspek</th><th>GLB</th><th>GLBB</th></tr>
          </thead>
          <tbody>${compRows}</tbody>
        </table>
      </div>

      <div class="prose-section">
        <h3>4. Simbol dan Satuan (SI)</h3>
        <table class="clean-table">
          <thead>
            <tr><th>Simbol</th><th>Besaran</th><th>Satuan SI</th></tr>
          </thead>
          <tbody>${unitRows}</tbody>
        </table>
      </div>

      <div class="prose-section">
        <h3>5. Contoh Soal dan Pembahasan</h3>
        ${examplesHtml}
      </div>
    `;
  }

  /* ==================== LATIHAN SOAL (15 QUESTIONS) ==================== */
  function renderQuiz() {
    if (!state.data || !Array.isArray(state.data.questions)) return;
    const questions = state.data.questions;
    const labels = ["A", "B", "C", "D"];

    dom.quizContainer.innerHTML = questions
      .map((q, qIdx) => {
        const chosen = state.quizAnswers[q.id];
        const hasAnswered = chosen !== undefined;

        const optsHtml = q.options
          .map((opt, optIdx) => {
            let cls = "option-btn";
            if (hasAnswered) {
              if (optIdx === chosen && optIdx === q.answer) cls += " selected-correct";
              else if (optIdx === chosen && optIdx !== q.answer) cls += " selected-wrong";
              else if (optIdx === q.answer) cls += " reveal-correct";
            }
            return `
              <button
                type="button"
                class="${cls}"
                data-qid="${q.id}"
                data-opt="${optIdx}"
                ${hasAnswered ? "disabled" : ""}
              >
                <strong>${labels[optIdx]}.</strong> ${opt}
              </button>
            `;
          })
          .join("");

        let fbHtml = "";
        if (hasAnswered) {
          const isRight = chosen === q.answer;
          fbHtml = `
            <div class="q-feedback">
              <strong>${isRight ? "Benar!" : "Kurang tepat."}</strong> ${q.explanation}
            </div>
          `;
        }

        return `
          <div class="question-block">
            <div class="q-meta">Soal ${qIdx + 1} dari ${questions.length} • ${q.category}</div>
            <div class="q-text">${q.question}</div>
            <div class="options-list">${optsHtml}</div>
            ${fbHtml}
          </div>
        `;
      })
      .join("");

    const answeredCount = Object.keys(state.quizAnswers).length;
    dom.quizProgressBadge.textContent = `Terjawab: ${answeredCount} / ${questions.length}`;

    if (answeredCount === questions.length) {
      let correctCount = 0;
      questions.forEach((q) => {
        if (state.quizAnswers[q.id] === q.answer) correctCount += 1;
      });
      const score = Math.round((correctCount / questions.length) * 100);
      dom.quizSummaryBox.style.display = "block";
      dom.quizScoreText.textContent = `Nilai Akhir: ${score} / 100 (${correctCount} dari ${questions.length} benar)`;
      dom.quizFeedbackText.textContent =
        score >= 80
          ? "Pemahaman konsep dan perhitungan GLB serta GLBB kamu sudah sangat kuat!"
          : "Bagus! Pelajari kembali bagian Materi atau coba eksperimen lagi di Laboratorium GLB & GLBB.";
    } else {
      dom.quizSummaryBox.style.display = "none";
    }
  }

  function handleQuizClick(e) {
    const btn = e.target.closest(".option-btn");
    if (!btn || btn.disabled) return;
    const qid = Number(btn.dataset.qid);
    const optIdx = Number(btn.dataset.opt);
    if (state.quizAnswers[qid] !== undefined) return;
    state.quizAnswers[qid] = optIdx;
    renderQuiz();
  }

  function retryQuiz() {
    state.quizAnswers = {};
    renderQuiz();
    dom.quizSummaryBox.style.display = "none";
  }

  /* ==================== MAIN ANIMATION LOOP ==================== */
  function animationLoop(timestamp) {
    if (state.glb.running) {
      const dt = Math.min(0.1, Math.max(0, (timestamp - (state.glb.lastTs || timestamp)) / 1000));
      state.glb.lastTs = timestamp;
      stepGlb(dt);
      renderGlb();
    } else {
      state.glb.lastTs = timestamp;
    }

    if (state.glbb.running) {
      const dt = Math.min(0.1, Math.max(0, (timestamp - (state.glbb.lastTs || timestamp)) / 1000));
      state.glbb.lastTs = timestamp;
      stepGlbb(dt);
      renderGlbb();
    } else {
      state.glbb.lastTs = timestamp;
    }

    if (state.grafik.running) {
      const dt = Math.min(0.1, Math.max(0, (timestamp - (state.grafik.lastTs || timestamp)) / 1000));
      state.grafik.lastTs = timestamp;
      stepGrafik(dt);
      renderGrafikPage();
    } else {
      state.grafik.lastTs = timestamp;
    }

    requestAnimationFrame(animationLoop);
  }

  /* ==================== EVENT BINDINGS ==================== */
  function bindEvents() {
    dom.navButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.nav;
        if (target) navigateTo(target);
      });
    });

    dom.btnStartLearning.addEventListener("click", () => navigateTo("glb"));

    // Voice buttons
    dom.btnPlayVoice.addEventListener("click", playVoice);
    dom.btnPauseVoice.addEventListener("click", pauseVoice);
    dom.btnStopVoice.addEventListener("click", stopVoice);
    dom.btnMuteVoice.addEventListener("click", toggleMuteVoice);

    // GLB controls
    dom.glbSpeedSlider.addEventListener("input", syncGlbSlider);
    dom.glbPlayBtn.addEventListener("click", glbPlay);
    dom.glbPauseBtn.addEventListener("click", glbPause);
    dom.glbResumeBtn.addEventListener("click", glbResume);
    dom.glbResetBtn.addEventListener("click", glbReset);

    // GLBB controls
    dom.modeAccelBtn.addEventListener("click", () => setGlbbMode("accel"));
    dom.modeDecelBtn.addEventListener("click", () => setGlbbMode("decel"));
    dom.glbbV0Slider.addEventListener("input", syncGlbbSliders);
    dom.glbbAccSlider.addEventListener("input", syncGlbbSliders);
    dom.glbbPlayBtn.addEventListener("click", glbbPlay);
    dom.glbbPauseBtn.addEventListener("click", glbbPause);
    dom.glbbResumeBtn.addEventListener("click", glbbResume);
    dom.glbbResetBtn.addEventListener("click", glbbReset);

    // Grafik controls
    dom.grafikSourceGLB.addEventListener("click", () => setGrafikSource("glb"));
    dom.grafikSourceGLBB.addEventListener("click", () => setGrafikSource("glbb"));
    dom.grafikPlayBtn.addEventListener("click", grafikPlay);
    dom.grafikPauseBtn.addEventListener("click", grafikPause);
    dom.grafikResumeBtn.addEventListener("click", grafikResume);
    dom.grafikResetBtn.addEventListener("click", grafikReset);

    // Quiz
    dom.quizContainer.addEventListener("click", handleQuizClick);
    dom.btnRetryQuiz.addEventListener("click", retryQuiz);

    if (supportsSpeech() && typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
      window.speechSynthesis.onvoiceschanged = () => {};
    }
  }

  async function init() {
    cacheDom();
    bindEvents();

    try {
      const resp = await fetch("data.json");
      if (!resp.ok) throw new Error("Gagal memuat data.json");
      state.data = await resp.json();
    } catch (err) {
      state.data = {
        narration: {
          home: "Selamat datang di MOTION LAB – Virtual Laboratory of Straight Motion.",
          glb: "Laboratorium GLB menggunakan rumus s sama dengan v dikali t dengan percepatan nol.",
          glbb: "Laboratorium GLBB menggunakan rumus vt sama dengan v0 ditambah a kali t.",
          materi: "Materi pembelajaran GLB dan GLBB untuk siswa SMA.",
          grafik: "Grafik interaktif s-t, v-t, dan a-t.",
          latihan: "Latihan soal pilihan ganda GLB dan GLBB."
        },
        materi: { glb: { title: "GLB", definition: "", characteristics: [], formulas: [] }, glbb: { title: "GLBB", definition: "", characteristics: [], formulas: [] }, comparison: [], units: [], examples: [] },
        questions: []
      };
    }

    syncGlbSlider();
    syncGlbbSliders();
    grafikReset();
    renderMateri();
    renderQuiz();
    requestAnimationFrame(animationLoop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
