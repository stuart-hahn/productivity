// Draws the download page's pictures with Fernhollow's own art code, from a copy of the
// Fernhollow repository at the commit the installers were built from, so Pip on the page
// always looks like Pip in the app. Prints JSON: { pip, plants: [svg, ...] }.
//   node --experimental-strip-types art.mts /path/to/fernhollow 7
import { pathToFileURL } from "node:url";
import { join } from "node:path";

const [root, countArg] = process.argv.slice(2);
const count = Math.max(1, Number(countArg) || 1);
const art = await import(pathToFileURL(join(root, "src/ui/art.ts")).href);

// one decimal place is plenty at these sizes, and it roughly halves the file
// and a smooth stem drawn as dozens of short lines keeps its shape with every fourth point
const thin = (d: string) => {
  const pts = d.slice(1).split("L");
  if (pts.length < 12) return d;
  const kept = pts.filter((_, i) => i % 4 === 0 || i === pts.length - 1);
  return "M" + kept.join("L");
};
const trim = (svg: string) =>
  svg
    .replace(/(-?\d+\.\d)\d+/g, "$1")
    .replace(/(class="stem[^"]*" d=")([^"]+)"/g, (_, a, d) => a + thin(d) + '"')
    .replace(/\s{2,}/g, " ");

// Pip's drawing on its own, so the page can draw it once and reuse it
const pip = trim(art.pipSvg({ wear: {} }));
// one plant per version, from a first curl to a full fern for the newest, which is also the big one beside Pip
const plants = Array.from({ length: count }, (_, i) => {
  const p = count === 1 ? 1 : 0.18 + (0.82 * (count - 1 - i)) / (count - 1);
  return trim(art.plantCard("lady", p, false, 64));
});
process.stdout.write(JSON.stringify({ pip, plants }));
