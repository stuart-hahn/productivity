// Two hikers walk along the bottom of the screen as the page scrolls,
// then sit down at the campfire. Skipped for anyone who has motion turned off.
(() => {
  const hike = document.querySelector(".hike");
  const camp = document.querySelector(".camp");
  const hero = document.querySelector(".hero");
  if (!hike || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const party = hike.querySelector(".party");
  const bubble = hike.querySelector(".bubble");
  const walked = hike.querySelector(".walked");
  const stops = [...hike.querySelectorAll("a")];
  const sections = stops.map((stop) => document.querySelector(stop.getAttribute("href")));
  const lines = {
    lesson: "Now I want a sandwich.",
    work: "I can't see the other side.",
    speak: "Snack break?",
    fernhollow: "Is that fern getting bigger?",
    writing: "You read. I'll hold the map.",
    experience: "Wait, he was on Twitch?",
    parks: "Hey, we've been there!",
    contact: "I smell a campfire.",
  };
  const taps = [
    "How much farther?",
    "My feet hurt.",
    "Did you pack the sandwiches?",
    "You said this was the easy trail.",
    "I think we passed that tree already.",
    "One more hill. You said that last hill.",
  ];
  let turned = false;
  const said = new Set();

  const first = 4; // where the hikers start, in percent of the screen
  const spots = stops.map((_, i) => 12 + (i * 80) / (stops.length - 1));
  stops.forEach((stop, i) => (stop.style.left = spots[i] + "%"));

  let marks = [];
  let heroEnd = 0;
  let pageEnd = 0;
  let at = first;
  let goal = first;
  let current = -1;
  let frame = 0;
  let hush = 0;
  let arriving = 0;

  const measure = () => {
    const top = (el) => el.getBoundingClientRect().top + scrollY;
    heroEnd = hero.getBoundingClientRect().bottom + scrollY;
    pageEnd = document.documentElement.scrollHeight;
    marks = sections.map(top);
    update();
  };

  const say = (text) => {
    bubble.textContent = text;
    bubble.classList.add("on");
    clearTimeout(hush);
    hush = setTimeout(() => bubble.classList.remove("on"), 3200);
  };

  const update = () => {
    const eye = scrollY + innerHeight * 0.45;
    const from = heroEnd - innerHeight * 0.55;
    const next = marks.findIndex((mark) => mark > eye);
    const last = next < 0 ? marks.length - 1 : next - 1;

    if (next < 0) goal = spots[last];
    else {
      const a = last < 0 ? from : marks[last];
      const x = last < 0 ? first : spots[last];
      const part = Math.min(1, Math.max(0, (eye - a) / (marks[next] - a)));
      goal = x + (spots[next] - x) * part;
    }

    const home = pageEnd - scrollY - innerHeight < 140;
    const out = heroEnd - scrollY < innerHeight * 0.2;
    camp.classList.toggle("arrived", home);
    hike.classList.toggle("on", out && !home);

    // Once per visit, somebody notices they're walking the wrong way
    if (!turned && out && !home && last >= 0 && last < current) {
      turned = true;
      say("Did we drop something?");
    }

    if (last !== current) {
      current = last;
      stops.forEach((stop, i) => {
        stop.classList.toggle("passed", i <= last);
        if (i === last) stop.setAttribute("aria-current", "true");
        else stop.removeAttribute("aria-current");
      });
      const id = sections[last]?.id;
      if (out && !home && lines[id] && !said.has(id)) {
        // Wait a moment, so nobody speaks up for a place the page only jumped past
        clearTimeout(arriving);
        arriving = setTimeout(() => {
          if (current !== last || !hike.classList.contains("on") || said.has(id)) return;
          said.add(id);
          say(lines[id]);
        }, 400);
      }
    }
    if (!frame) frame = requestAnimationFrame(step);
  };

  const step = () => {
    const gap = goal - at;
    const moving = Math.abs(gap) > 0.05;
    at = moving ? at + gap * 0.09 : goal;
    party.style.left = at + "%";
    party.classList.toggle("walking", moving);
    if (moving) party.classList.toggle("back", gap < 0);
    bubble.classList.toggle("flip", at > 55);
    walked.style.transform = `scaleX(${at / 100})`;
    frame = moving ? requestAnimationFrame(step) : 0;
  };

  party.addEventListener("click", () => {
    taps.push(taps.shift());
    say(taps.at(-1));
    party.classList.remove("hop");
    void party.offsetWidth;
    party.classList.add("hop");
  });

  document.addEventListener("trained", () => say("Save us a bite!"));

  hike.hidden = false;
  camp.classList.add("waiting");
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", measure);
  new ResizeObserver(measure).observe(document.body);
  measure();
})();
