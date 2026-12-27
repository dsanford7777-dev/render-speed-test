// "...at the far western edge of their world" (Lost City review 3, N13: nothing showed the far western edge): a small map card
// over the built shot's crane, drawn in code, no lettering (no label that is not in factcheck.md): the Four Corners states'
// lines (Nevada, Utah, Arizona, Colorado, New Mexico), the Ancestral Puebloan world shaded, and a pulsing dot on the Lost City
// (Overton, 36.54 N 114.45 W) at the shaded area's west tip, with an arrow onto it. It pops in on "far", pushes in slowly and
// leaves with the shot (PRODUCTION: no board is a still; maps are drawn in code; dots on land).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const INK = "#120c16";
// longitude/latitude window and its projection onto the card (equirectangular, x scaled by cos 36.5 deg)
const LON0 = -120.3, LON1 = -101.6, LAT0 = 30.9, LAT1 = 42.3, W = 460, K = Math.cos((36.5 * Math.PI) / 180);
const H = Math.round((W * (LAT1 - LAT0)) / ((LON1 - LON0) * K));
const X = (lon: number) => ((lon - LON0) / (LON1 - LON0)) * W, Y = (lat: number) => ((LAT1 - lat) / (LAT1 - LAT0)) * H;
const path = (pts: [number, number][], close = true) => pts.map(([lo, la], i) => `${i ? "L" : "M"}${X(lo).toFixed(1)},${Y(la).toFixed(1)}`).join("") + (close ? "Z" : "");
// state outlines (approximate, simplified)
const NV: [number, number][] = [[-120, 42], [-114.04, 42], [-114.04, 36.2], [-114.6, 35.1], [-114.63, 35.0], [-120, 39.0]];
const UT: [number, number][] = [[-114.04, 42], [-111.05, 42], [-111.05, 41], [-109.05, 41], [-109.05, 37], [-114.04, 37]];
const CO: [number, number][] = [[-109.05, 41], [-102.05, 41], [-102.05, 37], [-109.05, 37]];
const AZ: [number, number][] = [[-114.04, 37], [-109.05, 37], [-109.05, 31.33], [-111.07, 31.33], [-114.81, 32.49], [-114.72, 32.72], [-114.47, 33.0], [-114.6, 34.0], [-114.63, 35.0], [-114.6, 35.1], [-114.04, 36.2]];
const NM: [number, number][] = [[-109.05, 37], [-103.0, 37], [-103.06, 32.0], [-106.62, 32.0], [-106.53, 31.78], [-108.21, 31.78], [-108.21, 31.33], [-109.05, 31.33]];
// the Ancestral Puebloan world, roughly (the Virgin and Kayenta branches west to the Moapa valley, Mesa Verde and Chaco, east to
// the Rio Grande), its westernmost tip on the Lost City
const AP: [number, number][] = [[-114.62, 36.56], [-114.0, 37.35], [-112.9, 37.95], [-111.4, 38.55], [-109.9, 38.75], [-108.3, 38.35], [-106.9, 37.6], [-105.6, 36.6],
  [-105.3, 35.4], [-105.9, 34.4], [-107.4, 34.0], [-109.2, 34.25], [-110.9, 34.7], [-112.3, 35.25], [-113.5, 35.75], [-114.25, 36.2]];
const LC: [number, number] = [-114.45, 36.54];

export const EdgeMap: React.FC<{ f0: number; f1: number }> = ({ f0, f1 }) => {
  const f = useCurrentFrame();
  if (f < f0 || f >= f1) return null;
  const d = f - f0, u = Math.min(1, d / 5), sc = (0.3 + 0.7 * u + 0.1 * Math.sin(Math.min(1, d / 9) * Math.PI)) * (1 + 0.04 * ((f - f0) / Math.max(1, f1 - f0)));
  const pulse = (d % 18) / 18, px = X(LC[0]), py = Y(LC[1]);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 54, top: 430, transform: `scale(${sc}) rotate(-2deg)`, transformOrigin: "30% 50%", background: "#f1e6c8", border: `10px solid ${INK}`, borderRadius: 26, padding: 16, boxShadow: "0 12px 0 rgba(18,12,22,0.55)" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
          <rect x={0} y={0} width={W} height={H} rx={10} fill="#e4cfa0" />
          <path d={path(AP)} fill="#c8643a" fillOpacity={0.55} stroke="#9a3e1e" strokeWidth={4} strokeLinejoin="round" />
          {[NV, UT, CO, AZ, NM].map((s, i) => <path key={i} d={path(s)} fill="none" stroke="#5a4a3a" strokeOpacity={0.75} strokeWidth={3} strokeLinejoin="round" />)}
          <circle cx={px} cy={py} r={14 + 34 * pulse} fill="none" stroke="#e0332e" strokeWidth={6} strokeOpacity={1 - pulse} />
          <circle cx={px} cy={py} r={15} fill="#e0332e" stroke="#ffffff" strokeWidth={5} />
          {/* an arrow from the open west onto the dot */}
          <path d={`M${px - 92},${py - 58} L${px - 30},${py - 16}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <path d={`M${px - 24},${py - 12} l-30,-4 l14,-24 Z`} fill={INK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
