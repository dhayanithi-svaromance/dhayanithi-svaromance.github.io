(function () {
  var saved = localStorage.getItem("theme");
  if (saved === "twilight" || saved === "dark") saved = "midnight";
  if (saved === "parchment" || saved === "light") saved = "ivory";
  var initial = saved || "ivory";
  document.documentElement.setAttribute("data-theme", initial);

  window.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    function syncLabel(theme) {
      btn.textContent = theme === "midnight" ? "light" : "dark";
      btn.setAttribute("aria-label", "Switch to " + (theme === "midnight" ? "light" : "dark") + " theme");
    }
    syncLabel(document.documentElement.getAttribute("data-theme"));
    btn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme");
      var next = cur === "midnight" ? "ivory" : "midnight";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      syncLabel(next);
    });
  });
})();
