# Long-form title-and-thumbnail step (PRODUCTION.md "Long-form title and thumbnail", Dec 31, 2026): builds a 1280 x 720
# thumbnail concept from a <Comp>Thumb / <Comp>Thumb2 / <Comp>Thumb3 still plus at most ~4 words of headline.
#   BROWSER_EXE=/opt/pw-browsers/chromium node scripts/stills.mjs BusesLongThumb2 1 4 /tmp/t
#   python3 scripts/thumb_longform.py buseslong 2 /tmp/t/f0004.jpg out.jpg
#   python3 scripts/thumb_longform.py --sheet <folder> <dir>   (dir holds concept-1/2/3.jpg; writes sheet.jpg: full size + 320 x 180)
# Every headline is backed by src/videos/<folder>/factcheck.md (claim numbers in the comments). Text stays out of the
# bottom-right corner (YouTube's duration badge) and off faces.
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

FONT = os.path.join(os.path.dirname(__file__), "..", "public", "fonts", "Montserrat-Variable.ttf")
INK, GOLD, WHITE, RED = (20, 16, 34), (255, 214, 64), (255, 255, 255), (255, 90, 72)

# (folder, n) -> source composition, headline lines [(text, colour)], anchor ("l" | "r"), x (px from that edge), y of the first line, size
CONCEPTS = {
    # Cyr at the wall of 50 paint strips (claim 1)
    ("buseslong", 1): ("BusesLongThumb", [("PICKED FROM", WHITE), ("50 STRIPS", GOLD)], "r", 60, 110, 130),
    # white, red, yellow and purple buses nose-on (claims 12, 14, 15: no standard color before 1939)
    ("buseslong", 2): ("BusesLongThumb2", [("WHY YELLOW?", GOLD)], "l", 60, 120, 190),
    # Cyr by a yellow bus at the school (claims 3, 45: no federal law, only a guideline)
    ("buseslong", 3): ("BusesLongThumb3", [("NO FEDERAL", WHITE), ("LAW", GOLD)], "r", 60, 160, 160),
    # the B-17 flying at the snowy ridge (claim 1: missing two years)
    ("bomberridge", 1): ("BomberRidgeThumb", [("LOST FOR", WHITE), ("2 YEARS", GOLD)], "l", 60, 800, 150),
    # the B-17 at night, lights on, flying at the dark ridge (claims 29, 54: more than 100 miles off its route)
    ("bomberridge", 2): ("BomberRidgeThumb2", [("100+ MILES", WHITE), ("OFF COURSE", GOLD)], "l", 60, 120, 150),
    # the ten men in front of their B-17 at sunset (claims 1, 15: ten men on board, missing two years)
    ("bomberridge", 3): ("BomberRidgeThumb3", [("10 MEN VANISHED", GOLD)], "l", 60, 100, 140),
    # Huddleston holding up the stone with the fiery eye (claims 9, 11, 14)
    ("craterlong", 1): ("CraterLongThumb", [("A FARMER", WHITE), ("FOUND", WHITE), ("DIAMONDS", GOLD)], "l", 60, 100, 120),
    # Bobbie Oskarson holding up her 8.52-carat diamond (claims 1, 51, 55: whatever you find is yours to keep)
    ("craterlong", 2): ("CraterLongThumb2", [("FINDERS", WHITE), ("KEEPERS", GOLD)], "r", 70, 150, 170),
    # two diamond plants on fire at night (claims 29, 32, 48; the video's own question, line 148: "Bad luck, or sabotage?")
    ("craterlong", 3): ("CraterLongThumb3", [("BAD LUCK OR", WHITE), ("SABOTAGE?", RED)], "l", 60, 110, 140),
}


def font(size):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_axes([900])
    except Exception:
        pass
    return f


def build(folder, n, src, out):
    _, lines, anchor, x0, y0, size = CONCEPTS[(folder, n)]
    im = Image.open(src).convert("RGB").resize((1920, 1080), Image.LANCZOS)
    im = ImageEnhance.Brightness(im).enhance(1.08); im = ImageEnhance.Color(im).enhance(1.15); im = ImageEnhance.Contrast(im).enhance(1.08)
    # one size for all lines, shrunk until the longest fits in 62 % of the width (86 % for a single line)
    while True:
        f = font(size)
        widest = max(ImageDraw.Draw(im).textlength(t, font=f) for t, _ in lines)
        if widest <= (0.86 if len(lines) == 1 else 0.62) * 1920 or size <= 60: break
        size -= 6
    step = int(size * 1.08)
    pos = []
    for i, (t, c) in enumerate(lines):
        w = ImageDraw.Draw(im).textlength(t, font=f)
        x = x0 if anchor == "l" else 1920 - x0 - w
        pos.append((x, y0 + i * step, t, c))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
    for x, y, t, c in pos: ds.text((x + 8, y + 14), t, font=f, fill=(0, 0, 0, 170), anchor="lm", stroke_width=24, stroke_fill=(0, 0, 0, 170))
    b = sh.filter(ImageFilter.GaussianBlur(5)); im.paste(b, (0, 0), b)
    d = ImageDraw.Draw(im)
    for x, y, t, c in pos: d.text((x, y), t, font=f, fill=c, anchor="lm", stroke_width=20, stroke_fill=INK)
    im.resize((1280, 720), Image.LANCZOS).save(out, quality=93)


def sheet(d):
    ims = [Image.open(os.path.join(d, f"concept-{i}.jpg")).convert("RGB") for i in (1, 2, 3)]
    W, H, g = 1280, 720, 40
    sh = Image.new("RGB", (3 * W + 4 * g, H + 180 + 3 * g + 60), (30, 30, 36))
    dr = ImageDraw.Draw(sh); lf = font(40)
    for i, im in enumerate(ims):
        x = g + i * (W + g)
        dr.text((x, g // 2 + 4), f"Concept {i + 1}", font=lf, fill=WHITE)
        sh.paste(im, (x, g + 40))
        sh.paste(im.resize((320, 180), Image.LANCZOS), (x, g + 40 + H + g))
        dr.text((x + 340, g + 40 + H + g + 70), "320 x 180 (phone size)", font=font(30), fill=(200, 200, 200))
    sh.save(os.path.join(d, "sheet.jpg"), quality=90)


if __name__ == "__main__":
    if sys.argv[1] == "--sheet":
        sheet(sys.argv[2])
    else:
        build(sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4])
