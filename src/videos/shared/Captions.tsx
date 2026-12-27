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
import { groupWords, tidyLayout, CapWord, Tidy, TIDY_SIZE } from "./capgroup";
export { groupWords };
export type { CapWord };
const NONE: [number, number][] = [];
/** a caption word as shown: a trailing "..." or , . : is dropped, but an abbreviation keeps its last full stop
 *  ("U.S." stays "U.S.", "E.A.-U.S.," shows "E.A.-U.S."), so it reads as written everywhere else on screen */
export const capText = (w: string) => { const v = w.replace(/\.\.\.$/, "").replace(/[,:]$/, ""); return /(^|[.\-"])[A-Za-z]\.[A-Za-z]\.["']?$/.test(v) || /([A-Za-z]\.){2,}["']?$/.test(v) ? v : v.replace(/\.$/, ""); };


// `frame`: show the captions of that frame instead of the composition's own (a cut-down that replays another video's frames)
export const ShortCaptions: React.FC<{ words: CapWord[]; fps?: number; mute?: [number, number][]; top?: number; maxWidth?: number; frame?: number; tidy?: Tidy }> = ({ words, fps = 30, mute = NONE, top = 61, maxWidth = 790, frame, tidy = false }) => {
  const cf = useCurrentFrame(), f = frame ?? cf, t = f / fps;
  const groups = useMemo(() => groupWords(words.filter((w) => !mute.some(([a, b]) => { const fw = Math.round(w.s * fps); return fw >= a && fw < b; })), mute, fps, tidy), [words, mute, fps, tidy]);
  const g = groups.find((x) => t >= x.s && t < x.e);
  if (!g) return null;
  const k = Math.min(1, (t - g.s) * fps / 4), pop = 1 + 0.12 * (1 - k) * (1 - k);
  const chars = g.ws.reduce((n, w) => n + w.w.replace(/[^\w'-]/g, "").length + 1, -1), size = Math.min(96, Math.floor(maxWidth / (chars * 0.69)));
  const word = (w: CapWord, i: number, sz: number) => {
    const live = t >= w.s && t < w.e + 0.05;
    return (
      <span key={i} style={{
        fontFamily, fontWeight: 900, fontSize: sz, lineHeight: 1.08, letterSpacing: 1, textTransform: "uppercase",
        color: live ? "#ffd84d" : "#ffffff", WebkitTextStroke: "14px #120c16", paintOrder: "stroke fill",
        textShadow: "0 8px 0 rgba(18,12,22,0.55)",
      }}>{capText(w.w)}</span>
    );
  };
  // tidy: sized from the font's real letter widths to sit on one line (or two balanced lines), so the browser never wraps a
  // lone short word onto a line of its own (fdny recheck 2: "AND DOUBLED / AS")
  if (tidy) {
    const L = tidyLayout(g.ws.map((w) => capText(w.w)), maxWidth, g.brk, typeof tidy === "object" ? tidy.size ?? TIDY_SIZE : TIDY_SIZE);
    return (
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: `${top}%` }}>
        <div style={{ transform: `scale(${pop})`, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          {L.lines.map((ln, j) => <div key={j} style={{ display: "flex", flexWrap: "nowrap", justifyContent: "center", gap: "0 26px", whiteSpace: "nowrap" }}>{ln.map((i) => word(g.ws[i], i, L.size))}</div>)}
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: `${top}%` }}>
      <div style={{ transform: `scale(${pop})`, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 26px", maxWidth: maxWidth + 30, textAlign: "center" }}>
        {g.ws.map((w, i) => word(w, i, size))}
      </div>
    </AbsoluteFill>
  );
};
