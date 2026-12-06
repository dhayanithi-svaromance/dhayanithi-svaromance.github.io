(function () {
  var saved = localStorage.getItem("theme");
  if (saved === "dark") saved = "twilight";
  if (saved === "light") saved = "parchment";
  var initial = saved || "parchment";
  document.documentElement.setAttribute("data-theme", initial);

  window.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    function syncLabel(theme) {
      btn.textContent = theme === "twilight" ? "parchment" : "twilight";
      btn.setAttribute("aria-label", "Switch to " + (theme === "twilight" ? "parchment" : "twilight") + " theme");
    }
    syncLabel(document.documentElement.getAttribute("data-theme"));
    btn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme");
      var next = cur === "twilight" ? "parchment" : "twilight";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      syncLabel(next);
    });
  });
})();
