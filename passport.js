// The park passport: five stamps, one for each park, kept in the visitor's own browser.
(() => {
  const book = document.querySelector(".passport");
  const toast = document.querySelector(".stamped");
  const note = book.querySelector(".passport-note");
  const slots = [...book.querySelectorAll("[data-park]")];
  const key = "park-passport";
  let earned = [];
  let hush = 0;

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) earned = slots.map((slot) => slot.dataset.park).filter((park) => saved.includes(park));
  } catch {
    // Private windows can refuse storage. The passport still works until the page closes.
  }

  const draw = () => {
    slots.forEach((slot) => slot.classList.toggle("got", earned.includes(slot.dataset.park)));
    note.textContent =
      earned.length === slots.length
        ? "You found all five. It took my wife and me a year."
        : `There are five stamps along the trail, and you have ${earned.length || "none"} so far.`;
  };

  const stamp = (park) => {
    if (earned.includes(park)) return;
    earned.push(park);
    try {
      localStorage.setItem(key, JSON.stringify(earned));
    } catch {
      // Nothing to do: see above.
    }
    draw();
    const name = slots.find((slot) => slot.dataset.park === park).querySelector("b").textContent;
    toast.textContent =
      earned.length === slots.length
        ? `${name} stamped. Your passport is full.`
        : `${name} stamped in your park passport. ${earned.length} of ${slots.length}.`;
    toast.classList.add("on");
    clearTimeout(hush);
    hush = setTimeout(() => toast.classList.remove("on"), 4500);
  };

  document.querySelectorAll(".find").forEach((find) => {
    find.hidden = false;
    find.addEventListener("click", () => {
      find.classList.remove("found");
      void find.offsetWidth; // let it play again
      find.classList.add("found");
      stamp(find.dataset.stamp);
    });
  });

  document.addEventListener("trained", () => stamp("joshua-tree"));

  // Leaving the trailhead earns the first stamp
  new IntersectionObserver(
    (entries, watcher) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      watcher.disconnect();
      stamp("sequoia");
    },
    { rootMargin: "0px 0px -55% 0px" },
  ).observe(document.getElementById("lesson"));

  book.hidden = false;
  draw();
})();
