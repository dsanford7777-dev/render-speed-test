// The picture layers over the 3D view: name chips, stamps, pills, the tag that says whose turn it is, a letter of 1776
// quoted on a sheet, and the four AIs' choices at a decision point (votes).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { AI_COL, Item } from "./kit";

const { fontFamily } = loadFont("normal", { weights: ["900"], subsets: ["latin"] });
const INK = "#120c16";
const CHIP = [AI_COL.grok, AI_COL.gemini, AI_COL.gpt, AI_COL.claude];

// `at`: the frame to show instead of the composition's own (the cut-downs, Cut.tsx)
export const Overlays: React.FC<{ items: Item[]; at?: number }> = ({ items: all, at }) => {
  const cf = useCurrentFrame(), f = at ?? cf;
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
              return <div key={tx} style={{ transform: `scale(${s2}) rotate(${k % 2 ? 2 : -2}deg)`, background: (AI_COL as Record<string, string>)[tx.toLowerCase()] ?? CHIP[k % 4], color: "#ffffff", border: `8px solid ${INK}`, borderRadius: 22, padding: "10px 18px 12px", fontSize: 46, lineHeight: 1, letterSpacing: 1, boxShadow: `0 8px 0 rgba(18,12,22,0.55)` }}>{tx}</div>; })}
          </div>
        );
        // whose town is on screen: a small chip at the top left, there all through that AI's part
        if (i.kind === "tag") { const rt = (i.x ?? 0) > 50; return (
          <div key={i.key} style={{ position: "absolute", ...(rt ? { right: "4.5%" } : { left: "4.5%" }), top: `${i.y}%`, transform: `translateY(-50%) scale(${0.6 + 0.4 * u})`, transformOrigin: rt ? "100% 50%" : "0 50%", background: i.bg, color: "#ffffff", border: `7px solid ${INK}`, borderRadius: 18, padding: "8px 16px 10px", fontFamily, fontWeight: 900, fontSize: 34, lineHeight: 1, letterSpacing: 1, whiteSpace: "nowrap", boxShadow: `0 6px 0 rgba(18,12,22,0.55)` }}>{i.text}</div>
        ); }
        // a letter of 1776, quoted: a sheet of laid paper, slightly askew, the writer's name under it in red
        if (i.kind === "paper") return (
          <div key={i.key} style={{ position: "absolute", left: "50%", top: `${i.y}%`, width: 880, transform: `translate(-50%, -50%) rotate(${i.rot ?? -1.5}deg) scale(${0.5 + 0.5 * u})`, background: "#f4ecd2", border: `8px solid ${INK}`, borderRadius: 10, padding: "24px 36px 26px", boxShadow: `0 12px 0 rgba(18,12,22,0.55)`, fontFamily: "'DejaVu Serif', 'Liberation Serif', Georgia, serif", fontStyle: "italic", fontWeight: 700, color: "#2a2018", textAlign: "left" }}>
            {i.text.split("|").map((ln, k) => <div key={k} style={{ fontSize: i.size ?? 46, lineHeight: 1.24 }}>{ln}</div>)}
            {i.sub ? <div style={{ fontSize: 30, letterSpacing: 3, color: "#b3261e", marginTop: 12, fontStyle: "normal", fontFamily }}>{i.sub}</div> : null}
          </div>
        );
        // the four AIs' choices: one row each (name in its colour, the choice, its own chance of success), popping in one after the other
        if (i.kind === "votes") { const rows = i.text.split("|").map((r) => r.split("="));
          return (
          <div key={i.key} style={{ position: "absolute", left: "50%", top: `${i.y}%`, transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", gap: 14, fontFamily, fontWeight: 900 }}>
            {i.sub ? <div style={{ alignSelf: "center", background: INK, color: "#ffffff", borderRadius: 16, padding: "8px 22px 10px", fontSize: 36, letterSpacing: 2, transform: `scale(${0.6 + 0.4 * u})` }}>{i.sub}</div> : null}
            {rows.map(([ai, choice, pct], k) => { const dk = d - 4 - k * 5, uk = Math.max(0, Math.min(1, dk / 4)), s2 = uk <= 0 ? 0 : 0.3 + 0.7 * uk + 0.12 * Math.sin(Math.min(1, dk / 9) * Math.PI), back = /^(TURN|BACK|RECROSS)/.test(choice);
              return (
              <div key={ai} style={{ display: "flex", alignItems: "stretch", transform: `scale(${s2})`, transformOrigin: "50% 50%", border: `8px solid ${INK}`, borderRadius: 20, overflow: "hidden", boxShadow: `0 8px 0 rgba(18,12,22,0.55)`, width: 900 }}>
                <div style={{ width: 250, background: (AI_COL as Record<string, string>)[ai] ?? INK, color: "#ffffff", fontSize: 44, lineHeight: 1, padding: "20px 0 22px", textAlign: "center", letterSpacing: 1 }}>{ai.toUpperCase()}</div>
                <div style={{ flex: 1, background: back ? "#d2262a" : "#1f8a4c", color: "#ffffff", fontSize: 44, lineHeight: 1, padding: "20px 0 22px", textAlign: "center", letterSpacing: 1 }}>{choice}</div>
                {pct ? <div style={{ width: 170, background: "#ffffff", color: INK, fontSize: 44, lineHeight: 1, padding: "20px 0 22px", textAlign: "center" }}>{pct}%</div> : null}
              </div>); })}
          </div>); }
        if (i.kind === "stamp") return (
          <div key={i.key} style={{ ...base, fontSize: fit, lineHeight: 1, color: i.fg, background: i.bg, padding: "18px 46px 22px", border: `14px solid ${INK}`, borderRadius: 26, letterSpacing: 4, boxShadow: `0 12px 0 rgba(18,12,22,0.55)` }}>{i.text}</div>
        );
        if (i.kind === "pill") return (
          <div key={i.key} style={{ ...base, background: "#ffffff", border: `10px solid ${INK}`, borderRadius: 60, padding: "14px 44px 16px", boxShadow: `0 10px 0 rgba(18,12,22,0.55)` }}>
            <div style={{ fontSize: fit, lineHeight: 1.05, color: INK, letterSpacing: 1 }}>{i.text}</div>
            {i.sub ? <div style={{ fontSize: 40, lineHeight: 1.1, color: "#e0332e", textTransform: "uppercase", letterSpacing: 3 }}>{i.sub}</div> : null}
          </div>
        );
        return (
          <div key={i.key} style={{ ...base, fontSize: fit, lineHeight: 1, color: i.fg ?? "#ffffff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", textShadow: `0 10px 0 rgba(18,12,22,0.55)`, letterSpacing: 2 }}>{i.text}</div>
        );
      })}
    </AbsoluteFill>
  );
};
