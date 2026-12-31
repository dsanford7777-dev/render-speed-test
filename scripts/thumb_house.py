# Builds the $100,000 house long-form (House) thumbnail (1280 x 720) from a bare full-size still of shot "hookS" (the agreed house, tornado behind):
#   node scripts/.stills_bare.mjs House 1 400 <dir>
#   python3 scripts/thumb_house.py <dir>/f0400.jpg thumbs/long/House.jpg
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
src, out = sys.argv[1], sys.argv[2]
FONT = os.path.join(os.path.dirname(__file__), "..", "public", "fonts", "Anton-Regular.ttf")
W, H, TOP, BOT = 1280, 720, 132, 92
INK, GOLD, RED, WHITE = (18, 12, 22), (255, 214, 64), (214, 38, 42), (255, 255, 255)
im = Image.open(src).convert("RGB"); band = H - TOP - BOT
cw = 1840; ch = round(cw * band / W); x0, y0 = 80, 72      # the tornado, the house and the two owners
crop = im.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, band), Image.LANCZOS)
crop = ImageEnhance.Contrast(ImageEnhance.Color(crop).enhance(1.15)).enhance(1.06)
th = Image.new("RGB", (W, H), INK); th.paste(crop, (0, TOP)); d = ImageDraw.Draw(th)
def line(parts, y, size, box=W - 60):
    text = "".join(p for p, _ in parts); f = ImageFont.truetype(FONT, size)
    while d.textlength(text, font=f) > box: size -= 2; f = ImageFont.truetype(FONT, size)
    x = (W - d.textlength(text, font=f)) / 2
    for p, c in parts: d.text((x, y), p, font=f, fill=c, anchor="lm"); x += d.textlength(p, font=f)
line([("4 AIs, ", WHITE), ("$100,000", GOLD), (", 1 HOUSE", WHITE)], TOP // 2, 116)
d.rectangle((0, H - BOT, W, H), fill=RED)
line([("GUESS WHAT THEY LEFT OUT.", WHITE)], H - BOT // 2, 72)
th.save(out, quality=93)
