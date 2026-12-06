(function () {
  var canvas = document.createElement("canvas");
  canvas.id = "bg-resonance";
  canvas.setAttribute("aria-hidden", "true");
  document.addEventListener("DOMContentLoaded", function () {
    document.body.insertBefore(canvas, document.body.firstChild);
    var ctx = canvas.getContext("2d");
    var phase = 0;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      var w = window.innerWidth;
      var h = window.innerHeight;
      var isDark = document.documentElement.getAttribute("data-theme") === "midnight";
      ctx.clearRect(0, 0, w, h);

      // Gentle silk-like harmonic wave curves along the bottom edge (very calm & subtle)
      var c1 = isDark ? "rgba(45, 212, 191, 0.08)" : "rgba(15, 118, 110, 0.07)";
      var c2 = isDark ? "rgba(245, 158, 11, 0.07)" : "rgba(180, 83, 9, 0.06)";
      var c3 = isDark ? "rgba(99, 102, 241, 0.06)" : "rgba(30, 58, 138, 0.05)";

      var waves = [
        { amp: 26, freq: 2.0, speed: 0.45, color: c1, y: 0.84 },
        { amp: 18, freq: 3.1, speed: -0.6, color: c2, y: 0.88 },
        { amp: 14, freq: 4.2, speed: 0.75, color: c3, y: 0.91 }
      ];

      for (var i = 0; i < waves.length; i++) {
        var wv = waves[i];
        ctx.strokeStyle = wv.color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (var x = 0; x <= w; x += 14) {
          var u = x / w;
          var y = h * wv.y + Math.sin(u * Math.PI * wv.freq + phase * wv.speed) * wv.amp * Math.sin(Math.PI * u);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    function loop() {
      phase += 0.012;
      draw();
      requestAnimationFrame(loop);
    }

    window.addEventListener("resize", resize);
    resize();
    loop();
  });
})();
