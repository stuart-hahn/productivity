// Stops on the opening trail that have a story open it in a panel.
// To add one, write an <article id="story-name"> in the dialog, give its
// h2 the id "title-name", and put data-story="name" on its stop.
(() => {
  const card = document.querySelector(".story");
  if (!card || !card.showModal) return;
  const stops = [...document.querySelectorAll(".stop[data-story]")];
  const tales = stops.map((stop) => document.getElementById("story-" + stop.dataset.story));
  const years = stops.map((stop) => stop.querySelector(".year").textContent);
  const names = stops.map((stop) =>
    [...stop.querySelector("text").childNodes].map((n) => n.textContent.trim()).filter(Boolean).join(" ")
  );
  const count = card.querySelector(".story-count");
  const prev = card.querySelector(".story-prev");
  const next = card.querySelector(".story-next");
  const list = card.querySelector(".story-map ol");
  const pages = card.querySelector(".story-pages");
  let at = 0;

  // The little trail map along the top, one button per stop
  list.innerHTML = stops
    .map(
      (stop, i) =>
        `<li><button type="button" data-i="${i}">` +
        `<span class="dot" aria-hidden="true"></span>` +
        `<span aria-hidden="true">${years[i]}</span>` +
        `<span class="sr">${years[i]}, ${names[i].replace(/ \d{4}$/, "")}</span>` +
        `<span class="here" aria-hidden="true">You are here</span>` +
        `</button></li>`
    )
    .join("");
  const marks = [...list.querySelectorAll("button")];

  const show = (i) => {
    if (i < 0 || i >= stops.length) return;
    at = i;
    tales.forEach((tale, n) => {
      tale.hidden = n !== i;
      tale.classList.remove("enter");
    });
    if (card.open) {
      void tales[i].offsetWidth;
      tales[i].classList.add("enter");
    }
    marks.forEach((mark, n) => (n === i ? mark.setAttribute("aria-current", "step") : mark.removeAttribute("aria-current")));
    count.textContent = `Stop ${i + 1} of ${stops.length}`;
    prev.hidden = i === 0;
    next.hidden = i === stops.length - 1;
    if (!prev.hidden) prev.textContent = "Back to " + years[i - 1];
    if (!next.hidden) next.textContent = "Next stop, " + years[i + 1];
    const title = tales[i].querySelector("h2");
    card.setAttribute("aria-labelledby", title.id);
    if (!card.open) {
      card.showModal();
      // So the Back button on a phone closes the panel instead of leaving the page
      try {
        history.pushState({ story: true }, "");
      } catch {}
    }
    pages.scrollTop = 0;
    title.focus({ preventScroll: true });
  };

  stops.forEach((stop, i) => {
    stop.setAttribute("role", "button");
    stop.setAttribute("tabindex", "0");
    stop.setAttribute("aria-haspopup", "dialog");
    stop.setAttribute("aria-label", "Read the story: " + names[i]);
    stop.addEventListener("click", () => show(i));
    stop.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      show(i);
    });
  });

  list.addEventListener("click", (e) => {
    const mark = e.target.closest("button");
    if (mark) show(+mark.dataset.i);
  });
  prev.addEventListener("click", () => show(at - 1));
  next.addEventListener("click", () => show(at + 1));
  card.querySelector(".story-close").addEventListener("click", () => card.close());
  card.querySelector(".story-x").addEventListener("click", () => card.close());
  card.addEventListener("click", (e) => e.target === card && card.close());
  card.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight") show(at + 1);
    else if (e.key === "ArrowLeft") show(at - 1);
    else return;
    e.preventDefault();
  });

  // Back closes the panel. Closing it any other way takes back the extra history step.
  addEventListener("popstate", () => card.open && card.close());
  card.addEventListener("close", () => {
    if (history.state?.story) history.back();
    stops[at].focus({ preventScroll: true });
  });

  document.querySelector(".scene").classList.add("ready");
})();
