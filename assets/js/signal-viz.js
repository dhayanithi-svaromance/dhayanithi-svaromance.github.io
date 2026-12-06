(function () {
  var canvas = document.getElementById("signal-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var readout = document.getElementById("signal-readout");
  var playBtn = document.getElementById("play-signal");

  // 5-limit Just Intonation swaras relative to Sa = 196.0 Hz (G3)
  var SA_HZ = 196.0;
  var SWARAS = [
    { name: "Sa",  cents: 0 },
    { name: "Ri2", cents: 203.91 },
    { name: "Ga3", cents: 386.31 },
    { name: "Ma1", cents: 498.04 },
    { name: "Pa",  cents: 701.96 },
    { name: "Da2", cents: 884.36 },
    { name: "Sa'", cents: 1200.0 }
  ];

  // Smooth Carnatic melodic contour with kampita gamaka on Ga3 and Da2
  function contourCents(u, phase) {
    // u in [0, 1]
    var base;
    if (u < 0.16) {
      base = 0;
    } else if (u < 0.34) {
      var k = (u - 0.16) / 0.18;
      base = 203.91 + 182.4 * (0.5 - 0.5 * Math.cos(Math.PI * k));
      base += 42 * Math.sin(u * 52 + phase) * Math.sin(Math.PI * k);
    } else if (u < 0.52) {
      var k2 = (u - 0.34) / 0.18;
      base = 386.31 + 315.65 * (0.5 - 0.5 * Math.cos(Math.PI * k2));
    } else if (u < 0.70) {
      base = 701.96 + 182.4 * Math.sin(Math.PI * (u - 0.52) / 0.18);
      base += 36 * Math.sin(u * 48 + phase);
    } else if (u < 0.86) {
      var k3 = (u - 0.70) / 0.16;
      base = 701.96 * (1 - k3) + 203.91 * k3;
    } else {
      var k4 = (u - 0.86) / 0.14;
      base = 203.91 * (1 - 0.5 + 0.5 * Math.cos(Math.PI * k4));
    }
    return Math.max(-40, Math.min(1240, base));
  }

  function nearestSwara(cents) {
    var best = SWARAS[0];
    var bestD = 9999;
    for (var i = 0; i < SWARAS.length; i++) {
      var d = Math.abs(cents - SWARAS[i].cents);
      if (d < bestD) { bestD = d; best = SWARAS[i]; }
    }
    return best;
  }

  var hoverU = null;
  var tPhase = 0;

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    canvas.height = Math.max(150, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    var w = canvas.getBoundingClientRect().width;
    var h = canvas.getBoundingClientRect().height;
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";

    ctx.clearRect(0, 0, w, h);

    var padL = 44, padR = 14, padT = 14, padB = 18;
    var pw = w - padL - padR;
    var ph = h - padT - padB;

    function yForCents(c) {
      return padT + ph * (1 - (c + 60) / 1320);
    }

    // JI Swara reference lines
    ctx.font = '11px "JetBrains Mono", monospace';
    for (var i = 0; i < SWARAS.length; i++) {
      var sw = SWARAS[i];
      var y = yForCents(sw.cents);
      ctx.strokeStyle = isDark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();

      ctx.fillStyle = isDark ? "#64748b" : "#64748b";
      ctx.fillText(sw.name, 8, y + 3);
    }

    // Draw F0 contour
    var steps = 240;
    ctx.beginPath();
    for (var s = 0; s <= steps; s++) {
      var u = s / steps;
      var c = contourCents(u, tPhase);
      var x = padL + u * pw;
      var y = yForCents(c);
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    var grad = ctx.createLinearGradient(padL, 0, w - padR, 0);
    grad.addColorStop(0, isDark ? "#38bdf8" : "#0284c7");
    grad.addColorStop(0.5, isDark ? "#818cf8" : "#4f46e5");
    grad.addColorStop(1, isDark ? "#fbbf24" : "#d97706");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Hover crosshair + live telemetry
    var activeU = hoverU !== null ? hoverU : ((tPhase * 0.04) % 1);
    var ac = contourCents(activeU, tPhase);
    var ax = padL + activeU * pw;
    var ay = yForCents(ac);

    ctx.strokeStyle = isDark ? "rgba(56,189,248,0.4)" : "rgba(2,132,199,0.4)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ax, padT);
    ctx.lineTo(ax, h - padB);
    ctx.stroke();

    ctx.fillStyle = isDark ? "#fbbf24" : "#d97706";
    ctx.beginPath();
    ctx.arc(ax, ay, 4.2, 0, Math.PI * 2);
    ctx.fill();

    if (readout) {
      var hz = SA_HZ * Math.pow(2, ac / 1200);
      var swN = nearestSwara(ac);
      readout.textContent = hz.toFixed(1) + " Hz | " + (ac >= 0 ? "+" : "") + ac.toFixed(0) + "c | " + swN.name;
    }
  }

  function tick() {
    tPhase += 0.035;
    draw();
    requestAnimationFrame(tick);
  }

  canvas.addEventListener("mousemove", function (e) {
    var rect = canvas.getBoundingClientRect();
    var u = (e.clientX - rect.left - 44) / (rect.width - 58);
    hoverU = Math.max(0, Math.min(1, u));
  });
  canvas.addEventListener("mouseleave", function () {
    hoverU = null;
  });

  // Real-time Web Audio API synthesis of the displayed contour
  var playing = false;
  if (playBtn) {
    playBtn.addEventListener("click", function () {
      if (playing) return;
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      playing = true;
      playBtn.textContent = "Playing...";

      var ac = new AudioCtx();
      var dur = 3.2;
      var osc1 = ac.createOscillator();
      var osc2 = ac.createOscillator();
      var g1 = ac.createGain();
      var g2 = ac.createGain();
      var master = ac.createGain();

      osc1.type = "triangle";
      osc2.type = "sine";
      g1.gain.value = 0.24;
      g2.gain.value = 0.09;

      var now = ac.currentTime;
      master.gain.setValueAtTime(0.001, now);
      master.gain.exponentialRampToValueAtTime(0.7, now + 0.08);
      master.gain.setValueAtTime(0.7, now + dur - 0.15);
      master.gain.exponentialRampToValueAtTime(0.001, now + dur);

      var nSteps = 96;
      for (var i = 0; i <= nSteps; i++) {
        var u = i / nSteps;
        var f = SA_HZ * Math.pow(2, contourCents(u, 0) / 1200);
        osc1.frequency.setValueAtTime(f, now + u * dur);
        osc2.frequency.setValueAtTime(f * 2, now + u * dur);
      }

      osc1.connect(g1).connect(master);
      osc2.connect(g2).connect(master);
      master.connect(ac.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur);
      osc2.stop(now + dur);

      setTimeout(function () {
        playing = false;
        playBtn.textContent = "Play Contour (Web Audio)";
        ac.close();
      }, dur * 1000 + 80);
    });
  }

  window.addEventListener("resize", resize);
  resize();
  tick();
})();
