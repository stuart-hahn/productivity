"""Fills in the download page.

    python3 -I render.py TEMPLATE PAGE_DIR ART_JSON UPDATES_JSON

PAGE_DIR holds the installers and build.json. ART_JSON and UPDATES_JSON come from the
Fernhollow commit the installers were built from; either may be missing for an old build.
Writes PAGE_DIR/index.html. Every value from those files is escaped as text.
"""
import html
import json
import os
import sys
from datetime import date

template, page, art_path, updates_path = sys.argv[1:5]


def load(path, fallback):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return fallback


def size(name):
    return f"{os.path.getsize(os.path.join(page, name)) / 1048576:.1f} MB"


def day(iso):
    d = date.fromisoformat(iso[:10])
    return f"{d.strftime('%B')} {d.day}, {d.year}"


build = load(os.path.join(page, "build.json"), {})
art = load(art_path, {})
updates = load(updates_path, [])
if not isinstance(updates, list):
    updates = []
esc = html.escape

newest = updates[0] if updates else None
version = newest["version"] if newest else build.get("version", "")
when = newest["date"] if newest else build.get("when", "")[:10]

pip = art.get("pip", "")
plants = list(art.get("plants", []))


def with_id(svg, ident):
    """Wraps a drawing's insides in a group with an id, so the page can draw it again with <use>."""
    start = svg.find(">") + 1
    end = svg.rfind("</svg>")
    if start <= 0 or end < start:
        return svg
    return f'{svg[:start]}<g id="{ident}">{svg[start:end]}</g>{svg[end:]}'


# the newest version's fern is also the big one beside Pip, so it's drawn once and reused
hero = ""
if plants:
    hero = with_id(plants[0], "fern-newest")
    plants[0] = '<svg viewBox="-60 -128 120 168" aria-hidden="true" focusable="false"><use href="#fern-newest"/></svg>'


def entry(i, u):
    plant = plants[i] if i < len(plants) else ""
    tag = ' <span class="tag">On this page now</span>' if i == 0 else ""
    notes = "".join(f"<li>{esc(n)}</li>" for n in u.get("notes", []))
    return (
        f'<li class="update"><div aria-hidden="true">{plant}</div><div>'
        f'<h3>{esc(u["version"])}: {esc(u.get("title", ""))}{tag}</h3>'
        f'<p class="when"><time datetime="{esc(u["date"])}">{esc(day(u["date"]))}</time></p>'
        f"<ul>{notes}</ul></div></li>"
    )


if updates:
    items = [entry(i, u) for i, u in enumerate(updates)]
    listing = f'<ol class="updates" role="list">{"".join(items[:3])}</ol>'
    if len(items) > 3:
        listing += (
            f'<details class="older"><summary>Older versions ({len(items) - 3})</summary>'
            f'<ol class="updates" role="list" start="4">{"".join(items[3:])}</ol></details>'
        )
else:
    listing = f'<p>This is build {esc(str(build.get("build", "")))}. The list of changes starts with version 0.7.0.</p>'

with open(template, encoding="utf-8") as f:
    out = f.read()
for key, value in {
    "{{VERSION}}": esc(version),
    "{{DATE}}": esc(day(when)) if when else "",
    "{{MAC_SIZE}}": size("Fernhollow.dmg"),
    "{{WIN_SIZE}}": size("Fernhollow-Setup.exe"),
    "{{PIP}}": pip,
    "{{HERO_PLANT}}": hero,
    "{{UPDATES}}": listing,
}.items():
    out = out.replace(key, value)
with open(os.path.join(page, "index.html"), "w", encoding="utf-8") as f:
    f.write(out)
print(f"Page filled in: version {version}, {len(updates)} updates listed.")
