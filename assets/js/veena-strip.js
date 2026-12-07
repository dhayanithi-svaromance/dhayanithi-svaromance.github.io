(function () {
  var SA_HZ = 220.0; // A3
  var FRETS = [
    { sw: "S",  name: "Sa",  ta: "ச",   ratio: "1/1",   cents: 0.0,     primary: true },
    { sw: "r1", name: "Ri1", ta: "ரி₁", ratio: "16/15", cents: 111.73,  primary: false },
    { sw: "R2", name: "Ri2", ta: "ரி₂", ratio: "9/8",   cents: 203.91,  primary: true },
    { sw: "g2", name: "Ga2", ta: "க₂",  ratio: "6/5",   cents: 315.64,  primary: false },
    { sw: "G3", name: "Ga3", ta: "க₃",  ratio: "5/4",   cents: 386.31,  primary: true },
    { sw: "m1", name: "Ma1", ta: "ம₁",  ratio: "4/3",   cents: 498.04,  primary: true },
    { sw: "M2", name: "Ma2", ta: "ம₂",  ratio: "45/32", cents: 590.22,  primary: false },
    { sw: "P",  name: "Pa",  ta: "ப",   ratio: "3/2",   cents: 701.96,  primary: true },
    { sw: "d1", name: "Da1", ta: "த₁",  ratio: "8/5",   cents: 813.69,  primary: false },
    { sw: "D2", name: "Da2", ta: "த₂",  ratio: "5/3",   cents: 884.36,  primary: true },
    { sw: "n2", name: "Ni2", ta: "நி₂",  ratio: "16/9",  cents: 996.09,  primary: false },
    { sw: "N3", name: "Ni3", ta: "நி₃",  ratio: "15/8",  cents: 1088.27, primary: true },
    { sw: "S'", name: "Sa'", ta: "ச'",  ratio: "2/1",   cents: 1200.0,  primary: true }
  ];

  var audioCtx = null;
  function getCtx() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function pluckVeena(freq, withGamaka) {
    var ac = getCtx();
    if (!ac) return;
    var now = ac.currentTime;
    var o1 = ac.createOscillator();
    var o2 = ac.createOscillator();
    var o3 = ac.createOscillator();
    var flt = ac.createBiquadFilter();
    var g = ac.createGain();

    o1.type = "sawtooth";
    o2.type = "triangle";
    o3.type = "sine";
    o1.frequency.setValueAtTime(freq, now);
    o2.frequency.setValueAtTime(freq * 2, now);
    o3.frequency.setValueAtTime(freq * 3, now);

    if (withGamaka) {
      var lfo = ac.createOscillator();
      var lg = ac.createGain();
      lfo.frequency.value = 5.4;
      lg.gain.value = freq * 0.015;
      lfo.connect(lg);
      lg.connect(o1.frequency);
      lg.connect(o2.frequency);
      lfo.start(now);
      lfo.stop(now + 1.35);
    }

    flt.type = "lowpass";
    flt.frequency.setValueAtTime(2800, now);
    flt.frequency.exponentialRampToValueAtTime(520, now + 1.2);

    var g1 = ac.createGain(); g1.gain.value = 0.5;
    var g2 = ac.createGain(); g2.gain.value = 0.3;
    var g3 = ac.createGain(); g3.gain.value = 0.12;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.35);

    o1.connect(g1).connect(flt);
    o2.connect(g2).connect(flt);
    o3.connect(g3).connect(flt);
    flt.connect(g).connect(ac.destination);

    o1.start(now); o2.start(now); o3.start(now);
    o1.stop(now + 1.4); o2.stop(now + 1.4); o3.stop(now + 1.4);
  }

  window.addEventListener("DOMContentLoaded", function () {
    var board = document.getElementById("veena-frets");
    var readout = document.getElementById("veena-readout");
    var droneBtn = document.getElementById("veena-drone");
    var gamakaChk = document.getElementById("veena-gamaka");
    if (!board) return;

    board.innerHTML = FRETS.map(function (f, i) {
      return '<button type="button" class="fret-btn ' + (f.primary ? "fret-main" : "fret-alt") + '" data-fret="' + i + '">' +
        '<span class="fret-bar"></span>' +
        '<strong>' + f.name + '</strong>' +
        '<small>' + f.ta + '</small>' +
      '</button>';
    }).join("");

    var buttons = board.querySelectorAll(".fret-btn");
    function trigger(btn) {
      var idx = parseInt(btn.getAttribute("data-fret"), 10);
      var f = FRETS[idx];
      var hz = SA_HZ * Math.pow(2, f.cents / 1200);
      var gamaka = gamakaChk && gamakaChk.checked && f.cents > 0 && f.cents !== 701.96 && f.cents !== 1200;
      pluckVeena(hz, gamaka);
      buttons.forEach(function (b) { b.classList.remove("plucked"); });
      btn.classList.add("plucked");
      setTimeout(function () { btn.classList.remove("plucked"); }, 260);
      if (readout) {
        readout.textContent = f.name + " (" + f.ta + ") · " + f.ratio + " · " + hz.toFixed(1) + " Hz · +" + Math.round(f.cents) + "c";
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () { trigger(btn); });
    });

    // Optional Tanpura Sa-Pa-Sa drone
    var droneTimer = null;
    if (droneBtn) {
      droneBtn.addEventListener("click", function () {
        if (droneTimer) {
          clearInterval(droneTimer);
          droneTimer = null;
          droneBtn.textContent = "Tanpura Drone";
          droneBtn.classList.remove("active");
          return;
        }
        var ac = getCtx();
        if (!ac) return;
        droneBtn.textContent = "Stop Drone";
        droneBtn.classList.add("active");
        var cycle = [SA_HZ * 1.5, SA_HZ * 2.0, SA_HZ * 2.0, SA_HZ * 1.0];
        var step = 0;
        function tick() {
          var f = cycle[step % cycle.length];
          step++;
          var now = ac.currentTime;
          var o = ac.createOscillator();
          var flt = ac.createBiquadFilter();
          var g = ac.createGain();
          o.type = "sawtooth";
          o.frequency.value = f;
          flt.type = "lowpass";
          flt.frequency.setValueAtTime(880, now);
          flt.frequency.exponentialRampToValueAtTime(280, now + 2.2);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.09, now + 0.12);
          g.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
          o.connect(flt).connect(g).connect(ac.destination);
          o.start(now);
          o.stop(now + 2.7);
        }
        tick();
        droneTimer = setInterval(tick, 780);
      });
    }
  });
})();

