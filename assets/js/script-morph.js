(function () {
  var SCRIPTS = [
    { lang: "English",    name: "Dhayanithi A",   brand: "SVAROMANCE" },
    { lang: "தமிழ்",       name: "தயாநிதி ஆ",      brand: "ஸ்வரோமன்ஸ்" },
    { lang: "देवनागरी",   name: "धयानिधि आ",     brand: "स्वरोमैन्स" },
    { lang: "తెలుగు",     name: "ధయానిధి ఆ",     brand: "స్వరోమన్స్" },
    { lang: "ಕನ್ನಡ",      name: "ಧಯಾನಿಧಿ ಆ",     brand: "ಸ್ವರೋಮ್ಯಾನ್ಸ್" },
    { lang: "മലയാളം",    name: "ദയാനിധി ആ",    brand: "സ്വരൊമാൻസ്" }
  ];

  var GLYPHS = "அஆஇஈஉஊஎஏஐஒஓகசடதபமயரலவழளறனதயாநிதிआइईउऊएऐओऔकखगघचजतदपबमयरलवशसह";

  window.addEventListener("DOMContentLoaded", function () {
    var host = document.getElementById("script-morph-host");
    var nameEl = document.getElementById("morph-name");
    var brandEl = document.getElementById("morph-brand");
    var langEl = document.getElementById("morph-lang");
    if (!host || !nameEl) return;

    var idx = 0;
    var animating = false;

    function scrambleTo(el, target) {
      if (!el) return;
      var frames = 10;
      var step = 0;
      var maxLen = Math.max(el.textContent.length, target.length);
      var timer = setInterval(function () {
        step++;
        if (step >= frames) {
          el.textContent = target;
          clearInterval(timer);
          return;
        }
        var reveal = Math.floor((step / frames) * target.length);
        var out = target.slice(0, reveal);
        for (var i = reveal; i < Math.min(maxLen, target.length + 1); i++) {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        el.textContent = out;
      }, 28);
    }

    function morphNext() {
      if (animating) return;
      animating = true;
      idx = (idx + 1) % SCRIPTS.length;
      var item = SCRIPTS[idx];
      scrambleTo(nameEl, item.name);
      if (brandEl) scrambleTo(brandEl, item.brand);
      if (langEl) langEl.textContent = item.lang;
      setTimeout(function () { animating = false; }, 340);
    }

    host.addEventListener("click", morphNext);
    host.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        morphNext();
      }
    });
  });
})();
