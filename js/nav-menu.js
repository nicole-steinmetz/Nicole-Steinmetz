/* Header menus. css/nav-menu.css opens them on hover and keyboard
   focus. This adds: tap to expand in the phone panel, first tap
   opens on tablets, Escape closes, aria-expanded, and keeping the
   cards inside the screen. Load after nav.js. */
(function () {
  var items = document.querySelectorAll(".nav__item--menu");
  if (!items.length) return;
  var nav = items[0].closest(".nav");
  var phone = window.matchMedia("(max-width: 640px)");

  /* On phones the pills sit in the hamburger panel and only expand. */
  function inPanel() { return phone.matches && !!nav.querySelector(".nav__toggle"); }

  function closeOthers(except) {
    items.forEach(function (item) {
      if (item !== except && item._navMenuClose) item._navMenuClose();
    });
  }

  items.forEach(function (item) {
    var link = item.querySelector("a");
    var menu = item.querySelector(".nav__menu");
    var touch = false;

    function place() {
      menu.style.removeProperty("--nav-menu-shift");
      if (inPanel()) return;
      var gap = 16;
      var over = item.getBoundingClientRect().left + menu.offsetWidth + gap - document.documentElement.clientWidth;
      if (over > 0) menu.style.setProperty("--nav-menu-shift", -over + "px");
    }

    function setExpanded(open) {
      if (open) place();
      link.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function setOpen(open) {
      item.classList.remove("is-dismissed");
      item.classList.toggle("is-open", open);
      setExpanded(open);
      if (open) closeOthers(item);
    }

    item._navMenuClose = function () { setOpen(false); };

    function setMode() {
      if (inPanel()) link.setAttribute("role", "button");
      else link.removeAttribute("role");
      setOpen(false);
      place();
    }

    link.setAttribute("aria-controls", menu.id);
    setMode();
    phone.addEventListener("change", setMode);
    /* A closed menu still takes up width, so keep it inside the screen too. */
    window.addEventListener("resize", place);

    item.addEventListener("pointerenter", function (event) {
      if (event.pointerType === "touch" || inPanel()) return;
      item.classList.remove("is-dismissed");
      setExpanded(true);
      closeOthers(item);
    });
    item.addEventListener("pointerleave", function (event) {
      if (event.pointerType === "touch" || inPanel()) return;
      item.classList.remove("is-dismissed");
      if (!item.contains(document.activeElement)) setOpen(false);
    });

    item.addEventListener("focusin", function () {
      if (inPanel()) return;
      setExpanded(true);
      closeOthers(item);
    });
    item.addEventListener("focusout", function (event) {
      if (inPanel() || item.contains(event.relatedTarget)) return;
      setOpen(false);
    });

    link.addEventListener("pointerdown", function (event) { touch = event.pointerType === "touch"; });
    link.addEventListener("keydown", function (event) {
      touch = false;
      if (event.key === " " && inPanel()) {
        event.preventDefault();
        link.click();
      }
    });
    link.addEventListener("click", function (event) {
      if (inPanel()) {
        event.preventDefault();
        setOpen(!item.classList.contains("is-open"));
        return;
      }
      /* Tablets: first tap opens the cards, second follows the pill link. */
      if (!touch || item.classList.contains("is-open")) return;
      event.preventDefault();
      setOpen(true);
    });
    document.addEventListener("click", function (event) {
      if (!item.contains(event.target)) setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || link.getAttribute("aria-expanded") !== "true") return;
      if (menu.contains(document.activeElement)) link.focus();
      setOpen(false);
      item.classList.add("is-dismissed");
    });
  });
})();
