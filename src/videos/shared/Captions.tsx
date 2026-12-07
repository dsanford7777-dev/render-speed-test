// Captions for every Short (shared since Dec 4, 2026; before that each video carried its own copy).
// 1-3 words at a time, bold white with a heavy black outline, the word being spoken in yellow, a small pop when a new
// group appears. Groups break on punctuation and never exceed 3 words / ~16 characters.
// Two rules are built in (production checklist, Dec 4):
//   - a group is never wider than about 790 px, so it never runs under the Shorts buttons on the right;
//   - `mute`: stretches [first frame, end frame) where a label says the words in the captions' place. Words that start
//     in one are left out, and no group stays up into one. The same words never appear twice on screen.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";

const { fontFamily } = loadFont("normal", { weights: ["900"], subsets: ["latin"] });
export type CapWord = { w: string; s: number; e: number; seg: number };
const NONE: [number, number][] = [];
/** a caption word as shown: a trailing "..." or , . : is dropped, but an abbreviation keeps its last full stop
 *  ("U.S." stays "U.S.", "E.A.-U.S.," shows "E.A.-U.S."), so it reads as written everywhere else on screen */
export const capText = (w: string) => { const v = w.replace(/\.\.\.$/, "").replace(/[,:]$/, ""); return /(^|[.\-"])[A-Za-z]\.[A-Za-z]\.["']?$/.test(v) || /([A-Za-z]\.){2,}["']?$/.test(v) ? v : v.replace(/\.$/, ""); };
type Group = { ws: CapWord[]; s: number; e: number };
export const groupWords = (all: CapWord[], mute: [number, number][], fps: number): Group[] => {
  const out: Group[] = [];
  let cur: CapWord[] = [];
  const flush = () => { if (cur.length) out.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  for (const w of all) {
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 16 || cur[0].seg !== w.seg)) flush();
    cur.push(w);
    if (/[.,?!:]$|\.\.\.$/.test(w.w)) flush();
  }
  flush();
  // each group stays up until the next one starts (no flicker in short gaps)
  for (let i = 0; i < out.length - 1; i++) if (out[i + 1].s - out[i].e < 0.6) out[i].e = out[i + 1].s;
  // a group never stays up into a stretch where a label speaks in the captions' place
  for (const g of out) for (const [a] of mute) { const ta = a / fps; if (g.s < ta && g.e > ta) g.e = ta; }
  return out;
};

// `frame`: show the captions of that frame instead of the composition's own (a cut-down that replays another video's frames)
export const ShortCaptions: React.FC<{ words: CapWord[]; fps?: number; mute?: [number, number][]; top?: number; maxWidth?: number; frame?: number }> = ({ words, fps = 30, mute = NONE, top = 61, maxWidth = 790, frame }) => {
  const cf = useCurrentFrame(), f = frame ?? cf, t = f / fps;
  const groups = useMemo(() => groupWords(words.filter((w) => !mute.some(([a, b]) => { const fw = Math.round(w.s * fps); return fw >= a && fw < b; })), mute, fps), [words, mute, fps]);
  const g = groups.find((x) => t >= x.s && t < x.e);
  if (!g) return null;
  const k = Math.min(1, (t - g.s) * fps / 4), pop = 1 + 0.12 * (1 - k) * (1 - k);
  const chars = g.ws.reduce((n, w) => n + w.w.replace(/[^\w'-]/g, "").length + 1, -1), size = Math.min(96, Math.floor(maxWidth / (chars * 0.69)));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: `${top}%` }}>
      <div style={{ transform: `scale(${pop})`, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 26px", maxWidth: maxWidth + 30, textAlign: "center" }}>
        {g.ws.map((w, i) => {
          const live = t >= w.s && t < w.e + 0.05;
          return (
            <span key={i} style={{
              fontFamily, fontWeight: 900, fontSize: size, lineHeight: 1.08, letterSpacing: 1, textTransform: "uppercase",
              color: live ? "#ffd84d" : "#ffffff", WebkitTextStroke: "14px #120c16", paintOrder: "stroke fill",
              textShadow: "0 8px 0 rgba(18,12,22,0.55)",
            }}>{capText(w.w)}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
