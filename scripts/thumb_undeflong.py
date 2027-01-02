# Builds the UndefLong (eight undefeated champions, the losers keep playing) thumbnail (1280 x 720), the layout of thumbs/long/SecLong.jpg, two panels:
#   node scripts/.stills_bare.mjs UndefLong 1 538,585 <dir>   (a stills.mjs copy with inputProps {bare: true})
#   python3 scripts/thumb_undeflong.py <dir> thumbs/long/UndefLong.jpg
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
src, out = sys.argv[1], sys.argv[2]
FONT = os.path.join(os.path.dirname(__file__), "..", "public", "fonts", "Anton-Regular.ttf")
W, H, TOP, BOT = 1280, 720, 170, 96
INK, GOLD, RED, WHITE, GREEN = (18, 12, 22), (255, 214, 64), (214, 38, 42), (255, 255, 255), (22, 130, 62)
band = H - TOP - BOT
th = Image.new("RGB", (W, H), INK); d = ImageDraw.Draw(th)
def text(t, x, y, size, col, box, stroke=0):
    f = ImageFont.truetype(FONT, size)
    while d.textlength(t, font=f) > box: size -= 4; f = ImageFont.truetype(FONT, size)
    d.text((x, y), t, font=f, fill=col, anchor="mm", stroke_width=stroke, stroke_fill=INK)
pw = W // 2
for i, (name, big, small, col) in enumerate([("f0538.jpg", "12 OF 12", "SAID AUBURN", RED), ("f0585.jpg", "WRONG", "IT WASN'T AUBURN", GREEN)]):
    im = Image.open(os.path.join(src, name)).convert("RGB")
    cw = 760; ch = round(cw * band / pw); cx, cy = 600 + 190, 590
    c = im.crop((cx - cw // 2, cy - ch // 2, cx + cw // 2, cy + ch // 2)).resize((pw, band), Image.LANCZOS)
    th.paste(ImageEnhance.Contrast(ImageEnhance.Color(c).enhance(1.12)).enhance(1.06), (i * pw, TOP))
    x = i * pw + 430
    text(big, x, TOP + 130, 150, WHITE, 380, 10)
    d.rectangle((i * pw + 262, TOP + 232, (i + 1) * pw - 22, TOP + 312), fill=col)
    text(small, x + 10, TOP + 272, 56, WHITE, 330)
d.rectangle((pw - 5, TOP, pw + 5, H - BOT), fill=INK)
text("WHICH CHAMPION IS THE WEAKEST?", W // 2, TOP // 2, 132, GOLD, W - 60)
d.rectangle((0, H - BOT, W, H), fill=RED)
text("8 UNDEFEATED TEAMS. LOSE 3 AND YOU ARE LAST.", W // 2, H - BOT // 2, 62, WHITE, W - 60)
th.save(out, quality=93)
