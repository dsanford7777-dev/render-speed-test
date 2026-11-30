# Contact sheet from stills: python3 scripts/sheet.py <dir> <out.jpg> [cols] [labels.json: {frame: label}]
import sys, glob, json, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 8
labels = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else {}
fs = sorted(glob.glob(os.path.join(d, "f*.jpg")))
ims = [Image.open(f) for f in fs]; w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (w * cols, (h + 22) * rows), "#111")
dr = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = (i % cols) * w, (i // cols) * (h + 22); sheet.paste(im, (x, y + 22))
    n = str(int(os.path.basename(f)[1:-4])); dr.text((x + 4, y + 4), f"{n} {labels.get(n, '')}", fill="#fff")
sheet.save(out, quality=82); print(out, sheet.size)
