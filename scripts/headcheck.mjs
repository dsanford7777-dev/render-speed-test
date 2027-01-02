// Quick head framing test for a long-form kit, no pictures: projects every head on every 5th frame with the shot's camera
// and lists the ones the framing check (world.qa + bridge/checks.ts) would flag at the sides. Run scripts/plancheck.mjs first.
// usage: node scripts/headcheck.mjs <folder> [--tall]   (--tall: a 1080 x 1920 Short)
const M = await import(`/tmp/_plancheck_${process.argv[2]}.mjs?` + Date.now());
const ASP = process.argv.includes("--tall") ? 9 / 16 : 16 / 9, X = 0.72, Y0 = 1 - 2 * 0.85, Y1 = 1 - 2 * 0.52, S = (a, b) => a.map((v, i) => v - b[i]), D = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0);
const C = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], U = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
let bad = 0;
for (const s of M.SHOTS) { const res = {};
  for (let f = s.a; f < s.b; f += 5) { const st = M.specAt(s, f), c = st.cam, F = U(S(c.look, c.pos)), R = U(C(F, [0, 1, 0])), T = C(R, F), t = Math.tan((c.fov * Math.PI) / 360);
    for (const q of st.people ?? []) { const k = q.s ?? 1, pr = (dx, y) => { const v = S([q.p[0] + R[0] * dx, q.p[1] + y * k, q.p[2] + R[2] * dx], c.pos), z = D(v, F); return [D(v, R) / z / t / ASP, D(v, T) / z / t]; };
      const [x0, y0] = pr(-0.27 * k, 1.2), [x1, y1] = pr(0.27 * k, 1.68), o = (res[q.who] ??= { hi: -9, lo: 9, r: 0, e: 0, extra: !!q.extra });
      o.hi = Math.max(o.hi, x1); o.lo = Math.min(o.lo, x0); if (!q.extra && x1 - X > (x1 - x0) / 3 && y0 < Y1 && y1 > Y0) o.r = Math.max(o.r, x1 - X - (x1 - x0) / 3); if (x1 > 1 || x0 < -1) o.e = 1; } }
  const all = Object.entries(res), b = all.filter(([, o]) => (o.r || (o.e && !o.extra)));
  if (b.length) { bad++; console.log(s.id, s.g, all.map(([w, o]) => `${w} ${o.lo.toFixed(2)}..${o.hi.toFixed(2)}${o.r ? ` RIGHT +${o.r.toFixed(3)}` : ""}${o.e ? " EDGE" : ""}`).join(" | ")); } }
console.log(bad ? `${bad} shots to fix` : "PASS");
