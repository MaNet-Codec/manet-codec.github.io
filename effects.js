// Petites animations au défilement : apparition des éléments, trait sous les titres,
// ligne du parcours qui se remplit et lien actif dans la navigation.
(function () {
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Apparition des tuiles et des projets, une seule fois
  var reveal = document.querySelectorAll("[data-reveal]");
  if (reduce || !("IntersectionObserver" in window)) {
    reveal.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    reveal.forEach(function (el) { io.observe(el); });
  }

  // Trait sous les titres + lien actif dans la navigation
  var sections = document.querySelectorAll("main section[id]");
  var links = {};
  document.querySelectorAll(".nav ul a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("seen");
        Object.keys(links).forEach(function (k) { links[k].classList.toggle("active", k === e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { so.observe(s); });
  }

  // Ligne du parcours qui se remplit en descendant
  var path = document.querySelector("[data-progress]");
  if (path) {
    var steps = path.querySelectorAll("li");
    var update = function () {
      var r = path.getBoundingClientRect();
      var mid = window.innerHeight * 0.6;
      var p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      path.style.setProperty("--p", p.toFixed(3));
      steps.forEach(function (li) { li.classList.toggle("lit", li.getBoundingClientRect().top + 12 < mid); });
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }
})();
