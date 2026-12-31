// The camp clock by "Let's talk". It shows the time in Raleigh-Durham and a guess at
// when I'll write back. Every visitor gets the same answer, whatever their own time zone.
// Without JavaScript the clock stays hidden.
(() => {
  const clock = document.querySelector(".clock");
  if (!clock) return;
  const face = clock.querySelector(".clock-face");
  const line = clock.querySelector(".clock-line");
  const zone = "America/New_York";
  const time = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" });
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    weekday: "short",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  });

  // What the clock on the wall says in Raleigh-Durham right now
  const here = (now) => {
    const p = Object.fromEntries(parts.formatToParts(now).map(({ type, value }) => [type, value]));
    const wall = Date.UTC(+p.year, p.month - 1, +p.day, +p.hour % 24, +p.minute);
    const minute = Math.floor(now / 60000) * 60000;
    return { day: p.weekday, hour: +p.hour % 24, ahead: Math.round((wall - minute) / 60000) };
  };

  // My usual week, give or take
  const plans = ({ day, hour }) => {
    const weekend = day === "Sat" || day === "Sun" || (day === "Fri" && hour >= 18);
    if (weekend) return "so I may be out on a trail. I'll likely answer Monday.";
    if (hour < 7 || hour >= 22) return "so I'm asleep in the tent. I'll likely answer in the morning.";
    if (hour >= 18) return "so I'm probably by the fire. I'll likely answer tomorrow.";
    return "so I'll likely answer today.";
  };

  // "3 hours ahead of you", for anyone who isn't on Eastern time
  const gap = (ahead) => {
    const mine = -new Date().getTimezoneOffset();
    const diff = ahead - mine;
    if (!diff) return "";
    const hours = Math.floor(Math.abs(diff) / 60);
    const minutes = Math.abs(diff) % 60;
    const amount = [hours && `${hours} ${hours === 1 ? "hour" : "hours"}`, minutes && `${minutes} minutes`]
      .filter(Boolean)
      .join(" and ");
    return ` That's ${amount} ${diff > 0 ? "ahead of" : "behind"} you.`;
  };

  const tick = () => {
    const now = new Date();
    const shown = time.format(now);
    const at = here(now);
    face.textContent = shown.replace(/\s?[AP]M$/, "");
    line.textContent = `It's ${shown} here in Raleigh-Durham, ${plans(at)}${gap(at.ahead)}`;
  };

  tick();
  clock.hidden = false;
  // Line up with the turn of the minute, then keep time
  setTimeout(() => {
    tick();
    setInterval(tick, 60000);
  }, 60000 - (Date.now() % 60000) + 50);
})();
