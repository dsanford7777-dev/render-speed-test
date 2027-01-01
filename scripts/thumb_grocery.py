# Builds the grocery long-form (Grocery) thumbnail (1280 x 720) from a bare full-size still of shot "obB" (the onions):
#   node scripts/.stills_bare.mjs Grocery 1 9325 <dir>
#   python3 scripts/thumb_grocery.py <dir>/f09325.jpg thumbs/long/Grocery.jpg
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
src, out = sys.argv[1], sys.argv[2]
FONT = os.path.join(os.path.dirname(__file__), "..", "public", "fonts", "Anton-Regular.ttf")
W, H, TOP, BOT = 1280, 720, 150, 88
INK, GOLD, RED, WHITE = (18, 12, 22), (255, 214, 64), (214, 38, 42), (255, 255, 255)
im = Image.open(src).convert("RGB"); band = H - TOP - BOT
cw = 1640; ch = round(cw * band / W); x0, y0 = 150, 175      # the onions, Mark and Luke
crop = im.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, band), Image.LANCZOS)
crop = ImageEnhance.Contrast(ImageEnhance.Color(crop).enhance(1.15)).enhance(1.06)
th = Image.new("RGB", (W, H), INK); th.paste(crop, (0, TOP)); d = ImageDraw.Draw(th)
def line(parts, y, size, box=W - 60):
    text = "".join(p for p, _ in parts); f = ImageFont.truetype(FONT, size)
    while d.textlength(text, font=f) > box: size -= 2; f = ImageFont.truetype(FONT, size)
    x = (W - d.textlength(text, font=f)) / 2
    for p, c in parts: d.text((x, y), p, font=f, fill=c, anchor="lm"); x += d.textlength(p, font=f)
line([("93 LB OF ", WHITE), ("ONIONS", GOLD), ("?!", WHITE)], TOP // 2, 128)
d.rectangle((0, H - BOT, W, H), fill=RED)
line([("4 AIs. A FAMILY OF 4. $500 A MONTH.", WHITE)], H - BOT // 2, 62)
th.save(out, quality=93)
