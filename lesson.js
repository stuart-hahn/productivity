const words = [
  { word: "pass", score: 4 },
  { word: "throw", score: 3.2 },
  { word: "run", score: 2.2 },
  { word: "punt", score: 1 },
  { word: "dance", score: -0.5 },
];

const slider = document.getElementById("temperature");
const readout = document.getElementById("temperature-value");
const result = document.getElementById("result");
const rows = [...document.querySelectorAll(".bars li")];

function chances(temperature) {
  const weights = words.map(({ score }) => Math.exp(score / temperature));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight) => weight / total);
}

function pick(odds) {
  let roll = Math.random();
  for (let i = 0; i < odds.length; i++) {
    roll -= odds[i];
    if (roll < 0) return words[i].word;
  }
  return words[0].word;
}

function percent(value) {
  if (value < 0.01) return "<1%";
  if (value > 0.99) return ">99%";
  return `${Math.round(value * 100)}%`;
}

function draw() {
  const temperature = Number(slider.value);
  const odds = chances(temperature);
  readout.textContent = temperature.toFixed(1);
  rows.forEach((row, i) => {
    row.querySelector(".fill").style.width = `${odds[i] * 100}%`;
    row.querySelector(".pct").textContent = percent(odds[i]);
  });
}

slider.addEventListener("input", () => {
  draw();
  result.textContent = "";
});

document.getElementById("run").addEventListener("click", () => {
  const odds = chances(Number(slider.value));
  const answers = Array.from({ length: 10 }, () => pick(odds));
  result.textContent = `Ten answers: ${answers.join(", ")}.`;
});

draw();
