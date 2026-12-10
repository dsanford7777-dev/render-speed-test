// Preview stills of the football set (shared/footballSet.ts) with the shared looks (shared/looks.ts) and the brand
// spots (shared/brands.ts). Not an episode: each shot holds for 10 frames so `scripts/stills.mjs FootballPreview 1
// 3,13,23,...` takes one still of each. An episode's own View3D does the same job with its story.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../bridge/ink";
import { LensBlur } from "../bridge/lensblur";
import { GradeEffect, GRADES } from "../bridge/grade";
import { ctex } from "../bridge/paint";
import { FbWorld, FbSt } from "./world";
import { FB, onField, V3 } from "../shared/footballSet";
import { teamKit } from "../shared/teams";
import { loadBrands } from "../shared/brands";

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif";
/** a plain board for the preview: a title and team rows (each a bar of the team's colour, its initials, its name) */
const demoBoard = (title: string, teams: string[]) => ({ key: title + teams.join(), tex: () => ctex("fbDemoBoard_" + title + teams.join(), 880, 1100, (g) => {
  g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 880, 1100); g.fillStyle = "#16121a"; g.fillRect(0, 0, 880, 150); g.fillStyle = "#ffffff"; g.font = `900 84px ${SANS}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(title, 440, 80);
  const dy = 900 / teams.length; teams.forEach((tm, i) => { const t = teamKit(tm), y = 175 + i * dy; g.fillStyle = t.col; g.fillRect(30, y, 820, dy - 22); g.fillStyle = t.alt === t.col ? t.fg : t.alt; g.fillRect(30, y + dy - 40, 820, 18);
    g.fillStyle = t.fg; let z = Math.min(96, dy * 0.5); const lbl = `${i + 1}  ${t.name.toUpperCase()}`; g.font = `900 ${z}px ${SANS}`; while (g.measureText(lbl).width > 760 && z > 20) { z -= 2; g.font = `900 ${z}px ${SANS}`; } g.textAlign = "left"; g.fillText(lbl, 60, y + (dy - 40) / 2 + 4); });
  g.strokeStyle = "#16121a"; g.lineWidth = 16; g.strokeRect(8, 8, 864, 1084); }) });
const P = (who: string, p: V3, extra: Partial<NonNullable<FbSt["people"]>[number]> = {}) => ({ who, p, expr: "neutral" as const, ...extra });
const far = FB.coach.far, D = FB.desk, W = FB.war;
const TOP4 = demoBoard("AI TOP FOUR", ["Utah", "Georgia", "Notre Dame", "Wake Forest"]), DRAFT = demoBoard("DRAFT BOARD", ["Alabama", "LSU", "Ohio State", "Texas", "Miami"]);
const VIDEO = "FootballPreview";
export const SHOTS: { name: string; note: string; st: FbSt }[] = [
  { name: "THE STADIUM", note: "End zones in the two teams' colours with the name in plain type. Initials at midfield. No logos.",
    st: { teams: ["Utah", "Georgia"], board: TOP4, brandsFor: VIDEO, brandCount: 6, cam: { pos: [-74, 27, -12], look: [6, 3, 8], fov: 40 }, shadowR: 120,
      people: [...[20, 35, 50, 65].map((y, i) => P(`player@Utah:${[4, 7, 22, 81][i]}:helmet`, onField(y, 0.35 + 0.1 * i), { extra: true })), ...[30, 45, 60, 75].map((y, i) => P(`player@Georgia:${[15, 3, 11, 9][i]}:helmet`, onField(y, 0.5 + 0.1 * i), { extra: true }))] } },
  { name: "THE STADIUM", note: "From the near sideline: the far stand in the home colours, the press box, the wall boards.",
    st: { teams: ["Utah", "Georgia"], board: TOP4, brandsFor: VIDEO, brandCount: 6, cam: { pos: [14, 5.5, -30], look: [26, 6.5, 24], fov: 40 }, shadowR: 120,
      people: [P("player@Utah:4:helmet", onField(8, 0.3), { extra: true }), P("player@Utah:22:helmet", onField(5, 0.55), { extra: true }), P("player@Georgia:15:helmet", onField(12, 0.45), { extra: true })] } },
  { name: "THE SIDELINE", note: "A coach in team colours with a loose look (cap, headset, beard), players with their numbers.",
    st: { teams: ["Utah", "Georgia"], brandsFor: VIDEO, brandCount: 6, cam: { pos: [-13.6, 1.7, 8.2], look: [-13.6, 1.45, 16.4], fov: 38 }, dof: 0.004,
      people: [P("coach:Scalley:headset", [-13.6, 0, far[2]], { expr: "stern" }), P("player:Dampier", [-14.75, 0, far[2] + 0.4], { expr: "grin" }), P("player@Utah:22:helmet", [-12.45, 0, far[2] + 0.5])] } },
  { name: "THE BOARD", note: "The episode's board stands at the sideline, the stadium behind it. The same board is the big screen.",
    st: { teams: ["Utah", "Georgia"], board: TOP4, brandsFor: VIDEO, brandCount: 6, cam: { pos: [10, 3.0, -36.6], look: [10, 3.75, -19.4], fov: 40 },
      people: [P("coach:Smart", [12.75, 0, -21.4], { expr: "grin", hw: [[12.2, 2.4, -20.4]] }), P("coach:Freeman", [7.25, 0, -21.4], { expr: "neutral" })] } },
  { name: "THE ANALYST DESK", note: "The four AIs at a desk on the sideline, the field and the crowd behind them.",
    st: { teams: ["Notre Dame", "Tennessee"], brandsFor: VIDEO, brandCount: 6, cam: { pos: [D.x, 2.2, -30.6], look: [D.x, 2.1, D.z], fov: 40 }, dof: 0.003,
      people: ["ai:claude", "ai:gpt", "ai:grok", "ai:gemini"].map((w, i) => P(w, D.spots[i], { expr: i === 1 ? "grin" : "neutral" })) } },
  { name: "THE WAR ROOM", note: "A draft room: the big board, a long table, pennants in team colours.",
    st: { teams: ["Utah", "Georgia"], board: DRAFT, brandsFor: VIDEO, brandCount: 6, cam: { pos: [W.x, 2.5, -9.4], look: [W.x, 4.0, 8], fov: 40 }, shadowR: 30,
      people: ["ai:claude", "ai:gpt", "ai:grok", "ai:gemini"].map((w, i) => P(w, W.spots[i], { expr: i === 2 ? "stern" : "neutral" })) } },
  { name: "BRANDS IN THE BACKGROUND", note: "A board on the stadium wall behind the people the shot is about. Never narrated, never pointed at.",
    st: { teams: ["Texas", "Miami"], brandsFor: VIDEO, brandCount: 6, cam: { pos: [3.0, 1.7, 9.4], look: [3.0, 1.45, 17.4], fov: 38 }, dof: 0.004,
      people: [P("coach:Sarkisian:headset", [2.25, 0, 17.4]), P("coach:Cristobal:headset", [3.75, 0, 17.4], { expr: "stern" })] } },
  { name: "BRANDS IN THE BACKGROUND", note: "A van in the lot and a billboard by the stand, as a real stadium has.",
    st: { teams: ["Texas", "Miami"], brandsFor: VIDEO, brandCount: 6, cam: { pos: [-47, 2.4, -50], look: [-49, 5.6, -20], fov: 40 }, shadowR: 90,
      people: [P("fan@Texas:0", [-44.6, 0, -33.5], { extra: true }), P("fan@Miami:1", [-43.4, 0, -34.0], { extra: true })] } },
  { name: "BRANDS IN THE BACKGROUND", note: "A poster on the war room's wall.",
    st: { teams: ["Utah", "Georgia"], board: DRAFT, brandsFor: VIDEO, brandCount: 6, cam: { pos: [W.x - 3.1, 2.0, -3.4], look: [W.x - 3.9, 2.75, 8], fov: 40 }, shadowR: 30,
      people: [P("coach:Rivera", [W.x - 3.9, 0, 4.3]), P("coach:Rivers", [W.x - 2.45, 0, 4.3], { expr: "grin" })] } },
];
export const FOOTBALL_PREVIEW_FRAMES = SHOTS.length * 10;

const makeBloom = () => { const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.6, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip); mip.setSize = (w: number, h: number) => setSize(Math.round((1080 * w) / Math.max(h, 1)), 1080); return b; };
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();
const Inner: React.FC<{ st: FbSt; f: number }> = ({ st, f }) => {
  const { camera, scene } = useThree();
  const world = useMemo(() => new FbWorld(), []);
  const fx = useMemo(() => ({ ink: Object.assign(new InkPass(scene, camera as THREE.PerspectiveCamera), { afterInk: true }), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect({ ...GRADES.day, vig: [0.28, 0.36] }, 1) }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (<EffectComposer multisampling={4}><primitive object={fx.ink} dispose={null} /><primitive object={fx.lens.pre} dispose={null} /><primitive object={fx.lens.main} dispose={null} />
    <primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /><primitive object={fx.grade} dispose={null} /></EffectComposer>), [fx]);
  const cam = camera as THREE.PerspectiveCamera, target = world.update(st, f, cam, scene);
  noInkFallback(world.root); cam.getWorldDirection(fwd); fx.lens.focus = Math.max(0.3, fpt.copy(target).sub(cam.position).dot(fwd)); fx.lens.cInf = st.dof ?? 0;
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

export const FootballPreview: React.FC = () => {
  const f = useCurrentFrame(), sh = SHOTS[Math.min(SHOTS.length - 1, Math.floor(f / 10))];
  const [ready, setReady] = useState(false); const [handle] = useState(() => delayRender("brand logos"));
  useEffect(() => { loadBrands().then(() => { setReady(true); continueRender(handle); }); }, [handle]);
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 4000 }}>
        <Inner st={sh.st} f={f} />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, background: "rgba(22,18,26,0.86)", color: "#fff", padding: "26px 36px 22px", fontFamily: SANS }}>
        <div style={{ fontWeight: 900, fontSize: 46 }}>{sh.name}</div><div style={{ fontWeight: 500, fontSize: 25, marginTop: 6, lineHeight: 1.25, opacity: 0.92 }}>{sh.note}</div></div>
    </AbsoluteFill>
  );
};
