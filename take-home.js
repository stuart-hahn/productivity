// Turns three answers into a small skill file. It all happens in the browser, and nothing is sent anywhere.
(() => {
  const box = document.getElementById("take-home");
  const form = box.querySelector("form");
  const preview = box.querySelector("pre");
  const folder = box.querySelector(".folder");
  const copy = box.querySelector(".copy");
  const done = box.querySelector(".done");

  const tidy = (text) => text.trim().replace(/\s+/g, " ").replace(/[.!?]+$/, "");
  const lower = (text) => (/^[A-Z][a-z]/.test(text) ? text[0].toLowerCase() + text.slice(1) : text);
  const upper = (text) => text[0].toUpperCase() + text.slice(1);

  const build = () => {
    const value = (name) => tidy(form.elements[name].value) || form.elements[name].placeholder;
    const job = value("job");
    const slug =
      job
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 60)
        .replace(/^-+|-+$/g, "") || "my-first-skill";
    // JSON quoting is valid YAML, so a colon or a quote in an answer can't break the file
    const about = JSON.stringify(`Helps with ${lower(job)}. Use it whenever someone asks for help with that.`);
    folder.textContent = slug;
    return `---
name: ${slug}
description: ${about}
---

# ${upper(job)}

1. Before you start, ask about this: ${lower(value("ask"))}.
2. Before you finish, check this: ${lower(value("check"))}.
3. If you can't confirm something, say so.
`;
  };

  const show = () => {
    preview.textContent = build();
    done.textContent = "";
  };

  form.addEventListener("input", show);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([build()], { type: "text/markdown" }));
    link.download = "SKILL.md";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    done.textContent = "Saved as SKILL.md.";
  });
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(build());
      done.textContent = "Copied.";
    } catch {
      done.textContent = "Your browser blocked the copy. You can select the text instead.";
    }
  });

  box.hidden = false;
  show();
})();
