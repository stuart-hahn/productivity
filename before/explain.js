// "Explain it like I'm...": swaps the introduction for one written for that reader.
(() => {
  const picker = document.querySelector(".like");
  const text = document.querySelector(".explain p");
  const plain = text.textContent;
  const buttons = [...picker.querySelectorAll("button")];

  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      const on = button.getAttribute("aria-pressed") !== "true";
      buttons.forEach((other) => other.setAttribute("aria-pressed", String(on && other === button)));
      text.textContent = on ? button.dataset.say : plain;
    }),
  );
  picker.hidden = false;
})();
