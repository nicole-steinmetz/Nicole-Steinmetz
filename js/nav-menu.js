/* FAQs menu in the header. css/nav-menu.css opens it on hover and
   keyboard focus. This adds: tap to expand in the phone panel, first
   tap opens on tablets, Escape closes, aria-expanded, and keeping the
   cards inside the screen. Load after nav.js. */
(function () {
  var item = document.querySelector(".nav__item--menu");
  if (!item) return;
  var nav = item.closest(".nav");
  var link = item.querySelector("a");
  var menu = item.querySelector(".nav__menu");
  var phone = window.matchMedia("(max-width: 640px)");
  var touch = false;

  /* On phones FAQs sits in the hamburger panel and only expands. */
  function inPanel() { return phone.matches && !!nav.querySelector(".nav__toggle"); }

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
  }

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
  });
  item.addEventListener("pointerleave", function (event) {
    if (event.pointerType === "touch" || inPanel()) return;
    item.classList.remove("is-dismissed");
    if (!item.contains(document.activeElement)) setOpen(false);
  });

  item.addEventListener("focusin", function () { if (!inPanel()) setExpanded(true); });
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
    /* Tablets: first tap opens the cards, second goes to /faqs/. */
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
})();
