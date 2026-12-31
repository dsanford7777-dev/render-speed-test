// Framing checks every world can share (Dec 4, 2026, after the Desmond Doss Short was stopped before it went public).
// The per-world qa() measures heads and subjects in 3D. These add what that missed, all in screen space:
//   - a label (stamp, pill, callout) touching or covering a head
//   - a rope (or any line prop) drawn across a head, or across the body of someone who is not holding it or tied into it
//   - a head under YouTube's own buttons (the top band, the Like / Share column on the right)
//   - nobody in the shot big enough to read
//   - the "sit" pose used for someone who is not sitting
//   - a label that repeats the caption's words in the caption's style or right above it
// Everything is in normalised device coordinates: x and y from -1 to 1, y up. No three.js here, so scripts can load it.
export type Rect = [x0: number, y0: number, x1: number, y1: number];
export type QaPerson = { name: string; head: Rect | null; body: Rect | null; extra: boolean; holds: boolean; mode?: string; seated?: boolean };
export type QaLabel = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; size?: number };
export type QaWord = { w: string; f: number };

/** Shorts: YouTube covers the top of the frame (to about 17 %) and a column of buttons on the right. Measured on Daniel's
 *  phone screenshots (Dec 4): Like, comments, Save and Share sit right of about 86 % across, from about 52 % to 85 % down. */
export const TOP_UI = 0.17, RIGHT_UI = { x: 0.86, y0: 0.52, y1: 0.85 };
const hit = (a: Rect, b: Rect, gap = 0) => a[0] < b[2] + gap && a[2] > b[0] - gap && a[1] < b[3] + gap && a[3] > b[1] - gap;
const inside = (p: [number, number], r: Rect, shrink = 0) => { const sx = (r[2] - r[0]) * shrink, sy = (r[3] - r[1]) * shrink; return p[0] > r[0] + sx && p[0] < r[2] - sx && p[1] > r[1] + sy && p[1] < r[3] - sy; };
const onScreen = (r: Rect) => r[2] > -1 && r[0] < 1 && r[3] > -1 && r[1] < 1;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);

/** a label's box on a 1080 x 1920 frame once it has settled (the sizes follow the Shorts' Overlays component), as an NDC rect */
export const labelRect = (i: QaLabel, W = 1080, H = 1920): Rect => {
  const n = i.text.length;
  const fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 820 / (n * 0.7)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
  const w = i.kind === "stamp" ? n * 0.7 * fit + 120 : i.kind === "pill" ? Math.max(n * 0.68 * fit, (i.sub?.length ?? 0) * 26) + 108 : n * 0.7 * fit + 32;
  const h = i.kind === "stamp" ? fit + 68 + Math.abs(w) * 0.07 : i.kind === "pill" ? fit * 1.05 + (i.sub ? 44 : 0) + 50 : fit + 32;
  const cx = (W * (i.x ?? 50)) / 100, cy = (i.y / 100) * H;
  return [((cx - w / 2) / W) * 2 - 1, 1 - ((cy + h / 2) / H) * 2, ((cx + w / 2) / W) * 2 - 1, 1 - ((cy - h / 2) / H) * 2];
};

/** labels that only say what the caption is saying while they are up: every callout that does, and any stamp or pill that
 *  does it at the captions' height (y >= 48 %). `muted(f)` = the caption word starting at frame f is left out of the captions. */
export const labelEchoes = (labels: QaLabel[], words: QaWord[], muted: (f: number) => boolean = () => false): Map<string, string> => {
  const out = new Map<string, string>();
  for (const i of labels) {
    if (i.kind !== "call" && i.y < 48) continue;
    const said = new Set(words.filter((w) => w.f >= i.f0 - 12 && w.f < i.f1 && !muted(w.f)).flatMap((w) => norm(w.w)));
    const mine = norm(i.text);
    if (mine.length && mine.every((w) => said.has(w))) out.set(i.key, i.kind === "call" ? `label "${i.text}": a callout that only repeats the caption (the same words twice on screen)` : `label "${i.text}": repeats the caption right above it (move it to the top, or let it stand in the caption's place)`);
  }
  return out;
};

/** a real artifact on screen (bridge/artifact.ts, Dec 9, 2026): it stays a prop in our world, never the whole picture, and
 *  when it is what the line is about it is big enough to read. `r` is its box from artifactRect(). */
export const artifactScreen = (name: string, r: Rect, subject: boolean, people: QaPerson[] = []): string[] => {
  const out: string[] = [], vis: Rect = [Math.max(-1, r[0]), Math.max(-1, r[1]), Math.min(1, r[2]), Math.min(1, r[3])];
  if (vis[2] <= vis[0] || vis[3] <= vis[1]) return subject ? [`${name}: the artifact the line is about is out of shot`] : [];
  const w = (vis[2] - vis[0]) / 2, h = (vis[3] - vis[1]) / 2;
  if (h > 0.72 || (w > 0.92 && h > 0.45)) out.push(`${name}: fills the frame (${Math.round(w * 100)} % x ${Math.round(h * 100)} %): an artifact is a prop in the world, never full screen. Pull back so its holder, frame or wall shows`);
  if (subject && h < 0.16) out.push(`${name}: too small to read (${Math.round(h * 100)} % of the frame height; 16 % or more when the line is about it)`);
  if (subject && (r[0] < -1 || r[2] > 1 || r[1] < -1 || r[3] > 1)) out.push(`${name}: cut by the frame edge`);
  for (const q of people) if (q.head && onScreen(q.head) && hit(r, q.head, -0.01)) out.push(`${name}: covers ${q.name}'s face (a held paper sits under the chin: bridge/artifact.ts HOLD_Y)`);
  return out;
};

export const screenChecks = (o: { f: number; people: QaPerson[]; line?: [number, number][]; lineName?: string; labels?: QaLabel[]; echoes?: Map<string, string>; minHead?: number;
  /** the frame the labels are drawn on, in px (16:9 kits: [1920, 1080]; a Short needs nothing) */ frame?: [number, number];
  /** a 16:9 long-form: YouTube puts no buttons over the picture, so the top-band and Like / Share checks are skipped */ wide?: boolean;
  /** opt-in stricter Like / Share column: the digest's numbers (left of 84 %, 46 %-84 % down) and no part of a head in it */ strictRight?: boolean }): string[] => {
  const out: string[] = [], { f, people } = o;
  // ---- labels against heads ----
  for (const i of o.labels ?? []) {
    if (f < i.f0 + 8 || f >= i.f1) continue;   // judged once it has settled (it pops in over about 8 frames)
    const r = labelRect(i, ...(o.frame ?? [1080, 1920]));
    for (const q of people) if (q.head && onScreen(q.head) && hit(r, q.head, 0.012)) out.push(`label "${i.text}": touches or covers ${q.name}'s head`);
    const e = o.echoes?.get(i.key); if (e) out.push(e);
  }
  // ---- a rope (any line prop) against heads and bodies ----
  if (o.line?.length) for (const q of people) {
    if (q.head && o.line.some((p) => inside(p, q.head!, 0.14))) out.push(`${o.lineName ?? "the rope"}: drawn across ${q.name}'s head`);
    else if (q.body && !q.holds && o.line.some((p) => inside(p, q.body!, 0.2))) out.push(`${o.lineName ?? "the rope"}: drawn across ${q.name}, who is not holding it or tied into it`);
  }
  // ---- heads under YouTube's buttons; someone big enough to read; the sit pose ----
  let biggest = 0, any = false;
  for (const q of people) {
    if (q.mode === "sit" && !q.seated) out.push(`${q.name}: uses the "sit" pose, which reads as sitting on the ground with the legs out. Use kneel / kneel2 / lie, or set seated: true if they really are sitting`);
    if (q.extra || !q.head || !onScreen(q.head)) continue;
    any = true; biggest = Math.max(biggest, q.head[3] - q.head[1]);
    if (o.wide) continue;
    if (q.head[3] > 1 - 2 * TOP_UI + 0.02) out.push(`${q.name}: head under the Shorts buttons at the top of the frame (keep heads below ${Math.round(TOP_UI * 100)} %)`);
    const ry0 = 1 - 2 * RIGHT_UI.y1, ry1 = 1 - 2 * RIGHT_UI.y0;
    // a sliver of a head beside the icons is fine; a third of it or more under them hides an eye
    if (o.strictRight) { const sx = 0.84 * 2 - 1, sy0 = 1 - 2 * 0.84, sy1 = 1 - 2 * 0.46; if (q.head[2] > sx && q.head[1] < sy1 && q.head[3] > sy0) out.push(`${q.name}: head reaches into the Like / Share column (keep all of it left of 84 % between 46 % and 84 % down)`); }
    else if (q.head[2] - (RIGHT_UI.x * 2 - 1) > (q.head[2] - q.head[0]) / 3 && q.head[1] < ry1 && q.head[3] > ry0) out.push(`${q.name}: head under the Like / Share buttons on the right (keep it left of ${Math.round(RIGHT_UI.x * 100)} %)`);
  }
  const min = o.minHead ?? 0.058;
  if (any && biggest < min) out.push(`nobody the shot is about is big enough to read (the largest head is ${(biggest * 50).toFixed(1)} % of the frame height; a standing figure should be about 12 % of it or more)`);
  return out;
};
