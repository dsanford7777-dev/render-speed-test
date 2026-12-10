// Lists a video's shots: node scripts/shots2.mjs <folder>  ->  [[name, first frame, end frame], ...]
// (like shots.mjs, but for the town kit: story.ts pulls in three through spaint.ts, so three is loaded for real)
import { build } from "esbuild";
import fs from "node:fs";
const dir = `src/videos/${process.argv[2]}`;
const r = await build({ entryPoints: [`${dir}/story.ts`], bundle: true, write: false, format: "esm", platform: "node", external: ["three", "three/*"], logLevel: "silent" });
const out = `node_modules/.cache-shots-${process.argv[2]}.mjs`;
fs.writeFileSync(out, r.outputFiles[0].text);
globalThis.document = globalThis.document ?? { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ width: 0 }) }), width: 0, height: 0 }) };
const mod = await import(new URL("../" + out, import.meta.url).href + "?" + Date.now());
fs.unlinkSync(out);
const items = process.argv[3] === "items" ? mod.ITEMS().map((i) => [i.key, i.kind, i.text, i.f0, i.f1]) : undefined;
console.log(JSON.stringify(items ?? mod.SHOTS.map((s) => [s.g, s.a, s.b])));
