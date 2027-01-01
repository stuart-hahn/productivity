// Draws the download page's pictures with Fernhollow's own art code, from a copy of the
// Fernhollow repository at the commit the installers were built from, so Pip on the page
// always looks like Pip in the app. Prints JSON: { pip, plants: [svg, ...] }.
//   node --experimental-strip-types art.mts /path/to/fernhollow 7
import { pathToFileURL } from "node:url";
import { join } from "node:path";

const [root, countArg] = process.argv.slice(2);
const count = Math.max(1, Number(countArg) || 1);
const art = await import(pathToFileURL(join(root, "src/ui/art.ts")).href);

const pip = `<svg viewBox="-40 -64 80 66" aria-hidden="true" focusable="false">${art.pipSvg({ wear: {} })}</svg>`;
// one plant per version, from a first curl to a full fern for the newest
const plants = Array.from({ length: count }, (_, i) => {
  const p = count === 1 ? 1 : 0.18 + (0.82 * (count - 1 - i)) / (count - 1);
  return art.plantCard("lady", p, false, 64);
});
const hero = art.plantCard("lady", 1, false, 120);
process.stdout.write(JSON.stringify({ pip, plants, hero }));
