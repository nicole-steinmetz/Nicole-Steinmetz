/* Hero video — plays once over the still. Reduced motion keeps
   the still and unloads the file. Autoplay can fail silently;
   the still stays visible underneath. When the clip ends the
   video fades out and the still comes back. The handoff below
   brings the eyebrow up when the clip ends. */
(function () {
  var video = document.querySelector(".hero__video");
  if (!video) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    video.pause();
    video.removeAttribute("autoplay");
    while (video.firstChild) video.removeChild(video.firstChild);
    video.removeAttribute("src");
    video.load();
    return;
  }

  video.muted = true;
  video.setAttribute("playsinline", "");
  video.loop = false;
  video.removeAttribute("loop");

  var sound = document.querySelector(".hero__sound");
  var soundLabel = sound && sound.querySelector(".hero__sound-label");

  function syncSound() {
    if (!sound) return;
    var on = !video.muted;
    sound.classList.toggle("is-on", on);
    sound.setAttribute("aria-pressed", on ? "true" : "false");
    if (soundLabel) soundLabel.textContent = on ? "Sound on" : "Sound off";
  }

  function ready() {
    video.classList.add("is-ready");
    if (sound && !video.ended) sound.hidden = false;
  }
  video.addEventListener("playing", ready, { once: true });
  if (video.readyState >= 3) ready();

  var play = function () {
    if (video.ended) return;
    var p = video.play();
    if (p && p.catch) {
      p.catch(function () {
        if (video.muted) return;
        video.muted = true;
        syncSound();
        video.play().catch(function () {});
      });
    }
  };
  play();

  function showStill() {
    video.classList.remove("is-ready");
    if (sound) sound.hidden = true;
  }
  video.addEventListener("ended", showStill);
  if (video.ended) showStill();

  if (sound) {
    sound.addEventListener("click", function () {
      video.muted = !video.muted;
      if (!video.muted) video.volume = 1;
      syncSound();
      play();
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) video.pause();
    else play();
  });
})();

/* Banner clips don't loop cleanly. Play each one once, and if
   the reader is still on it when it finishes, glide to the
   eyebrow above the main heading so that line stays visible.
   A scroll, wheel or keypress before then leaves the page
   where they put it. */
(function () {
  var videos = document.querySelectorAll(
    ".hero__video, .pricing-hero__video, .faq-hero__video"
  );
  if (!videos.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var handedOff = false;
  var origin = window.scrollY;
  /* A restored scroll position means they already left the banner. */
  if (origin > 32) handedOff = true;

  function takeOver() { handedOff = true; }

  window.addEventListener("wheel", function (e) {
    if (e.deltaY || e.deltaX) takeOver();
  }, { passive: true });
  window.addEventListener("touchmove", takeOver, { passive: true });
  window.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" ||
        e.key === "PageDown" || e.key === "PageUp" ||
        e.key === "Home" || e.key === "End" || e.key === " ") takeOver();
  });
  window.addEventListener("scroll", function () {
    if (Math.abs(window.scrollY - origin) > 32) takeOver();
  }, { passive: true });

  function headingAfter(video) {
    var nodes = document.querySelectorAll(
      ".hero__title, .pricing-intro__title, .faq-hero__title"
    );
    for (var i = 0; i < nodes.length; i++) {
      if (video.compareDocumentPosition(nodes[i]) & Node.DOCUMENT_POSITION_FOLLOWING) {
        return nodes[i];
      }
    }
    return null;
  }

  /* Prefer the eyebrow that sits above the heading, so the
     jump does not scroll that line off the top of the screen. */
  function landAfter(video) {
    var heading = headingAfter(video);
    if (!heading) return null;
    var prev = heading.previousElementSibling;
    if (prev && prev.classList.contains("eyebrow")) return prev;
    return heading;
  }

  function handoff(video) {
    if (handedOff || video.dataset.handed === "1") return;
    video.dataset.handed = "1";
    if (!video.duration || video.currentTime < 0.5) return;
    var target = landAfter(video);
    if (!target) return;
    var gap = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--s-5")
    ) || 24;
    var top = target.getBoundingClientRect().top;
    /* Stop above the eyebrow. Scrolling far enough to clear
       the video would push that line off the top of the screen. */
    var delta = top - gap;
    if (delta <= 1) return;
    window.scrollTo({
      top: Math.max(0, window.scrollY + delta),
      behavior: "smooth"
    });
  }

  Array.prototype.forEach.call(videos, function (video) {
    video.loop = false;
    video.removeAttribute("loop");
    video.addEventListener("ended", function () {
      if (!document.hidden) {
        handoff(video);
        return;
      }
      document.addEventListener("visibilitychange", function onVis() {
        if (document.hidden) return;
        document.removeEventListener("visibilitychange", onVis);
        handoff(video);
      });
    });
    if (video.ended) handoff(video);
  });
})();

/* Footer video — muted loop over the still. */
(function () {
  var video = document.querySelector(".site-footer__video");
  if (!video) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    video.pause();
    video.removeAttribute("autoplay");
    while (video.firstChild) video.removeChild(video.firstChild);
    video.removeAttribute("src");
    video.load();
    return;
  }

  video.muted = true;
  video.setAttribute("playsinline", "");

  function ready() {
    video.classList.add("is-ready");
  }
  video.addEventListener("playing", ready, { once: true });
  if (video.readyState >= 3) ready();

  var play = function () {
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  };
  play();

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) video.pause();
    else play();
  });
})();

/* Hero title — type the first line, then hand emphasis to the
   second. The full strings stay in the HTML so crawlers and
   no-JS still see them. Reduced motion skips to the end. */
(function () {
  var title = document.getElementById("hero-title");
  if (!title) return;
  var lead = title.querySelector(".hero__line--lead");
  var focus = title.querySelector(".hero__line--focus");
  if (!lead || !focus) return;

  var leadFull = lead.textContent;
  var focusFull = focus.textContent;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CHAR_MS = 110; /* matches --hero-type */

  function finish() {
    if (!lead.querySelector(".hero__char")) {
      lead.textContent = leadFull;
      focus.textContent = focusFull;
    }
    lead.classList.remove("is-current");
    focus.classList.add("is-current");
    title.classList.remove("is-typing");
    title.classList.add("is-focus", "is-typed");
  }

  function typeLine(el, full, then) {
    el.textContent = "";
    var i = 0;
    (function next() {
      var ch = document.createElement("span");
      ch.className = "hero__char is-in";
      ch.textContent = full.charAt(i);
      el.appendChild(ch);
      i += 1;
      if (i < full.length) window.setTimeout(next, CHAR_MS);
      else if (then) then();
    })();
  }

  /* Previous line sweeps through the same colours and lands grey. */
  function muteLine(el) {
    var step = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--hero-sweep-step")
    ) || 25;
    var chars = el.querySelectorAll(".hero__char");
    chars.forEach(function (ch, n) {
      ch.classList.remove("is-in");
      ch.style.animation = "none";
      void ch.offsetWidth;
      ch.style.animation = "hero-char-mute var(--hero-sweep) ease-out " + (n * step) + "ms forwards";
    });
  }

  if (reduce || !leadFull || !focusFull) {
    finish();
    return;
  }

  var started = false;
  function begin() {
    if (started) return;
    started = true;
    title.classList.add("is-typing");
    lead.textContent = "";
    focus.textContent = "";
    lead.classList.add("is-current");

    typeLine(lead, leadFull, function () {
      lead.classList.remove("is-current");
      muteLine(lead);
      focus.classList.add("is-current");
      title.classList.add("is-focus");
      typeLine(focus, focusFull, finish);
    });
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            io.unobserve(title);
            begin();
          }
        });
      },
      { threshold: 0.4 }
    );
    io.observe(title);
  } else {
    begin();
  }
})();
