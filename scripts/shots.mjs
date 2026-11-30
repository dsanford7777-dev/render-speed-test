// Lists a video's shots: node scripts/shots.mjs <folder>  ->  [[name, first frame, end frame], ...] (story.ts, or timeline.ts for a long-form)
import { build } from "esbuild";
import fs from "node:fs";
const dir = `src/videos/${process.argv[2]}`, entry = fs.existsSync(`${dir}/story.ts`) ? `${dir}/story.ts` : `${dir}/timeline.ts`;
const stub = { name: "stub", setup(b) { b.onResolve({ filter: /(msets|^three)/ }, (a) => ({ path: a.path, namespace: "stub" })); b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "export const FORT_GUNS = []; export default {};", loader: "js" })); } };
const r = await build({ entryPoints: [entry], bundle: true, write: false, format: "esm", platform: "node", plugins: [stub], logLevel: "silent" });
fs.writeFileSync("/tmp/_shots.mjs", r.outputFiles[0].text);
const mod = await import("/tmp/_shots.mjs?" + Date.now());
console.log(JSON.stringify(mod.SHOTS.map((s) => [s.g, s.a, s.b])));
