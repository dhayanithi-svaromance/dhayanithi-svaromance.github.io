(function () {
  window.addEventListener("DOMContentLoaded", function () {
    // Category filtering
    var buttons = document.querySelectorAll(".filter-btn");
    var cards = document.querySelectorAll(".project-card[data-cat]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.getAttribute("data-filter");
        buttons.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        cards.forEach(function (card) {
          var cardCats = (card.getAttribute("data-cat") || "").split(" ");
          card.style.display = (cat === "all" || cardCats.indexOf(cat) !== -1) ? "" : "none";
        });
      });
    });

    // Image lightbox
    var lightbox = document.getElementById("lightbox");
    var lbImg = document.getElementById("lightbox-img");
    if (!lightbox || !lbImg) return;
    document.querySelectorAll(".project-thumb").forEach(function (img) {
      img.addEventListener("click", function () {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lightbox.classList.add("open");
      });
    });
    lightbox.addEventListener("click", function () {
      lightbox.classList.remove("open");
    });
  });
})();

