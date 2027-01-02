# Builds the career picks long-form (Careers) thumbnail (1280 x 720) from two bare full-size stills, shots "feB" (Luke and
# his savings) and "c2B" (Maya and her loans):
#   node scripts/.stills_bare.mjs Careers 1 <feB middle>,<c2B middle> <dir>
#   python3 scripts/thumb_careers.py <dir>/<feB>.jpg <dir>/<c2B>.jpg thumbs/long/Careers.jpg
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
left, right, out = sys.argv[1:4]
FONT = os.path.join(os.path.dirname(__file__), "..", "public", "fonts", "Anton-Regular.ttf")
W, H, TOP, BOT = 1280, 720, 150, 88
INK, GOLD, RED, WHITE = (18, 12, 22), (255, 214, 64), (214, 38, 42), (255, 255, 255)
band = H - TOP - BOT; th = Image.new("RGB", (W, H), INK)
def half(src, x, box):
    im = Image.open(src).convert("RGB"); x0, y0, cw = box; hw = W // 2 - 4; ch = round(cw * band / hw)
    c = im.crop((x0, y0, x0 + cw, y0 + ch)).resize((hw, band), Image.LANCZOS)
    th.paste(ImageEnhance.Contrast(ImageEnhance.Color(c).enhance(1.15)).enhance(1.06), (x, TOP))
half(left, 0, (300, 60, 1290)); half(right, W // 2 + 4, (400, 60, 1290))
d = ImageDraw.Draw(th)
def line(parts, y, size, box=W - 60):
    text = "".join(p for p, _ in parts); f = ImageFont.truetype(FONT, size)
    while d.textlength(text, font=f) > box: size -= 2; f = ImageFont.truetype(FONT, size)
    x = (W - d.textlength(text, font=f)) / 2
    for p, c in parts: d.text((x, y), p, font=f, fill=c, anchor="lm"); x += d.textlength(p, font=f)
line([("TRADE", GOLD), (" OR ", WHITE), ("COLLEGE", GOLD), ("?", WHITE)], TOP // 2, 128)
d.rectangle((0, H - BOT, W, H), fill=RED)
line([("4 AIs PICK FOR THE SAME TWINS", WHITE)], H - BOT // 2, 62)
th.save(out, quality=93)
