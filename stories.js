// Stops on the opening trail that have a story open it in a card.
// To add one, write an <article id="story-name"> in the dialog
// and put data-story="name" on its stop.
(() => {
  const card = document.querySelector(".story");
  if (!card || !card.showModal) return;
  const stops = [...document.querySelectorAll(".stop[data-story]")];
  const tales = stops.map((stop) => document.getElementById("story-" + stop.dataset.story));
  const next = card.querySelector(".story-next");
  let at = 0;

  const show = (i) => {
    at = i;
    tales.forEach((tale, n) => (tale.hidden = n !== i));
    next.hidden = i === stops.length - 1;
    if (!next.hidden) next.textContent = "Next stop, " + stops[i + 1].querySelector(".year").textContent;
    if (!card.open) card.showModal();
    card.scrollTop = 0;
    tales[i].querySelector("h2").focus({ preventScroll: true });
  };

  stops.forEach((stop, i) => {
    const words = [...stop.querySelector("text").childNodes].map((n) => n.textContent.trim());
    stop.setAttribute("role", "button");
    stop.setAttribute("tabindex", "0");
    stop.setAttribute("aria-haspopup", "dialog");
    stop.setAttribute("aria-label", "Read the story: " + words.filter(Boolean).join(" "));
    stop.addEventListener("click", () => show(i));
    stop.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      show(i);
    });
  });

  next.addEventListener("click", () => show(at + 1));
  card.querySelector(".story-close").addEventListener("click", () => card.close());
  card.addEventListener("click", (e) => e.target === card && card.close());
  card.addEventListener("close", () => stops[at].focus({ preventScroll: true }));
  document.querySelector(".scene").classList.add("ready");
})();
