# Builds the San Francisco ambulances (Ambulance) thumbnail (1280 x 720) from two bare full-size stills: the middle of shot "jobE" (GPT
# smiling in the dispatch room) and the first frames of shot "noC" (six ambulances at the station).
#   node scripts/.stills_bare.mjs Ambulance 1 10100,751 <dir>
#   python3 scripts/thumb_ambulance.py <dir>/f0751.jpg <dir>/f10100.jpg thumbs/long/Ambulance.jpg
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
gpt, amb, out = sys.argv[1:4]
FONT = os.path.join(os.path.dirname(__file__), "..", "public", "fonts", "Anton-Regular.ttf")
W, H, TOP, BOT, L = 1280, 720, 150, 88, 430
INK, GOLD, RED, WHITE = (18, 12, 22), (255, 214, 64), (214, 38, 42), (255, 255, 255)
band = H - TOP - BOT
def cut(src, x0, y0, cw, w, bright=1.0):
    ch = round(cw * band / w); im = Image.open(src).convert("RGB").crop((x0, y0, x0 + cw, y0 + ch)).resize((w, band), Image.LANCZOS)
    return ImageEnhance.Contrast(ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(bright)).enhance(1.15)).enhance(1.06)
AX, AY, AW = 215, 60, 1640; k = (W - L) / AW
th = Image.new("RGB", (W, H), INK); th.paste(cut(gpt, 1010, 325, 420, L, 1.25), (0, TOP)); th.paste(cut(amb, AX, AY, AW, W - L, 1.05), (L, TOP)); d = ImageDraw.Draw(th)
d.rectangle((L - 5, TOP, L + 5, H - BOT), fill=INK)
# the six ambulances, each crossed out
for ax in (404, 688, 950, 1230, 1462, 1690):
    x, y, r = L + (ax - AX) * k, TOP + (725 - AY) * k, 46
    for c, ww in ((WHITE, 30), (RED, 18)):
        for a, b in (((x - r, y - r), (x + r, y + r)), ((x - r, y + r), (x + r, y - r))): d.line((*a, *b), fill=c, width=ww)
def line(parts, y, size, box=W - 60):
    text = "".join(p for p, _ in parts); f = ImageFont.truetype(FONT, size)
    while d.textlength(text, font=f) > box: size -= 2; f = ImageFont.truetype(FONT, size)
    x = (W - d.textlength(text, font=f)) / 2
    for p, c in parts: d.text((x, y), p, font=f, fill=c, anchor="lm"); x += d.textlength(p, font=f)
line([("THIS AI CUT ", WHITE), ("1,000 HOURS", GOLD)], TOP // 2, 128)
d.rectangle((0, H - BOT, W, H), fill=RED)
line([("THEN SAID IT ADDED AMBULANCES.", WHITE)], H - BOT // 2, 62)
th.save(out, quality=93)
