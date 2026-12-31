// The lost-hiker page. Turn the map the right way up and the hikers point to the essay
// closest to the old link that brought you here. Without JavaScript the page works as before.
(() => {
  const woods = document.querySelector(".woods");
  const turn = document.querySelector(".turn");
  if (!woods || !turn) return;
  const found = document.querySelector(".found");
  const label = woods.querySelector(".pointer text");
  const room = 340; // the board's inside is 364 wide

  // Words from the old blog's addresses and topics, sorted by the essay that comes closest
  const essays = [
    {
      href: "/posts/write-your-first-ai-skill.html",
      title: "The new hire who forgets everything",
      words: "ai skill skills claude chatgpt prompt prompts instructions hire forget forgets morning attention focus distraction energy automate automation productivity protecting",
    },
    {
      href: "/posts/documentation-for-people-and-ai.html",
      title: "Something is growing in the wiki",
      words: "wiki wikis docs documentation confluence notes knowledge organize organizing search calendar boundaries system systems designing cleanup",
    },
    {
      href: "/posts/training-people-remember.html",
      title: "Any questions?",
      words: "training train teach teaching learn learning questions class students onboarding workshop remember starter kit healthy burnout habits basics",
    },
  ].map((essay) => ({ ...essay, words: essay.words.split(" ") }));

  const skip = new Set(["html", "htm", "php", "posts", "post", "blog", "www", "the", "and", "your", "for", "with", "how", "you"]);

  const closest = (path) => {
    let address = path;
    try {
      address = decodeURIComponent(path);
    } catch {}
    const asked = address.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !skip.has(w));
    const near = (a, b) => a === b || (a.length > 3 && b.length > 3 && (a.startsWith(b) || b.startsWith(a)));
    let best = null;
    let most = 0;
    essays.forEach((essay) => {
      const score = asked.filter((w) => essay.words.some((word) => near(w, word))).length;
      if (score > most) [best, most] = [essay, score];
    });
    return best;
  };

  // The sign is a picture, so mouse and touch users can click it. The real link is in the text.
  const signLink = document.createElement("a");
  signLink.className = "sign-link";
  signLink.tabIndex = -1;
  signLink.setAttribute("aria-hidden", "true");
  woods.append(signLink);

  const show = (on) => {
    woods.classList.toggle("turned", on);
    turn.setAttribute("aria-pressed", String(on));
    if (!on) {
      found.replaceChildren();
      return;
    }
    const essay = closest(location.pathname);
    const href = essay ? essay.href : "/writing.html";
    signLink.href = href;
    label.textContent = essay ? essay.title : "Essays this way";
    // Squeeze a long title to fit the board, in case a fallback font draws it wider
    label.removeAttribute("textLength");
    if (label.getComputedTextLength?.() > room) {
      label.setAttribute("textLength", room);
      label.setAttribute("lengthAdjust", "spacingAndGlyphs");
    }
    const link = document.createElement("a");
    link.href = href;
    if (essay) {
      link.textContent = essay.title;
      found.replaceChildren("Much better. The closest essay to that old link is this one: ", link);
    } else {
      link.textContent = "the essays are this way";
      found.replaceChildren("Much better. Nothing here matches that old link, but ", link, ".");
    }
  };

  turn.addEventListener("click", () => show(turn.getAttribute("aria-pressed") !== "true"));
  turn.hidden = false;
  document.querySelector(".hint").hidden = false;
})();
