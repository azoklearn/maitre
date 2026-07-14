/* ============================================================
   LEMAÎTRE PÂTISSIER — interactions
   ============================================================ */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Marché du jour ---------- */
  // Jours JS : 0 = dimanche … 6 = samedi
  var MARKETS = {
    4: { city: "Chinon", label: "jeudi" },
    5: { city: "Thouars", label: "vendredi" },
    6: { city: "Saumur", label: "samedi" },
    0: { city: "Langeais", label: "dimanche" }
  };

  function nextMarketDay(from) {
    for (var i = 0; i <= 7; i++) {
      var d = (from + i) % 7;
      if (MARKETS[d]) return { day: d, offset: i };
    }
    return null;
  }

  var today = new Date().getDay();
  var heroText = document.getElementById("heroTodayText");
  var mobileBarText = document.getElementById("mobileBarText");

  if (MARKETS[today]) {
    var m = MARKETS[today];
    if (heroText) heroText.textContent = "Aujourd'hui : retrouvez-moi au marché de " + m.city + " !";
    if (mobileBarText) mobileBarText.textContent = "Aujourd'hui : " + m.city;
    var card = document.querySelector('.market-card[data-day="' + today + '"]');
    if (card) {
      card.classList.add("market-card--today");
      var badge = card.querySelector(".market-card__today");
      if (badge) badge.hidden = false;
    }
  } else {
    var next = nextMarketDay(today);
    if (next) {
      var nm = MARKETS[next.day];
      var when = next.offset === 1 ? "demain" : nm.label;
      if (heroText) heroText.textContent = "Prochain marché : " + when + " à " + nm.city;
      if (mobileBarText) mobileBarText.textContent = nm.label + " : " + nm.city;
    }
  }

  /* ---------- Navigation : état au scroll ---------- */
  var nav = document.getElementById("nav");
  var lastSolid = false;

  function onScrollNav() {
    var solid = window.scrollY > 40;
    if (solid !== lastSolid) {
      nav.classList.toggle("nav--solid", solid);
      lastSolid = solid;
    }
  }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- Menu mobile ---------- */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("mobileMenu");

  function closeMenu() {
    menu.classList.remove("open");
    menu.setAttribute("aria-hidden", "true");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Ouvrir le menu");
    document.body.classList.remove("menu-open");
  }

  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      menu.setAttribute("aria-hidden", String(!open));
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      document.body.classList.toggle("menu-open", open);
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) closeMenu();
    });
  }

  /* ---------- Révélations au scroll ---------- */
  var revealables = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -40px 0px" });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---------- Parallaxe douce du hero ---------- */
  var heroPhoto = document.querySelector(".hero__photo");
  if (heroPhoto && !prefersReducedMotion) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y < window.innerHeight * 1.2) {
          heroPhoto.style.transform = "translateY(" + y * 0.16 + "px) scale(" + (1 + y * 0.00008) + ")";
        }
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Barre mobile sticky ---------- */
  var mobileBar = document.getElementById("mobileBar");
  var hero = document.getElementById("accueil");
  var footer = document.getElementById("contact");

  if (mobileBar && hero && footer && "IntersectionObserver" in window) {
    var heroVisible = true;
    var footerVisible = false;

    function updateBar() {
      var show = !heroVisible && !footerVisible;
      mobileBar.classList.toggle("show", show);
      mobileBar.setAttribute("aria-hidden", String(!show));
    }

    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      updateBar();
    }, { threshold: 0.15 }).observe(hero);

    new IntersectionObserver(function (entries) {
      footerVisible = entries[0].isIntersecting;
      updateBar();
    }, { threshold: 0.05 }).observe(footer);
  }

  /* ---------- Année courante ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
