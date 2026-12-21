"use strict";

function initFashionTimeline() {
  // Shared header and mobile navigation are controlled by main.js.

  // Select the dynasty sections and their navigation links.
  const chapters = [...document.querySelectorAll(".chapter")];
  const chapterLinks = document.querySelectorAll(".chapter-index a");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeChapter;

  function updateParallax() {
    if (!activeChapter) return;
    // Move the active chapter's first illustration within its frame on scroll.
    const artwork = activeChapter.querySelector(".artwork");
    // Measure the frame relative to the viewport and limit the vertical shift to 40px either way.
    if (!artwork) return;
    const frameTop = artwork.parentElement.getBoundingClientRect().top;
    const offset = Math.max(-40, Math.min(40, (160 - frameTop) * 0.19));
    // Change the CSS transform with translateY. The first chapter uses only 10% of the shift.
    artwork.style.transform = motion.matches
      ? ""
      : "translateY(" + (activeChapter === chapters[0] ? offset * 0.1 : offset) + "px)";
  }

  function showChapter(focusHeading) {
    if (!chapters.length) return;
    activeChapter = chapters.find((chapter) => "#" + chapter.id === location.hash) || chapters[0];
    for (const chapter of chapters) {
      chapter.hidden = chapter !== activeChapter;
    }
    for (const link of chapterLinks) {
      if (link.hash === "#" + activeChapter.id) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    }
    const heading = activeChapter.querySelector("h1");
    const nav = document.querySelector(".chapter-index");
    const selectedLink = nav?.querySelector('[aria-current="page"]');
    revealDynastyItem(nav, selectedLink);
    if (focusHeading) {
      // Pointer navigation needs scrolling, not an automatic focus ring on the heading.
      if (document.documentElement.dataset.cfcInput === "keyboard") {
        heading.focus({ preventScroll: true });
      }
      document.querySelector("main").scrollIntoView({ block: "start" });
    }
    updateParallax();
  }

  // Recalculate the active illustration position on scroll and resize.
  window.addEventListener("scroll", updateParallax, { passive: true });
  window.addEventListener("resize", () => {
    updateParallax();
    const nav = document.querySelector(".chapter-index");
    revealDynastyItem(nav, nav?.querySelector('[aria-current="page"]'));
  });
  window.addEventListener("hashchange", () =>
    showChapter(chapters.some((c) => "#" + c.id === location.hash)),
  );
  motion.addListener(updateParallax);
  if (chapters.length) showChapter(false);

  // Select the hero, its image layers in HTML order, the title and the Explore link.
  const hero = document.querySelector(".hero"),
    layers = hero?.querySelectorAll("img"),
    title = hero?.querySelector(".title"),
    cue = hero?.querySelector("a");

  // Select the SVG insect and its wings for the separate flight animation.
  // Select the orchid by filename so removing another image won't break its sway.
  const orchid = hero?.querySelector('img[src*="timeline-orchid"]');
  if (orchid) orchid.style.transformOrigin = "97.7% 100%";
  const fly = document.getElementById("fly"),
    wings = document.getElementById("wings");
  let flight = 0,
    away = false,
    last = 0,
    p = 0,
    frame = 0;
  // Keep the landscape background and scroll

  const roll = document.querySelector(".roll");

  if (!hero || !layers.length) return;

  if (layers[1]) {
    document.body.style.setProperty("--hills", "url(" + layers[1].src + ")");
  }
  function draw() {
    // Convert the distance scrolled past the hero top into progress from 0 to 1.
    // Keep the hero still when the visitor prefers reduced motion.
    p = motion.matches
      ? 0
      : Math.min(1, Math.max(0, (scrollY - hero.offsetTop) / Math.max(1, hero.offsetHeight)));
    // Ease the mist out between 21% and 55% progress. Change left and opacity to reveal the scroll rod.
    const progress = Math.max(0, Math.min(1, (p - 0.21) / 0.34));
    const reveal = motion.matches
      ? scrollY > 12
        ? 1
        : 0
      : progress * progress * (3 - 2 * progress);
    const rod = roll?.querySelector(".rod");
    if (rod) rod.style.opacity = reveal;
    if (scrollY > 12) away = true;
    if (p === 1) flight = 1;
    if (scrollY < 4 || motion.matches) away = false;
    // Use translate3d to change each image’s CSS transform as the page scrolls.
    // At full progress, the sky shifts down 28% and the ridges 14% relative to the hero.
    // The pavilion stays in place within the hero, creating depth. Mist also drifts right.
    [28, 14, 0, 0, 0, 1].forEach(
      (v, i) =>
        layers[i] &&
        layers[i] !== orchid &&
        (layers[i].style.transform =
          "translate3d(" + (i === 5 ? p * 24 : 0) + "%," + v * p + "%,0)"),
    );
    // Move the title up and fade the Explore link faster than the title.
    if (title) {
      title.style.transform = "translateY(" + -80 * p + "%)";
      title.style.opacity = Math.max(0, 1 - p * 3);
    }
    if (cue) cue.style.opacity = Math.max(0, 1 - p * 7);
    cancelAnimationFrame(frame);
    animate(performance.now());
  }
  // Use elapsed time and requestAnimationFrame for the orchid sway and wing motion.
  function animate(now) {
    let dt = Math.max(0, (now - last) / 1000);
    last = now;
    let t = motion.matches ? 0 : now / 1000;
    flight = motion.matches ? 0 : Math.max(0, Math.min(1, flight + (away ? dt / 2.1 : -dt / 2.45)));
    const f = flight,
      u = f * f * (3 - 2 * f),
      sway = 0.014 * Math.sin(t * 1.46);
    // Rotate the orchid around its base in sync with the resting insect.
    if (orchid) orchid.style.transform = "rotate(" + sway + "rad)";
    let x = 1740 + 185 * sway - 1820 * u,
      y = 895 - 136 * sway - 380 * Math.sin(f * 1.57) - 270 * u + 60 * Math.sin(4 * Math.PI * u);
    fly?.setAttribute(
      "transform",
      "translate(" +
        x +
        " " +
        y +
        ") rotate(" +
        -14 * Math.sin(f * 8) +
        ") scale(" +
        (!away && f > 0.055 ? -1 : 1) +
        " 1)",
    );
    let flutter =
      f > 0
        ? 0.7 + 0.52 * Math.sin(60 * t)
        : 0.94 +
          0.06 * Math.sin(t * 4) +
          0.46 * Math.pow(Math.max(0, Math.sin(t * 3)), 4) * Math.sin(t * 35);
    wings?.setAttribute("transform", "scale(1 " + flutter + ")");
    if (!motion.matches && p < 1) frame = requestAnimationFrame(animate);
  }
  // Draw once, then use a passive scroll listener to update the layers as the user scrolls.
  // Recalculate on resize and when the reduced-motion preference changes.
  draw();
  addEventListener("scroll", draw, { passive: true });
  addEventListener("resize", draw);
  motion.addListener(draw);
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initFashionTimeline, {
    once: true,
  });
} else {
  initFashionTimeline();
}
