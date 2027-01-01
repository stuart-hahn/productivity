"""Checks the colour contrast of every piece of text on the download page, from the page's own CSS as the browser applies it (specificity and order included), in light and dark mode, for each computer and on hover. Run: python3 contrast.py page.html"""
import re, sys, itertools
import tinycss2, cssselect
from lxml import html as LH

page = open(sys.argv[1], encoding="utf-8").read()
css = "\n".join(re.findall(r"<style>(.*?)</style>", page, re.S))

def lum(h):
    h = h.lstrip("#")
    if len(h) == 3: h = "".join(c * 2 for c in h)
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
def ratio(a, b):
    x, y = sorted([lum(a), lum(b)], reverse=True)
    return (x + 0.05) / (y + 0.05)

# rules: (selector, specificity, order, prop, value, important, media)
rules = []
order = itertools.count()
def walk(nodes, media=None):
    for n in nodes:
        if n.type == "at-rule" and n.lower_at_keyword == "media":
            walk(tinycss2.parse_rule_list(n.content, skip_whitespace=True, skip_comments=True), tinycss2.serialize(n.prelude).strip())
        elif n.type == "qualified-rule":
            sels = tinycss2.serialize(n.prelude).strip()
            decls = tinycss2.parse_declaration_list(n.content, skip_whitespace=True, skip_comments=True)
            for sel in sels.split(","):
                sel = sel.strip()
                for d in decls:
                    if d.type != "declaration": continue
                    rules.append((sel, next(order), d.lower_name, tinycss2.serialize(d.value).strip(), d.important, media))
walk(tinycss2.parse_stylesheet(css, skip_whitespace=True, skip_comments=True))

def tokens(dark):
    v = {}
    for sel, o, p, val, imp, media in rules:
        if sel == ":root" and p.startswith("--"):
            if media is None or (dark and "dark" in (media or "")):
                v[p] = val
    return v

def resolve(val, v, depth=0):
    m = re.search(r"var\((--[\w-]+)\)", val)
    while m and depth < 10:
        val = val.replace(m.group(0), v.get(m.group(1), "")); m = re.search(r"var\((--[\w-]+)\)", val); depth += 1
    return val

def spec(sel):
    try:
        return cssselect.parse(sel)[0].specificity()
    except Exception:
        return None

def check(state, dark, hover=False):
    doc = LH.fromstring(page)
    root = doc.getroottree().getroot()
    for k, val in state.items(): root.set(k, val)
    root.set("class", "js")
    v = tokens(dark)
    matched = {}
    for sel, o, p, val, imp, media in rules:
        if p not in ("color", "background", "background-color", "display"): continue
        if media and ("reduced-motion" in media or ("dark" in media) != dark and "color-scheme" in media): continue
        s = sel
        if ":hover" in s:
            if not hover: continue
            s = s.replace(":hover", "")
        if re.search(r":focus|::|:is\(", s): continue
        try:
            els = doc.cssselect(s)
        except Exception as e:
            continue
        sp = spec(s)
        for el in els:
            matched.setdefault(el, []).append(((imp, sp, o), p, resolve(val, v)))
    def prop(el, names):
        best = None
        for key, p, val in matched.get(el, []):
            if p in names and (best is None or key > best[0]): best = (key, val)
        return best[1] if best else None
    def shown(el):
        while el is not None:
            if el.get("hidden") is not None or prop(el, ("display",)) == "none": return False
            el = el.getparent()
        return True
    def colour(el):
        while el is not None:
            c = prop(el, ("color",))
            if c and c.startswith("#"): return c
            el = el.getparent()
        return None
    def back(el):
        while el is not None:
            b = prop(el, ("background", "background-color"))
            if b:
                m = re.search(r"#[0-9a-fA-F]{3,6}\b", b)
                if m: return m.group(0)
            el = el.getparent()
        return None
    out = []
    for el in doc.iter():
        if not isinstance(el.tag, str) or el.tag in ("script", "style", "svg") or el.xpath("ancestor::svg"): continue
        text = (el.text or "").strip()
        if not text and el.tag not in ("button", "a"): continue
        if not shown(el): continue
        c, b = colour(el), back(el)
        if not c or not b: continue
        r = ratio(c, b)
        label = (text or "".join(el.itertext()).strip())[:40]
        out.append((r, el.tag, el.get("class") or el.get("id") or "", label, c, b))
    return out

worst = {}
for dark in (False, True):
    for os_ in ("mac", "win", "any", "phone"):
        steps = os_ if os_ in ("mac", "win") else "both"
        for hover in (False, True):
            for r, tag, cls, label, c, b in check({"data-os": os_, "data-steps": steps}, dark, hover):
                key = (tag, cls, label)
                if key not in worst or r < worst[key][0]:
                    worst[key] = (r, c, b, "dark" if dark else "light", os_, "hover" if hover else "")
fails = [(k, w) for k, w in worst.items() if w[0] < 4.5]
print(f"{len(worst)} pieces of text checked, {len(fails)} under 4.5 to 1")
for (tag, cls, label), (r, c, b, mode, os_, hv) in sorted(worst.items(), key=lambda x: x[1][0])[:int(sys.argv[2]) if len(sys.argv) > 2 else 12]:
    print(f"{r:5.2f}  {c} on {b}  {mode} {os_} {hv}  <{tag} {cls}> {label}")
