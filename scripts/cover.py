# Builds a Shorts cover (1080 x 1920 JPG) for the AIRunsEverything channel: a big block of topic
# text on top, one frame of the video below it, and a strip with the hook over the caption line.
#   python3 scripts/cover.py <Name> [out.jpg]        one cover from thumbs/covers/covers.json
#   python3 scripts/cover.py --all                   every cover, into thumbs/covers/<Name>.jpg
#   python3 scripts/cover.py --sheet out.jpg [Name ...]   a contact sheet at profile-grid size
# The frame comes from thumbs/covers/src/<Name>.jpg (a 1080 x 1920 frame grabbed from the release:
#   ffmpeg -ss <seconds> -i <Name>.mp4 -frames:v 1 -q:v 2 thumbs/covers/src/<Name>.jpg).
# The profile grid crops about 60 px off the top and bottom, puts a menu in the top right corner
# and the view count in the bottom left, so the big text stays clear of those.
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, "thumbs", "covers")
FONT = os.path.join(ROOT, "public", "fonts", "Anton-Regular.ttf")
W, H = 1080, 1920
BLOCK_H = 840          # height of the text block
PAD = 56               # side margin of the text
WHITE, YELLOW, INK = (255, 255, 255), (255, 214, 64), (14, 14, 26)
# one colour family per series, so the grid can be scanned by colour as well as by words
THEMES = {
    "football": {"block": (11, 70, 38), "edge": YELLOW, "kicker": (255, 214, 64), "kink": INK, "strip": (214, 40, 40)},
    "christmas": {"block": (122, 18, 26), "edge": (255, 214, 64), "kicker": (255, 214, 64), "kink": INK, "strip": (22, 96, 52)},
    "town": {"block": (20, 28, 68), "edge": (255, 170, 40), "kicker": (60, 200, 190), "kink": INK, "strip": (214, 40, 40)},
}


def font(size):
    return ImageFont.truetype(FONT, size)


def fit(draw, text, width, start, floor=60):
    size = start
    while size > floor:
        f = font(size)
        l, t, r, b = draw.textbbox((0, 0), text, font=f)
        if r - l <= width:
            return f
        size -= 4
    return font(floor)


def build(name, cfg):
    th = THEMES[cfg["theme"]]
    src = Image.open(os.path.join(DIR, "src", f"{name}.jpg")).convert("RGB").resize((W, H), Image.LANCZOS)
    zoom = cfg.get("zoom", 1.25)
    big = src.resize((round(W * zoom), round(H * zoom)), Image.LANCZOS)
    # focus = the point of the source frame (0..1) that lands at `at` on the cover
    # (default: the character's face, which the videos keep at 45% of the height, just under the block)
    fx, fy = cfg.get("focus", [0.5, 0.45])
    ax, ay = cfg.get("at", [0.5, 0.552])
    ox = min(max(round(fx * big.width - ax * W), 0), big.width - W)
    oy = min(max(round(fy * big.height - ay * H), -BLOCK_H), big.height - H)  # the block hides a gap on top
    im = Image.new("RGB", (W, H), th["block"])
    im.paste(big, (-ox, -oy))
    d = ImageDraw.Draw(im)

    # the text block
    d.rectangle((0, 0, W, BLOCK_H), fill=th["block"])
    d.rectangle((0, BLOCK_H, W, BLOCK_H + 18), fill=th["edge"])
    y = 92
    kf = font(58)
    kl, kt, kr, kb = d.textbbox((0, 0), cfg["kicker"], font=kf)
    d.rounded_rectangle((PAD, y, PAD + (kr - kl) + 48, y + 92), radius=16, fill=th["kicker"])
    d.text((PAD + 24, y + 46), cfg["kicker"], font=kf, fill=th["kink"], anchor="lm")
    y += 92 + 26
    lines = cfg["lines"]
    room = BLOCK_H - y - 30
    # every big line is fitted to the full width, then all are scaled down together if too tall
    fonts = [fit(d, t, W - 2 * PAD, 420) for t, _ in lines]
    def heights(fs):
        return [f.getbbox("H")[3] - f.getbbox("H")[1] for f in fs]
    gap = 30
    total = sum(heights(fonts)) + gap * (len(lines) - 1)
    if total > room:
        k = room / total
        fonts = [font(int(f.size * k)) for f in fonts]
        gap = int(gap * k)
        total = sum(heights(fonts)) + gap * (len(lines) - 1)
    y += (room - total) // 2
    for (text, colour), f in zip(lines, fonts):
        top = f.getbbox("H")[1]
        h = f.getbbox("H")[3] - top
        d.text((PAD, y - top), text, font=f, fill=YELLOW if colour == "y" else WHITE)
        y += h + gap

    # the hook strip, laid over the video's own caption line
    if cfg.get("strip"):
        # the videos' caption line sits at 59.5-67% of the frame's height; the strip follows it
        sy = cfg.get("strip_y", round(ay * H + (0.595 - fy) * zoom * H))
        sh = cfg.get("strip_h", max(170, round(0.075 * zoom * H)))
        sf = fit(d, cfg["strip"], W - 2 * PAD, 128, 48)
        top = sf.getbbox("H")[1]
        h = sf.getbbox("H")[3] - top
        d.rectangle((0, sy - 10, W, sy), fill=INK)
        d.rectangle((0, sy, W, sy + sh), fill=th["strip"])
        d.rectangle((0, sy + sh, W, sy + sh + 10), fill=INK)
        d.text((W // 2, sy + (sh - h) // 2 - top), cfg["strip"], font=sf, fill=WHITE, anchor="ma")
    return im


def main():
    covers = json.load(open(os.path.join(DIR, "covers.json"), encoding="utf-8"))
    a = sys.argv[1:]
    if a and a[0] == "--all":
        for name, cfg in covers.items():
            build(name, cfg).save(os.path.join(DIR, f"{name}.jpg"), quality=92)
            print("wrote", name)
    elif a and a[0] == "--sheet":
        names = a[2:] or list(covers)
        cw, ch, cols = 360, 600, 3          # the profile grid shows covers cropped to 3:5
        rows = -(-len(names) // cols)
        sheet = Image.new("RGB", (cols * cw + (cols - 1) * 6, rows * ch + (rows - 1) * 6), (15, 15, 15))
        for i, n in enumerate(names):
            c = build(n, covers[n]).crop((0, 60, W, H - 60)).resize((cw, ch), Image.LANCZOS)
            sheet.paste(c, ((i % cols) * (cw + 6), (i // cols) * (ch + 6)))
        sheet.save(a[1], quality=90)
    else:
        name = a[0]
        out = a[1] if len(a) > 1 else os.path.join(DIR, f"{name}.jpg")
        build(name, covers[name]).save(out, quality=92)


if __name__ == "__main__":
    main()
