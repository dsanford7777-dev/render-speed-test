# Builds the ElecLong thumbnail (1280 x 720): four players side by side under the headline, no captions in the frames.
#   node scripts/.stills_bare.mjs ElecLong 1 <frames> <dir>   (a stills.mjs copy with inputProps {bare: true})
#   python3 scripts/thumb_eleclong.py out.jpg <frame.jpg>:<face x> ...   (four frames, left to right)
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
out, src = sys.argv[1], sys.argv[2:]
FONT = os.path.join(os.path.dirname(__file__), "..", "public", "fonts", "Anton-Regular.ttf")
W, H, TOP, BOT = 1280, 720, 236, 88
INK, GOLD, RED, WHITE = (18, 12, 22), (255, 214, 64), (214, 38, 42), (255, 255, 255)
band = H - TOP - BOT; pw = W // len(src)
th = Image.new("RGB", (W, H), INK); d = ImageDraw.Draw(th)
for i, s in enumerate(src):
    f, x, y = s.split(":"); im = Image.open(f).convert("RGB"); cw = 345; ch = round(cw * band / pw)
    c = im.crop((int(x) - cw // 2, int(y) - 150, int(x) + cw // 2, int(y) - 150 + ch)).resize((pw, band), Image.LANCZOS)
    th.paste(ImageEnhance.Contrast(ImageEnhance.Color(c).enhance(1.12)).enhance(1.06), (i * pw, TOP))
    if i: d.rectangle((i * pw - 4, TOP, i * pw + 3, H - BOT), fill=INK)
def line(text, y, size, col, box=W - 80):
    f = ImageFont.truetype(FONT, size)
    while d.textlength(text, font=f) > box: size -= 4; f = ImageFont.truetype(FONT, size)
    d.text((W // 2, y), text, font=f, fill=col, anchor="mm")
line("MOST ELECTRIFYING", 70, 118, WHITE)
line("COLLEGE PLAYERS EVER", 176, 100, GOLD)
d.rectangle((0, H - BOT, W, H), fill=RED)
line("4 AIs RANKED 16. THEN THEY VOTED.", H - BOT // 2, 62, WHITE)
th.save(out, quality=93)
