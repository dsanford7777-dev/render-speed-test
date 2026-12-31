# Builds the survival tournament long-form (Hideout) thumbnail (1280 x 720) from a bare full-size still of the last HideoutLooks frame:
#   python3 scripts/thumb_hideout.py <dir>/f000NN.jpg thumbs/long/Hideout.jpg
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
src, out = sys.argv[1], sys.argv[2]
FONT = os.path.join(os.path.dirname(__file__), "..", "public", "fonts", "Anton-Regular.ttf")
W, H, TOP, BOT = 1280, 720, 150, 88
INK, GOLD, RED, WHITE = (18, 12, 22), (255, 214, 64), (214, 38, 42), (255, 255, 255)
im = Image.open(src).convert("RGB"); band = H - TOP - BOT
cw = int(sys.argv[3]) if len(sys.argv) > 3 else 1760; ch = round(cw * band / W); x0 = (1920 - cw) // 2; y0 = int(sys.argv[4]) if len(sys.argv) > 4 else 200
crop = im.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, band), Image.LANCZOS)
crop = ImageEnhance.Brightness(ImageEnhance.Contrast(ImageEnhance.Color(crop).enhance(1.15)).enhance(1.06)).enhance(1.12)
th = Image.new("RGB", (W, H), INK); th.paste(crop, (0, TOP)); d = ImageDraw.Draw(th)
def line(parts, y, size, box=W - 60):
    text = "".join(p for p, _ in parts); f = ImageFont.truetype(FONT, size)
    while d.textlength(text, font=f) > box: size -= 2; f = ImageFont.truetype(FONT, size)
    x = (W - d.textlength(text, font=f)) / 2
    for p, c in parts: d.text((x, y), p, font=f, fill=c, anchor="lm"); x += d.textlength(p, font=f)
line([("4 AIs HUNT ", WHITE), ("4 HUMANS", GOLD)], TOP // 2, 128)
d.rectangle((0, H - BOT, W, H), fill=RED)
line([("WHICH AI WOULD YOU TRUST WITH YOUR LIFE?", WHITE)], H - BOT // 2, 62)
th.save(out, quality=93)
