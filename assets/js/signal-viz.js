(function () {
  var canvas = document.getElementById("signal-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var readout = document.getElementById("signal-readout");
  var playBtn = document.getElementById("play-signal");
  var droneBtn = document.getElementById("play-drone");
  var modeSelect = document.getElementById("raga-select");

  var SA_HZ = 196.0; // G3
  var MODES = {
    thakkesi: {
      label: "Thakkesi / Kambhoji",
      swaras: [
        { name: "Sa",  cents: 0 },
        { name: "Ri2", cents: 203.91 },
        { name: "Ga3", cents: 386.31 },
        { name: "Ma1", cents: 498.04 },
        { name: "Pa",  cents: 701.96 },
        { name: "Da2", cents: 884.36 },
        { name: "Ni2", cents: 996.09 },
        { name: "Sa'", cents: 1200.0 }
      ],
      anchors: [0, 203.91, 386.31, 498.04, 701.96, 884.36, 701.96, 386.31, 0]
    },
    indalam: {
      label: "Indalam / Mayamalavagowla",
      swaras: [
        { name: "Sa",  cents: 0 },
        { name: "Ri1", cents: 111.73 },
        { name: "Ga3", cents: 386.31 },
        { name: "Ma1", cents: 498.04 },
        { name: "Pa",  cents: 701.96 },
        { name: "Da1", cents: 813.69 },
        { name: "Ni3", cents: 1088.27 },
        { name: "Sa'", cents: 1200.0 }
      ],
      anchors: [0, 111.73, 386.31, 498.04, 701.96, 813.69, 1088.27, 498.04, 0]
    },
    puraneermai: {
      label: "Puraneermai / Bhupalam",
      swaras: [
        { name: "Sa",  cents: 0 },
        { name: "Ri1", cents: 111.73 },
        { name: "Ga2", cents: 315.64 },
        { name: "Pa",  cents: 701.96 },
        { name: "Da1", cents: 813.69 },
        { name: "Sa'", cents: 1200.0 }
      ],
      anchors: [0, 111.73, 315.64, 701.96, 813.69, 1200.0, 701.96, 315.64, 0]
    }
  };

  var activeMode = "thakkesi";

  function contourCents(u, phase) {
    var anchors = MODES[activeMode].anchors;
    var seg = u * (anchors.length - 1);
    var idx = Math.min(anchors.length - 2, Math.floor(seg));
    var f = seg - idx;
    var smooth = 0.5 - 0.5 * Math.cos(Math.PI * f);
    var c = anchors[idx] * (1 - smooth) + anchors[idx + 1] * smooth;
    // Expressive kampita gamaka on sustained middle regions
    var vibEnv = Math.sin(Math.PI * u);
    c += 34 * vibEnv * Math.sin(u * 46 + phase);
    return Math.max(-40, Math.min(1240, c));
  }

  function nearestSwara(cents) {
    var sws = MODES[activeMode].swaras;
    var best = sws[0], bestD = 9999;
    for (var i = 0; i < sws.length; i++) {
      var d = Math.abs(cents - sws[i].cents);
      if (d < bestD) { bestD = d; best = sws[i]; }
    }
    return best;
  }

  var hoverU = null;
  var tPhase = 0;

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    canvas.height = Math.max(160, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    var w = canvas.getBoundingClientRect().width;
    var h = canvas.getBoundingClientRect().height;
    var isDark = document.documentElement.getAttribute("data-theme") === "twilight";

    ctx.clearRect(0, 0, w, h);

    var padL = 46, padR = 14, padT = 14, padB = 18;
    var pw = w - padL - padR;
    var ph = h - padT - padB;

    function yForCents(c) {
      return padT + ph * (1 - (c + 60) / 1320);
    }

    var sws = MODES[activeMode].swaras;
    ctx.font = '11px "JetBrains Mono", monospace';
    for (var i = 0; i < sws.length; i++) {
      var sw = sws[i];
      var y = yForCents(sw.cents);
      ctx.strokeStyle = isDark ? "rgba(224,169,79,0.16)" : "rgba(158,49,36,0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();

      ctx.fillStyle = isDark ? "#cbbba0" : "#5c4938";
      ctx.fillText(sw.name, 8, y + 3);
    }

    // Contour stroke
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
    if (isDark) {
      grad.addColorStop(0, "#38b2ac");
      grad.addColorStop(0.5, "#e0a94f");
      grad.addColorStop(1, "#e06d53");
    } else {
      grad.addColorStop(0, "#194d55");
      grad.addColorStop(0.5, "#9e3124");
      grad.addColorStop(1, "#b87614");
    }
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Active cursor
    var activeU = hoverU !== null ? hoverU : ((tPhase * 0.035) % 1);
    var ac = contourCents(activeU, tPhase);
    var ax = padL + activeU * pw;
    var ay = yForCents(ac);

    ctx.strokeStyle = isDark ? "rgba(224,169,79,0.45)" : "rgba(158,49,36,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ax, padT);
    ctx.lineTo(ax, h - padB);
    ctx.stroke();

    ctx.fillStyle = isDark ? "#e0a94f" : "#9e3124";
    ctx.beginPath();
    ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
    ctx.fill();

    if (readout) {
      var hz = SA_HZ * Math.pow(2, ac / 1200);
      var swN = nearestSwara(ac);
      readout.textContent = hz.toFixed(1) + " Hz | " + (ac >= 0 ? "+" : "") + ac.toFixed(0) + "c | " + swN.name;
    }
  }

  function tick() {
    tPhase += 0.03;
    draw();
    requestAnimationFrame(tick);
  }

  canvas.addEventListener("mousemove", function (e) {
    var rect = canvas.getBoundingClientRect();
    var u = (e.clientX - rect.left - 46) / (rect.width - 60);
    hoverU = Math.max(0, Math.min(1, u));
  });
  canvas.addEventListener("mouseleave", function () {
    hoverU = null;
  });

  if (modeSelect) {
    modeSelect.addEventListener("change", function () {
      if (MODES[modeSelect.value]) activeMode = modeSelect.value;
    });
  }

  // Play melody contour
  var playing = false;
  if (playBtn) {
    playBtn.addEventListener("click", function () {
      if (playing) return;
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      playing = true;
      playBtn.textContent = "Playing...";

      var ac = new AudioCtx();
      var dur = 3.4;
      var osc1 = ac.createOscillator();
      var osc2 = ac.createOscillator();
      var g1 = ac.createGain();
      var g2 = ac.createGain();
      var master = ac.createGain();

      osc1.type = "triangle";
      osc2.type = "sine";
      g1.gain.value = 0.22;
      g2.gain.value = 0.08;

      var now = ac.currentTime;
      master.gain.setValueAtTime(0.001, now);
      master.gain.exponentialRampToValueAtTime(0.7, now + 0.08);
      master.gain.setValueAtTime(0.7, now + dur - 0.18);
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
        playBtn.textContent = "Play Contour";
        ac.close();
      }, dur * 1000 + 80);
    });
  }

  // Tanpura Sa-Pa-Sa Drone toggle
  var droneCtx = null;
  var droneTimer = null;
  if (droneBtn) {
    droneBtn.addEventListener("click", function () {
      if (droneCtx) {
        clearInterval(droneTimer);
        droneCtx.close();
        droneCtx = null;
        droneBtn.textContent = "Tanpura Drone";
        droneBtn.classList.remove("active");
        return;
      }
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      droneCtx = new AudioCtx();
      droneBtn.textContent = "Stop Drone";
      droneBtn.classList.add("active");

      var freqs = [SA_HZ * 1.5, SA_HZ * 2.0, SA_HZ * 2.0, SA_HZ * 1.0]; // Pa, Sa', Sa', Sa
      var idx = 0;
      function pluck() {
        if (!droneCtx) return;
        var f = freqs[idx % freqs.length];
        idx++;
        var now = droneCtx.currentTime;
        var o1 = droneCtx.createOscillator();
        var o2 = droneCtx.createOscillator();
        var flt = droneCtx.createBiquadFilter();
        var g = droneCtx.createGain();
        o1.type = "sawtooth";
        o2.type = "triangle";
        o1.frequency.value = f;
        o2.frequency.value = f * 2.002;
        flt.type = "lowpass";
        flt.frequency.setValueAtTime(950, now);
        flt.frequency.exponentialRampToValueAtTime(320, now + 2.4);

        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.11, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.9);

        o1.connect(flt);
        o2.connect(flt);
        flt.connect(g).connect(droneCtx.destination);
        o1.start(now);
        o2.start(now);
        o1.stop(now + 3.0);
        o2.stop(now + 3.0);
      }
      pluck();
      droneTimer = setInterval(pluck, 820);
    });
  }

  window.addEventListener("resize", resize);
  resize();
  tick();
})();
