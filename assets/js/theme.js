(function () {
  var KEY = "svaromance_palette";
  var saved = localStorage.getItem(KEY);
  var initial = saved === "midnight" ? "midnight" : "katcheri";
  document.documentElement.setAttribute("data-theme", initial);

  window.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    function syncLabel(theme) {
      btn.textContent = theme === "midnight" ? "parchment" : "midnight";
      btn.setAttribute("aria-label", "Switch to " + (theme === "midnight" ? "parchment" : "midnight") + " theme");
    }
    syncLabel(document.documentElement.getAttribute("data-theme"));
    btn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme");
      var next = cur === "midnight" ? "katcheri" : "midnight";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(KEY, next);
      syncLabel(next);
    });
  });
})();
