(function () {
  var saved = localStorage.getItem("theme");
  var initial = saved || "dark";
  document.documentElement.setAttribute("data-theme", initial);

  window.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    function syncLabel(theme) {
      btn.textContent = theme === "dark" ? "light" : "dark";
      btn.setAttribute("aria-label", "Switch to " + (theme === "dark" ? "light" : "dark") + " mode");
    }
    syncLabel(document.documentElement.getAttribute("data-theme"));
    btn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme");
      var next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      syncLabel(next);
    });
  });
})();
