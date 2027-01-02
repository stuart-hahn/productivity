// The night hike. In dark mode the scenery goes dark (home.css), the pointer
// carries a flashlight, and a few animals come out in the trees. The animals
// are only drawn for dark mode, so nobody else downloads anything.
(() => {
  // dark.css is on when the page is dark, whether the device or the switch at the top chose it
  const sheet = document.getElementById("dark-css");
  const isDark = () => Boolean(sheet) && matchMedia(sheet.media).matches;
  const shades = [...document.querySelectorAll(".shade")];
  if (!shades.length) return;

  // Each animal is drawn on a transparent picture the same size as its scene,
  // so it lines up with the scene however the page crops it. The bodies go
  // under the shade and only show in the flashlight. The eyes go above it,
  // so there's always a pair of them glinting somewhere.
  const animals = {
    // An owl in the pines, and a raccoon in the hollow of the sequoia
    hero: {
      size: [1440, 900],
      spots: [
        {
          at: "translate(1306 590)",
          body: `<path d="M-15-14L-12-27L-5-17Q0-19 5-17L12-27L15-14Q20 0 15 15Q0 24-15 15Q-20 0-15-14z" fill="#6d5a48"/><ellipse cy="6" rx="9" ry="10" fill="#a58b6c"/><circle cx="-6" cy="-9" r="6" fill="#efe4c8"/><circle cx="6" cy="-9" r="6" fill="#efe4c8"/><circle cx="-6" cy="-9" r="3" fill="#1b1410"/><circle cx="6" cy="-9" r="3" fill="#1b1410"/><path d="M-2.5-4L0 1L2.5-4z" fill="#e0a13a"/><path d="M-7 20h5M2 20h5" stroke="#e0a13a" stroke-width="3" stroke-linecap="round"/>`,
          eyes: [[-6, -9, 3]],
        },
        {
          at: "translate(1422 738)",
          body: `<path d="M-17-6L-15-21L-6-13Q0-15 6-13L15-21L17-6Q19 8 0 17Q-19 8-17-6z" fill="#8e8f93"/><path d="M-14-17L-8-12L-13-9zM14-17L8-12L13-9z" fill="#4a4a50"/><path d="M-16-4Q-8-11 0-5Q8-11 16-4Q10 4 0 0Q-10 4-16-4z" fill="#26262b"/><path d="M-7 5Q0 15 7 5Q0 9-7 5z" fill="#e8e6df"/><circle cy="8" r="2.2" fill="#151515"/>`,
          eyes: [[-6, -4, 2.6]],
        },
      ],
    },
    // A kit fox beside the big Joshua tree
    lesson: {
      size: [1440, 460],
      spots: [
        {
          at: "translate(748 378)",
          body: `<path d="M10 14Q34 18 37 1Q31 12 14 8z" fill="#c29a62"/><path d="M34 3Q37 0 37 1Q36 6 33 8z" fill="#f1e2c4"/><path d="M-8 20Q-12 0-4-8H8Q14 4 12 20z" fill="#d9b27a"/><path d="M-3 20Q-4 6 2-2Q6 6 5 20z" fill="#f1e2c4"/><path d="M-12-14Q0-3 12-14L10-21Q0-27-10-21z" fill="#d9b27a"/><path d="M-9-20L-15-40L-2-24zM9-20L15-40L2-24z" fill="#d9b27a"/><path d="M-8-23L-12-35L-4-25zM8-23L12-35L4-25z" fill="#8a5c3c"/><path d="M-5-12L0-6L5-12z" fill="#f1e2c4"/><circle cy="-7" r="1.6" fill="#1b1410"/>`,
          eyes: [[-5, -16, 2]],
        },
      ],
    },
    // A squirrel in the pines below the bridge
    gorge: {
      size: [2000, 1150],
      spots: [
        {
          at: "translate(1000 900) scale(2.4)",
          body: `<path d="M6 12Q28 10 26-8Q24-27 10-26Q20-15 13-4Q9 3 3 5z" fill="#7d6d5a"/><path d="M13-21Q21-19 20-8" fill="none" stroke="#a39480" stroke-width="2" stroke-linecap="round"/><ellipse cy="6" rx="9" ry="11" fill="#948470"/><ellipse cy="8" rx="5" ry="7" fill="#ddd2bd"/><path d="M-6-14L-6-21L-2-15zM6-14L6-21L2-15z" fill="#948470"/><circle cy="-9" r="7.5" fill="#948470"/><circle cx="-3" cy="-10" r="2.2" fill="#111"/><circle cx="3" cy="-10" r="2.2" fill="#111"/><circle cy="-6.5" r="1.2" fill="#3a2a22"/><path d="M-4 1Q0 4 4 1" fill="none" stroke="#7d6d5a" stroke-width="2" stroke-linecap="round"/>`,
          eyes: [[-3, -10, 1.3]],
        },
      ],
    },
    // A deer at the edge of the woods in Shenandoah
    overlook: {
      size: [2000, 1167],
      spots: [
        {
          at: "translate(352 902) scale(2.4)",
          body: `<path d="M-6 8Q-9 24-4 32H6Q9 20 5 8z" fill="#7a4f33"/><path d="M-6-7Q-17-21-16-11Q-14-5-5-4zM6-7Q17-21 16-11Q14-5 5-4z" fill="#8a5c3c"/><path d="M-5-8Q-12-16-12-11Q-11-7-6-6zM5-8Q12-16 12-11Q11-7 6-6z" fill="#d9b89a"/><path d="M-7-6Q0-11 7-6L4 10Q0 15-4 10z" fill="#8a5c3c"/><path d="M-5 7Q0 12 5 7L4 11Q0 15-4 11z" fill="#e8dcc8"/><ellipse cy="11" rx="2.8" ry="1.9" fill="#2a1a12"/>`,
          eyes: [[-3.4, -1, 1.4]],
        },
      ],
    },
  };

  const picture = ([w, h], inner) =>
    "data:image/svg+xml," +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`);

  // Both eyes from one [x, y, size]: the second is the mirror image of the first
  const glints = (spot) =>
    spot.eyes
      .flatMap(([x, y, r]) => [x, -x].map((ex) => `<circle cx="${ex}" cy="${y}" r="${r * 2.6}" fill="#f6e27a" opacity=".22"/><circle cx="${ex}" cy="${y}" r="${r}" fill="#fbf1a8"/>`))
      .join("");

  const addAnimals = () => {
    shades.forEach((shade) => {
      const box = shade.closest(".hero, .lesson, .gorge, .overlook");
      const kind = ["hero", "lesson", "gorge", "overlook"].find((name) => box?.classList.contains(name));
      const scene = animals[kind];
      if (!scene || shade.previousElementSibling?.classList.contains("critters")) return;
      const img = (className, inner) => {
        const el = new Image();
        el.className = className;
        el.alt = "";
        el.decoding = "async";
        el.setAttribute("aria-hidden", "true");
        el.src = picture(scene.size, inner);
        return el;
      };
      shade.before(img("critters", scene.spots.map((spot) => `<g transform="${spot.at}">${spot.body}</g>`).join("")));
      shade.after(img("eyes", scene.spots.map((spot) => `<g transform="${spot.at}">${glints(spot)}</g>`).join("")));
    });
  };

  // The flashlight. It follows a mouse or pen, moves to wherever a finger
  // taps, and goes to whatever the keyboard focuses inside a scene.
  let pointer = null;
  let queued = false;

  const shine = () => {
    queued = false;
    shades.forEach((shade) => {
      const box = shade.getBoundingClientRect();
      const inside =
        pointer && pointer.x >= box.left && pointer.x <= box.right && pointer.y >= box.top && pointer.y <= box.bottom;
      shade.classList.toggle("lit", Boolean(inside));
      if (inside) {
        shade.style.setProperty("--x", `${pointer.x - box.left}px`);
        shade.style.setProperty("--y", `${pointer.y - box.top}px`);
      }
    });
  };

  const aim = (x, y) => {
    pointer = x === undefined ? null : { x, y };
    if (!isDark() || queued) return;
    queued = true;
    requestAnimationFrame(shine);
  };

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch") aim(event.clientX, event.clientY);
  });
  document.addEventListener("pointerdown", (event) => aim(event.clientX, event.clientY));
  document.documentElement.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "touch") aim();
  });
  addEventListener("scroll", () => pointer && aim(pointer.x, pointer.y), { passive: true });

  document.addEventListener("focusin", (event) => {
    const spot = event.target.getBoundingClientRect();
    if (shades.some((shade) => shade.parentElement.contains(event.target)))
      aim(spot.left + spot.width / 2, spot.top + spot.height / 2);
  });

  // Dark mode can start while the page is open, so watch for it
  const night = () => {
    if (isDark()) addAnimals();
    else aim();
  };
  document.addEventListener("themechange", night);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", night);
  night();
})();
