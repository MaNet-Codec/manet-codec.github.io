// Traduction français / anglais. Le texte français est dans le HTML ;
// ce fichier ne contient que l'anglais.
(function () {
  var en = {
    "nav.about": "About",
    "nav.skills": "Skills",
    "nav.path": "Education",
    "nav.projects": "Projects",
    "nav.contact": "Contact",
    "hero.lead": "Third-year computer science student at Université Lyon 1, focusing on networks, cloud and cybersecurity.",
    "hero.cta": "See my projects",
    "route.lyon": "Université Claude Bernard Lyon 1",
    "route.gex": "Home",
    "route.geneve": "Where I want to work",
    "about.title": "About",
    "about.p1": "I grew up in the Pays de Gex, on the Swiss border, and went to the international high school in Ferney-Voltaire. I am now in the third year of a computer science bachelor's degree at Université Claude Bernard Lyon 1, where I chose the networking track.",
    "about.p2": "I learn by building: my university projects range from a spaceship game in C++ to a city-builder in SDL2 and a web application backed by a database. Two of them can be played right on this page.",
    "skills.title": "Skills",
    "skills.intro": "The languages and tools I have used in my courses and projects.",
    "skills.prog": "Programming",
    "skills.cpp": "OOP, SDL2, CMake",
    "skills.python": "MVC web application",
    "skills.ocaml": "Functional programming",
    "skills.prolog": "Logic programming",
    "skills.data": "Data and web",
    "skills.sql": "Entity-relationship modelling",
    "skills.net": "Networks and systems",
    "skills.cisco": "Cisco networking",
    "skills.ccna": "CCNA 1, in progress",
    "skills.archi": "Computer architecture",
    "skills.archi.d": "Logic gates, circuits",
    "skills.tools": "Tools",
    "path.title": "Education",
    "path.intro": "From Ferney-Voltaire to Lyon, with the Geneva area as the goal.",
    "path.l3.when": "2026 – 2027, in progress",
    "path.l3.title": "Bachelor's degree in computer science, year 3",
    "path.l3.desc": "Networking track (Cisco CCNA 1), algorithms and complexity, advanced databases, formal languages.",
    "path.l2.title": "Bachelor's degree in computer science, year 2",
    "path.l2.desc": "Application design in C++ and web programming with databases: the Eldoria and Morpion RPG projects.",
    "path.l1.title": "Bachelor's degree in computer science, year 1",
    "path.l1.desc": "Programming fundamentals and mathematics for computer science: my first project, SpaceWar.",
    "path.lycee.when": "Until 2024",
    "path.lycee.title": "French baccalauréat",
    "path.lycee.where": "International high school, Ferney-Voltaire",
    "projects.title": "Projects",
    "projects.intro": "Both C++ games were compiled to WebAssembly: they run in the browser, with nothing to install.",
    "p.eldoria.when": "Year 2, 2026. Built with Ayoub Mahjoub.",
    "p.eldoria.desc": "A real-time medieval city-builder. You gather wood, stone and food, build and upgrade buildings, and the seasons change production. The village is lost if the whole population starves.",
    "t.oop": "OOP and inheritance",
    "t.tests": "Unit tests",
    "btn.play": "Play in the browser",
    "btn.code": "Source code",
    "p.morpion.when": "Year 2, 2025.",
    "p.morpion.desc": "Tic-tac-toe with role-playing rules: each team lines up characters with health, attack and mana, and the advanced mode adds combat and spells. Games and statistics are stored in a database.",
    "t.ea": "Entity-relationship schema",
    "p.morpion.note": "This game needs a Python server and a PostgreSQL database: run it locally by following the repository's README.",
    "p.spacewar.when": "Year 1, 2025. My first project.",
    "p.spacewar.desc": "A spaceship game, alone against aliens or two players on one keyboard. Ships are driven by forces and friction, rotations use complex numbers, and collisions are computed by hand.",
    "t.phys": "Physics",
    "t.complex": "Complex numbers",
    "p.spacewar.note": "Player 1: arrow keys and left click. Player 2: Z Q S D and space. Esc: back to the menu.",
    "contact.title": "Contact",
    "contact.intro": "The easiest way to reach me is LinkedIn. My code is on GitHub."
  };
  var meta = {
    fr: { title: document.title, desc: document.querySelector('meta[name="description"]').content },
    en: { title: "Nahil Azrar — Computer science student",
          desc: "Portfolio of Nahil Azrar, computer science student at Université Claude Bernard Lyon 1: skills, education and projects playable in the browser." }
  };
  var nodes = document.querySelectorAll("[data-i18n]");
  var fr = {};
  nodes.forEach(function (n) { fr[n.dataset.i18n] = n.textContent; });

  function apply(lang) {
    var dict = lang === "en" ? en : fr;
    nodes.forEach(function (n) { var t = dict[n.dataset.i18n]; if (t) n.textContent = t; });
    document.documentElement.lang = lang;
    document.title = meta[lang].title;
    document.querySelector('meta[name="description"]').content = meta[lang].desc;
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
    try { localStorage.setItem("lang", lang); } catch (e) {}
  }

  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () { apply(b.dataset.lang); });
  });

  var start = new URLSearchParams(location.search).get("lang");
  if (!start) { try { start = localStorage.getItem("lang"); } catch (e) {} }
  if (!start && navigator.language && navigator.language.slice(0, 2) !== "fr") start = "en";
  if (start === "en") apply("en");
})();
