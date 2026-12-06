(function () {
  var canvas = document.createElement("canvas");
  canvas.id = "bg-resonance";
  canvas.setAttribute("aria-hidden", "true");
  document.addEventListener("DOMContentLoaded", function () {
    document.body.insertBefore(canvas, document.body.firstChild);
    var ctx = canvas.getContext("2d");
    var mouseX = 0.5, mouseY = 0.35;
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
      var isDark = document.documentElement.getAttribute("data-theme") === "twilight";

      ctx.clearRect(0, 0, w, h);

      var gold   = isDark ? "rgba(224, 169, 79, 0.14)"  : "rgba(184, 118, 20, 0.16)";
      var teal   = isDark ? "rgba(45, 212, 191, 0.11)"  : "rgba(25, 77, 85, 0.12)";
      var crim   = isDark ? "rgba(224, 109, 83, 0.08)"  : "rgba(158, 49, 36, 0.10)";
      var faint  = isDark ? "rgba(148, 163, 184, 0.05)" : "rgba(90, 70, 56, 0.06)";

      // 1. Subtle Vattapalai circular 12/24-shruti tonal mandala anchored top-right
      var cx = w * 0.84 + (mouseX - 0.5) * 18;
      var cy = h * 0.28 + (mouseY - 0.5) * 14;
      var maxR = Math.min(w, h) * 0.42;

      var rings = [0.32, 0.52, 0.72, 0.90, 1.0];
      for (var r = 0; r < rings.length; r++) {
        ctx.strokeStyle = r % 2 === 0 ? gold : teal;
        ctx.lineWidth = r === 3 ? 1.2 : 0.8;
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * rings[r], 0, Math.PI * 2);
        ctx.stroke();
      }

      // 12 radial spokes (12 swarasthanams) + 24 half-spokes (24 shrutis)
      for (var i = 0; i < 24; i++) {
        var ang = (i / 24) * Math.PI * 2 + phase * 0.03;
        var inner = i % 2 === 0 ? maxR * 0.32 : maxR * 0.72;
        var outer = maxR;
        ctx.strokeStyle = i % 2 === 0 ? gold : faint;
        ctx.lineWidth = i % 2 === 0 ? 0.9 : 0.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
        ctx.lineTo(cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer);
        ctx.stroke();

        if (i % 2 === 0) {
          ctx.fillStyle = isDark ? "rgba(224, 169, 79, 0.25)" : "rgba(158, 49, 36, 0.22)";
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * maxR * 0.72, cy + Math.sin(ang) * maxR * 0.72, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Standing harmonic wave ribbons (fundamental + 2nd + 3rd harmonic) across bottom-left
      var harmonics = [
        { amp: 28, freq: 2.2, speed: 0.7,  color: teal, yFrac: 0.76 },
        { amp: 18, freq: 4.4, speed: -1.1, color: gold, yFrac: 0.81 },
        { amp: 12, freq: 6.6, speed: 1.4,  color: crim, yFrac: 0.85 }
      ];
      for (var k = 0; k < harmonics.length; k++) {
        var hm = harmonics[k];
        ctx.strokeStyle = hm.color;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (var x = 0; x <= w; x += 12) {
          var u = x / w;
          var env = Math.sin(Math.PI * u);
          var y = h * hm.yFrac + Math.sin(u * Math.PI * hm.freq + phase * hm.speed) * hm.amp * env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // 3. Faint veena/tanpura fret lines vertically on the far left margin
      ctx.strokeStyle = faint;
      ctx.lineWidth = 0.75;
      for (var f = 1; f <= 6; f++) {
        var fx = 18 + f * 9;
        ctx.beginPath();
        ctx.moveTo(fx, 0);
        ctx.lineTo(fx, h);
        ctx.stroke();
      }
    }

    function loop() {
      phase += 0.015;
      draw();
      requestAnimationFrame(loop);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", function (e) {
      mouseX = e.clientX / Math.max(1, window.innerWidth);
      mouseY = e.clientY / Math.max(1, window.innerHeight);
    });
    resize();
    loop();
  });
})();

