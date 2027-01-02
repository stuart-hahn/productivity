// The dark mode switch at the top of each page. Until someone uses it, the
// page follows the device's own setting. After that it remembers their pick,
// in their own browser. dark.css holds the dark styles, and the small script
// in each page's head applies a saved pick before anything is drawn.
(() => {
  const sheet = document.getElementById("dark-css");
  const button = document.querySelector(".theme-switch");
  if (!sheet || !button) return;
  const device = matchMedia("(prefers-color-scheme: dark)");

  const isDark = () => matchMedia(sheet.media).matches;
  const show = () => button.setAttribute("aria-pressed", String(isDark()));

  button.addEventListener("click", () => {
    const pick = isDark() ? "light" : "dark";
    sheet.media = pick === "dark" ? "all" : "not all";
    try {
      localStorage.setItem("theme", pick);
    } catch {
      // Private windows can refuse storage. The pick still holds until the page closes.
    }
    show();
    document.dispatchEvent(new CustomEvent("themechange"));
  });

  // Someone who hasn't picked follows the device, even if it changes while the page is open
  device.addEventListener("change", () => {
    show();
    document.dispatchEvent(new CustomEvent("themechange"));
  });

  show();
})();
