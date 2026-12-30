// "Back to the trailhead" at the bottom of the page. A hiker walks up the side of the
// screen while the page scrolls back to the top. With motion turned off, it just jumps.
// Without JavaScript it's an ordinary link to #top.
(() => {
  const link = document.querySelector(".uphill");
  const top = document.getElementById("top");
  const climber = document.querySelector(".climber");
  if (!link || !top) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const stops = ["wheel", "touchstart", "keydown", "mousedown"];
  let frame = 0;
  let rest = 0;

  const arrive = () => top.focus({ preventScroll: true });

  // Somebody grabbed the page partway up, so let them have it
  const interrupt = () => {
    if (!frame) return;
    cancelAnimationFrame(frame);
    frame = 0;
    done(false);
  };

  const done = (made) => {
    stops.forEach((type) => removeEventListener(type, interrupt));
    climber.classList.remove("walking");
    if (made) {
      climber.classList.add("hop");
      arrive();
    }
    clearTimeout(rest);
    rest = setTimeout(() => climber.classList.add("gone"), made ? 600 : 0);
  };

  climber?.addEventListener("transitionend", () => {
    if (climber.classList.contains("gone")) climber.hidden = true;
  });

  link.addEventListener("click", (e) => {
    e.preventDefault();
    if (still.matches || !climber || scrollY < 1) {
      scrollTo({ top: 0, behavior: "instant" });
      arrive();
      return;
    }
    if (frame) return;

    const from = scrollY;
    const time = Math.min(2600, Math.max(1000, from / 3));
    const start = performance.now();
    clearTimeout(rest);
    climber.hidden = false;
    climber.classList.remove("gone", "hop");
    climber.classList.add("walking");
    climber.style.setProperty("--up", 0);
    stops.forEach((type) => addEventListener(type, interrupt, { passive: true }));

    const step = (now) => {
      const t = Math.min(1, (now - start) / time);
      const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      scrollTo({ top: from * (1 - eased), behavior: "instant" });
      climber.style.setProperty("--up", eased);
      if (t < 1) frame = requestAnimationFrame(step);
      else {
        frame = 0;
        done(true);
      }
    };
    frame = requestAnimationFrame(step);
  });
})();
