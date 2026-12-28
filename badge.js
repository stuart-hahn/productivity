// Draws the new hire's badge in the browser. Nothing is sent anywhere.
(() => {
  const box = document.getElementById("badge"), canvas = box.querySelector("canvas"), g = canvas.getContext("2d");
  const form = document.querySelector("#own form"), who = document.getElementById("bd-name"), done = box.querySelector(".bd-done");
  const hats = { ranger: "Ranger hat", chef: "Chef's hat", hard: "Hard hat", headset: "Headset", party: "Party hat" };
  box.querySelector("fieldset").insertAdjacentHTML("beforeend", Object.entries(hats).map(([id, name], i) => `<label><input type="radio" name="hat" value="${id}" aria-label="${name}"${i ? "" : " checked"}><svg viewBox="0 -12 80 88" aria-hidden="true">${rangerFace(id)}</svg></label>`).join(""));
  const art = (hat) => `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#ff9f7c"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient><clipPath id="p"><rect x="50" y="170" width="700" height="420" rx="18"/></clipPath></defs>
  <rect width="800" height="1000" fill="#fff4d9"/><rect width="800" height="136" fill="#0f5c5c"/><rect x="330" y="26" width="140" height="22" rx="11" fill="#062a2e"/>
  <g clip-path="url(#p)"><rect x="50" y="170" width="700" height="420" fill="url(#s)"/><circle cx="610" cy="275" r="62" fill="#ffeec0"/><path d="M50 520L210 330L300 420L420 270L590 470L680 390L750 450V590H50z" fill="#e58f78"/><path d="M50 540Q250 470 420 520T750 490V590H50z" fill="#0f5c5c"/>
  <path d="M250 600V560Q255 500 330 500H470Q545 500 550 560V600z" fill="#6f8f5a"/><path d="M362 500L400 548L438 500z" fill="#ffe3a3"/><circle cx="495" cy="545" r="15" fill="#ffcf2e"/><g transform="translate(224 196) scale(4.4)">${rangerFace(hat)}</g></g>
  <g transform="translate(655 560) rotate(-10)"><circle r="92" fill="#ffe03a" stroke="#062a2e" stroke-width="6"/><circle r="79" fill="none" stroke="#062a2e" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/><rect x="-38" y="-38" width="76" height="15" rx="7" fill="#b9793a"/><rect x="-35" y="-23" width="70" height="8" fill="#a8622a"/><rect x="-38" y="-15" width="76" height="15" rx="7" fill="#b9793a"/></g>
  <path d="M50 905H750" stroke="#dccfb2" stroke-width="3"/></svg>`;
  const wrap = (text, max) => { const out = [""]; for (const word of text.split(" ")) { const t = (out.at(-1) + " " + word).trim(); if (g.measureText(t).width > max && out.at(-1)) out.push(word); else out[out.length - 1] = t; } return out; };
  const write = (text, x, y, font, color = "#062a2e", align = "left") => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(text, x, y); };
  let turn = 0;
  const draw = async () => {
    const mine = ++turn, hat = box.querySelector("[name=hat]:checked").value;
    const job = form.elements.job.value.trim().replace(/\s+/g, " ") || form.elements.job.placeholder, name = who.value.trim() || "a very patient human";
    const image = new Image(); image.src = "data:image/svg+xml," + encodeURIComponent(art(hat));
    await Promise.all([image.decode(), document.fonts.load('60px "Young Serif"'), document.fonts.load("700 30px Figtree")]);
    if (mine !== turn) return;
    g.drawImage(image, 0, 0);
    write("NEW HIRE", 400, 108, "800 44px Figtree, Arial", "#ffe3a3", "center");
    g.save(); g.translate(655, 560); g.rotate(-Math.PI / 18); write("SANDWICH", 0, 28, "800 23px Figtree, Arial", "#062a2e", "center"); write("CERTIFIED", 0, 52, "800 23px Figtree, Arial", "#062a2e", "center"); g.restore();
    write("My job", 50, 646, "650 30px Figtree, Arial", "#46605f");
    let size = 56, lines; do { size -= 4; g.font = `${size}px "Young Serif", Georgia`; lines = wrap(job, 700); } while (size > 30 && (lines.length > 2 || lines.some((l) => g.measureText(l).width > 700)));
    lines.slice(0, 3).forEach((l, i) => write(l, 50, 654 + size + i * size * 1.1, `${size}px "Young Serif", Georgia`));
    write("Trained by", 50, 832, "650 28px Figtree, Arial", "#46605f");
    let s = 44; do { s -= 2; g.font = `${s}px "Young Serif", Georgia`; } while (g.measureText(name).width > 700); write(name, 50, 878, g.font);
    write("stuarthahn.com", 750, 955, "700 28px Figtree, Arial", "#0f5c5c", "right"); write("Est. today", 50, 955, "650 28px Figtree, Arial", "#46605f");
    canvas.setAttribute("aria-label", `A name badge for your AI. New hire. My job is ${job}. Trained by ${name}. Sandwich certified.`);
  };
  box.addEventListener("input", () => { done.textContent = ""; draw(); });
  form.addEventListener("input", draw); addEventListener("own-open", draw);
  box.querySelector(".bd-save").addEventListener("click", async () => { await draw(); canvas.toBlob((blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "new-hire-badge.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); done.textContent = "Saved. Your new hire looks great."; }); });
  draw();
})();
