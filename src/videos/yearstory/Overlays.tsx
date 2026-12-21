// The playoff bracket episode's labels (the same layer as the pandemic episode): the picture layers over the 3D view, the same as the first episode's
// (name chips, stamps, the storm's rain). No end card: the channel plate stands in the town (ssets.ts).
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { shotAt, specAt, ITEMS, rainAt, AI_COL, St3 } from "./story";
import { Captions } from "./Captions";

const { fontFamily } = loadFont("normal", { weights: ["900"], subsets: ["latin"] });
const INK = "#120c16";
/** where a person's crown is on screen (percent of the frame), for a name tag or a place pill that sits just above it:
 *  the same camera as the 3D view (look-at, then the roll about the lens axis, vertical fov, 9:16) */
const above = (st: St3, who: string, up: number): [number, number] | null => {
  const q = st.people?.find((x) => x.who === who); if (!q) return null;
  const c = st.cam, P = [q.p[0], q.p[1] + up, q.p[2]];
  const fw = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], fl = Math.hypot(fw[0], fw[1], fw[2]); const F = fw.map((v) => v / fl);
  let R = [F[1] * 0 - F[2] * 1, F[2] * 0 - F[0] * 0, F[0] * 1 - F[1] * 0]; const rl = Math.hypot(R[0], R[1], R[2]); R = R.map((v) => v / rl);
  const U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  const v = [P[0] - c.pos[0], P[1] - c.pos[1], P[2] - c.pos[2]], z = v[0] * F[0] + v[1] * F[1] + v[2] * F[2]; if (z <= 0.1) return null;
  const x0 = v[0] * R[0] + v[1] * R[1] + v[2] * R[2], y0 = v[0] * U[0] + v[1] * U[1] + v[2] * U[2], cr = Math.cos(c.roll), sr = Math.sin(c.roll);
  const x = x0 * cr + y0 * sr, y = -x0 * sr + y0 * cr, th = Math.tan((c.fov * Math.PI) / 360);
  return [50 + 50 * (x / (z * th * (1080 / 1920))), 50 - 50 * (y / (z * th))];
};
const CHIP: Record<string, string> = { GROK: AI_COL.grok, GEMINI: AI_COL.gemini, GPT: AI_COL.gpt, CLAUDE: AI_COL.claude };

// `at`: the frame to show instead of the composition's own (the cut-downs, Cut.tsx)
export const Overlays: React.FC<{ at?: number }> = ({ at }) => {
  const cf = useCurrentFrame(), f = at ?? cf;
  const all = useMemo(ITEMS, []);
  const st = specAt(shotAt(Math.floor(f)), Math.floor(f));
  return (
    <AbsoluteFill>
      {all.filter((i) => f >= i.f0 && f < i.f1).map((i) => {
        const d = f - i.f0, u = Math.min(1, d / 4), n = i.text.length;
        // fit every label inside the 1080 px width (stamps carry a border and padding, calls a thick outline)
        const fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 820 / (n * 0.7)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
        const sc = i.kind === "stamp" ? 2.3 - 1.3 * u + (d >= 4 && d < 8 ? 0.06 * Math.sin((d - 4) * 1.6) : 0) : 0.3 + 0.7 * u + 0.14 * Math.sin(Math.min(1, d / 9) * Math.PI);
        const base: React.CSSProperties = {
          position: "absolute", left: `${i.x ?? 50}%`, top: `${i.y}%`, transform: `translate(-50%, -50%) rotate(${i.rot ?? 0}deg) scale(${sc})`,
          fontFamily, fontWeight: 900, textAlign: "center", whiteSpace: "nowrap", opacity: i.kind === "stamp" ? Math.min(1, 0.4 + 0.6 * u) : 1,
        };
        // the four AIs' names in their colours, popping in one after the other
        if (i.kind === "chips") return (
          <div key={i.key} style={{ position: "absolute", left: 0, right: 0, top: `${i.y}%`, transform: "translateY(-50%)", display: "flex", justifyContent: "center", gap: 14, fontFamily, fontWeight: 900 }}>
            {i.text.split("|").map((tx, k) => { const dk = d - k * 3, uk = Math.max(0, Math.min(1, dk / 4)), s2 = uk <= 0 ? 0 : 0.3 + 0.7 * uk + 0.14 * Math.sin(Math.min(1, dk / 9) * Math.PI);
              return <div key={tx} style={{ transform: `scale(${s2}) rotate(${k % 2 ? 2 : -2}deg)`, background: (CHIP[tx] ?? INK), color: "#ffffff", border: `8px solid ${INK}`, borderRadius: 22, padding: "10px 18px 12px", fontSize: 46, lineHeight: 1, letterSpacing: 1, boxShadow: `0 8px 0 rgba(18,12,22,0.55)` }}>{tx}</div>; })}
          </div>
        );
        // whose answer is on screen: a chip under the caption, there all through that AI's part
        const anc = i.who ? above(st, i.who, i.up ?? 2.0) : null;
        if (i.who && !anc) return null;
        if (i.kind === "tag") return (
          <div key={i.key} style={{ position: "absolute", left: `${anc ? anc[0] : i.x ?? 50}%`, top: `${anc ? anc[1] : i.y}%`, transform: `translate(-50%, ${anc ? -100 : -50}%) scale(${0.6 + 0.4 * u})`, transformOrigin: anc ? "50% 100%" : "50% 50%", background: i.bg, color: "#ffffff", border: `7px solid ${INK}`, borderRadius: 20, padding: "10px 22px 12px", fontFamily, fontWeight: 900, fontSize: 44, lineHeight: 1, letterSpacing: 1, whiteSpace: "nowrap", boxShadow: `0 6px 0 rgba(18,12,22,0.55)` }}>{i.text}</div>
        );
        if (i.kind === "stamp") return (
          <div key={i.key} style={{ ...base, fontSize: fit, lineHeight: 1, color: i.fg, background: i.bg, padding: "18px 46px 22px", border: `14px solid ${INK}`, borderRadius: 26, letterSpacing: 4, boxShadow: `0 12px 0 rgba(18,12,22,0.55)` }}>{i.text}</div>
        );
        if (i.kind === "pill") return (
          <div key={i.key} style={{ ...base, ...(anc ? { left: `${anc[0]}%`, top: `${anc[1]}%`, transform: `translate(-50%, -100%) scale(${sc})`, transformOrigin: "50% 100%" } : {}), background: "#ffffff", border: `10px solid ${INK}`, borderRadius: 60, padding: "14px 44px 16px", boxShadow: `0 10px 0 rgba(18,12,22,0.55)` }}>
            <div style={{ fontSize: fit, lineHeight: 1.05, color: INK, letterSpacing: 1 }}>{i.text}</div>
            {i.sub ? <div style={{ fontSize: Math.min(58, 900 / (i.sub.length * 0.62)), lineHeight: 1.1, color: "#e0332e", textTransform: "uppercase", letterSpacing: 3 }}>{i.sub}</div> : null}
          </div>
        );
        return (
          <div key={i.key} style={{ ...base, fontSize: fit, lineHeight: 1, color: i.fg ?? "#ffffff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", textShadow: `0 10px 0 rgba(18,12,22,0.55)`, letterSpacing: 2 }}>{i.text}</div>
        );
      })}
    </AbsoluteFill>
  );
};

/** the storm's rain: slanted streaks falling across the whole picture */
export const Rain: React.FC<{ at?: number }> = ({ at }) => {
  const cf = useCurrentFrame(), f = at ?? cf, k = rainAt(f);
  if (k <= 0) return null;
  const drops = Array.from({ length: 150 }, (_, i) => { const r1 = (Math.sin(i * 127.1) * 43758.5453) % 1, r2 = (Math.sin(i * 311.7) * 24634.6345) % 1, a = Math.abs(r1), b = Math.abs(r2);
    const sp = 70 + 50 * b, y = ((a * 2300 + f * sp) % 2300) - 200, x = ((b * 1500 - 0.28 * (f * sp)) % 1500 + 1500) % 1500 - 200; return { x, y, l: 70 + 60 * a, o: 0.25 + 0.4 * b }; });
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">{drops.map((d, i) => <line key={i} x1={d.x} y1={d.y} x2={d.x - 0.28 * d.l} y2={d.y + d.l} stroke="#e4ecf4" strokeOpacity={d.o} strokeWidth={4} strokeLinecap="round" />)}</svg>
    </AbsoluteFill>
  );
};

