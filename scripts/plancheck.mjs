// Shot check before any render (Stage 7 of the Dec 9, 2026 workflow). Run from the repo root:
//   node scripts/plancheck.mjs <folder> [--stills] [--scale 0.5]
// Reads src/videos/<folder>/story.ts (SHOTS, specAt, ITEMS, whipAt), its timeline.ts (words), its factcheck.md and the
// artifact log public/<folder>/artifacts/sources.json (when the Short uses real artifacts), and:
//   - writes src/videos/<folder>/shots.md: every shot with its frames, time range, the words spoken over it, and whether the
//     camera moves;
//   - writes public/<folder>/timing.json: the spoken words with their times, every cut (and whether it whips), every label
//     (scripts/mix_short.py places the music and sound effects from it);
//   - with --stills, writes stills.json (one frame per shot, the middle) and public/<folder>/contact-labels.json, for the
//     pre-render contact sheet (PRODUCTION.md, "Contact sheet gate");
//   - exits 1 and lists every problem:
//       * the same camera angle twice in a row (two cuts that look the same: same set, page and people, direction within
//         12 degrees, position within a fifth of the viewing distance, lens within 25 %);
//       * a shot longer than 6 s whose camera does not move;
//       * factcheck.md missing, not starting with VERIFIED, or a label (stamp, pill, callout) whose words are not listed
//         as verified under "On-screen text";
//       * an artifact without a primary and a backup URL, a licence outside public domain / CC0 / US government work, a
//         stock-photo source, a missing file, or an image too small to read.
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2), folder = args.find((a) => !a.startsWith("--"));
if (!folder) { console.error("usage: node scripts/plancheck.mjs <folder> [--stills] [--scale 0.5]"); process.exit(2); }
const wantStills = args.includes("--stills"), scale = Number(args[args.indexOf("--scale") + 1]) || 0.5;
const dir = `src/videos/${folder}`, entry = `${dir}/story.ts`;
if (!fs.existsSync(entry)) { console.error(`${entry} not found (Shorts only: a world with story.ts)`); process.exit(2); }

// story.ts is plain data and maths, but its imports reach three.js and the sets: stub those so it loads in node
const src = `export { SHOTS, specAt, ITEMS, whipAt } from "./${entry}"; export { words, FPS } from "./${dir}/timeline";`;
const stub = { name: "stub", setup(b) {
  b.onResolve({ filter: /^three($|\/)|(msets|ssets|paint|spaint)$/ }, (a) => ({ path: a.path, namespace: "stub" }));
  b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "export default new Proxy({}, { get: () => () => ({}) }); export const FORT_GUNS = []; const bd = (t) => (...a) => ({ key: t + JSON.stringify(a), tex: () => ({}) }); export const plan = bd('l'), clash = bd('cl'), page = bd('p'), bars = bd('b'), grid = bd('g'), duo = bd('d'), chart = bd('c'), blame = bd('bl'), votes = bd('v'), verdicts = bd('vd'), tries = bd('tr'), pair = bd('pa'), big = bd('bg'), day = bd('dy'), receipt = bd('rc'), month = bd('mo'), season = bd('se'), roll = bd('l'), race = bd('ra'), planTex = () => ({}), distTex = bd('dt'), plate = bd('pl'), HERE = '#0a0', SOON = '#00a', NEVER = '#a00';", loader: "js" }));
} };
const r = await build({ stdin: { contents: src, resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "esm", platform: "node", plugins: [stub], logLevel: "silent" });
const tmp = `/tmp/_plancheck_${folder}.mjs`; fs.writeFileSync(tmp, r.outputFiles[0].text);
const M = await import(tmp + "?" + Date.now());
const FPS = M.FPS ?? 30, SHOTS = M.SHOTS, WORDS = M.words(), ITEMS = M.ITEMS();
const problems = [];

// ---------------- cameras ----------------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = (v) => Math.hypot(v[0], v[1], v[2]);
const unit = (v) => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const deg = (a, b) => (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI;
const camAt = (s, f) => M.specAt(s, f).cam;
/** two cameras that frame the same picture */
const same = (a, b) => {
  const da = sub(a.look, a.pos), db = sub(b.look, b.pos), d = Math.max(len(da), len(db));
  return deg(unit(da), unit(db)) < 12 && len(sub(a.pos, b.pos)) < 0.2 * d && Math.max(a.fov, b.fov) / Math.min(a.fov, b.fov) < 1.25;
};
/** what is in the picture besides the camera: the set (its light), the board's page, who is in it */
const scene = (s, f) => { const st = M.specAt(s, f); return `${st.light}|${st.place ?? ""}|${st.page ?? ""}|${(st.people ?? []).map((q) => q.who).sort().join(",")}`; };
/** how far the camera travels in a shot: the largest of position change over viewing distance, turn, and zoom */
const travel = (s) => {
  const a = camAt(s, s.a), b = camAt(s, s.b - 1), d = len(sub(a.look, a.pos)) || 1;
  return Math.max(len(sub(a.pos, b.pos)) / d, deg(unit(sub(a.look, a.pos)), unit(sub(b.look, b.pos))) / 30, Math.abs(Math.log(a.fov / b.fov)) / 0.25);
};
const rows = [];
for (let i = 0; i < SHOTS.length; i++) {
  const s = SHOTS[i], secs = (s.b - s.a) / FPS, t = travel(s), moves = t > 0.03;
  const said = WORDS.filter((w) => w.s * FPS >= s.a - 2 && w.s * FPS < s.b - 2).map((w) => w.w).join(" ");
  rows.push({ id: s.id, g: s.g, a: s.a, b: s.b, secs, moves, said, whip: (M.whipAt?.(s, s.a + 2) ?? 0) > 0 });
  if (secs > 6 && !moves) problems.push(`shot ${s.id} (${s.g}): ${secs.toFixed(1)} s with a camera that does not move (no shot over 6 s without movement)`);
  if (i > 0 && same(camAt(SHOTS[i - 1], SHOTS[i - 1].b - 1), camAt(s, s.a)) && scene(SHOTS[i - 1], SHOTS[i - 1].b - 1) === scene(s, s.a))
    problems.push(`shots ${SHOTS[i - 1].id} (${SHOTS[i - 1].g}) and ${s.id} (${s.g}): the same camera angle twice in a row (the cut changes nothing)`);
}
const tc = (f) => { const t = f / FPS; return `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`; };
fs.writeFileSync(`${dir}/shots.md`, `# ${folder}: shots (written by scripts/plancheck.mjs; do not edit by hand)\n\n| # | shot | frames | time | camera | words |\n|---|---|---|---|---|---|\n` +
  rows.map((x) => `| ${x.id} | ${x.g} | ${x.a}-${x.b - 1} | ${tc(x.a)}-${tc(x.b)} | ${x.moves ? "moves" : "still"}${x.whip ? ", whip" : ""} | ${x.said.replace(/\|/g, "/")} |`).join("\n") + "\n");

// ---------------- labels against the fact check ----------------
const fcPath = `${dir}/factcheck.md`, normT = (s) => s.toLowerCase().replace(/[^a-z0-9.$%]+/g, " ").trim();
if (!fs.existsSync(fcPath)) problems.push(`${fcPath} is missing: the fact check (FACTCHECK.md) comes before the voice`);
else {
  const fc = fs.readFileSync(fcPath, "utf8");
  if (!/^VERIFIED\s*$/m.test(fc.split("\n")[0])) problems.push(`${fcPath}: the first line must be VERIFIED (it is "${fc.split("\n")[0].trim()}")`);
  const sec = fc.split(/^## /m).find((x) => /^On-screen text/i.test(x)) ?? "";
  const ok = new Set(sec.split("\n").filter((l) => /^\|/.test(l)).map((l) => l.split("|").map((c) => c.trim())).filter((c) => /^verified$/i.test(c[2] ?? "")).map((c) => normT(c[1].replace(/`/g, ""))));
  for (const it of ITEMS) for (const t of [it.text, it.sub].filter(Boolean))
    if (!ok.has(normT(t))) problems.push(`label "${t}" (${it.key}) is not listed as verified under "On-screen text" in factcheck.md`);
}

// ---------------- artifacts (real photos and documents used as props) ----------------
const artDir = `public/${folder}/artifacts`, logPath = `${artDir}/sources.json`;
const LICENCES = /^(public domain|cc0|us government work)$/i;
const STOCK = /(getty|alamy|shutterstock|istock|adobestock|stock\.adobe|dreamstime|123rf|depositphotos|bigstock|pond5|agefotostock|superstock|granger)/i;
/** width and height of a PNG or JPEG, from its header */
const dims = (file) => {
  const b = fs.readFileSync(file);
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; i < b.length;) { if (b[i] !== 0xff) return null; const m = b[i + 1], n = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + n; }
  return null;
};
if (fs.existsSync(logPath)) {
  const log = JSON.parse(fs.readFileSync(logPath, "utf8"));
  const seen = new Set();
  for (const a of log) {
    const tag = `artifact ${a.file ?? "?"}`;
    if (!a.file || !fs.existsSync(path.join(artDir, a.file))) { problems.push(`${tag}: file not found in ${artDir}`); continue; }
    if (seen.has(a.file)) problems.push(`${tag}: used twice (each artifact once)`); seen.add(a.file);
    if (!a.primary || !a.backup || a.primary === a.backup) problems.push(`${tag}: needs a primary and a different backup URL`);
    if (STOCK.test(`${a.primary} ${a.backup}`)) problems.push(`${tag}: stock-photo source (not allowed)`);
    if (!LICENCES.test(a.license ?? "")) problems.push(`${tag}: licence "${a.license}" is not public domain, CC0 or US government work`);
    if (!a.licenseCheckedOn || !a.licensePage) problems.push(`${tag}: log the page the licence was read on (licensePage) and the date (licenseCheckedOn)`);
    if (!a.kind || !a.shot || !a.word) problems.push(`${tag}: needs kind (bridge/artifact.ts), shot and the spoken word it reacts to`);
    const d = dims(path.join(artDir, a.file));
    if (!d) problems.push(`${tag}: not a PNG or JPEG`); else if (Math.max(...d) < 1000) problems.push(`${tag}: ${d[0]} x ${d[1]} px is too small to read when held up close (long side 1000 px or more)`);
  }
}

// ---------------- outputs for the mix and the contact sheet ----------------
fs.mkdirSync(`public/${folder}`, { recursive: true });
fs.writeFileSync(`public/${folder}/timing.json`, JSON.stringify({ fps: FPS, words: WORDS.map((w) => ({ w: w.w, s: w.s, e: w.e })),
  shots: rows.map((x) => ({ id: x.id, g: x.g, a: x.a, b: x.b, whip: x.whip })), labels: ITEMS.map((i) => ({ key: i.key, kind: i.kind, text: i.text, f0: i.f0, f1: i.f1 })) }, null, 1));
if (wantStills) {
  const root = fs.readFileSync("src/Root.tsx", "utf8"), id = [...root.matchAll(/<Composition id="(\w+)"/g)].map((m) => m[1]).find((x) => x.toLowerCase() === folder.toLowerCase());
  if (!id) problems.push(`no composition named ${folder} (any case) in src/Root.tsx`);
  const mid = rows.map((x) => Math.floor((x.a + x.b) / 2));
  fs.writeFileSync("stills.json", JSON.stringify({ composition: id, scale, frames: mid }) + "\n");
  fs.writeFileSync(`public/${folder}/contact-labels.json`, JSON.stringify(Object.fromEntries(rows.map((x, i) => [String(mid[i]), `#${x.id} ${x.g}`]))));
}

console.log(`${folder}: ${SHOTS.length} shots, ${ITEMS.length} labels -> ${dir}/shots.md, public/${folder}/timing.json${wantStills ? ", stills.json" : ""}`);
if (problems.length) { console.log(`\nFAIL: ${problems.length} problem(s)\n` + problems.map((p, i) => `${i + 1}. ${p}`).join("\n")); process.exit(1); }
console.log("PASS");
