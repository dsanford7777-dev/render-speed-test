# Builds the movie futures long-form (Movies) thumbnail (1280 x 720) from two bare full-size stills: shot "teC" of Movies (the hunter
# machine, frame in src/videos/movies/shots.md) and frame 42 of MoviesLooks (the man and the talking screen).
#   node scripts/.stills_bare.mjs Movies 1 <frame> <dir>
#   python3 scripts/thumb_movies.py <teC.jpg> <f0042.jpg> thumbs/long/Movies.jpg
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
left, right, out = sys.argv[1:4]
FONT = os.path.join(os.path.dirname(__file__), "..", "public", "fonts", "Anton-Regular.ttf")
W, H, TOP, BOT = 1280, 720, 150, 88
INK, GOLD, RED, GREEN, WHITE = (18, 12, 22), (255, 214, 64), (214, 38, 42), (24, 150, 84), (255, 255, 255)
band, half = H - TOP - BOT, W // 2
def cut(src, x0, y0, cw, bright):
    ch = round(cw * band / half); im = Image.open(src).convert("RGB").crop((x0, y0, x0 + cw, y0 + ch)).resize((half, band), Image.LANCZOS)
    return ImageEnhance.Contrast(ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(bright)).enhance(1.15)).enhance(1.06)
th = Image.new("RGB", (W, H), INK); th.paste(cut(left, 400, 215, 960, 1.7), (0, TOP)); th.paste(cut(right, 370, 185, 1180, 1.15), (half, TOP)); d = ImageDraw.Draw(th)
d.rectangle((half - 5, TOP, half + 5, H - BOT), fill=INK)
def line(parts, y, size, box=W - 60, cx=W / 2):
    text = "".join(p for p, _ in parts); f = ImageFont.truetype(FONT, size)
    while d.textlength(text, font=f) > box: size -= 2; f = ImageFont.truetype(FONT, size)
    x = cx - d.textlength(text, font=f) / 2
    for p, c in parts: d.text((x, y), p, font=f, fill=c, anchor="lm"); x += d.textlength(p, font=f)
# the machine's eye, red
d.ellipse((288, TOP + 141, 342, TOP + 195), fill=RED, outline=WHITE, width=5)
def flag(text, cx, col):
    f = ImageFont.truetype(FONT, 62); w = d.textlength(text, font=f); y = TOP + 62
    d.rectangle((cx - w / 2 - 24, y - 44, cx + w / 2 + 24, y + 44), fill=col, outline=INK, width=6); d.text((cx, y), text, font=f, fill=WHITE, anchor="mm")
flag("NOT THIS", 150, RED); flag("THIS", half + 120, GREEN)
line([("4 AIs PICKED ", WHITE), ("OUR FUTURE", GOLD)], TOP // 2, 128)
d.rectangle((0, H - BOT, W, H), fill=RED)
line([("10 OF 12 VOTES WENT TO THE SAME MOVIE.", WHITE)], H - BOT // 2, 62)
th.save(out, quality=93)
