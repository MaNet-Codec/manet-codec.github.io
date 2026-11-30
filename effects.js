// Petites animations au défilement : apparition des éléments, trait sous les titres,
// ligne du parcours qui se remplit et lien actif dans la navigation.
(function () {
  var html = document.documentElement;
  html.classList.add("js");

  // Écran de chargement : on le garde au moins 1,1 s pour laisser le logo s'allumer
  var t0 = performance.now();
  function ready() {
    var wait = Math.max(0, 1100 - (performance.now() - t0));
    setTimeout(function () { html.classList.remove("loading"); html.classList.add("ready"); }, wait);
  }
  if (document.readyState === "complete") ready(); else window.addEventListener("load", ready);

  // Halo qui suit la souris dans l'en-tête
  var hero = document.querySelector(".hero");
  if (hero && window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", function (ev) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", (ev.clientX - r.left) + "px");
      hero.style.setProperty("--my", (ev.clientY - r.top) + "px");
    });
  }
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

  // Barre de menu : pastille qui suit la section active, menu mobile
  var menu = document.getElementById("menu");
  var pill = menu && menu.querySelector(".pill");
  var links = {};
  if (menu) menu.querySelectorAll("a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  var current = "top";
  function movePill() {
    var a = links[current];
    if (!pill || !a) return;
    pill.style.left = (a.parentElement.offsetLeft + a.offsetLeft) + "px";
    pill.style.width = a.offsetWidth + "px";
    pill.style.opacity = "1";
  }
  function setActive(id) {
    if (!links[id]) return;
    current = id;
    Object.keys(links).forEach(function (k) { links[k].classList.toggle("active", k === id); });
    movePill();
  }
  window.addEventListener("resize", movePill);
  document.addEventListener("langchange", function () { requestAnimationFrame(movePill); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);
  setActive("top");

  var burger = document.querySelector(".burger");
  if (burger && menu) {
    var close = function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); };
    burger.addEventListener("click", function () {
      var open = !menu.classList.contains("open");
      menu.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
    });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  // Trait sous les titres + section active
  var watched = document.querySelectorAll("#top, main section[id]");
  if ("IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("seen");
        setActive(e.target.id);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    watched.forEach(function (s) { so.observe(s); });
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
