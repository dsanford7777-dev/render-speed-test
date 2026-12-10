"""Make the QR code for each sponsor spot: public/sponsors/<id>/qr.png, from `qrUrl` in src/videos/shared/sponsors.ts.
Needs `pip install segno`. Error correction Q (survives video compression; kept below H so the code stays coarse enough to scan off a screen), dark
modules in the card's ink colour on white, a 4-module quiet zone. Run again after changing a qrUrl, then commit."""
import pathlib, re, segno
src = pathlib.Path("src/videos/shared/sponsors.ts").read_text()
for m in re.finditer(r'\n  (\w+): \{\n    id: "\1",.*?qrUrl: "([^"]+)"(?: \+ UTM)?,', src, re.S):
    sid, url = m.group(1), m.group(2)
    if re.search(rf'\n  {sid}: \{{.*?qrUrl: "[^"]+" \+ UTM', src, re.S):
        url += re.search(r'const UTM = "([^"]+)"', src).group(1)
    out = pathlib.Path("public/sponsors") / sid / "qr.png"
    q = segno.make(url, error="q", micro=False)
    q.save(str(out), scale=20, border=4, dark="#120c16", light="#ffffff")
    print(f"{sid}: version {q.version}, {url} -> {out}")
