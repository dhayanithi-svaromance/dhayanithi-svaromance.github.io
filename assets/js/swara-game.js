(function () {
  // Swara Snap + Microtonal Shruti Detective (LinkedIn-Games style ear challenge)
  var SA_HZ = 220.0; // A3
  var SWARAS = [
    { id: "S",  label: "Sa",  ta: "ச",  cents: 0.0 },
    { id: "r1", label: "Ri1", ta: "ரி₁", cents: 111.73 },
    { id: "R2", label: "Ri2", ta: "ரி₂", cents: 203.91 },
    { id: "g2", label: "Ga2", ta: "க₂", cents: 315.64 },
    { id: "G3", label: "Ga3", ta: "க₃", cents: 386.31 },
    { id: "m1", label: "Ma1", ta: "ம₁", cents: 498.04 },
    { id: "M2", label: "Ma2", ta: "ம₂", cents: 590.22 },
    { id: "P",  label: "Pa",  ta: "ப",  cents: 701.96 },
    { id: "d1", label: "Da1", ta: "த₁", cents: 813.69 },
    { id: "D2", label: "Da2", ta: "த₂", cents: 884.36 },
    { id: "n2", label: "Ni2", ta: "நி₂", cents: 996.09 },
    { id: "N3", label: "Ni3", ta: "நி₃", cents: 1088.27 }
  ];

  var audioCtx = null;
  function getAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function playNote(freq, startOffset, dur, withGamaka) {
    var ac = getAudio();
    if (!ac) return;
    var t0 = ac.currentTime + startOffset;
    var o1 = ac.createOscillator();
    var o2 = ac.createOscillator();
    var g = ac.createGain();
    var flt = ac.createBiquadFilter();

    o1.type = "triangle";
    o2.type = "sine";
    o1.frequency.setValueAtTime(freq, t0);
    o2.frequency.setValueAtTime(freq * 2, t0);

    if (withGamaka) {
      var lfo = ac.createOscillator();
      var lfoGain = ac.createGain();
      lfo.frequency.value = 5.5;
      lfoGain.gain.value = freq * 0.018; // ~31c kampita
      lfo.connect(lfoGain);
      lfoGain.connect(o1.frequency);
      lfoGain.connect(o2.frequency);
      lfo.start(t0);
      lfo.stop(t0 + dur);
    }

    flt.type = "lowpass";
    flt.frequency.value = 2200;

    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(0.22, t0 + 0.04);
    g.gain.setValueAtTime(0.20, t0 + dur - 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

    o1.connect(flt);
    o2.connect(flt);
    flt.connect(g).connect(ac.destination);
    o1.start(t0);
    o2.start(t0);
    o1.stop(t0 + dur);
    o2.stop(t0 + dur);
  }

  window.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("swara-game");
    if (!root) return;

    var modeBtns = root.querySelectorAll("[data-game-mode]");
    var statusEl = document.getElementById("game-status");
    var roundEl = document.getElementById("game-round");
    var scoreEl = document.getElementById("game-score");
    var streakEl = document.getElementById("game-streak");
    var replayBtn = document.getElementById("game-replay");
    var nextBtn = document.getElementById("game-next");
    var gamakaToggle = document.getElementById("game-gamaka");
    var gridEl = document.getElementById("game-grid");
    var historyEl = document.getElementById("game-history");
    var shareBtn = document.getElementById("game-share");

    var mode = "swara"; // "swara" | "shruti"
    var round = 1;
    var maxRounds = 5;
    var score = 0;
    var streak = parseInt(localStorage.getItem("svaromance_streak") || "0", 10);
    var target = null;
    var detunedIdx = -1;
    var detuneCents = 0;
    var phraseNotes = [];
    var locked = false;
    var results = [];

    function updateHud() {
      if (roundEl) roundEl.textContent = "Round " + Math.min(round, maxRounds) + "/" + maxRounds;
      if (scoreEl) scoreEl.textContent = "Score " + score + "/" + maxRounds;
      if (streakEl) streakEl.textContent = "Streak " + streak;
    }

    function renderHistory() {
      if (!historyEl) return;
      historyEl.innerHTML = results.map(function (r) {
        return '<span class="game-pip ' + r + '">' + (r === "hit" ? "✓" : r === "near" ? "~" : "×") + "</span>";
      }).join("");
    }

    function playCurrentPrompt() {
      var useGamaka = gamakaToggle && gamakaToggle.checked;
      if (mode === "swara" && target) {
        // Play Sa anchor, brief pause, then target swara
        playNote(SA_HZ, 0.02, 0.55, false);
        var fTarget = SA_HZ * Math.pow(2, target.cents / 1200);
        playNote(fTarget, 0.68, 0.85, useGamaka && target.cents > 0 && target.cents !== 701.96);
      } else if (mode === "shruti" && phraseNotes.length === 4) {
        for (var i = 0; i < 4; i++) {
          var c = phraseNotes[i].cents + (i === detunedIdx ? detuneCents : 0);
          var f = SA_HZ * Math.pow(2, c / 1200);
          playNote(f, 0.05 + i * 0.52, 0.45, false);
        }
      }
    }

    function startRound() {
      locked = false;
      if (nextBtn) nextBtn.disabled = true;
      if (shareBtn) shareBtn.style.display = "none";
      updateHud();
      renderHistory();

      if (mode === "swara") {
        // Pick a swara (include common Carnatic swaras)
        target = SWARAS[Math.floor(Math.random() * SWARAS.length)];
        if (statusEl) statusEl.textContent = "Listen: Sa reference -> Target Swara. Which Swara is it?";
        gridEl.className = "game-grid swara-grid";
        gridEl.innerHTML = SWARAS.map(function (s) {
          return '<button class="swara-btn" type="button" data-swara="' + s.id + '">' +
            '<strong>' + s.label + '</strong><span>' + s.ta + ' · +' + Math.round(s.cents) + 'c</span></button>';
        }).join("");

        gridEl.querySelectorAll(".swara-btn").forEach(function (btn) {
          btn.addEventListener("click", function () {
            if (locked) return;
            locked = true;
            var pickedId = btn.getAttribute("data-swara");
            var picked = SWARAS.filter(function (x) { return x.id === pickedId; })[0];
            var diff = Math.abs(picked.cents - target.cents);
            if (pickedId === target.id) {
              btn.classList.add("correct");
              score++;
              streak++;
              results.push("hit");
              statusEl.textContent = "Exact match: " + target.label + " (" + target.ta + ", +" + target.cents.toFixed(1) + "c)";
            } else {
              btn.classList.add("wrong");
              var rightBtn = gridEl.querySelector('[data-swara="' + target.id + '"]');
              if (rightBtn) rightBtn.classList.add("correct");
              if (diff <= 115) {
                results.push("near");
                streak = 0;
                statusEl.textContent = "Close (" + Math.round(diff) + "c off) — it was " + target.label + " (" + target.ta + ")";
              } else {
                results.push("miss");
                streak = 0;
                statusEl.textContent = "Target was " + target.label + " (" + target.ta + ", +" + target.cents.toFixed(1) + "c)";
              }
            }
            localStorage.setItem("svaromance_streak", String(streak));
            finishStep();
          });
        });
      } else {
        // Shruti Detective: 4-note phrase (Sa, Ga3, Pa, Sa') with 1 note detuned by +/- 38 cents
        phraseNotes = [
          { label: "Note 1 · Sa",  cents: 0 },
          { label: "Note 2 · Ga3", cents: 386.31 },
          { label: "Note 3 · Pa",  cents: 701.96 },
          { label: "Note 4 · Sa'", cents: 1200.0 }
        ];
        detunedIdx = Math.floor(Math.random() * 4);
        detuneCents = (Math.random() < 0.5 ? -1 : 1) * 38;
        if (statusEl) statusEl.textContent = "One note in the 4-note phrase is detuned by ±38 cents. Spot it:";
        gridEl.className = "game-grid shruti-grid";
        gridEl.innerHTML = phraseNotes.map(function (n, idx) {
          return '<button class="swara-btn" type="button" data-note-idx="' + idx + '">' +
            '<strong>' + n.label + '</strong><span>Listen carefully</span></button>';
        }).join("");

        gridEl.querySelectorAll(".swara-btn").forEach(function (btn) {
          btn.addEventListener("click", function () {
            if (locked) return;
            locked = true;
            var pick = parseInt(btn.getAttribute("data-note-idx"), 10);
            if (pick === detunedIdx) {
              btn.classList.add("correct");
              score++;
              streak++;
              results.push("hit");
              statusEl.textContent = "Sharp ear! " + phraseNotes[detunedIdx].label + " was " + (detuneCents > 0 ? "+" : "") + detuneCents + " cents off JI.";
            } else {
              btn.classList.add("wrong");
              var rightBtn = gridEl.querySelector('[data-note-idx="' + detunedIdx + '"]');
              if (rightBtn) rightBtn.classList.add("correct");
              results.push("miss");
              streak = 0;
              statusEl.textContent = phraseNotes[detunedIdx].label + " was the detuned note (" + (detuneCents > 0 ? "+" : "") + detuneCents + "c).";
            }
            localStorage.setItem("svaromance_streak", String(streak));
            finishStep();
          });
        });
      }
    }

    function finishStep() {
      updateHud();
      renderHistory();
      if (round >= maxRounds) {
        if (nextBtn) {
          nextBtn.textContent = "Play New Set";
          nextBtn.disabled = false;
        }
        if (shareBtn) shareBtn.style.display = "inline-flex";
      } else {
        if (nextBtn) {
          nextBtn.textContent = "Next Round ->";
          nextBtn.disabled = false;
        }
      }
    }

    modeBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        modeBtns.forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        mode = b.getAttribute("data-game-mode");
        round = 1; score = 0; results = [];
        startRound();
        playCurrentPrompt();
      });
    });

    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        playCurrentPrompt();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (round >= maxRounds) {
          round = 1; score = 0; results = [];
        } else {
          round++;
        }
        startRound();
        playCurrentPrompt();
      });
    }

    if (shareBtn) {
      shareBtn.addEventListener("click", function () {
        var emojis = results.map(function (r) {
          return r === "hit" ? "🟩" : r === "near" ? "🟨" : "🟥";
        }).join("");
        var txt = "SVAROMANCE Swara Challenge (" + (mode === "swara" ? "Find the Swara" : "Shruti ±38c") + ") " + score + "/" + maxRounds + "\n" + emojis + "\nhttps://dhayanithi-svaromance.github.io/play/";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt);
          shareBtn.textContent = "Copied Result!";
          setTimeout(function () { shareBtn.textContent = "Share Result"; }, 1800);
        }
      });
    }

    startRound();
  });
})();

