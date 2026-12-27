// The mascots' real photos over the 3D set: one large photo (or two side by side) on a blurred copy of itself, a slow push,
// the photographer's credit on the card. A photo sits between the YouTube buttons and the captions (20 % to 59 % high), so a label fits above it.
import React, { useMemo } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { PHOTOS } from "./photos";

const { fontFamily } = loadFont("normal", { weights: ["900"], subsets: ["latin"] });
const INK = "#120c16";
/** a photo shot: one id, or two for a pair; `name`: the plate on each card; `at`: the point of the picture held in the middle (shares of the crop), `ats`: one per photo;
 *  `zoom`: from and to; `grid`: many small photos, `extra`: a last tile with words (for a mascot without a free photo) */
export type PhotoShot = { key: string; ids: string[]; names?: string[]; f0: number; f1: number; at?: [number, number]; ats?: [number, number][]; grid?: number; extra?: string; zoom?: [number, number]; col?: string; /** narrowest card (px), 720 unless given: smaller for a tall picture shown whole */ minW?: number };
const url = (s: string) => (s.startsWith("http") ? s : staticFile(s));

/** the photo's crop filling a box of W x H, with the point `at` as near the middle as the picture allows, scaled by z */
const Fill: React.FC<{ id: string; W: number; H: number; at: [number, number]; z: number }> = ({ id, W, H, at, z }) => {
  const p = PHOTOS[id]; if (!p) throw new Error("no photo " + id);
  const [l, t, r, b] = p.crop, cw = p.w * (r - l), ch = p.h * (b - t), k = Math.max(W / cw, H / ch) * z;
  return <Img src={url(p.src)} style={{ position: "absolute", maxWidth: "none", width: p.w * k, height: p.h * k, left: -l * p.w * k + Math.min(0, Math.max(W - cw * k, W / 2 - at[0] * cw * k)), top: -t * p.h * k + Math.min(0, Math.max(H - ch * k, H / 2 - at[1] * ch * k)) }} />;
};
const TOP = 0.2 * 1920, HH = 0.387 * 1920;
const Card: React.FC<{ id: string; name?: string; x: number; W: number; f: number; n: number; at: [number, number]; zoom: [number, number]; rot: number; col: string }> = ({ id, name, x, W, f, n, at, zoom, rot, col }) => {
  const u = Math.min(1, f / 5), s = 0.86 + 0.14 * u + 0.03 * Math.sin(u * Math.PI), z = zoom[0] + (zoom[1] - zoom[0]) * Math.min(1, f / Math.max(1, n));
  return (
    <div style={{ position: "absolute", left: x - W / 2, top: TOP, width: W, height: HH, transform: `scale(${s}) rotate(${rot}deg)`, border: `14px solid ${INK}`, borderRadius: 34, overflow: "hidden", background: INK, boxShadow: "0 16px 0 rgba(18,12,22,0.55)", boxSizing: "border-box" }}>
      <Fill id={id} W={W - 28} H={HH - 28} at={at} z={z} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, fontFamily, fontWeight: 900, textAlign: "center" }}>
        {name ? <div style={{ background: col, color: "#ffffff", fontSize: Math.min(64, (W - 90) / (name.length * 0.8)), lineHeight: 1, padding: "16px 20px 18px", borderTop: `10px solid ${INK}`, whiteSpace: "nowrap", letterSpacing: 1 }}>{name}</div> : null}
        <div style={{ background: INK, color: "#ffffff", opacity: 0.92, fontFamily: "'DejaVu Sans', Arial, sans-serif", fontWeight: 700, fontSize: Math.min(22, (W - 50) / (PHOTOS[id].credit.length * 0.66)), padding: "5px 12px 7px", whiteSpace: "nowrap" }}>{PHOTOS[id].credit}</div>
      </div>
    </div>
  );
};
/** many small photos in `grid` columns, popping in one after the other */
const Grid: React.FC<{ s: PhotoShot; d: number }> = ({ s, d }) => {
  const c = s.grid!, n = s.ids.length + (s.extra ? 1 : 0), R = Math.ceil(n / c), W = 940 / c, H = HH / R;
  return (<>{Array.from({ length: n }, (_, i) => { const u = Math.max(0, Math.min(1, (d - i * 1.5) / 4)), id = s.ids[i];
    return (<div key={i} style={{ position: "absolute", left: 50 + (i % c) * W + 5, top: TOP + Math.floor(i / c) * H + 5, width: W - 10, height: H - 10, transform: `scale(${u})`, overflow: "hidden", borderRadius: 20, border: `8px solid ${INK}`, boxSizing: "border-box", background: "#6b1f33", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {id ? <Fill id={id} W={W - 26} H={H - 26} at={s.ats?.[i] ?? [0.5, 0.35]} z={1.15} /> : <div style={{ fontFamily, fontWeight: 900, color: "#ffffff", fontSize: 30, lineHeight: 1.1, padding: 6, textAlign: "center" }}>{s.extra}</div>}
    </div>); })}
    <div style={{ position: "absolute", left: 50, width: 940, top: TOP + HH + 4, textAlign: "center", color: "#ffffff", fontFamily: "'DejaVu Sans', Arial, sans-serif", fontWeight: 700, fontSize: 18 }}>Photo credits in the description</div></>);
};
/** the photo on screen at frame f, or nothing */
export const PhotoLayer: React.FC<{ shots: () => PhotoShot[] }> = ({ shots }) => {
  const f = useCurrentFrame(), all = useMemo(shots, [shots]), s = all.find((x) => f >= x.f0 && f < x.f1);
  if (!s) return null;
  const d = f - s.f0, n = s.f1 - s.f0, at = s.at ?? [0.5, 0.3], zoom = s.zoom ?? [1.02, 1.12], two = s.ids.length > 1, col = s.col ?? "#be1e2d";
  const p = PHOTOS[s.ids[0]], a = (p.w * (p.crop[2] - p.crop[0])) / (p.h * (p.crop[3] - p.crop[1])), W = two ? 480 : Math.min(940, Math.max(s.minW ?? 720, HH * a));
  return (
    <AbsoluteFill style={{ background: "#2a2230" }}>
      <AbsoluteFill style={{ filter: "blur(38px) brightness(0.62) saturate(1.15)", transform: "scale(1.12)" }}><Fill id={s.ids[0]} W={1080} H={1920} at={at} z={1.05} /></AbsoluteFill>
      {s.grid ? <Grid s={s} d={d} /> : s.ids.map((id, i) => <Card key={id} id={id} name={s.names?.[i]} x={two ? 280 + i * 500 : 520} W={W} f={d - (two ? i * 4 : 0)} n={n} at={s.ats?.[i] ?? at} zoom={zoom} rot={two ? (i ? 1.2 : -1.2) : s.f0 % 2 ? 0.7 : -0.7} col={col} />)}
    </AbsoluteFill>
  );
};
