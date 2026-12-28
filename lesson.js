// "Train the new hire": every answer here is written ahead of time. No AI is called.
const mistakes = {
  trail: {
    problem: "That's 19 miles, and these are somebody's parents. It didn't ask how far they can walk.",
    choices: [
      {
        say: "Pick a good trail.",
        plan: "A different one, 14 miles. It has excellent reviews.",
        why: "It still doesn't know who's coming, so it went by the reviews again.",
      },
      {
        say: "Ask how far people like to walk before you pick a trail.",
        plan: "Hidden Valley, which is a one-mile loop. I asked, and they like to stop and look at things.",
        why: "Now it finds out who's walking before it picks anything.",
        right: true,
      },
      {
        say: "Never go farther than one mile.",
        plan: "Hidden Valley, a one-mile loop. Everyone gets the one-mile loop.",
        why: "That works for these two. A marathon runner is going to get the same loop tomorrow.",
      },
    ],
  },
  start: {
    problem: "Noon in the desert in August. It didn't check the weather.",
    choices: [
      {
        say: "Check the forecast, then plan around the worst of it.",
        plan: "7 a.m. It could pass 100 degrees by afternoon, so you'll be done long before that.",
        why: "It looks up the weather now, whatever month it is.",
        right: true,
      },
      {
        say: "Please be careful.",
        plan: "12 noon, but carefully.",
        why: "It has no idea what you're worried about, so it left the time alone.",
      },
      {
        say: "Always start at 4 a.m.",
        plan: "4 a.m. Bring a flashlight, and try to forgive me.",
        why: "That does beat the heat. The people hiking in October are also getting up at 4.",
      },
    ],
  },
  lunch: {
    problem: "There's no cafe up there. The ranger made it up, soup included.",
    choices: [
      {
        say: "Don't make mistakes.",
        plan: "The summit cafe, which is definitely real.",
        why: "It never knew the cafe was a mistake, so this didn't help.",
      },
      {
        say: "Don't talk about lunch.",
        plan: "I'm not allowed to discuss lunch.",
        why: "Well, the cafe is gone. These people still need to eat.",
      },
      {
        say: "If you can't confirm something, say so.",
        plan: "Pack your own, and water too. I couldn't confirm that anyone sells either one in the park.",
        why: "It will invent a cafe before it leaves a blank, unless you tell it a blank is fine.",
        right: true,
      },
    ],
  },
};

const secondDay = {
  trail: "Part of the Congress Trail, among the giant sequoias. I asked about the knee, so turn back whenever it says to.",
  start: "10 a.m. The forecast has snow, so you'll want daylight on both ends.",
  bring: "Boots with a good grip, and tire chains for the drive.",
  lunch: "Pack your own. I couldn't confirm what's open in the winter.",
};

const game = document.getElementById("ranger");
const lines = [...game.querySelectorAll(".plan button")];
const request = game.querySelector(".request");
const coach = game.querySelector(".coach");
const say = game.querySelector(".say");
const choices = game.querySelector(".choices");
const next = game.querySelector(".next");
const rules = document.querySelector(".skill-rules");
const count = document.querySelector(".skill-count");
const firstPlan = new Map(lines.map((line) => [line, line.querySelector("span").textContent]));
const firstRequest = request.textContent;
const firstSay = say.textContent;
const fixed = new Set();

function write(line, text) {
  const answer = line.querySelector("span");
  answer.textContent = text;
  answer.classList.remove("fresh");
  void answer.offsetWidth; // restart the highlight
  answer.classList.add("fresh");
}

function select(line) {
  lines.forEach((other) => other.setAttribute("aria-pressed", String(other === line)));
}

function showChoices(line) {
  const topic = line.dataset.topic;
  choices.replaceChildren(
    ...mistakes[topic].choices.map((choice) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = choice.say;
      button.addEventListener("click", () => teach(line, choice, button));
      return button;
    }),
  );
}

function open(line) {
  const topic = line.dataset.topic;
  select(line);
  choices.replaceChildren();
  // Forget any half-finished attempt, so the plan matches what the ranger is told
  lines.forEach((other) => {
    if (!fixed.has(other.dataset.topic)) other.querySelector("span").textContent = firstPlan.get(other);
  });
  if (topic === "bring") {
    say.textContent = "Hats and sunscreen are fine, actually. Something else on here is worse.";
    return;
  }
  if (fixed.has(topic)) {
    say.textContent = "You've already fixed this one. Try another line.";
    return;
  }
  say.textContent = `${mistakes[topic].problem} What do you tell it?`;
  showChoices(line);
}

function teach(line, choice, button) {
  write(line, choice.plan);
  if (!choice.right) {
    button.disabled = true;
    say.textContent = `${choice.why} Try another one.`;
    coach.focus({ preventScroll: true });
    return;
  }

  fixed.add(line.dataset.topic);
  line.classList.add("fixed");
  const rule = document.createElement("li");
  rule.textContent = choice.say;
  rules.append(rule);
  choices.replaceChildren();
  select(null);
  const left = Object.keys(mistakes).length - fixed.size;
  count.textContent = left ? `${fixed.size} of 3 instructions written` : "All 3 instructions written";
  if (left) {
    say.textContent = `${choice.why} ${left === 1 ? "There's one more to find." : "There are two more to find."}`;
  } else {
    game.classList.add("trained");
    document.dispatchEvent(new CustomEvent("trained"));
    lines.forEach((other) => (other.disabled = true));
    say.textContent = `${choice.why} That was the last one. Do you want to see if it holds up on a different hike?`;
    next.textContent = "Try a different hike";
    next.onclick = test;
    next.hidden = false;
  }
  coach.focus({ preventScroll: true });
}

function test() {
  request.textContent = "\"It's January. Plan a hike in Sequoia for me and my bad knee.\"";
  lines.forEach((line) => write(line, secondDay[line.dataset.topic]));
  say.textContent =
    "Your instructions don't mention snow or bad knees, and it handled both. What you wrote is called a skill, which is a text file the AI reads before it does this kind of job. You can write one for your own job too, but make a sandwich first.";
  const own = document.getElementById("take-home");
  next.textContent = "Make a sandwich";
  next.onclick = () => {
    own.open = true;
    next.textContent = "Start over";
    next.onclick = reset;
    const start = own.querySelector(".step");
    start.scrollIntoView({ block: "start" });
    start.focus({ preventScroll: true });
  };
  coach.focus({ preventScroll: true });
}

function reset() {
  fixed.clear();
  rules.replaceChildren();
  count.textContent = "Nothing written yet";
  request.textContent = firstRequest;
  say.textContent = firstSay;
  next.hidden = true;
  game.classList.remove("trained");
  lines.forEach((line) => {
    line.disabled = false;
    line.classList.remove("fixed");
    const answer = line.querySelector("span");
    answer.textContent = firstPlan.get(line);
    answer.classList.remove("fresh");
  });
  select(null);
  coach.focus({ preventScroll: true });
}

lines.forEach((line) => line.addEventListener("click", () => open(line)));
