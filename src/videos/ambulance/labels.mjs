// Lists everything written on screen (labels, and every board with its last state) with the words spoken over it, for the
// label check: node scripts/plancheck.mjs ambulance; node src/videos/ambulance/labels.mjs > <file>. Needs plancheck's bundle in /tmp.
const M = await import("/tmp/_plancheck_ambulance.mjs"), F = M.FPS ?? 30, W = M.words();
const said = (a, b) => W.filter((w) => w.s * F >= a - 6 && w.s * F < b).map((w) => w.w).join(" ");
const flat = (x) => Array.isArray(x) ? x.map(flat).join(" ; ") : x && typeof x === "object" ? Object.entries(x).map(([k, v]) => `${k}: ${flat(v)}`).join(" | ") : String(x);
for (const s of M.SHOTS) {
  const out = [], fs = [s.a + 1, s.b - 2];
  const bd = M.specAt(s, fs[1]).board;
  if (bd) { const k = bd.b.key, i = k.indexOf("["); const a = JSON.parse(k.slice(i)); out.push(`  BOARD (${k.slice(0, i)}) ` + a.slice(1).map(flat).join(" || ")); }
  for (const it of M.ITEMS()) if (it.f0 >= s.a && it.f0 < s.b) out.push(`  LABEL ${it.kind}: "${it.text}"${it.sub ? ` / "${it.sub}"` : ""} from ${(it.f0 / F).toFixed(1)}s`);
  if (out.length) console.log(`[${s.g}] ${(s.a / F).toFixed(1)}-${(s.b / F).toFixed(1)}s SAID: ${said(s.a, s.b)}\n${out.join("\n")}`);
}
