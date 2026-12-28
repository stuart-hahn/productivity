// The peanut butter sandwich lesson. Every answer is written ahead of time. No AI is called.
window.rangerFace = (hat = "ranger", happy = true) => {
  const hats = {
    ranger: `<path d="M6 32Q40 20 74 32Q40 40 6 32z" fill="#8a5a34"/><path d="M22 28Q24 8 34 12Q40 16 46 12Q56 8 58 28Q40 34 22 28z" fill="#a8713f"/><path d="M22 27Q40 33 58 27" fill="none" stroke="#55382a" stroke-width="4"/>`,
    chef: `<path d="M22 32V20C10 18 12 2 25 5C30-4 50-4 55 5C68 2 70 18 58 20V32z" fill="#fff" stroke="#c9d6cf" stroke-width="2"/><path d="M22 26H58" stroke="#c9d6cf" stroke-width="2"/>`,
    hard: `<path d="M18 31Q18 8 40 8T62 31z" fill="#ffcf2e"/><path d="M34 9H46V30H34z" fill="#f2b300"/><path d="M12 32H68" stroke="#f2b300" stroke-width="6" stroke-linecap="round"/>`,
    headset: `<path d="M15 48V44Q15 20 40 20T65 44V48" fill="none" stroke="#062a2e" stroke-width="5"/><rect x="9" y="42" width="12" height="18" rx="6" fill="#ff6f4e"/><rect x="59" y="42" width="12" height="18" rx="6" fill="#ff6f4e"/><path d="M65 60Q64 70 52 71" fill="none" stroke="#062a2e" stroke-width="3" stroke-linecap="round"/>`,
    party: `<path d="M40-4L56 31H24z" fill="#ff6f4e"/><path d="M34 9L48 14M29 20L53 26" stroke="#ffe03a" stroke-width="4"/><circle cx="40" cy="-3" r="5" fill="#ffe03a"/>`,
  };
  const mouth = happy ? `<path d="M29 56Q40 66 51 56z" fill="#062a2e"/>` : `<path d="M32 58Q40 63 48 58" fill="none" stroke="#062a2e" stroke-width="3" stroke-linecap="round"/>`;
  return `<rect x="18" y="30" width="44" height="38" rx="9" fill="#9fd0cf"/>${hats[hat]}<circle cx="31" cy="47" r="4" fill="#062a2e"/><circle cx="49" cy="47" r="4" fill="#062a2e"/>${mouth}`;
};
(() => {
  const root = document.getElementById("sandwich"), $ = (s) => root.querySelector(s);
  const jar = (x, y, s = 1, lid = true, turn = 0) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${turn})"><rect x="-29" y="-68" width="58" height="68" rx="9" fill="#b06a2c"/><rect x="-29" y="-50" width="58" height="32" fill="#fff4d9"/><path d="M-14-34Q0-46 14-34T14-28Q0-20-14-28z" fill="#d79a52"/>${lid ? `<rect x="-31" y="-82" width="62" height="17" rx="5" fill="#c4482b"/>` : `<ellipse cy="-68" rx="25" ry="5" fill="#8a4f1f"/>`}</g>`;
  const slab = (x, y, w = 104) => `<rect x="${x - w / 2}" y="${y - 20}" width="${w}" height="20" rx="8" fill="#b9793a"/><rect x="${x - w / 2 + 4}" y="${y - 17}" width="${w - 8}" height="14" rx="6" fill="#f3d7a2"/>`;
  const pb = (x, y, w = 98, drip = true) => `<path d="M${x - w / 2} ${y}q0-11 11-11h${w - 22}q11 0 11 11${drip ? `q-2 13-9 4q-9-6-18 0q-6 15-13 1q-14-6-28-1q-6 10-12 0z` : "z"}" fill="#a8622a"/>`;
  const loaf = `<path d="M262 214V166Q256 134 290 138Q340 128 392 138Q424 134 418 166V214z" fill="#d79a52"/><path d="M262 214V166Q256 134 290 138Q312 134 312 160V214z" fill="#f3d7a2"/><path d="M252 217V150Q254 124 290 128H400Q428 128 430 158L456 168L446 182L458 198L430 200V217z" fill="#fff" opacity=".38"/><path d="M322 150V204M352 148V206M382 150V204" stroke="#b9793a" stroke-width="3" opacity=".6"/><path d="M430 164V194" stroke="#c4482b" stroke-width="6" stroke-linecap="round"/>`;
  const knife = `<path d="M196 226H232" stroke="#55382a" stroke-width="9" stroke-linecap="round"/><path d="M236 222H284Q292 222 288 230H236z" fill="#dfe8e6"/>`;
  const plate = `<path d="M204 215H456Q446 230 420 230H240Q214 230 204 215z" fill="#fffdf6"/>`;
  const messy = (y = 215) => pb(330, y, 116, false) + slab(330, y - 8, 124) + slab(330, y - 27, 124) + pb(330, y - 46, 120);
  const pop = (s) => `<g class="sw-pop">${s}</g>`;
  const pictures = {
    start: loaf + jar(500, 216),
    onLoaf: loaf + pop(jar(384, 137, 0.95, true, 7)),
    middle: loaf + pop(jar(338, 134, 0.95)),
    small: loaf + pop(jar(338, 134, 0.42)),
    slices: plate + slab(270, 216) + slab(390, 216) + pop(jar(270, 197)),
    lidOff: plate + slab(270, 216) + slab(390, 216) + jar(270, 197, 1, false) + pop(`<rect x="359" y="180" width="62" height="17" rx="5" fill="#c4482b"/>`),
    rolled: plate + slab(270, 216) + slab(390, 216) + pop(jar(232, 168, 1, true, 90)) + `<path d="M330 128Q352 140 350 160M346 118Q374 134 370 162" fill="none" stroke="#8a4f1f" stroke-width="4" stroke-linecap="round"/>`,
    outside: plate + pop(messy()) + jar(505, 216, 1, false),
    flipped: plate + pop(messy()) + jar(505, 216, 1, false) + `<path d="M268 140Q330 96 392 140M392 140l-4-17M392 140l-17-2" fill="none" stroke="#c4482b" stroke-width="6" stroke-linecap="round"/>`,
    bagged: plate + messy() + pop(`<path d="M250 224V136H412V224z" fill="#fff" opacity=".45"/><path d="M250 136H412M250 145H412" stroke="#0f5c5c" stroke-width="4"/><path d="M284 170q18-10 34 2t40-4" fill="none" stroke="#a8622a" stroke-width="8" stroke-linecap="round" opacity=".8"/>`) + jar(505, 216, 1, false),
    done: plate + pop(slab(330, 216, 128) + pb(330, 200, 116) + slab(330, 191, 128) + `<path d="M330 172V120" stroke="#8a5a34" stroke-width="4"/><path d="M332 120L368 131L332 143z" fill="#ff6f4e"/>`) + jar(505, 216) + `<g stroke="#fffdf6" stroke-width="6" stroke-linecap="round"><path d="M238 150L222 138M262 122L254 104M424 150L440 138M400 122L408 104"/></g>`,
  };
  const draw = (name, happy = true) => {
    $(".sw-scene").innerHTML = `<svg viewBox="0 0 560 280" role="img" aria-label="${labels[name]}"><circle cx="455" cy="62" r="34" fill="#ffeec0"/><path d="M0 214L120 116L210 176L300 92L430 190L560 130V280H0z" fill="#f3a57f"/><rect y="214" width="560" height="66" fill="#8a5a34"/><rect y="214" width="560" height="9" fill="#a8713f"/><g transform="translate(24 60)"><path d="M46 104H102Q116 104 118 122V156H30V122Q32 104 46 104z" fill="#6f8f5a"/><path d="M64 104L74 118L84 104z" fill="#ffe3a3"/><circle cx="94" cy="128" r="5" fill="#ffcf2e"/><g transform="translate(4 -14) scale(1.75)">${rangerFace("ranger", happy)}</g></g><path d="M142 190Q168 214 196 206" fill="none" stroke="#6f8f5a" stroke-width="17" stroke-linecap="round"/><circle cx="200" cy="205" r="10" fill="#9fd0cf"/>${pictures[name]}</svg>`;
  };
  const labels = {
    start: "The ranger behind a counter with a bag of bread and a jar of peanut butter.",
    onLoaf: "The closed jar is balanced on top of the bag of bread.", middle: "The closed jar is on the exact middle of the bag of bread.", small: "A tiny closed jar is on top of the bag of bread.",
    slices: "Two slices of bread on a plate, with the closed jar standing on one of them.", lidOff: "The open jar is on one slice and its lid is on the other.", rolled: "The closed jar is lying on its side on the bread.",
    outside: "A sandwich with the peanut butter on the outside.", flipped: "The same messy sandwich, flipped over.", bagged: "The messy sandwich, inside a plastic bag.", done: "A proper peanut butter sandwich with a little flag in it.",
  };
  const rounds = [
    { picture: "onLoaf", ranger: "Done! The peanut butter is on the bread.", say: "Well, it is. What do you add?", steps: ["Put the peanut butter on the bread."], choices: [
      { say: "Do it properly this time.", picture: "middle", ranger: "Done properly! I put it right in the middle.", why: "It thought it did it properly the first time." },
      { say: "Take two slices out of the bag first.", right: true },
      { say: "That's too much peanut butter.", picture: "small", ranger: "Good note. I found a smaller jar.", why: "It fixed the thing you mentioned. You just didn't mention the bag." } ] },
    { picture: "slices", ranger: "Two slices, as requested. The peanut butter is on the bread again.", say: "Progress. It's still a jar, though. What now?", steps: ["Take two slices out of the bag.", "Put the peanut butter on the bread."], choices: [
      { say: "Open the jar.", picture: "lidOff", ranger: "It's open! I put the lid on the other slice, so they match.", why: "You told it to open the jar, and that's as far as it got." },
      { say: "Spread it around.", picture: "rolled", ranger: "I rolled it back and forth. It's a very sturdy jar.", why: "It spread the jar around. Nobody told it about the knife." },
      { say: "Open the jar and spread some on each slice with a knife.", right: true } ] },
    { picture: "outside", ranger: "Done! I even closed it for you.", say: "The peanut butter is on the outside. One more try.", steps: ["Take two slices out of the bag.", "Open the jar and spread some on each slice with a knife."], choices: [
      { say: "Put the slices together with the peanut butter on the inside.", right: true },
      { say: "Turn it over.", picture: "flipped", ranger: "Turned over! It's stuck to the plate now.", why: "There's peanut butter on both sides, so that was never going to help." },
      { say: "Make it look like a normal sandwich.", picture: "bagged", ranger: "Normal sandwiches come in a bag, so I got it a bag.", why: "You know what a normal sandwich looks like. It was guessing." } ] },
  ];
  const go = $(".sw-go"), choices = $(".choices"), side = $(".sw-side");
  let at = 0;
  const recipe = (steps, fresh) => $("ol").replaceChildren(...steps.map((t, i) => { const li = document.createElement("li"); li.textContent = t; if (i === fresh) li.className = "fresh"; return li; }));
  const speak = (ranger, say) => { $(".sw-ranger").textContent = ranger; $(".sw-say").textContent = say; };
  const reset = () => { at = 0; draw("start"); recipe(["Put the peanut butter on the bread."], -1); speak("I'm ready! I've read all about food.", "Here are your instructions so far. They look fine, right?"); choices.replaceChildren(); go.textContent = "Let the ranger try"; go.hidden = false; go.onclick = () => { round(); side.focus({ preventScroll: true }); }; };
  const round = () => {
    const r = rounds[at]; go.hidden = true; draw(r.picture); recipe(r.steps, at - 1); speak(r.ranger, r.say);
    choices.replaceChildren(...r.choices.map((c) => { const b = document.createElement("button"); b.type = "button"; b.textContent = c.say; b.onclick = () => {
      if (c.right) { at++; if (at < rounds.length) round(); else finish(); side.focus({ preventScroll: true }); return; }
      draw(c.picture); speak(c.ranger, c.why + " Try another one."); b.disabled = true; side.focus({ preventScroll: true });
    }; return b; }));
  };
  const finish = () => {
    draw("done", false); choices.replaceChildren();
    recipe(["Take two slices out of the bag.", "Open the jar and spread some on each slice with a knife.", "Put the slices together with the peanut butter on the inside."], 2);
    speak("Oh! That's what a sandwich is.", "You left out the bag, the knife and which side is the inside, because you've made a hundred of these. Your job has steps like that too.");
    document.getElementById("own").hidden = false; dispatchEvent(new Event("own-open"));
    go.textContent = "Now do my job"; go.hidden = false;
    go.onclick = () => { const h = document.querySelector("#own .step"); h.scrollIntoView({ block: "start" }); h.focus({ preventScroll: true }); };
  };
  reset();

  const form = document.querySelector("#own form");
  const examples = [
    ["Writing up customer calls", "Who was on the call", "Names, dates and prices"],
    ["Planning a kid's birthday party", "How many kids are coming, and who has allergies", "That the party isn't during naptime"],
    ["Being the dad at the grill", "How everyone likes their burger", "The propane, before people get here"],
    ["Answering \"what's for dinner?\"", "What's already in the fridge", "Whether we had it last night"],
  ];
  document.querySelector(".examples").append(...examples.map((e) => { const b = document.createElement("button"); b.type = "button"; b.textContent = e[0]; b.onclick = () => { ["job", "ask", "check"].forEach((n, i) => (form.elements[n].value = e[i])); form.dispatchEvent(new Event("input", { bubbles: true })); }; return b; }));
})();
