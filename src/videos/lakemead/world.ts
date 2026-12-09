// The Sinks Canyon world: two sets (ssets.ts), only the one in shot is switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source,
// characters cast real shadows (a shadow twin turned to the light), grass near the camera on the canyon floor.
// Posed per frame: the people, the river (its flow, the red dye, a spring flood), the Rise (its dye bloom, the trout),
// the dye jug and its stream, the overflow channel, the map board's page, puffs of spray.
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK, AFTERINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { Grass } from "../bridge/grass";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { puffTex } from "../frozen/paint";
import { V3, FPS, SET, CANYON_SUN, canyonY, riverX, RIVER_HW, RIB, CAVE, RISE, RISE_R, RISE_Y, DECK, WATER_Y, FLOOD_Y } from "./place";
import { buildCanyon, buildRoom, CanyonSet, RoomSet } from "./ssets";
import type { St3, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // the canyon on a clear summer day: the sun high over the south wall (the shade kept near neutral, never blue)
  canyon: { ...D, fogNear: 160, fogFar: 1500, lit: [1.38, 1.3, 1.12], shade: [0.46, 0.45, 0.49], lift: [0.06, 0.06, 0.072], charTint: [1.03, 0.98, 0.92], sideTint: [0.9, 0.9, 0.94], hemiI: 0.68, sunI: 2.3, sunCol: "#fff0d4", sky: "#a6c8e4", ground: "#8a8a5c", fog: "#d4d8cc" },
  // the same day hours later: the light low and gold, the wall's shadow across the floor
  canyonlate: { ...D, fogNear: 150, fogFar: 1400, lit: [1.28, 1.02, 0.8], shade: [0.44, 0.38, 0.4], lift: [0.065, 0.052, 0.058], charTint: [1.06, 0.94, 0.86], sideTint: [0.9, 0.86, 0.9], hemiI: 0.6, sunI: 1.9, sunCol: "#ffbe80", sky: "#8a86a8", ground: "#6a5a44", fog: "#d8b494" },
  // a spring flood: fresher light, a softer sun
  flood: { ...D, fogNear: 140, fogFar: 1300, lit: [1.32, 1.3, 1.2], shade: [0.48, 0.48, 0.52], lift: [0.065, 0.065, 0.075], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.91, 0.95], hemiI: 0.75, sunI: 2.0, sunCol: "#fff6e6", sky: "#a8c4dc", ground: "#7a8a58", fog: "#d8dee0" },
  // the map board
  board: { ...D, fogNear: 30, fogFar: 200, lit: [1.1, 1.06, 0.98], shade: [0.36, 0.35, 0.37], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.7, sunI: 0, sunCol: "#ffffff", sky: "#d0c8b8", ground: "#6a5a48", fog: "#2a2420" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { canyon: "#d4d8cc", canyonlate: "#d8b494", flood: "#d8dee0", board: "#2a2420" };
const SUN: Record<Light, V3> = { canyon: CANYON_SUN, canyonlate: [-0.7, 0.32, -0.62], flood: [0.4, 0.7, -0.6], board: [0, 1, 0] };
type SetKey = "canyon" | "room";
const SETOF: Record<Light, SetKey> = { canyon: "canyon", canyonlate: "canyon", flood: "canyon", board: "room" };
/** lamp-lit sets: characters take light from the point lights, their shadows fall from the key lamp */
const LAMPLIT = new Set<Light>(["board"]);

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
const OUT: Record<string, Who> = {
  // the two scientists of 1983: a field hand in a plaid work shirt and a green cap; a geologist in a white lab coat, tie, beard, glasses
  // both scientists in white lab coats (they read as scientists); this one fair-haired with a moustache, a green tie
  // (both with a high hairline and the brows a little nearer the eyes: with the default the brows sat up on the hair and the
  // fringe cut the tops of the eyes, the hair a cap with brows painted on it, Sinks review 6)
  // (Sinks review 7: on his blond hair the default brows were near-black ink wedges slanting down to his nose over a grin, a
  // smug or cross look: brows in his moustache's sandy brown, level, never a V)
  sci1: who({ jacket: "#f2f2ec", pants: "#3a4a6a", boots: "#5a3a24", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#c89a5a", buttons: "#c8c8c0", skin: "#f0d2b0", moustache: "#a87a44", shirt: "#e8dcc4", tie: "#2f6a3a", browCol: "#a87a44", browLevel: true }, 901, "sci1"),
  sci2: who({ jacket: "#f2f2ec", pants: "#4a4a40", boots: "#4a3220", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#6a4a30", beard: "#6a4a30", buttons: "#c8c8c0", skin: "#eec6a2", glasses: true, shirt: "#8ab0d0", tie: "#3a5a7a" }, 902, "sci2"),
  // a visitor today: a straw sun hat and an orange holiday shirt (nothing like the channel mascot's red cap and blue jacket,
  // nor the scientists' white coats, nor the local's brown); and a local in a work jacket and hat
  // (brows kept under the straw brim: his grin raised them onto it, where they read as black bars on the hat)
  tourist: who({ jacket: "#ee8526", pants: "#c8b48a", boots: "#7a5a3a", hat: "fedora", cap: "#e4cc8c", buttons: "#ee8526", skin: "#f0d2b0", shirt: "#fff4d8", hatLevel: true, browUnderBrim: true }, 903, "tourist"),
  local: who({ jacket: "#8a5a3a", pants: "#3a4a6a", boots: "#4a3020", hat: "cowboy", cap: "#5a4030", buttons: "#8a5a3a", skin: "#e8c4a0", moustache: "#7a6a5a", shirt: "#e8dcc4", hatLevel: true, browUnderBrim: true }, 904, "local"),
  // an anonymous visitor at the Rise (shot 11 only, the trout's size cue): a purple jacket over grey trousers (a long purple
  // dress read as a robe), dark hair; drawn in profile, turned to the fish and pointing down at them
  // (Sinks review 6: in profile his one eye sat on the fringe's edge and the ">" nose in front of it read as a second,
  // squinting eye, a wink; now a high hairline, the brow on his forehead and the nose a bump past his outline)
  visitor: who({ jacket: "#7a4aa0", pants: "#5a5a66", boots: "#3a2a20", hat: "hair", hair: "#4a3020", buttons: "#d8c8e8", skin: "#f2d0ae", noParting: true, hairTop: 0.15, browY: 15, noseOut: true }, 905, "visitor"),
  man: who({ jacket: "#5a5a5a", pants: "#3a3640", boots: "#4a3020", hat: "hair", hair: "#3a2a20", buttons: "#5a5a5a", skin: "#f0d2b0" }, 999, "man"),
};
// nobody carries the "nervous" sweat drop; brows sit under every cap
for (const w of Object.values(OUT)) { w.o.noDrop = true; if (w.o.hat === "cap" || w.o.hat === "visor") w.o.browLow = true; }

/** how far below a standing figure a kneeling one carries its head (metres) */
export const KNEEL_DROP = 0.4;
const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

export class SkWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private canyon: CanyonSet; private room: RoomSet;
  private grass: Grass;
  private puffs: THREE.Sprite[] = [];
  /** where the shot's people stand (the grass is cut low round their feet) */
  private feet: V3[] = [];
  private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3(); private up = new THREE.Vector3(0, 1, 0);

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.canyon = buildCanyon(); this.room = buildRoom();
    R.add(this.canyon.group, this.room.group);
    // the grass is sunk into the ground round everyone's feet (the shot's people), shortest under their soles and back to
    // full height a metre out: tall blades in front of a figure cut his legs off above the feet (Sinks review 6)
    const turf = this.canyon.turf;
    this.grass = new Grass(this.canyon.group, (x, z) => { const y = turf(x, z); if (y === null) return null; let sink = 0;
      for (const p of this.feet) { const d = Math.hypot(x - p[0], z - p[2]); if (d < 1.4) sink = Math.max(sink, 0.6 * (1 - Math.min(1, Math.max(0, (d - 0.55) / 0.85))) ** 2); }
      return y - sink; }, 0.8);
    const puffT = puffTex();
    for (let i = 0; i < 60; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, fog: false })); s.visible = false; s.layers.set(AFTERINK); R.add(s); this.puffs.push(s); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, light: Light = st.light, L = LP[light], set = SETOF[light];
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = set === "room" ? 0.04 : 0.1; cam.far = 3600; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...SUN[light]).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI; this.sun.castShadow = L.sunI > 0;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 10, st.shadowR ?? 70);
    this.sun.position.copy(focus).addScaledVector(sunDir, 200); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = 420; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LK.bounce); TONE.uSat.value = LK.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); CHAR.uLamp.value.x = LAMPLIT.has(light) ? 1 : 0;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = this.bg.set(BG[light]);

    // ---------------- the sets ----------------
    const C = this.canyon;
    C.group.visible = set === "canyon"; this.room.group.visible = set === "room";
    if (set === "canyon") { C.skies.day.visible = light !== "canyonlate"; C.skies.dusk.visible = light === "canyonlate"; this.feet = (st.people ?? []).map((q) => q.p); this.grass.update(cam);
      const flood = !!st.flood, ox = SET.canyon[0];
      // the river: its flow, its level, the dye in it; the Rise: its dye bloom
      C.water.U.uTime.value = t; C.water.U.uSun.value.copy(sunDir); C.water.U.uMud.value = flood ? 1 : 0; C.water.U.uFlow.value = flood ? 3.2 : 1.6; C.water.U.uAmp.value = flood ? 1.0 : 1; // (Sinks review 7: at 1.8 the flood's crests stood up as stacked steps)
      C.river.position.y = WATER_Y; C.river.visible = !flood; void FLOOD_Y;
      const dy = st.dye; C.water.U.uDye.value.set(dy ? dy.z0 : 0, dy ? dy.front : 0, dy ? dy.a : 0, 0); C.water.U.uDyeP.value.set(dy?.from ? ox + dy.from[0] : 0, dy?.from ? dy.from[1] : 0, dy?.from ? 1 : 0, 0);
      C.rise.U.uTime.value = t; C.rise.U.uSun.value.copy(sunDir); const dr = st.dyeR; C.rise.U.uDyeR.value.set(ox + RISE[0] + (dr?.dx ?? 0), RISE[2] + (dr?.dz ?? 0), dr ? dr.r : 1, dr ? dr.a : 0);
      C.flowT[0].offset.y = -t * 1.4; C.flowT[1].offset.y = -t * 1.1; C.over.visible = flood; (C.spill.material as THREE.MeshBasicMaterial).opacity = flood ? 0.98 : 0.9;
      // the water dropping into the cave carries the dye too, once the dye has reached the mouth (one body of water, one colour)
      { const dIn = dy && dy.a > 0 ? dy.a * Math.max(0, Math.min(1, (dy.front - (CAVE.z - 6)) / 4)) : 0; (C.spill.material as THREE.MeshBasicMaterial).color.setRGB(1, 1 - 0.62 * dIn, 1 - 0.5 * dIn); }
      (C.outlet.material as THREE.MeshBasicMaterial).color.setRGB(...((dr && dr.a > 0.2 ? [1, 0.55 + 0.45 * (1 - dr.a), 0.6 + 0.4 * (1 - dr.a)] : [1, 1, 1]) as [number, number, number]));
      // the trout: slow circles in the Rise, nose first. Nothing swims through anything (Sinks review 5, shot 15): the fish
      // keep to five rings 1.8 m apart (wider than a fish plus the sag of its length across the ring), the fish on one ring
      // all turn together at the same pace, evenly spaced round it, and all of them swim at one depth (a deeper fish seen
      // from a low camera slid across the others' rings on screen)
      C.trout.forEach((m, i) => { const k = i % 5, slot = Math.floor(i / 5), nk = k === 0 ? 3 : 2, dir = k % 2 ? 1 : -1;
        const a = dir * t * (0.1 + 0.025 * k) + (slot * 2 * Math.PI) / nk + k * 1.3, r = 3.2 + 1.8 * k, x = ox + RISE[0] + Math.cos(a) * r, z = RISE[2] + Math.sin(a) * r;
        // the texture's head is at its -x end: the fish's -x axis points along its way round
        m.position.set(x, RISE_Y - 0.35, z); m.rotation.set(-Math.PI / 2, 0, -(a + dir * Math.PI / 2) + Math.PI + 0.1 * Math.sin(t * 3 + i)); m.scale.setScalar(2.6 + 0.6 * ((i * 7) % 3)); });
      // a close look at the trout: three side by side under the deck's rail, all nosing the same way, each a clear fish-width
      // from the next (laid out across their heading, so their slow drift, all in step, never lays one over another: Sinks
      // review 5)
      if (st.troutAt) C.trout.forEach((m, i) => { if (i >= 3) { m.visible = false; return; } m.visible = true; const [tx, ty, tz] = st.troutAt!, th = 0.25, hx = Math.cos(th), hz = Math.sin(th), nx = -hz, nz = hx;
        const along = [-0.12, 0.2, -0.05][i] + 0.1 * Math.sin(t * 0.35), across = (i - 1) * 0.62, x = tx + hx * along + nx * across, z = tz + hz * along + nz * across;
        m.position.set(x, ty - 0.06, z); m.rotation.set(-Math.PI / 2, 0, Math.PI - th + 0.04 * Math.sin(t * 3 + i)); m.scale.setScalar(1.7 + 0.1 * (i % 2)); });
      else C.trout.forEach((m) => (m.visible = true));
      // (seen through the dye, the trout take its red: Sinks review 8, fish inside the bloom, not lying on top of it)
      { const k = dr && dr.a > 0 ? Math.min(1, dr.r / 10) * dr.a : 0; (C.trout[0].material as THREE.MeshBasicMaterial).color.setRGB(0.95 - 0.1 * k, 0.97 - 0.55 * k, 0.9 - 0.5 * k); }
      C.outlet.visible = !st.noOutlet;
      // the dye jug: held tipped over the water, a red stream from its mouth to the surface
      const jg = st.jug; C.jug.visible = !!jg; C.pour.visible = !!jg?.pour;
      if (jg) { C.jug.position.set(...jg.p); C.jug.rotation.set(0, jg.yaw, jg.tilt, "YXZ"); C.jug.updateMatrixWorld();
        // poured liquid leaves the spout moving a little sideways and falls, bending down to the water (never a stiff rod)
        if (jg.pour) { const mouth = C.jug.localToWorld(V(0, 0.26, 0)), to0 = V(...jg.to!), hz = V(to0.x - mouth.x, 0, to0.z - mouth.z); const hl = Math.min(0.32, hz.length()); hz.normalize().multiplyScalar(hl);
          const end = V(mouth.x + hz.x, to0.y, mouth.z + hz.z), ctl = V(mouth.x + hz.x * 0.85, mouth.y - 0.04, mouth.z + hz.z * 0.85), wob = 0.012 * Math.sin(t * 9);
          const curve = new THREE.QuadraticBezierCurve3(mouth, ctl.add(V(wob, 0, -wob)), end); C.pour.geometry.dispose(); C.pour.geometry = new THREE.TubeGeometry(curve, 24, 0.032, 8, false);
          C.pour.position.set(0, 0, 0); C.pour.scale.set(1, 1, 1); C.pour.quaternion.identity(); } } }
    if (set === "room") { const Rm = this.room;
      const pg = Rm.pages[st.page ?? "map"]; if (Rm.map.map !== pg) { Rm.map.map = pg; Rm.map.needsUpdate = true; } }
    // ---------------- props ----------------
    this.puffs.forEach((s, i) => { const pf = st.puffs?.[i]; s.visible = !!pf; if (pf) { s.position.set(...pf.p); s.scale.setScalar(pf.s); const m2 = s.material as THREE.SpriteMaterial; m2.color.setRGB(...pf.c); m2.opacity = pf.a; m2.rotation = i * 1.7; m2.blending = pf.add ? THREE.AdditiveBlending : THREE.NormalBlending; } });

    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    // no blinks: a review still that lands on a blink reads as shut, bored eyes (Sinks review 3, shot 12)
    const blink = (seed: number) => { void seed; return 0; };
    const riders: Person3[] = [];
    const people = [...(st.people ?? []), ...riders].map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: (w.o.moustache || w.o.beard) && q0.expr === "shock" ? { ...q0, expr: "nervous" as const } : q0, w }; });
    // someone lying down is left out of the framing measurements (their card is turned on its side); they are checked by eye
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.mode === "sit" ? [q.p[0], q.p[1] - 0.8, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? KNEEL_DROP + 0.08 : KNEEL_DROP), q.p[2]] : q.p) as V3, low: !!q.low || !!q.ride, extra: !!q.extra || !!q.side || !!q.ride, s: q.s ?? (OUT[q.who]?.o.build === "kid" ? 0.72 : 1), mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
    const key = st.key ?? [focus.x, focus.y + 2.2, focus.z - 1.5] as V3;
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = blink(w.seed), ks = q.s ?? (w.o.build === "kid" ? 0.72 : 1);
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
      const back = backTo(q, cam);
      const mirror = q.ride ? q.ride.mirror : !!q.side && (q.side.mirror !== (right.x < 0));
      const lt = mirror ? Math.PI - lightA : lightA;
      if (q.ride) {
        const pose = Math.round((q.ride.pose ?? 0) * 8) / 8, kkey = `RU|${w.key}|${q.expr}|${pose}|${bl}|${lt.toFixed(2)}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: "ride", seat: "upright", pose, expr: q.expr, blink: bl, light: lt, seed: w.seed }));
      } else if (q.side) {
        const ph = Math.round(q.side.phase * 16) / 16, cw3 = q.side.carry, cy = cw3 ? onCard(V(...cw3)) : null, carry = cy ? [300 + (mirror ? -cy[0] : cy[0]) / SUc, 975 - cy[1] / SUc] as [number, number] : undefined;
        const pw = q.side.point, py = pw ? onCard(V(...pw)) : null, point = py ? [300 + (mirror ? -py[0] : py[0]) / SUc, 975 - py[1] / SUc] as [number, number] : undefined;
        const kkey = `S|${w.key}|${q.expr}|${ph}|${bl}|${lt.toFixed(2)}|${carry ? carry.map((x) => Math.round(x / 12)).join(",") : ""}|${point ? point.map((x) => Math.round(x / 12)).join(",") : ""}|${q.side.stand ? "st" : ""}|${q.side.stride ?? 0.8}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: q.side!.stand ? "stand" : "march", phase: ph, expr: q.expr, blink: bl, stride: q.side!.stride ?? 0.8, stomp: 0.4, light: lt, seed: w.seed, carry, point }));
      } else {
        let hr: [number, number] | undefined, hl: [number, number] | undefined;
        const give = (hc: [number, number]) => { if ((hc[0] >= 0 && !hr) || hl) hr = hc; else hl = hc; };
        for (const hwp of q.hw ?? []) give(onCard(V(...hwp)));
        const hk = hr || hl ? [hr, hl].flat().map((x) => (x ?? 9).toFixed(2)).join(",") : "";
        const eb = q.eyes ?? bl, kkey = `F|${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${eb}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}|${back ? "B" : ""}|${(q.lean ?? 0).toFixed(1)}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: eb, wave: hands ? undefined : q.wave, hands, light: lt, seed: w.seed, back, tilt: q.lean ?? 0 }));
      }
      act.mesh.visible = true;
      act.mesh.position.set(...q.p);
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.ride ? q.ride.tilt ?? 0 : q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      act.caster.visible = !q.air && !q.ride && !q.noCast; act.caster.position.set(...q.p); act.caster.scale.copy(act.mesh.scale);
      act.caster.rotation.set(0, L.sunI <= 0 || LAMPLIT.has(light) ? Math.atan2(key[0] - q.p[0], key[2] - q.p[2]) : Math.atan2(sunDir.x, sunDir.z), 0);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    const cc = set === "room" ? "#2a2420" : "#4a4436";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air || q.ride) continue;
      const pos: V3 = [q.p[0], q.p[1] + 0.03, q.p[2]];
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(...pos), 0.6))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(`blob|contact|${cc}`, 128, 128, 1, (p) => fxContact(p, cc));
      e2.use(false); e2.mesh.visible = true; e2.mesh.position.set(...pos); e2.mesh.rotation.set(-Math.PI / 2, 0, 0); e2.mesh.scale.set(q.mode === "sit" || q.mode === "kneel" || q.mode === "kneel2" ? 0.7 : 0.55, 0.42, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a2 of this.actors) if (a2.mesh.visible) a2.bind();
    for (const e3 of this.fxs) if (e3.mesh.visible) e3.bind();
    return focus;
  }
  /** framing checks for this frame (call right after update). Pure measurement, no drawing. */
  qa(st: St3, cam: THREE.PerspectiveCamera, f = -1): string[] {
    const out: string[] = [], right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), p = new THREE.Vector3();
    const box = (c: V3, x0: number, x1: number, y0: number, y1: number) => {
      let a = 9, b = -9, cc = 9, d = -9;
      for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
        p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx);
        if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return { frac: -1, h: 9, vcut: true, inX: true };
        p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y);
      }
      const ix = Math.max(0, Math.min(b, 1) - Math.max(a, -1)), iy = Math.max(0, Math.min(d, 1) - Math.max(cc, -1));
      return { frac: (ix * iy) / Math.max(1e-6, (b - a) * (d - cc)), h: d - cc, vcut: cc < -1 || d > 1, inX: b > -1 && a < 1 };
    };
    for (const q of this.lastPeople) {
      const k = q.s, head = box(q.p, -0.27 * k, 0.27 * k, 1.16 * k, 1.84 * k), body = box(q.p, -0.3 * k, 0.3 * k, (q.low ? 1.0 : 0.05) * k, 1.16 * k);
      if (head.frac < 0 && body.frac !== 0) out.push(`${q.name}: too close to the camera`);
      else if (head.frac > 0.02 && head.frac < 0.97) out.push(`${q.name}: head cut off by the frame edge (${Math.round(head.frac * 100)}% in shot)`);
      else if (head.frac <= 0.02 && body.frac > 0.12) out.push(`${q.name}: body in shot without the head`);
      if (head.frac > 0.02 && head.h > 1.6 && !st.closeup) out.push(`${q.name}: face fills the screen`);
      if (!q.extra && head.frac >= 0 && head.frac <= 0.02 && body.frac <= 0.12) out.push(`${q.name}: not in shot at all`);
      if (q.back && !q.extra && head.frac > 0.02) out.push(`${q.name}: seen from behind (the camera is behind someone the shot is about; shoot from ahead or the side, or mark them extra)`);
    }
    // ---- the shared screen checks (bridge/checks.ts): labels on heads, the rope across a head or a body, heads under
    // YouTube's buttons, nobody big enough to read, the sit pose, labels that only repeat the caption ----
    { const rect = (c: V3, x0: number, x1: number, y0: number, y1: number): Rect | null => { let a = 9, b = -9, cc = 9, d = -9;
        for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx); if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return null; p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y); }
        return [a, cc, b, d]; };
      const ppl: QaPerson[] = this.lastPeople.map((q) => ({ name: q.name, head: rect(q.p, -0.25 * q.s, 0.25 * q.s, 1.2 * q.s, 1.68 * q.s), body: rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.72 * q.s, 1.12 * q.s), extra: q.extra, holds: q.holds, mode: q.mode, seated: q.seated }));
      out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes, strictRight: true })); }
    const set = SETOF[st.light], ground = (x: number, z: number) => set === "canyon" ? canyonY(x - SET.canyon[0], z) : -1e9;
    // nobody stands in the river or the Rise
    if (set === "canyon") for (const q of this.lastPeople) { const x = q.p[0] - SET.canyon[0], z = q.p[2]; if ((z < RIB.z + 3 && Math.abs(x - riverX(z)) < RIVER_HW - 0.3) || Math.hypot(x - RISE[0], z - RISE[2]) < RISE_R - 0.5) out.push(`${q.name}: standing in the water`); }
    // everyone stands on the ground of their set (not sunk into it, not floating)
    if (set !== "room") for (const q of st.people ?? []) { if (q.air) continue; const onDeck = Math.abs(q.p[0] - SET.canyon[0] - DECK.x) < DECK.w / 2 && q.p[2] > DECK.z0 && q.p[2] < DECK.z1, g = onDeck ? DECK.y : ground(q.p[0], q.p[2]); if (Math.abs(q.p[1] - g) > 0.12) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
    // the camera under the ground: terrain is single-sided, so from below it vanishes and rocks float in the sky
    { const c = cam.position, g = ground(c.x, c.z); if (c.y < g + 0.3) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
    // world matrices must be current before any ray is cast (a mesh not drawn yet still sits at the origin)
    this.root.updateMatrixWorld(true);
    for (const [name, at, r] of st.subjects ?? []) {
      const v3 = V(...at);
      p.copy(v3).project(cam);
      if (p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.9) { out.push(`${name}: not in shot`); continue; }
      if (p.y < -0.48 && Math.abs(p.x) < 0.6) out.push(`${name}: under the subtitles`);
      const dir = v3.clone().sub(cam.position), dist = dir.length();
      this.ray.set(cam.position, dir.normalize()); this.ray.far = dist; this.ray.camera = cam; this.ray.layers.set(0); this.ray.layers.enable(NOINK);
      const hit = this.ray.intersectObject(this.root, true).find((h) => {
        const m = h.object as THREE.Mesh, mat = m.material as THREE.Material;
        if (!m.isMesh) return false;
        let o: THREE.Object3D | null = m; while (o) { if (!o.visible) return false; o = o.parent; }
        return !(Array.isArray(mat) ? false : mat.transparent || (mat as THREE.Material & { alphaTest?: number }).alphaTest > 0 || mat.colorWrite === false);
      });
      if (hit && hit.distance < dist - r) out.push(`${name}: hidden behind something ${(dist - hit.distance).toFixed(2)} m in front of it (${((hit.object as THREE.Mesh).material as THREE.Material).name || (hit.object as THREE.Mesh).geometry.type + "/" + ((hit.object as THREE.Mesh).material as THREE.Material).type + "/" + (hit.object.parent?.type ?? "") + "/" + hit.object.scale.toArray().map((x) => x.toFixed(2)).join(",")} at ${hit.point.x.toFixed(1)}, ${hit.point.y.toFixed(1)}, ${hit.point.z.toFixed(1)})`);
    }
    return out;
  }
}
