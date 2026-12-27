# Builds the long-form 2 (SecLong) thumbnail (1280 x 720), the same layout as thumbs/long/BracketLong.jpg:
#   node scripts/.stills_bare.mjs SecLong 1 7284 <dir>   (a stills.mjs copy with inputProps {bare: true})
#   python3 scripts/thumb_seclong.py <dir>/f7284.jpg thumbs/long/SecLong.jpg
# Dark headline bar, the Georgia and Alabama coaches from shot "bSay" (cropped), a red bar with the hook line.
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
src, out = sys.argv[1], sys.argv[2]
FONT = os.path.join(os.path.dirname(__file__), "..", "public", "fonts", "Anton-Regular.ttf")
W, H, TOP, BOT = 1280, 720, 236, 88
INK, GOLD, RED, WHITE = (18, 12, 22), (255, 214, 64), (214, 38, 42), (255, 255, 255)
im = Image.open(src).convert("RGB")
band_h = H - TOP - BOT
cw = 1240; ch = round(cw * band_h / W); cx, cy = 700, 560          # around the two coaches
crop = im.crop((cx - cw // 2, cy - ch // 2, cx + cw // 2, cy + ch // 2)).resize((W, band_h), Image.LANCZOS)
crop = ImageEnhance.Color(crop).enhance(1.12); crop = ImageEnhance.Contrast(crop).enhance(1.06)
th = Image.new("RGB", (W, H), INK); th.paste(crop, (0, TOP))
d = ImageDraw.Draw(th)
def line(text, y, size, col, box=W - 80):
    f = ImageFont.truetype(FONT, size)
    while d.textlength(text, font=f) > box: size -= 4; f = ImageFont.truetype(FONT, size)
    d.text((W // 2, y), text, font=f, fill=col, anchor="mm")
line("IS THE SEC OVERRATED?", 70, 108, WHITE)
line("4 AIs. 4 TESTS.", 172, 108, GOLD)
d.rectangle((0, H - BOT, W, H), fill=RED)
line("WE HID THE NAMES. THEN WE MOVED THE TEAMS.", H - BOT // 2, 60, WHITE)
th.save(out, quality=93)
