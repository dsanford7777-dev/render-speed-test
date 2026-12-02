// Sacagawea: the two sets this story adds to the world it was built from.
//   cemetery()  the mission's burial ground at Fort Washakie: a fenced plot of wooden crosses and low mounds beside the
//               chapel, and the one grave the story is about in two states: a fresh mound with a wooden cross (1884), and
//               the granite headstone (today). Nobody stands on a grave: people get spots beside the mounds (story.ts).
//   buildFort() Fort Manuel, winter 1812: a log stockade with two blockhouses and a trade house on the bluff, the frozen
//               Missouri behind it (pack ice and pressure ridges from the Serum kit: no boxes), bare cottonwoods, snow.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { dustMotes, rockGeo, mergeFacets } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet, rodGeo } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { iceRubble, Rubble } from "../serum/ssets";
import { packIceTex } from "../serum/spaint";
import { SET, SHORE_Z, LAKE_Y, northY, FORT, FHOUSE, FHOUSE_W, FHOUSE_H, CEM, GRAVE, STONE_Z, STONE } from "./place";
import { logTex, snowTex, twSkyTex, rep } from "./dpaint";
import { headTex } from "./gpaint";

const Bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export type Cemetery = { mound: THREE.Group; stone: THREE.Group };
export const cemetery = (G: THREE.Object3D, ox: number): Cemetery => {
  const b = new Batch(), mound = new THREE.Group(), stone = new THREE.Group(); G.add(mound, stone);
  const rail = lam("sgFence", () => ({ map: planksHD(), color: "#d8d0c0" })), wood = lam("sgCross", () => ({ map: planksHD(), color: "#a89c88" })), sod = M("sgSod2", "#56542f"), earth = M("sgEarth", "#7a5a40"), slab = M("sgSlab", "#9a968e");
  const { x0, x1, z0, z1 } = CEM;
  // the fence: posts every 2 m, two rails; an opening in the front for the path to the grave
  const post = (x: number, z: number) => b.add(Bx(ox + x - 0.06, 0, z - 0.06, ox + x + 0.06, 1.05, z + 0.06), rail);
  const run = (xa: number, za: number, xb: number, zb: number) => { const n = Math.round(Math.hypot(xb - xa, zb - za) / 2); for (let k = 0; k <= n; k++) post(xa + (xb - xa) * k / n, za + (zb - za) * k / n); for (const y of [0.45, 0.9]) b.add(rodGeo(V(ox + xa, y, za), V(ox + xb, y, zb), 0.035), rail); };
  run(x0, z0, GRAVE[0] - 1.6, z0); run(GRAVE[0] + 1.6, z0, x1, z0); run(x0, z1, x1, z1); run(x0, z0, x0, z1); run(x1, z0, x1, z1);
  const hump = (x: number, z: number, m: THREE.Material, k = 1) => { const g = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(0.55 * k, 0.13 * k, 1.05 * k); g.translate(ox + x, 0, z); return g; };
  const cross = (x: number, z: number, h: number, lean: number, tgt: Batch | THREE.Object3D, m: THREE.Material) => { const q = new THREE.Matrix4().makeRotationZ(lean).setPosition(ox + x, 0, z), up = Bx(-0.045, 0, -0.03, 0.045, h, 0.03), arm = Bx(-0.3, h * 0.68, -0.03, 0.3, h * 0.68 + 0.09, 0.03);
    if (tgt instanceof Batch) { tgt.add(up, m, q); tgt.add(arm, m, q); } else for (const gg of [up, arm]) { const ms = new THREE.Mesh(gg.applyMatrix4(q), m); tgt.add(ms); } };
  // the other graves: rows behind the one in front; low grassed mounds, weathered wooden crosses or small stones
  let k = 0; for (const z of [11.0, 13.8, 16.4]) for (let x = x0 + 2; x < x1 - 1; x += 2.7) { k++; if (rr(k) > 0.86) continue; b.add(hump(x, z, sod, 0.9), sod);
    if (rr(k + 9) > 0.35) cross(x, z + 1.05, 0.95 + 0.3 * rr(k + 3), (rr(k + 5) - 0.5) * 0.16, b, wood); else b.add(Bx(ox + x - 0.3, 0, z + 1.0, ox + x + 0.3, 0.6 + 0.3 * rr(k), z + 1.14), slab); }
  // 1884: the fresh mound and a plain wooden cross at its head
  { const m = new THREE.Mesh(hump(GRAVE[0], GRAVE[2], earth), earth); mound.add(m); cross(GRAVE[0], STONE_Z, 1.25, 0.03, mound, lam("sgCrossNew", () => ({ map: planksHD(), color: "#c8b48a" }))); }
  // today: the grassed mound and the granite headstone on its base, its face to the cameras (-z)
  { const gr = lam("sgGranite", () => ({ color: "#7a5650" })), z = STONE_Z, x = GRAVE[0];
    stone.add(new THREE.Mesh(hump(x, GRAVE[2], sod, 0.95), sod));
    stone.add(new THREE.Mesh(Bx(ox + x - 0.9, 0, z - 0.28, ox + x + 0.9, 0.42, z + 0.4), lam("sgGraniteB", () => ({ color: "#6a4a46" }))));
    stone.add(new THREE.Mesh(Bx(ox + x - STONE.w / 2 - 0.05, 0.42, z - 0.14, ox + x + STONE.w / 2 + 0.05, STONE.y + STONE.h / 2 + 0.06, z + 0.2), gr));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(STONE.w, STONE.h), new THREE.MeshLambertMaterial({ map: headTex() })); face.rotation.y = Math.PI; face.position.set(ox + x, STONE.y, z - 0.15); stone.add(face);
    for (const dx of [-2.3, 2.3]) { stone.add(new THREE.Mesh(Bx(ox + x + dx - 0.4, 0, z, ox + x + dx + 0.4, 1.0, z + 0.22), lam("sgGraniteS", () => ({ color: "#8a8a8e" })))); stone.add(new THREE.Mesh(hump(x + dx, GRAVE[2] + 0.4, sod, 0.8), sod)); } }
  b.build(G, true); stone.visible = false; return { mound, stone };
};

// =====================================================================================================================
export type FortSet = { group: THREE.Group; lit: THREE.Group; lamps: THREE.PointLight[]; day: THREE.Mesh; night: THREE.Mesh; flakes: ReturnType<typeof dustMotes>; drift: (t: number) => void };
export function buildFort(): FortSet {
  const G = new THREE.Group(), ox = SET.north[0], b = new Batch(), lit = new THREE.Group(); G.add(lit);
  const gy = (x: number, z: number) => northY(x - ox, z), snowM = M("sgSnowCap", "#f2f5fa"), logM = lam("sgPal", () => ({ map: planksHD(), color: "#7a5c40" })), dark = lam("sgPalD", () => ({ map: planksHD(), color: "#4a3626" }));
  { const g = sheet(ox - 170, ox + 170, -80, SHORE_Z + 4, 170, 60, gy, 4), m = new THREE.Mesh(g, lam("twSnowM", () => ({ map: snowTex() }))); m.receiveShadow = true; G.add(m); }
  // the frozen Missouri: an ice sheet with pans and dark frozen cracks painted on it, pressure ice in wandering lines, the far bank
  { const ice = new THREE.Mesh(new THREE.PlaneGeometry(560, 170).rotateX(-Math.PI / 2), lam("sgRiverIce", () => ({ color: "#dde8f2" }))); ice.position.set(ox, LAKE_Y + 0.1, SHORE_Z + 80); ice.receiveShadow = true; G.add(ice);
    const pk = new THREE.Mesh(new THREE.PlaneGeometry(560, 170).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: rep(packIceTex(), 9, 2.8), transparent: true, depthWrite: false })); pk.position.set(ox, LAKE_Y + 0.16, SHORE_Z + 80); pk.renderOrder = 1; G.add(pk);
    const at: Rubble[] = []; [12, 34, 66, 110].forEach((R, row) => { const sc = 1 + row * 0.3; for (let x = -240; x < 240; x += 3.6 * sc) { const k2 = Math.round(x * 3 + row * 811); if (rr(k2) > 0.72) { x += 7 * sc; continue; } at.push({ x: ox + x, y: LAKE_Y + 0.1, z: SHORE_Z + R + 6 * sc * Math.sin(x * 0.02 / sc + row * 1.7) + (rr(k2 * 3) - 0.5) * 3, s: sc * (0.6 + 0.5 * rr(k2 * 7)), a: 0 }); } });
    iceRubble(G, "sgRiverRub", at);
    const fb = sheet(ox - 300, ox + 300, SHORE_Z + 150, SHORE_Z + 250, 80, 20, (x, z) => LAKE_Y + Math.min(16, (z - SHORE_Z - 150) * 0.4) + 1.6 * Math.sin(x * 0.05), 6), fm = new THREE.Mesh(fb, lam("sgFarBank", () => ({ map: snowTex(), color: "#dfe4ec" }))); G.add(fm); }
  // the stockade: pointed logs side by side, a gate in the front wall with its two leaves swung in
  const { x: fx, z0, z1, hw } = FORT;
  { let k = 0; const pale = (x: number, z: number) => { k++; const h = 3.3 + 0.35 * rr(k); b.add(new THREE.CylinderGeometry(0.15, 0.17, h, 7).translate(ox + x, h / 2 - 0.15, z), logM); b.add(new THREE.ConeGeometry(0.15, 0.42, 7).translate(ox + x, h + 0.06, z), logM); b.add(new THREE.ConeGeometry(0.09, 0.2, 6).translate(ox + x, h + 0.2, z), snowM); };
    for (let x = fx - hw; x <= fx + hw + 0.01; x += 0.33) { if (Math.abs(x - fx) > 1.35) pale(x, z0); pale(x, z1); }
    for (let z = z0 + 0.33; z < z1; z += 0.33) { pale(fx - hw, z); pale(fx + hw, z); }
    for (const s of [-1, 1]) { b.add(Bx(ox + fx + s * 1.35 - 0.16, 0, z0 - 0.16, ox + fx + s * 1.35 + 0.16, 4.3, z0 + 0.16), dark); b.add(Bx(-1.25, 0.15, -0.06, 0, 3.0, 0.06), dark, new THREE.Matrix4().makeRotationY(s * 1.15).setPosition(ox + fx + s * 1.3, 0, z0 + 0.1)); }
    b.add(Bx(ox + fx - 1.6, 4.0, z0 - 0.14, ox + fx + 1.6, 4.3, z0 + 0.14), dark); b.add(Bx(ox + fx - 1.6, 4.3, z0 - 0.2, ox + fx + 1.6, 4.4, z0 + 0.2), snowM); }
  // two blockhouses on opposite corners: a log room with a wider room on top and a pointed roof under snow
  const logW = lam("sgLogW", () => ({ map: rep(logTex("sgLogT", "#806040"), 1.2, 0.9) }));
  for (const [bx, bz] of [[fx + hw, z0], [fx - hw, z1]] as [number, number][]) { const g = new THREE.Group();
    g.add(new THREE.Mesh(boxGeo(V(-1.7, 0, -1.7), V(1.7, 3.0, 1.7), 2), logW)); g.add(new THREE.Mesh(boxGeo(V(-2.1, 3.0, -2.1), V(2.1, 5.0, 2.1), 2), logW));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.9, 4).rotateY(Math.PI / 4), dark); roof.position.y = 5.95; g.add(roof); const cap = new THREE.Mesh(new THREE.ConeGeometry(3.0, 1.75, 4).rotateY(Math.PI / 4), snowM); cap.position.y = 6.12; g.add(cap);
    for (const sx of [-1, 1]) { const lp = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.18), new THREE.MeshBasicMaterial({ color: "#120c0a" })); lp.rotation.y = Math.PI; lp.position.set(sx * 0.9, 4.0, -2.12); g.add(lp); }
    g.position.set(ox + bx, 0, bz); shadowAll(g); G.add(g); }
  // the trade house inside (where the clerk keeps the journal): logs, a board roof under snow, a chimney, lit windows
  { const [hx, , hz] = FHOUSE, w = FHOUSE_W, d = 5, h = FHOUSE_H, g = new THREE.Group(); g.add(new THREE.Mesh(boxGeo(V(-w / 2, 0, 0), V(w / 2, h, d), 2), logW));
    const sh = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.35, h), new THREE.Vector2(0, h + w * 0.34), new THREE.Vector2(w / 2 + 0.35, h)]), rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.7, bevelEnabled: false }); rg.translate(0, 0, -0.35); g.add(new THREE.Mesh(rg, dark));
    const sn = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2 - 0.4, h + 0.1), new THREE.Vector2(0, h + w * 0.34 + 0.22), new THREE.Vector2(w / 2 + 0.4, h + 0.1), new THREE.Vector2(w / 2 + 0.2, h + 0.02), new THREE.Vector2(0, h + w * 0.34 + 0.04), new THREE.Vector2(-w / 2 - 0.2, h + 0.02)]), { depth: d + 0.8, bevelEnabled: false }); sn.translate(0, 0, -0.4); g.add(new THREE.Mesh(sn, snowM));
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.0), M("twDoor", "#4a3022")); door.rotation.y = Math.PI; door.position.set(-0.7, 1.0, -0.012); g.add(door);
    g.add(new THREE.Mesh(Bx(w / 2 - 1.3, h, d - 1.4, w / 2 - 0.6, h + 2.6, d - 0.7), M("sgChimney", "#6a625c")));
    for (const sx of [-2.3, 1.75]) { const wm = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.9), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.55, 0.75) })); wm.rotation.y = Math.PI; wm.position.set(sx, h * 0.55, -0.014); g.add(wm);
      for (const [a2, c2] of [[0.42, 0.03], [0.03, 0.46]]) { const bar = new THREE.Mesh(new THREE.PlaneGeometry(a2 * 2, c2 * 2), M("sgMullion", "#2a1c14")); bar.rotation.y = Math.PI; bar.position.set(sx, h * 0.55, -0.02); g.add(bar); } }
    g.position.set(ox + hx, 0, hz); shadowAll(g); G.add(g); }
  const lamps: THREE.PointLight[] = []; for (const sx of [-2.3, 1.75]) { const l = new THREE.PointLight("#ffb060", 0, 11, 1.4); l.position.set(ox + FHOUSE[0] + sx, 1.5, FHOUSE[2] - 1.2); G.add(l); lamps.push(l); }
  // outside the gate: bales of furs under a tarp of snow, two kegs, canoes hauled up for the winter
  { const fur: { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[] = []; for (let i = 0; i < 7; i++) fur.push({ g: rockGeo(0.5, 40 + i, 1, 0.7), m: new THREE.Matrix4().makeScale(1.2, 0.8, 0.9).setPosition(ox + fx + 4.2 + (i % 3) * 0.95, 0.3 + Math.floor(i / 3) * 0.55, z0 - 1.6 + (i % 2) * 0.5), tint: 0.9 + 0.2 * rr(i) });
    const fm = new THREE.Mesh(mergeFacets(fur), lam("sgFur", () => ({ color: "#6a4a30", vertexColors: true, flatShading: true }))); shadowAll(fm); G.add(fm);
    for (const dx of [0, 0.75]) b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 10).translate(ox + fx - 4.6 - dx, 0.4, z0 - 1.2), dark);
    for (const [cx, cz, ry] of [[fx + 15, SHORE_Z - 6, 0.5], [fx + 17.2, SHORE_Z - 5.4, 0.62]] as [number, number, number][]) { const hull = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); hull.scale(0.5, 0.42, 2.7); b.add(hull, M("sgBark", "#b89a6a"), new THREE.Matrix4().makeRotationY(ry).setPosition(ox + cx, gy(ox + cx, cz), cz)); const sc = new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 3.4); sc.scale(0.36, 0.3, 2.2); b.add(sc, snowM, new THREE.Matrix4().makeRotationY(ry).setPosition(ox + cx, gy(ox + cx, cz) + 0.2, cz)); } }
  // bare cottonwoods (winter: no leaves), clear of the fort, the gate and the cameras on the -z side
  { const tb = new Batch(), tm = M("sgBareTree", "#4a3c34");
    const grow = (a: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number, k: number) => { const c = a.clone().addScaledVector(dir, len); tb.add(new THREE.CylinderGeometry(rad * 0.65, rad, len, 5).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir)).translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2), tm); if (depth >= 3) return;
      const n = depth === 0 ? 4 : 3; for (let i = 0; i < n; i++) { const t2 = rr(k * 7 + i), d2 = dir.clone().add(V(Math.cos(t2 * 6.28 + i * 2) * 0.7, 0.35 + 0.3 * rr(k + i), Math.sin(t2 * 6.28 + i * 2) * 0.7)).normalize(); grow(c, d2, len * (0.55 + 0.15 * rr(k * 3 + i)), rad * 0.6, depth + 1, k * 4 + i + 1); } };
    for (let i = 0; i < 26; i++) { const x = -70 + rr(i + 3) * 140, z = rr(i + 9) > 0.5 ? SHORE_Z - 9 + rr(i + 11) * 6 : -30 + rr(i + 13) * 50; if (Math.abs(x - fx) < hw + 4 && z > z0 - 14) continue; if (Math.abs(x) < 16 && z < z0) continue; const h = 9 + 5 * rr(i + 17); grow(V(ox + x, gy(ox + x, z) - 0.2, z), V(0, 1, 0), h * 0.4, h * 0.045, 0, i + 1); }
    tb.build(G, true); }
  const mkSky = (tex: THREE.Texture | null, col: string) => { const mat = tex ? new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }) : new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide, fog: false, depthWrite: false });
    if (tex) { tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(4, 1); tex.needsUpdate = true; } const m = new THREE.Mesh(new THREE.CylinderGeometry(320, 320, 190, 64, 1, true), mat); m.position.set(ox, 75, 20); m.renderOrder = -6;
    const lid = new THREE.Mesh(new THREE.CircleGeometry(320, 64), new THREE.MeshBasicMaterial({ color: col, fog: false, depthWrite: false, side: THREE.DoubleSide })); lid.rotation.x = Math.PI / 2; lid.position.y = 94.5; lid.renderOrder = -5; m.add(lid); G.add(m); return m; };
  const day = mkSky(twSkyTex("winter").clone(), "#8a98aa"), night = mkSky(null, "#141c30"); night.visible = false;
  const flakes = dustMotes(V(ox, 3, 4), V(40, 8, 30), 520, new THREE.Color(1, 1, 1), 0.05, 0.8); G.add(flakes.points);
  b.build(G, true); noInk(G); void NOINK; void lit;
  return { group: G, lit, lamps, day, night, flakes, drift: (t) => flakes.drift(t) };
}
