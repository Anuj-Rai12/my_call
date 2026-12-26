/* TrackMyBuddy — shared site interactions (vanilla JS, no dependencies)
   Used on the landing page and on every legal page. */
(function () {
  "use strict";

  var docEl = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     Sticky header state + mobile purchase bar visibility (landing only)
     --------------------------------------------------------------------- */
  var header = document.getElementById("site-header");
  var mobileCta = document.getElementById("mobile-cta");
  var hero = document.querySelector(".hero");
  var finalCta = document.querySelector(".final-cta");
  var scrollTicking = false;

  function updateOnScroll() {
    var y = window.pageYOffset || docEl.scrollTop || 0;

    if (header) {
      header.classList.toggle("is-scrolled", y > 8);
    }

    if (mobileCta && hero && finalCta) {
      var heroBottom = hero.getBoundingClientRect().bottom;
      var finalTop = finalCta.getBoundingClientRect().top;
      var finalInView = finalTop < window.innerHeight * 0.55;
      var show = window.innerWidth < 768 && heroBottom < 80 && !finalInView;
      var isVisible = mobileCta.classList.contains("is-visible");

      if (show !== isVisible) {
        mobileCta.classList.toggle("is-visible", show);
        mobileCta.setAttribute("aria-hidden", show ? "false" : "true");
        if (show) {
          mobileCta.removeAttribute("inert");
        } else {
          if (mobileCta.contains(document.activeElement)) {
            document.activeElement.blur();
          }
          mobileCta.setAttribute("inert", "");
        }
      }
    }

    scrollTicking = false;
  }

  function requestScrollUpdate() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateOnScroll);
    }
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  window.addEventListener("load", requestScrollUpdate);
  updateOnScroll();

  /* ---------------------------------------------------------------------
     Mobile navigation (landing + legal pages)
     --------------------------------------------------------------------- */
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("primary-nav");

  function setNav(open) {
    if (!navToggle || !nav) return;
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    body.classList.toggle("nav-open", open);
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var isOpen = nav.classList.contains("is-open");
      setNav(!isOpen);
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setNav(false);
      }
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (!nav.contains(event.target) && !navToggle.contains(event.target)) {
        setNav(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setNav(false);
        navToggle.focus();
      }
    });

    var desktopQuery = window.matchMedia("(min-width: 960px)");
    var handleDesktopChange = function (event) {
      if (event.matches) setNav(false);
    };

    if (typeof desktopQuery.addEventListener === "function") {
      desktopQuery.addEventListener("change", handleDesktopChange);
    } else if (typeof desktopQuery.addListener === "function") {
      desktopQuery.addListener(handleDesktopChange);
    }
  }

  /* ---------------------------------------------------------------------
     Checkout placeholder dialog (landing only)
     --------------------------------------------------------------------- */
  var dialog = document.getElementById("checkout-dialog");

  if (dialog && typeof dialog.showModal === "function") {
    var lastTrigger = null;

    document.querySelectorAll("[data-checkout]").forEach(function (trigger) {
      trigger.addEventListener("click", function (event) {
        event.preventDefault();
        lastTrigger = trigger;

        if (nav && nav.classList.contains("is-open")) {
          setNav(false);
        }

        dialog.showModal();
        body.classList.add("modal-open");
      });
    });

    dialog.querySelectorAll("[data-dialog-close]").forEach(function (button) {
      button.addEventListener("click", function () {
        dialog.close();
      });
    });

    dialog.addEventListener("click", function (event) {
      var rect = dialog.getBoundingClientRect();
      var clickedInside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (!clickedInside) {
        dialog.close();
      }
    });

    dialog.addEventListener("close", function () {
      body.classList.remove("modal-open");
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus({ preventScroll: true });
      }
    });
  }

  /* ---------------------------------------------------------------------
     Reveal-on-scroll (gracefully shows everything if unsupported)
     --------------------------------------------------------------------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  if (revealItems.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (item) {
        item.classList.add("is-visible");
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
      );

      revealItems.forEach(function (item) {
        revealObserver.observe(item);
      });

      /* Make sure anything already on screen at load is revealed immediately. */
      window.requestAnimationFrame(function () {
        revealItems.forEach(function (item) {
          var rect = item.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            item.classList.add("is-visible");
          }
        });
      });
    }
  }

  /* ---------------------------------------------------------------------
     Scrollspy — highlights the section currently in view in the header nav
     --------------------------------------------------------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-list a[href^="#"]'));
  var spySections = navLinks
    .map(function (link) {
      return document.getElementById(link.getAttribute("href").slice(1));
    })
    .filter(Boolean);

  if (spySections.length && "IntersectionObserver" in window) {
    var visibleSpy = {};

    var setActiveLink = function (id) {
      navLinks.forEach(function (link) {
        var active = id !== null && link.getAttribute("href") === "#" + id;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    var refreshSpy = function () {
      var activeId = null;
      for (var i = 0; i < spySections.length; i++) {
        if (visibleSpy[spySections[i].id]) {
          activeId = spySections[i].id;
          break;
        }
      }
      setActiveLink(activeId);
    };

    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visibleSpy[entry.target.id] = entry.isIntersecting;
        });
        refreshSpy();
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );

    spySections.forEach(function (section) {
      spyObserver.observe(section);
    });
  }

  /* ---------------------------------------------------------------------
     Scrollspy — legal pages table of contents (desktop + mobile)
     --------------------------------------------------------------------- */
  var tocLinks = Array.prototype.slice.call(
    document.querySelectorAll('.toc a[href^="#"], .toc-mobile-list a[href^="#"]')
  );

  if (tocLinks.length) {
    var tocIds = [];
    tocLinks.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      if (tocIds.indexOf(id) === -1) tocIds.push(id);
    });

    var tocTargets = tocIds
      .map(function (id) {
        return document.getElementById(id);
      })
      .filter(Boolean);

    if (tocTargets.length && "IntersectionObserver" in window) {
      var visibleTocIds = {};

      var refreshTocActive = function () {
        var activeId = null;
        for (var i = 0; i < tocIds.length; i++) {
          if (visibleTocIds[tocIds[i]]) {
            activeId = tocIds[i];
            break;
          }
        }
        if (!activeId) return;

        tocLinks.forEach(function (link) {
          var isActive = link.getAttribute("href") === "#" + activeId;
          link.classList.toggle("is-active", isActive);
          if (isActive) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      };

      var tocObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              visibleTocIds[entry.target.id] = true;
            } else {
              delete visibleTocIds[entry.target.id];
            }
          });
          refreshTocActive();
        },
        { rootMargin: "-18% 0px -68% 0px", threshold: 0 }
      );

      tocTargets.forEach(function (target) {
        tocObserver.observe(target);
      });
    }

    /* Collapse the mobile TOC after a section is chosen. */
    document.querySelectorAll(".toc-mobile-list a").forEach(function (link) {
      link.addEventListener("click", function () {
        var details = link.closest("details");
        if (details) details.open = false;
      });
    });
  }
})();
