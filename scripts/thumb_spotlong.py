# Builds the long-form 3 (SpotLong) thumbnail (1280 x 720), the same layout as thumbs/long/SecLong.jpg, three coaches side by side:
#   node scripts/.stills_bare.mjs SpotLong 1 110,6060,10396 <dir>   (a stills.mjs copy with inputProps {bare: true})
#   python3 scripts/thumb_spotlong.py <dir> thumbs/long/SpotLong.jpg
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
src, out = sys.argv[1], sys.argv[2]
FONT = os.path.join(os.path.dirname(__file__), "..", "public", "fonts", "Anton-Regular.ttf")
W, H, TOP, BOT = 1280, 720, 236, 88
INK, GOLD, RED, WHITE = (18, 12, 22), (255, 214, 64), (214, 38, 42), (255, 255, 255)
band = H - TOP - BOT
th = Image.new("RGB", (W, H), INK); d = ImageDraw.Draw(th)
def text(t, x, y, size, col, box):
    f = ImageFont.truetype(FONT, size)
    while d.textlength(t, font=f) > box: size -= 4; f = ImageFont.truetype(FONT, size)
    d.text((x, y), t, font=f, fill=col, anchor="mm")
# frame, name, strip colour
PANELS = [("f0110.jpg", "BOISE STATE", (0, 51, 160)), ("f6060.jpg", "USC", (153, 0, 0)), ("f10396.jpg", "ALABAMA", (158, 27, 50))]
pw = W // 3 + 1
for i, (name, team, col) in enumerate(PANELS):
    im = Image.open(os.path.join(src, name)).convert("RGB")
    cw = 560; ch = round(cw * band / pw); cx, cy = 600, 590
    c = im.crop((cx - cw // 2, cy - ch // 2, cx + cw // 2, cy + ch // 2)).resize((pw, band), Image.LANCZOS)
    c = ImageEnhance.Contrast(ImageEnhance.Color(c).enhance(1.12)).enhance(1.06)
    th.paste(c, (i * W // 3, TOP))
    d.rectangle((i * W // 3, H - BOT - 76, i * W // 3 + pw, H - BOT), fill=col)
    text(team, i * W // 3 + pw // 2, H - BOT - 38, 60, WHITE, pw - 40)
    if i: d.rectangle((i * W // 3 - 4, TOP, i * W // 3 + 4, H - BOT), fill=INK)
text("WHO DESERVED THE LAST SPOT?", W // 2, 70, 108, WHITE, W - 80)
text("3 TEAMS. 3 TESTS.", W // 2, 172, 108, GOLD, W - 80)
d.rectangle((0, H - BOT, W, H), fill=RED)
text("EVERY TEST PICKED A DIFFERENT TEAM", W // 2, H - BOT // 2, 60, WHITE, W - 80)
th.save(out, quality=93)
