#!/usr/bin/env python3
"""Turn the pages downloaded for the story-of-2026 fact sheet into the plain-text excerpts kept in story-2026/sources/.

  python3 experiments/cfp/story_sources.py <folder of downloaded pages> experiments/cfp/story-2026

The downloads (raw wikitext of Wikipedia articles, HTML of news pages) are made by the repo's fetch-files workflow; this
script changes no word of them. For a Wikipedia article it keeps the infobox (as "name = value" lines), the lead and
the sections named in story-2026/sources.json, and takes out footnotes, templates, link brackets and bold/italic marks.
For an HTML page it takes out the tags and keeps the lines between the two markers named in sources.json (for a news
article only the lines the sheet draws on, listed under "only", so that no article is copied whole).
check_story.py looks every fact of the sheet up in the files written here.
"""
import html, json, os, re, sys


def balanced(t, start):
    """End index of the {{...}} template that starts at t[start]."""
    depth, i = 0, start
    while i < len(t):
        if t.startswith("{{", i):
            depth += 1; i += 2
        elif t.startswith("}}", i):
            depth -= 1; i += 2
            if depth == 0:
                return i
        else:
            i += 1
    return len(t)


def template(s):
    """What a template leaves behind: the text of the few that only format text, nothing for the rest."""
    inner = s[2:-2]
    parts = inner.split("|")
    name = parts[0].strip().lower()
    args = [p for p in parts[1:] if "=" not in p.split("[[")[0]]
    if name in ("nbsp", "space", "spaces", "thinsp", "hsp"):
        return " "
    if name in ("snd", "spnd", "ndash", "en dash", "snds", "spaced ndash"):
        return " – "
    if name in ("mdash", "emdash", "em dash", "spaced em dash"):
        return " — "
    if name in ("convert", "cvt") and len(args) >= 2:
        return f"{args[0].strip()} {args[1].strip()}"
    if name in ("usd", "us$", "eur", "€", "gbp", "£") and args:
        return {"usd": "$", "us$": "US$", "eur": "€", "€": "€", "gbp": "£", "£": "£"}[name] + args[0].strip()
    if name in ("nowrap", "nobr", "small", "circa", "c.", "formatnum", "val", "lang", "langx", "transliteration", "abbr", "nobold",
                "ubl", "unbulleted list", "plainlist", "flatlist", "hlist", "flag", "flagicon", "flagcountry", "ship", "mv", "uss", "hms",
                "start date", "end date", "start date and age", "date", "dts", "as of", "ill", "interlanguage link", "sic", "not a typo"):
        keep = args[1:] if name in ("lang", "langx", "transliteration") and len(args) > 1 else args
        if name in ("flagicon",):
            return ""
        if name in ("start date", "end date", "start date and age", "dts"):
            return "-".join(a.strip() for a in args if a.strip().isdigit())
        if name == "circa" or name == "c.":
            return "c. " + " ".join(a.strip() for a in keep)
        if name in ("ship", "mv", "uss", "hms"):
            return (name.upper() + " " if name != "ship" else "") + " ".join(a.strip() for a in keep[:2])
        if name == "as of":
            return "As of " + "-".join(a.strip() for a in keep)
        return ", ".join(a.strip() for a in keep if a.strip()) if name in ("ubl", "unbulleted list", "hlist") else " ".join(a.strip() for a in keep)
    return ""


def clean(t):
    t = re.sub(r"<!--.*?-->", "", t, flags=re.S)
    t = re.sub(r"<ref[^>]*/>", "", t)
    t = re.sub(r"<ref[^>]*>.*?</ref>", "", t, flags=re.S)
    for _ in range(8):                                   # innermost templates first
        new = re.sub(r"\{\{[^{}]*\}\}", lambda m: template(m.group(0)), t)
        if new == t:
            break
        t = new
    t = re.sub(r"\[\[(?:File|Image|Category):[^\[\]]*(?:\[\[[^\]]*\]\][^\[\]]*)*\]\]", "", t)
    t = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", t)
    t = re.sub(r"\[https?://\S+ ([^\]]*)\]", r"\1", t)
    t = re.sub(r"'''?", "", t)
    t = re.sub(r"(?i)<br\s*/?>", " ", t)
    t = re.sub(r"</?(?:small|sub|sup|div|span|center|noinclude|onlyinclude|includeonly|u|s|b|i|abbr|blockquote|gallery|nowiki)[^>]*>", "", t)
    t = html.unescape(t).replace(" ", " ").replace(" ", " ").replace(" ", " ")
    t = re.sub(r"[ \t]+", " ", t)
    return t


def infobox(raw):
    """The first infobox as 'name = value' lines (its footnotes and inner templates cleaned like the rest)."""
    m = re.search(r"\{\{\s*Infobox", raw, flags=re.I)
    if not m:
        return "", raw
    end = balanced(raw, m.start())
    box = raw[m.start() + 2:end - 2]
    box = re.sub(r"<!--.*?-->", "", box, flags=re.S)
    box = re.sub(r"<ref[^>]*/>", "", box)
    box = re.sub(r"<ref[^>]*>.*?</ref>", "", box, flags=re.S)
    lines = []
    for part in re.split(r"\n\s*\|", box)[1:]:
        if "=" not in part:
            continue
        k, v = part.split("=", 1)
        v = re.sub(r"\s+", " ", clean(v.replace("\n*", "; ").replace("\n", " "))).strip(" ;")
        if v and not re.search(r"(?i)image|caption|map|coord|alt|width|logo|flag|website|style|label", k):
            lines.append(f"{k.strip()} = {v}")
    return "\n".join(lines), raw[:m.start()] + raw[end:]


def captions(raw):
    """The footer of the lead picture collage ({{multiple image}}): the captions of the year's pictures."""
    m = re.search(r"\{\{\s*multiple image", raw, flags=re.I)
    if not m:
        return ""
    body = raw[m.start():balanced(raw, m.start()) - 2]
    f = re.search(r"\|\s*footer\s*=", body)
    return re.sub(r"\n\s*\n+", "\n", clean(body[f.end():])).strip() if f else ""


def wikipedia(raw, sections, with_captions=False):
    box, rest = infobox(raw)
    heads = list(re.finditer(r"^(==+)\s*(.*?)\s*\1\s*$", rest, flags=re.M))
    lead = rest[:heads[0].start()] if heads else rest
    out = []
    if box:
        out += ["INFOBOX", box, ""]
    if with_captions and captions(raw):
        out += ["PICTURE CAPTIONS", captions(raw), ""]
    out += ["LEAD", re.sub(r"\n\s*\n+", "\n", clean(lead)).strip(), ""]
    for want in sections:
        for i, h in enumerate(heads):
            if clean(h.group(2)).strip().lower() == want.lower():
                level = len(h.group(1))
                end = next((x.start() for x in heads[i + 1:] if len(x.group(1)) <= level), len(rest))
                out += [f"SECTION: {clean(h.group(2)).strip()}", re.sub(r"\n\s*\n+", "\n", clean(rest[h.end():end])).strip(), ""]
                break
        else:
            sys.exit(f"no section {want!r}")
    return "\n".join(out).rstrip() + "\n"


def page(raw, first, last, only=None):
    t = re.sub(r"(?is)<(script|style|noscript|svg)[^>]*>.*?</\1>", " ", raw)
    t = re.sub(r"(?i)<(br|/p|/li|/h[1-6]|/div|/tr)[^>]*>", "\n", t)
    t = html.unescape(re.sub(r"<[^>]+>", " ", t)).replace(" ", " ")
    lines = [re.sub(r"\s+", " ", x).strip() for x in t.split("\n")]
    lines = [x for x in lines if x]
    a = next((i for i, x in enumerate(lines) if x.startswith(first)), None)
    b = next((i for i, x in enumerate(lines) if x.startswith(last) and (a is None or i > a)), None)
    if a is None or b is None:
        sys.exit(f"marker not found: {first!r} / {last!r}")
    lines = [x for x in lines[a:b + 1] if "class='image" not in x]
    if only:                                   # keep just the lines the sheet draws on (they begin with one of these)
        lines = [x for i, x in enumerate(lines) if any(x.startswith(p) for p in only) and x not in lines[:i]]
    return "\n".join(lines) + "\n"


def main(rawdir, folder):
    cfg = json.load(open(os.path.join(folder, "sources.json"), encoding="utf-8"))
    out = os.path.join(folder, "sources")
    os.makedirs(out, exist_ok=True)
    for name, c in sorted(cfg["files"].items()):
        raw = open(os.path.join(rawdir, c["download"]), encoding="utf-8", errors="replace").read()
        text = (wikipedia(raw, c.get("sections", []), c.get("captions", False)) if c["kind"] == "wikipedia"
                else page(raw, c["from"], c["to"], c.get("only")))
        open(os.path.join(out, name), "w", encoding="utf-8").write(text)
        print(f"{name}: {len(text):,} characters")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
