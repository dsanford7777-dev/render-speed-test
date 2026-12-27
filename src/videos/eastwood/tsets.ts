// The Tybee sets (place.ts says where). Background rules: sets carry no ink line (NOINK), ground shaded per pixel in world
// space (soft value noise, no tiled bitmap), skies closed, water never one flat plane (waves, glints, fresnel to the sky),
// nothing floats, no flat black holes.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { SET, ROOM, CK, RWY, HANGAR, WATER, BEDW, BEDPOSE, coastY } from "./place";
import { rep } from "./cpaint";
import { nightSkyTex } from "./spaint";
import { NOISE, noInk, skyCyl, sheet, pines, lin, rr } from "./ssets";
import { pWater } from "../peigneur/psets";
import { b47PicTex, farShoreTex } from "./tpaint";
import { ctex } from "../bridge/paint";
import { NOINK } from "../bridge/ink";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);

/** ground shaded per pixel: `body` is GLSL that sets vec3 c from vec2 p (world xz) and float y (world height) */
const groundMat = (key: string, body: string) => { const m = lam(key, () => ({ color: "#ffffff" }));
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vTyP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvTyP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vTyP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vTyP.xz; float y = vTyP.y; vec3 c = vec3(1.0); ${body} diffuseColor.rgb *= c; }`); };
  return m; };

/** the night sky: a star cylinder with a closed lid, and a moon disc low in the -x,+z quarter */
const nightSky = (G: THREE.Object3D, ox: number, oz: number, y0: number) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1190, 1190, 900, 64, 1, true), new THREE.MeshBasicMaterial({ map: (() => { const t = nightSkyTex().clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(6, 1); t.needsUpdate = true; return t; })(), side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(ox, y0 + 450, oz); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(1190, 64), new THREE.MeshBasicMaterial({ color: "#0e1634", fog: false, depthWrite: false, side: THREE.DoubleSide })); lid.rotation.x = Math.PI / 2; lid.position.y = 449; lid.renderOrder = -5; m.add(lid);
  const moonT = ctex("tyMoon", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 30, 64, 64, 64); gr.addColorStop(0, "rgba(255,250,232,1)"); gr.addColorStop(0.72, "rgba(255,250,232,1)"); gr.addColorStop(0.78, "rgba(200,210,255,0.35)"); gr.addColorStop(1, "rgba(200,210,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.fillStyle = "rgba(200,196,180,0.5)"; g.beginPath(); g.arc(52, 56, 9, 0, 7); g.fill(); g.beginPath(); g.arc(74, 76, 6, 0, 7); g.fill(); });
  const moon = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshBasicMaterial({ map: moonT, transparent: true, fog: false, depthWrite: false }));
  moon.position.set(ox + 700, y0 + 330, oz + 900); moon.lookAt(ox, y0 + 200, oz); moon.renderOrder = -4; m.parent; G.add(moon);
  G.add(m); return [m, moon] as THREE.Object3D[]; };

export type CoastSet = { group: THREE.Group; day: THREE.Object3D[]; night: THREE.Object3D[]; water: ReturnType<typeof pWater>; waterN: ReturnType<typeof pWater>; waterD: THREE.Object3D[]; waterNm: THREE.Object3D[];
  cockpit: THREE.Group; tufts: THREE.Object3D; storm: Storm };
/** the beach and the sound: sand from the waterline up to low dunes with sea-oat tufts, pines behind; the sound's water out to
 *  Wassaw Island's tree line; a day sky and a night sky; the cockpit set high above */
export function buildCoast(): CoastSet {
  const G = new THREE.Group(), ox = SET.coast[0], oz = SET.coast[2];
  const sky = skyCyl(G, "old", "#7a96b8", ox, oz, 1200, 700, -100);
  const night = nightSky(G, ox, oz, -100);
  // the ground: sand (dry and pale up the beach, darker and wet near the water, grey-brown under it), dune grass tones far back
  G.add(sheet(ox, -1100, 1100, -500, 120, 3, (x, z) => coastY(x, z), groundMat("tySand", `
    float n = hbF(p * 0.08), n2 = hbN(p * 0.9 + 3.0), z = p.y - ${oz.toFixed(1)};
    vec3 dry = mix(${lin("#e2d2aa")}, ${lin("#d4c296")}, smoothstep(0.3, 0.8, n));
    vec3 wet = mix(${lin("#a89470")}, ${lin("#96845e")}, n);
    vec3 bed = ${lin("#6e6a52")};
    float wl = smoothstep(-0.25, 0.25, y);
    c = mix(bed, mix(wet, dry, smoothstep(-9.0, -18.0, z + 3.0 * (n - 0.5))), wl);
    c = mix(c, mix(${lin("#9a9a62")}, ${lin("#7a8a52")}, n2), smoothstep(-46.0, -60.0, z + 6.0 * (n - 0.5)) * 0.8);
    c *= 0.92 + 0.12 * n2;`)));
  // the far shore: Wassaw Island, a low sand and marsh strip with pines along it
  G.add(sheet(ox, -1100, 1100, 820, 1060, 12, (x, z) => Math.min(1.8, Math.max(-1.5, (z - 860) * 0.05)) + 0.3 * Math.sin(x * 0.02), groundMat("tyFar", `float n = hbF(p * 0.05); c = mix(${lin("#c8b88e")}, ${lin("#7a8a5a")}, smoothstep(0.0, 1.2, y)) * (0.9 + 0.15 * n);`)));
  // water: a near sheet fine enough for waves, a coarse far one; day and night materials
  const water = pWater("#2e5a62", "#5a8a86", "#b8cfdc", "tyDay"); water.U.uAmp.value = 0.35;
  const waterN = pWater("#0e1a30", "#1e3050", "#4a5a86", "tyNight"); waterN.U.uAmp.value = 0.35;
  // the shared water's square glint cells read as pale flat slabs floating on the surface (tybee g05): leave them out
  for (const w of [water, waterN]) { const prev = w.mat.onBeforeCompile; w.mat.onBeforeCompile = (sh, r) => { prev(sh, r); sh.fragmentShader = sh.fragmentShader.replace("fl * 0.75", "fl * 0.0"); }; }
  const mkW = (mat: THREE.Material, x0: number, x1: number, z0: number, z1: number, cell: number) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, Math.round((x1 - x0) / cell), Math.round((z1 - z0) / cell)); g.rotateX(-Math.PI / 2); g.translate(ox + (x0 + x1) / 2, 0, oz + (z0 + z1) / 2);
    const m = new THREE.Mesh(g, mat); G.add(m); return m; };
  const waterD = [mkW(water.mat, -500, 500, -4, 420, 2.5), mkW(water.mat, -1200, 1200, 420, 1150, 20), mkW(water.mat, -1200, -500, -4, 420, 20), mkW(water.mat, 500, 1200, -4, 420, 20)];
  const waterNm = [mkW(waterN.mat, -500, 500, -4, 420, 2.5), mkW(waterN.mat, -1200, 1200, 420, 1150, 20), mkW(waterN.mat, -1200, -500, -4, 420, 20), mkW(waterN.mat, 500, 1200, -4, 420, 20)];
  // pines behind the dunes (a gap behind the beach spots used for close shots) and along the far shore
  { const spots: [number, number, number, number][] = [];
    for (let i = 0; i < 520; i++) { const x = (rr(i) - 0.5) * 2000, z = -90 - rr(i + 7) * 380; if (Math.abs(x) < 60 && z > -170) continue; spots.push([ox + x, coastY(x, z), oz + z, 0.8 + rr(i + 3) * 0.5]); }
    for (let i = 0; i < 380; i++) { const x = (rr(i + 50) - 0.5) * 2100, z = 900 + rr(i + 57) * 140; spots.push([ox + x, 1.5, oz + z, 0.7 + rr(i + 53) * 0.4]); }
    pines(G, spots, "C"); }
  // sea oats: upright tufts sunk into the dunes, taller than wide
  const tufts = new THREE.Group(); { const b = new Batch(), gm = M("tyOats", "#a8a462"), gm2 = M("tyOats2", "#8e9a58");
    for (let i = 0; i < 260; i++) { const x = (rr(i + 300) - 0.5) * 300, z = -40 - rr(i + 301) * 30; if (Math.abs(x) < 8 && z > -48) continue;
      const h = 0.6 + rr(i + 302) * 0.5, c = new THREE.ConeGeometry(0.22 + rr(i + 303) * 0.12, h, 5); c.translate(ox + x, coastY(x, z) + h / 2 - 0.08, oz + z); b.add(c, i % 2 ? gm : gm2); }
    b.build(tufts, true); } G.add(tufts);
  const cockpit = buildCockpit(); G.add(cockpit);
  noInk(G);
  const storm = buildStorm(ox, oz); G.add(storm.group);
  return { group: G, day: [sky], night, water, waterN, waterD, waterNm, cockpit, tufts, storm };
}

export type Storm = { group: THREE.Group; pose: (t: number, o: { hull?: [number, number, number]; yaw?: number; spray?: number }) => void };
/** the storm sea for the ditching (eastwood): a grey overcast sky, steep white-capped swells (a mesh re-shaped every frame),
 *  fog banks closing the horizon and the spray of the touchdown. Its own sky and water replace the calm ones */
const buildStorm = (ox: number, oz: number): Storm => {
  const G = new THREE.Group();
  const skyT = ctex("ewStormSky", 1024, 1024, (g, r) => { const gr = g.createLinearGradient(0, 0, 0, 880); gr.addColorStop(0, "#454e59"); gr.addColorStop(0.55, "#66707a"); gr.addColorStop(0.86, "#8a949c"); gr.addColorStop(1, "#9ca6ad"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 150; i++) { const x = r() * 1024, y = 260 + r() * 520, w = 30 + r() * 90, h = 8 + r() * 22, c = i % 3 ? "60,68,78" : "170,178,186"; for (const dx of [-1024, 0, 1024]) { const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1); rg.addColorStop(0, `rgba(${c},0.5)`); rg.addColorStop(1, `rgba(${c},0)`); g.save(); g.translate(x + dx, y); g.scale(w, h); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); } } });
  skyT.wrapS = THREE.RepeatWrapping; skyT.repeat.set(5, 1);
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(600, 600, 700, 64, 1, true), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.position.set(ox, 250, oz); sky.renderOrder = -6; G.add(sky);
  const lid = new THREE.Mesh(new THREE.CircleGeometry(600, 48), new THREE.MeshBasicMaterial({ color: "#454e59", fog: false, side: THREE.DoubleSide })); lid.rotation.x = Math.PI / 2; lid.position.set(ox, 598, oz); G.add(lid);
  const X = 70, Z0 = -6, Z1 = 230, C = 0.7, nx = Math.round((2 * X) / C), nz = Math.round((Z1 - Z0) / C);
  const geo = new THREE.PlaneGeometry(2 * X, Z1 - Z0, nx, nz); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, (Z0 + Z1) / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute, col = new Float32Array(pos.count * 3); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const sea = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true })); sea.position.set(ox, 0, oz); sea.frustumCulled = false; G.add(sea);
  const deep = new THREE.Color("#152c36"), mid = new THREE.Color("#3f626a"), white = new THREE.Color("#e8eef0"), c = new THREE.Color();
  // one wave train: a sharp-crested ridge (direction, wavelength m, height m, speed), its crest line bent so it never runs ruler-straight
  const ridge = (x: number, z: number, t: number, dx: number, dz: number, L: number, A: number, v: number) => A * Math.pow(0.5 + 0.5 * Math.sin(((x * dx + z * dz) / L) * 6.283 + v * t + 1.3 * Math.sin((x * dz - z * dx) / L * 2.1)), 2.6);
  const height = (x: number, z: number, t: number) => ridge(x, z, t, 0.28, 0.96, 12, 1.35, 2.2) + ridge(x, z, t, -0.62, 0.78, 7.3, 0.6, 2.9) + ridge(x, z, t, 0.9, 0.44, 3.1, 0.22, 4.1) - 0.65;
  const noise = (x: number, z: number) => 0.5 + 0.25 * Math.sin(x * 2.3 + 1.7 * Math.sin(z * 1.1)) + 0.25 * Math.sin(z * 2.9 + 1.3 * Math.sin(x * 1.7));
  const smooth = (a: number, b: number, v: number) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
  // soft round puffs for the fog banks and the spray
  const puffT = ctex("ewPuff", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.55, "rgba(255,255,255,0.6)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const puff = (color: string, opacity: number, fog: boolean) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: puffT, color, transparent: true, opacity, depthWrite: false, fog })); m.renderOrder = 3; G.add(m); return m; };
  for (let i = 0; i < 70; i++) { const m = puff(i % 2 ? "#a6b0b6" : "#98a2a9", 0.75, false); m.position.set(ox - 130 + rr(i + 900) * 260, 1 + rr(i + 901) * 4, oz + 140 + rr(i + 902) * 60); m.scale.set(30 + rr(i + 903) * 30, 7 + rr(i + 904) * 8, 1); m.rotation.y = Math.PI; }
  const drops = Array.from({ length: 420 }, () => puff("#f4f8fa", 0.9, true));
  for (let i = 0; i < 26; i++) { const m = puff("#a2abb1", 0.5, false); m.position.set(ox - 60 + rr(i + 950) * 120, 1.5 + rr(i + 951) * 2.5, oz + 80 + rr(i + 952) * 40); m.scale.set(18 + rr(i + 953) * 20, 4 + rr(i + 954) * 4, 1); m.rotation.y = Math.PI; }
  G.traverse((q) => q.layers.set(NOINK));
  return { group: G, pose: (t, o) => {
    const h = o.hull, hx = h ? h[0] - ox : 0, hz = h ? h[2] - oz : 0, cs = Math.cos(o.yaw ?? 0), sn = Math.sin(o.yaw ?? 0);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); let y = height(x, z, t), d = 99;
      if (h) { const ax = x - hx, az = z - hz, along = ax * sn + az * cs, side = ax * cs - az * sn; d = Math.hypot(side / 1.6, along / 6.5); y = y * (0.3 + 0.7 * smooth(1.0, 2.2, d)); }
      pos.setY(i, y);
      const slope = (height(x, z + 0.5, t) - height(x, z - 0.5, t)), k = Math.max(0, Math.min(1, 0.42 + 0.35 * y - 0.45 * slope));
      c.copy(deep).lerp(mid, k);
      const cap = smooth(0.8, 1.15, y + 0.55 * (noise(x, z + t * 0.8) - 0.5)); c.lerp(white, cap);
      if (h) c.lerp(white, smooth(1.55, 0.95, d + 0.5 * (noise(x * 1.7, z * 1.7 + t * 3) - 0.5)));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    pos.needsUpdate = true; (geo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
    // the spray: thrown up round the hull as it hits, falling back, with a lower wash that keeps breaking along it
    const age = o.spray, far = cs > 0 ? 1 : -1;
    drops.forEach((m, i) => { m.visible = !!h && age !== undefined && age >= 0; if (!m.visible || !h) return;
      const life = 14 + rr(i + 702) * 14, wash = i % 3 === 0, tail = i % 2 === 0;
      // local x of the plane (side): the far side of a hull heading screen right is -side; the rest trails behind the tail
      const along = tail ? -5.5 - rr(i + 700) * 5 : (rr(i + 700) - 0.5) * 9, side = tail ? (rr(i + 701) - 0.5) * 2.4 : far * (1.6 + rr(i + 701) * 1.2);
      const a = wash ? (age! + i * 3) % life : age! - rr(i + 703) * 4, u = a / life;
      if (u < 0 || u > 1) { m.visible = false; return; }
      const up = (wash ? 0.8 : 1.2 + 3.4 * rr(i + 704)) * 4 * u * (1 - u), out = side * (1 + 0.6 * u), al = along - (wash ? 0 : 3 * u);
      m.position.set(h[0] + al * sn + out * cs, 0.2 + up, h[2] + al * cs - out * sn); const cloud = i % 7 === 0, sz = 0.25 + 0.45 * rr(i + 705) + 0.4 * u;
      // most are thin streaks standing up as they rise and fall; one in seven is a broad soft cloud that binds them
      if (cloud) m.scale.set(2.4 + u, 1.3 + u, 1); else m.scale.set(sz * 0.6, sz * (wash ? 1.1 : 1.9), 1);
      (m.material as THREE.MeshBasicMaterial).opacity = (cloud ? 0.5 : 0.85) * (1 - u * u);
      if (cloud) m.position.y = 0.2 + up * 0.45; m.rotation.y = Math.PI; });
  } }; };

/** the Skyraider's rear compartment (at CK; eastwood): a cramped metal tube behind the pilot seen from inside across it. The
 *  far wall (-x) is pale blue-grey with ribs and rivet rows, a round window in a thick frame showing the grey sea and fog
 *  outside, a cable run; the ceiling is low and curves down into the wall; a parachute pack on the floor against the far wall is
 *  the seat; the end bulkheads close it front and back. The near wall (+x, name "wallNear") can be hidden. */
const buildCockpit = (): THREE.Group => {
  const G = new THREE.Group(), b = new Batch(), [cx, cy, cz] = CK, dk = M("ewCkFloor", "#3e434a"), rib = M("ewCkRib", "#5a6a7e"), pack = M("ewPack", "#6a6e48");
  const wallTex = ctex("ewCkWall", 512, 256, (g) => { g.fillStyle = "#8a9aae"; g.fillRect(0, 0, 512, 256); g.fillStyle = "rgba(40,50,60,0.35)"; for (let y = 40; y < 256; y += 70) for (let x = 6; x < 512; x += 14) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
    g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(0, 0, 512, 30); });
  const wall = lam("ewCkWallM", () => ({ map: wallTex, emissive: new THREE.Color("#1e242c") }));
  const L0 = cz - 1.7, L1 = cz + 1.7, X0 = cx - 0.8, X1 = cx + 1.3, H = 1.5;
  b.add(B(X0, cy - 0.05, L0, X1, cy, L1), dk); // floor
  { const fw = new THREE.PlaneGeometry(L1 - L0, 1.2); fw.rotateY(Math.PI / 2); fw.translate(X0, cy + 0.6, cz); b.add(fw, wall); }
  // the curve from the wall into the ceiling, and the ceiling
  { const cu = new THREE.CylinderGeometry(0.45, 0.45, L1 - L0, 12, 1, true, Math.PI, Math.PI / 2); cu.rotateX(Math.PI / 2); cu.translate(X0 + 0.45, cy + 1.2, cz); b.add(cu, M("ewCkCeil", "#7a8a9e", { side: THREE.DoubleSide }));
    b.add(B(X0 + 0.45, cy + H + 0.15, L0, X1, cy + H + 0.2, L1), M("ewCkCeil", "#7a8a9e", { side: THREE.DoubleSide })); }
  // ribs up the wall and over the ceiling, every 0.55 m
  for (let z = L0 + 0.25; z < L1; z += 0.55) { b.add(B(X0, cy, z - 0.035, X0 + 0.07, cy + 1.2, z + 0.035), rib);
    const r = new THREE.TorusGeometry(0.42, 0.035, 6, 10, Math.PI / 2); r.rotateZ(Math.PI / 2); r.translate(X0 + 0.45, cy + 1.2, z); b.add(r, rib); b.add(B(X0 + 0.45, cy + H + 0.1, z - 0.035, X1, cy + H + 0.15, z + 0.035), rib); }
  // the round window in its frame, showing the sea and the fog outside (a tilted horizon: the plane is banking)
  { const wt = ctex("ewCkWin", 256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#c8d6e2"); gr.addColorStop(0.5, "#e6ecf0"); gr.addColorStop(0.56, "#7e8c98"); gr.addColorStop(1, "#4a5866"); g.fillStyle = gr; g.save(); g.translate(128, 128); g.rotate(-0.18); g.translate(-128, -128); g.fillRect(-60, -60, 380, 380); g.restore();
      g.fillStyle = "rgba(255,255,255,0.5)"; for (const [x, y, w] of [[60, 150, 70], [150, 170, 50], [90, 190, 90]]) { g.beginPath(); g.ellipse(x, y, w / 2, 4, -0.18, 0, 7); g.fill(); } });
    const wz = cz + 0.75, wy = cy + 0.95; const wg = new THREE.CircleGeometry(0.24, 24); wg.rotateY(Math.PI / 2); wg.translate(X0 + 0.01, wy, wz); b.add(wg, new THREE.MeshBasicMaterial({ map: wt }));
    const fr = new THREE.TorusGeometry(0.26, 0.05, 8, 24); fr.rotateY(Math.PI / 2); fr.translate(X0 + 0.02, wy, wz); b.add(fr, M("ewCkFrame", "#4a5260")); }
  // a cable run along the wall under the window, and the parachute pack he sits on
  b.add(new THREE.CylinderGeometry(0.025, 0.025, L1 - L0, 6).rotateX(Math.PI / 2).translate(X0 + 0.05, cy + 1.1, cz), M("ewCable", "#2a2e34"));
  b.add(B(X0, cy, cz - 0.4, X0 + 0.5, cy + 0.32, cz + 0.4), pack); b.add(B(X0 + 0.02, cy + 0.32, cz - 0.38, X0 + 0.48, cy + 0.36, cz + 0.38), M("ewPackT", "#7a7e56"));
  // the end bulkheads (dark), front one with a small dark-framed hatch toward the pilot
  b.add(B(X0, cy, L0 - 0.06, X1, cy + H + 0.2, L0), M("ewBulk", "#5a6474")); b.add(B(X0, cy, L1, X1, cy + H + 0.2, L1 + 0.06), M("ewBulk", "#5a6474"));
  { const wn = new Batch(), W = new THREE.Group(); W.name = "wallNear"; wn.add(B(X1, cy, L0, X1 + 0.06, cy + H + 0.2, L1), M("ewCkNear", "#7a8a9e")); wn.build(W, true); G.add(W); }
  // crammed in (eastwood round 2): radar and radio gear racks press in on both sides of him, and an equipment box hangs overhead
  { const box = M("ewRack", "#3c454e"), face = M("ewRackF", "#565f68"), dial = M("ewRackD", "#e8e4cc"), ink = M("ewRackK", "#171b20"), red = M("ewRackR", "#c8503a");
    for (const [z0, z1] of [[0.25, 0.8], [-0.95, -0.39]]) { const x0 = cx - 0.55, x1 = cx - 0.1, mz = cz + (z0 + z1) / 2, iz = cz + (z0 > 0 ? z0 + 0.1 : z1 - 0.1);
      b.add(B(x0, cy, cz + z0, x1, cy + 1.62, cz + z1), box);
      for (let k = 0; k < 4; k++) { const y = cy + 0.2 + k * 0.37;
        b.add(B(x1, y, cz + z0 + 0.03, x1 + 0.02, y + 0.31, cz + z1 - 0.03), face);
        const sc = new THREE.CircleGeometry(0.07, 18).rotateY(Math.PI / 2).translate(x1 + 0.024, y + 0.17, iz); b.add(sc, k === 2 ? M("ewScope", "#4a9a6a") : dial);
        b.add(B(x1 + 0.025, y + 0.16, iz - 0.006, x1 + 0.03, y + 0.23, iz + 0.006), ink);
        for (const dz of [-0.04, 0.05]) b.add(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 10).rotateZ(Math.PI / 2).translate(x1 + 0.04, y + 0.06, iz + dz), ink);
        b.add(new THREE.SphereGeometry(0.014, 8, 6).translate(x1 + 0.025, y + 0.27, iz + (z0 > 0 ? 0.09 : -0.09)), red); }
      // the rack's inner side: louvred panels and a cable, not a bare slab
      const zi = cz + (z0 > 0 ? z0 - 0.012 : z1 + 0.012);
      for (let k = 0; k < 4; k++) { const y = cy + 0.22 + k * 0.37; b.add(B(x0 + 0.05, y, zi - 0.008, x1 - 0.04, y + 0.27, zi + 0.008), face);
        for (let j = 0; j < 3; j++) b.add(B(x0 + 0.1, y + 0.06 + j * 0.07, zi - 0.014, x1 - 0.09, y + 0.085 + j * 0.07, zi + 0.014), ink); }
      void mz; }
    b.add(B(cx - 0.62, cy + 1.6, cz - 0.95, cx - 0.12, cy + 1.95, cz + 0.8), box); b.add(B(cx - 0.12, cy + 1.66, cz - 0.9, cx - 0.1, cy + 1.9, cz + 0.75), face); }
  b.build(G, true); G.visible = false; return noInk(G); };

export type BaseSet = { group: THREE.Group; day: THREE.Object3D[]; night: THREE.Object3D[]; lights: THREE.Object3D };
/** Hunter AFB: the runway (dark asphalt, white centre-line dashes and edge stripes drawn per pixel), grass round it, a row of
 *  edge lights, a big arched hangar off the +x side with an apron in front, pines far back */
export function buildBase(): BaseSet {
  const G = new THREE.Group(), ox = SET.base[0], oz = SET.base[2];
  const sky = skyCyl(G, "old", "#7a96b8", ox, oz, 1200, 700, -100);
  const night = nightSky(G, ox, oz, -100);
  G.add(sheet(ox, -1100, 1100, -1100, 1600, 6, () => 0, groundMat("tyBaseG", `
    float n = hbF(p * 0.06), n2 = hbN(p * 0.7 + 4.0); vec2 q = p - vec2(${ox.toFixed(1)}, ${oz.toFixed(1)});
    c = mix(${lin("#6a7a44")}, ${lin("#8a8450")}, smoothstep(0.3, 0.8, n)) * (0.9 + 0.14 * n2);
    float rw = 1.0 - smoothstep(${(RWY.w / 2).toFixed(1)}, ${(RWY.w / 2 + 0.3).toFixed(1)}, abs(q.x));
    float ap = (1.0 - smoothstep(0.0, 0.3, max(abs(q.x - ${(HANGAR.x - 10).toFixed(1)}) - 60.0, abs(q.y - ${(HANGAR.z - 50).toFixed(1)}) - 40.0)));
    vec3 asp = ${lin("#3e3e42")} * (0.9 + 0.12 * n2);
    float cl = (1.0 - smoothstep(0.35, 0.5, abs(q.x))) * step(0.5, fract(q.y / 40.0));
    float ed = 1.0 - smoothstep(0.4, 0.55, abs(abs(q.x) - ${(RWY.w / 2 - 1.5).toFixed(1)}));
    asp = mix(asp, ${lin("#e8e8e2")}, max(cl, ed) * 0.9);
    c = mix(c, asp, rw * step(${RWY.z0.toFixed(1)}, q.y) * step(q.y, ${RWY.z1.toFixed(1)}));
    c = mix(c, ${lin("#8e8c86")} * (0.92 + 0.1 * n2), ap);`)));
  // edge lights: small posts with glowing heads every 60 m down both edges
  const lights = new THREE.Group(); { const b = new Batch(), post = M("tyLPost", "#4a4a4e"), head = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.6, 1.6) });
    for (let z = RWY.z0; z <= RWY.z1; z += 60) for (const s of [-1, 1]) { const x = ox + s * (RWY.w / 2 + 2); b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6).translate(x, 0.25, oz + z), post); b.add(new THREE.SphereGeometry(0.28, 10, 8).translate(x, 0.6, oz + z), head); }
    b.build(lights, true); } G.add(lights);
  // the hangar: a long arched roof on low walls, big doors on its -x end facing the runway
  { const b = new Batch(), H = HANGAR, wall = lam("tyHangW", () => ({ map: rep(planksHD(), 6, 1), color: "#b8bcc0" })), roof = M("tyHangR", "#8a9096");
    const x0 = ox + H.x, z0 = oz + H.z;
    b.add(B(x0 - H.w / 2, 0, z0 - H.d / 2, x0 + H.w / 2, 6, z0 + H.d / 2), wall);
    const arc = new THREE.CylinderGeometry(H.d / 2, H.d / 2, H.w, 32, 1, false, 0, Math.PI); arc.rotateZ(Math.PI / 2); arc.rotateX(Math.PI / 2); arc.scale(1, (H.h - 6) / (H.d / 2), 1); arc.translate(x0, 6, z0); b.add(arc, roof);
    b.add(B(x0 - H.w / 2 - 0.1, 0.3, z0 - H.d / 2 + 6, x0 - H.w / 2, 5.6, z0 + H.d / 2 - 6), M("tyHangD", "#6a7078"));
    for (let k = 1; k < 5; k++) b.add(B(x0 - H.w / 2 - 0.16, 0.3, z0 - H.d / 2 + 6 + k * (H.d - 12) / 5 - 0.1, x0 - H.w / 2 - 0.1, 5.6, z0 - H.d / 2 + 6 + k * (H.d - 12) / 5 + 0.1), M("tyHangDk", "#4a5058"));
    b.build(G, true); }
  pines(G, Array.from({ length: 360 }, (_, i) => { const a = rr(i + 900) * Math.PI * 2, r = 420 + rr(i + 901) * 500; return [ox + Math.sin(a) * r, 0, oz + 300 + Math.cos(a) * r, 0.9 + rr(i + 902) * 0.5] as [number, number, number, number]; }).filter(([x]) => Math.abs(x - ox) > 80), "B");
  noInk(G); return { group: G, day: [sky], night, lights };
}

export type CutSet = { group: THREE.Group; water: ReturnType<typeof pWater>; time: { value: number } };
/** the cut-away: a section through the sound's floor. The cut face (z 0) shows the silt (soft mottled grey-brown, darker with
 *  depth, a few shell flecks) up to the seabed, the water above it (blue-green, lighter toward its rippling surface line), and
 *  behind and above, the sky with Tybee's far shore. The seabed's top runs back from the face. */
export function buildCut(): CutSet {
  const G = new THREE.Group(), ox = SET.cut[0], oz = SET.cut[2], time = { value: 0 };
  skyCyl(G, "old", "#7a96b8", ox, oz, 1200, 700, -100);
  // the backdrop: the far shore painted on a wide card far behind, its sand at the water's level
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 65), new THREE.MeshBasicMaterial({ map: farShoreTex(), fog: false })); m.position.set(ox, WATER + 26.5, oz + 140); m.rotation.y = Math.PI; G.add(m); }
  const faceMat = (key: string, glsl: string) => { const m = new THREE.ShaderMaterial({ uniforms: { uTime: time }, side: THREE.DoubleSide,
    vertexShader: "varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }",
    fragmentShader: `uniform float uTime; varying vec3 vP;\n${NOISE}\nvoid main(){ vec3 c = vec3(1.0); float a = 1.0; ${glsl} gl_FragColor = vec4(c, a); }` });
    m.toneMapped = true; (m as unknown as { key: string }).key = key; return m; };
  // the silt face: strata (wavy bands in three tones, thin darker seams), a bright sea-floor line at y 0, darker and finer with depth
  { const g = new THREE.PlaneGeometry(40, 12); g.translate(ox, -6, oz); G.add(new THREE.Mesh(g, faceMat("silt", `
      vec2 p = vP.xy * vec2(0.9, 1.2); float n = hbF(p * 0.6), n2 = hbN(p * 4.0), d = clamp(-vP.y / 10.0, 0.0, 1.0);
      float w = vP.y + 0.18 * sin(vP.x * 0.9 + 1.0) + 0.1 * sin(vP.x * 2.3) + 0.35 * (n - 0.5);
      float band = floor(w * 0.85); float bk = mod(band + 40.0, 3.0);
      vec3 t0 = vec3(0.56, 0.47, 0.32), t1 = vec3(0.44, 0.38, 0.30), t2 = vec3(0.34, 0.29, 0.23);
      c = bk < 0.5 ? t0 : (bk < 1.5 ? t1 : t2); c = mix(c, c * vec3(0.62, 0.6, 0.58), d);
      c *= (0.9 + 0.2 * n) * (0.96 + 0.06 * n2);
      float seam = smoothstep(0.07, 0.0, abs(fract(w * 0.85) - 0.0)) + smoothstep(0.07, 0.0, abs(fract(w * 0.85) - 1.0)); c *= 1.0 - 0.28 * clamp(seam, 0.0, 1.0);
      float fl = step(0.985, hbH(floor(vP.xy * 9.0))); c = mix(c, vec3(0.78, 0.74, 0.66), fl * 0.5 * (1.0 - d));
      float fy = vP.y + 0.05 * sin(vP.x * 1.7) + 0.03 * sin(vP.x * 5.0);
      c = mix(c, vec3(0.86, 0.78, 0.58), smoothstep(-0.16, -0.06, fy) * step(fy, 0.0));
      c = mix(c, vec3(0.12, 0.09, 0.06), smoothstep(0.035, 0.0, abs(fy + 0.17)) * 0.9);
      c = pow(c, vec3(2.2));`))); }
  // the water face: blue-green, lighter toward the top, soft moving light bands, its top edge a moving ripple line
  { const g = new THREE.PlaneGeometry(40, WATER + 0.4, 80, 4); g.translate(ox, (WATER + 0.4) / 2, oz - 0.001); G.add(new THREE.Mesh(g, faceMat("water", `
      float top = ${WATER.toFixed(2)} + 0.12 * sin(vP.x * 1.3 + uTime * 1.6) + 0.07 * sin(vP.x * 3.1 - uTime * 2.3);
      if (vP.y > top) discard;
      float k = clamp(vP.y / ${WATER.toFixed(2)}, 0.0, 1.0);
      c = mix(vec3(0.10, 0.26, 0.28), vec3(0.30, 0.55, 0.56), k);
      float band = 0.5 + 0.5 * sin(vP.x * 2.2 + vP.y * 0.8 + uTime * 0.9 + 2.0 * hbN(vP.xy * 0.7 + uTime * 0.1));
      c += vec3(0.05, 0.08, 0.08) * smoothstep(0.75, 1.0, band) * k;
      c = mix(c, vec3(0.75, 0.88, 0.9), smoothstep(top - 0.12, top, vP.y) * 0.8);
      c = pow(c, vec3(2.2));`))); }
  // the seabed's top running back from the face, and the water's surface over it (seen at a low grazing angle)
  G.add(sheet(ox, -40, 40, 0, 140, 2, () => 0, groundMat("tyBed", `float n = hbF(p * 0.4); c = mix(${lin("#7a6e52")}, ${lin("#5e5642")}, n);`)));
  const water = pWater("#2e5a62", "#5a8a86", "#b8cfdc", "tyCut"); water.U.uAmp.value = 0.12;
  { const g = new THREE.PlaneGeometry(300, 140, 150, 70); g.rotateX(-Math.PI / 2); g.translate(ox, WATER, oz + 70.2); G.add(new THREE.Mesh(g, water.mat)); }
  // the far shore's beach strip at the water line under the backdrop
  noInk(G); return { group: G, water, time };
}

export type BedSet = { group: THREE.Group; time: { value: number } };
/** the sound's floor seen from the water (an underwater set at SET.bed): a flat silt bed with sand ripples running away to a
 *  murky haze, a low silt mound round the bomb's nose with a soft contact shadow under it, shells and tufts of weed scattered
 *  about, a dome of murk (lighter overhead) and the surface seen from below as a rippling lit ceiling BEDW up. The bomb itself
 *  is a prop placed by the shot (its nose in the mound). */
export function buildBed(): BedSet {
  const G = new THREE.Group(), ox = SET.bed[0], oz = SET.bed[2], time = { value: 0 };
  // the murk: a dome round everything, darker toward the floor and lighter overhead (the haze colour at the horizon is the fog's)
  { const t = ctex("tyMurk4", 4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#2f5650"); gr.addColorStop(1, "#2f5650"); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); });
    const m = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false })); m.position.set(ox, 0, oz); m.renderOrder = -6; G.add(m); }
  // the floor: silt with fine sand ripples (crests run along x, broken up by noise), a few darker pits, specks of shell
  const bed = groundMat("tyBedG", `
    vec2 q = p - vec2(${ox.toFixed(1)}, ${oz.toFixed(1)});
    float n = hbF(q * 0.12), n2 = hbN(q * 1.6 + 5.0), n3 = hbN(q * 7.0);
    float rp = q.y * 3.2 + 2.2 * hbN(q * vec2(0.35, 0.9)) + 0.5 * n;
    float rip = 0.5 + 0.5 * sin(rp * 3.14159 * 2.0);
    rip = smoothstep(0.15, 0.85, rip);
    vec3 base = mix(${lin("#7e6c4c")}, ${lin("#5c5038")}, n);
    c = base * (0.82 + 0.3 * rip) * (0.92 + 0.14 * n2);
    c = mix(c, c * 0.7, smoothstep(0.62, 0.8, hbN(q * 0.5 + 9.0)) * 0.6);
    vec2 pc = q * 9.0; vec2 pf = fract(pc) - 0.5; float pr = hbH(floor(pc)); float pd = smoothstep(0.3, 0.2, length(pf - (vec2(hbH(floor(pc) + 1.7), hbH(floor(pc) + 4.1)) - 0.5) * 0.4));
    c = mix(c, mix(c * 1.45, c * 0.55, step(0.5, hbH(floor(pc) + 9.0))), pd * step(0.9, pr) * 0.8);
    c *= 0.94 + 0.1 * n3;`);
  G.add(sheet(ox, -120, 120, -120, 120, 3, () => 0, bed));
  // the contact shadow: a soft dark blot on the floor under the bomb (a long ellipse along its axis)
  { const t = ctex("tyBlot", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, "rgba(10,8,4,0.78)"); gr.addColorStop(0.55, "rgba(10,8,4,0.42)"); gr.addColorStop(1, "rgba(10,8,4,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.set(2.8, 6.2, 1); m.renderOrder = 2; m.layers.set(NOINK);
    const gp = new THREE.Group(); gp.position.set(ox + BEDPOSE.x, 0.025, oz + BEDPOSE.z); gp.rotation.y = BEDPOSE.yaw; gp.add(m); G.add(gp); }
  // the mound: a fine patch of floor raised in a ridge along the bomb's axis (its nose and front third sink into it), a lower lump
  // either side and a broken lip round the nose; the same silt shading, so it joins the flat floor without a seam
  { const ca = Math.cos(BEDPOSE.yaw), sa = Math.sin(BEDPOSE.yaw);
    const bump = (x: number, z: number) => { const dx = x - BEDPOSE.x, dz = z - BEDPOSE.z, u = dx * sa + dz * ca, v = dx * ca - dz * sa;
      const g = (c0: number, w: number, hv: number, h: number) => h * Math.exp(-((u - c0) * (u - c0)) / (w * w) - (v * v) / (hv * hv));
      return g(1.2, 1.1, 0.75, 0.5) + g(2.4, 0.6, 0.55, 0.28) + g(-0.2, 0.8, 1.35, 0.1) + g(0.4, 0.5, 1.5, 0.12) * Math.sin(v * 3.1 + 1); };
    const m = sheet(ox, -6, 7, -6, 7, 0.16, (x, z) => 0.003 + Math.max(0, bump(x, z)), bed); G.add(m); }
  // shells: small pale flattened domes, bigger and nearer in the foreground (-z of the bomb), fewer far off
  { const b = new Batch(), sh1 = M("tyShellA", "#e6dcc4"), sh2 = M("tyShellB", "#c8b490");
    for (let i = 0; i < 90; i++) { const a = (rr(i + 700) - 0.5) * 2.6, d = i < 40 ? 1.5 + rr(i + 701) * 8 : 4 + rr(i + 701) * 16, x = BEDPOSE.x + Math.sin(a) * d * 1.1, z = BEDPOSE.z + (i % 2 ? -1 : 1) * Math.cos(a) * d;
      const s = (i < 34 ? 0.13 : 0.1) + rr(i + 702) * 0.12, g = new THREE.SphereGeometry(s, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.45, 0.85); g.rotateY(rr(i + 703) * 6); g.rotateX((rr(i + 704) - 0.5) * 0.5); g.translate(ox + x, 0.005, oz + z); b.add(g, i % 3 ? sh1 : sh2); }
    b.build(G, true); }
  // weed: tufts of thin blades leaning with the current, olive and brown
  { const b = new Batch(), w1 = M("tyWeedA", "#4a7a2c"), w2 = M("tyWeedB", "#76692a"), w3 = M("tyWeedC", "#34602c");
    const clump = (cx: number, cz: number, k: number, near = false) => { const n = 8 + Math.floor(rr(k) * 8);
      for (let j = 0; j < n; j++) { const h = (near ? 0.14 : 0.6) + rr(k + j * 3 + 1) * (near ? 0.18 : 0.8), g = new THREE.ConeGeometry(0.028 + rr(k + j) * 0.015, h, 4); g.translate(0, h / 2, 0); g.rotateZ(0.22 + rr(k + j * 5) * 0.28); g.rotateY(rr(k + j * 7) * 0.8 + 1.2); g.translate(ox + cx + (rr(k + j * 11) - 0.5) * 0.35, 0, oz + cz + (rr(k + j * 13) - 0.5) * 0.3); b.add(g, [w1, w2, w3][(k + j) % 3]); } };
    const sp: [number, number][] = [[-4.4, -4.2], [-5.2, -7.6], [3.6, -5.6], [4.4, -3.0], [-4.6, -1.8], [5.6, -7.8], [-3.2, -9.6], [2.2, -9.0], [5.6, 1.8], [-4.8, 2.4], [-2.6, 4.8], [3.2, 5.6], [-6.2, -1], [6.8, -4], [0.6, 8.2], [-5.4, 7], [5.0, 8.4], [-1.6, 6.6], [2.8, 10], [-3, 11]];
    sp.forEach(([x, z], i) => clump(BEDPOSE.x + x, BEDPOSE.z + z, 800 + i * 17));
    // low tufts and big shells in the near ground of the first picture (the lens sits near x -2, z -9.4)
    ([[-2.0, -6.9], [-1.2, -6.3], [-2.8, -6.4], [1.0, 6.0], [2.4, 5.2], [-0.4, 6.4], [3.4, 6.6], [-1.6, 5.4]] as [number, number][]).forEach(([x, z], i) => clump(x, z, 1100 + i * 13, true)); b.build(G, true); }
  { const b = new Batch(), sh1 = M("tyShellN1", "#ece2c8"), sh2 = M("tyShellN2", "#cdb88e");
    ([[-2.21, -9.4, 0.06], [-1.71, -9.2, 0.05], [-2.36, -8.9, 0.07], [-1.66, -8.6, 0.08], [-2.21, -8.3, 0.09], [-1.46, -8.0, 0.1], [-1.9, -7.7, 0.11], [-1.1, -7.2, 0.12], [-2.8, -7.4, 0.12], [-0.5, -8.1, 0.1], [-2.5, -9.7, 0.05], [-1.95, -9.55, 0.04], [0.2, 6.9, 0.25], [1.8, 6.1, 0.22], [2.9, 5.6, 0.28], [-0.8, 5.8, 0.2], [3.6, 7.0, 0.2], [1.2, 4.8, 0.24]] as [number, number, number][]).forEach(([x, z, r], i) => { const g = new THREE.SphereGeometry(r, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.45, 0.85); g.rotateY(i * 1.7); g.rotateX(0.15 * (i % 3 - 1)); g.translate(ox + x, 0.005, oz + z); b.add(g, i % 2 ? sh1 : sh2); });
    b.build(G, true); }
  // the surface from below: a wide rippling ceiling, bright overhead and sinking into the murk with distance
  { const m = new THREE.ShaderMaterial({ uniforms: { uTime: time }, side: THREE.DoubleSide, fog: false,
      vertexShader: "varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }",
      fragmentShader: `uniform float uTime; varying vec3 vP;\n${NOISE}\nvoid main(){ vec2 q = vP.xz * 0.35; float a = hbN(q + vec2(uTime * 0.25, uTime * 0.12)), b = hbN(q * 2.3 - vec2(uTime * 0.2, 0.0));
        float k = 0.5 + 0.5 * sin(vP.x * 1.4 + a * 5.0 + uTime * 1.1) * sin(vP.z * 1.1 + b * 4.0 - uTime * 0.8);
        vec3 c = mix(vec3(0.20, 0.42, 0.40), vec3(0.62, 0.86, 0.80), smoothstep(0.25, 0.95, k * 0.8 + 0.2 * a));
        float d = distance(vP, cameraPosition); c = mix(c, vec3(0.15, 0.33, 0.30), smoothstep(3.0, 34.0, d));
        gl_FragColor = vec4(pow(c, vec3(2.2)), 1.0); }` });
    const g = new THREE.PlaneGeometry(400, 400); g.rotateX(Math.PI / 2); g.translate(ox, BEDW, oz); const mesh = new THREE.Mesh(g, m); mesh.layers.set(NOINK); G.add(mesh); }
  noInk(G); return { group: G, time };
}

export type RoomKind = "af58" | "pent" | "brief";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; lamp: THREE.PointLight; win: THREE.PointLight };
/** one office: plaster walls over a wood wainscot, a plank floor, two windows in the +x wall, a door in the -x wall; dressed as
 *  the Air Force office (1958: pale green walls, a framed B-47 painting, a filing cabinet), the Pentagon office (1966: blue-grey
 *  panelling, a bookcase) and the briefing room (a board on an easel) */
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], W = ROOM.w, z0 = ROOM.z0, z1 = ROOM.z1, h = ROOM.h;
  const plaster = M("tyPlaster", "#d8d2bc"), wain = lam("tyWain", () => ({ map: rep(planksHD(), 1, 0.4), color: "#7a5434" })), floorM = lam("tyFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#9a7a58" }));
  { const b = new Batch();
    b.add(boxGeo(V(ox - W / 2, h, z0), V(ox + W / 2, h + 0.1, z1), 0, true), new THREE.MeshBasicMaterial({ color: "#c2b8a2" }));
    b.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, z1), floorM);
    b.add(B(ox - W / 2, 0, z1, ox + W / 2, h, z1 + 0.1), plaster); b.add(B(ox - W / 2 - 0.1, 0, z0, ox - W / 2, h, z1), plaster); b.add(B(ox + W / 2, 0, z0, ox + W / 2 + 0.1, h, z1), plaster);
    b.add(B(ox - W / 2, 0, z1 - 0.04, ox + W / 2, 1.0, z1), wain); b.add(B(ox - W / 2, 0, z0, ox - W / 2 + 0.04, 1.0, z1), wain); b.add(B(ox + W / 2 - 0.04, 0, z0, ox + W / 2, 1.0, z1), wain);
    b.add(B(ox - W / 2, h - 0.16, z1 - 0.08, ox + W / 2, h, z1), M("tyCrown", "#f0e8d8"));
    for (const wz of [-2.4, 0.6]) { b.add(B(ox + W / 2 - 0.06, 1.0, wz - 0.75, ox + W / 2 - 0.02, 2.9, wz + 0.75), M("tyWinF", "#4a3424"));
      const gl = new THREE.PlaneGeometry(1.3, 1.7); gl.rotateY(-Math.PI / 2); gl.translate(ox + W / 2 - 0.07, 1.95, wz); b.add(gl, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 1.2, 1.25) }));
      b.add(B(ox + W / 2 - 0.1, 1.92, wz - 0.65, ox + W / 2 - 0.07, 1.98, wz + 0.65), M("tySashW", "#f2eee4")); b.add(B(ox + W / 2 - 0.1, 1.1, wz - 0.03, ox + W / 2 - 0.07, 2.8, wz + 0.03), M("tySashW", "#f2eee4")); }
    { const dz = -1.4; b.add(B(ox - W / 2 + 0.02, 0, dz - 0.62, ox - W / 2 + 0.1, 2.35, dz + 0.62), M("tyDoorF", "#4a3424")); b.add(B(ox - W / 2 + 0.06, 0, dz - 0.5, ox - W / 2 + 0.12, 2.2, dz + 0.5), M("tyDoorL", "#6a4428"));
      for (const [y0, y1] of [[0.25, 1.0], [1.2, 2.0]]) b.add(B(ox - W / 2 + 0.12, y0, dz - 0.38, ox - W / 2 + 0.14, y1, dz + 0.38), M("tyDoorP", "#5a3820"));
      b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(ox - W / 2 + 0.17, 1.05, dz + 0.38), M("tyKnob", "#d8b04a")); }
    b.build(G, true); }
  const dress = { af58: new THREE.Group(), pent: new THREE.Group(), brief: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  // the Air Force office: a pale green wall over the wainscot, the framed B-47 painting, a grey filing cabinet in the +x corner
  { const R = dress.af58, b = new Batch();
    b.add(B(ox - W / 2, 1.0, z1 - 0.03, ox + W / 2, h - 0.16, z1 - 0.02), M("tyAfWall", "#b8c8b0"));
    b.add(B(ox - 0.55 - 0.06, 1.65, z1 - 0.06, ox + 0.55 + 0.06, 2.49, z1 - 0.03), M("tyPicF", "#3a2416"));
    b.add(B(ox + 2.3, 0, z1 - 0.7, ox + 2.9, 1.35, z1 - 0.05), M("tyCab", "#7a8288")); for (let k = 0; k < 3; k++) b.add(B(ox + 2.36, 0.15 + k * 0.42, z1 - 0.72, ox + 2.84, 0.5 + k * 0.42, z1 - 0.7), M("tyCabD", "#6a7278"));
    b.build(R, true);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.77), lam("tyB47Pic", () => ({ map: b47PicTex() }))); pic.rotation.y = Math.PI; pic.position.set(ox, 2.07, z1 - 0.065); R.add(pic); }
  // the Pentagon office: smooth blue-grey plaster over the wainscot with a chair rail, a brass PENTAGON plaque, a tall bookcase of
  // dark books in the -x corner, a grey filing cabinet beside it
  { const R = dress.pent, b = new Batch();
    b.add(B(ox - W / 2, 1.0, z1 - 0.05, ox + W / 2, h - 0.16, z1 - 0.02), M("tyPentW", "#a4b2be"));
    b.add(B(ox - W / 2, 0.98, z1 - 0.07, ox + W / 2, 1.06, z1 - 0.02), M("tyPentRail", "#e8e2d2"));
    { const pw = M("tyPentWain", "#5a4234"), pr = M("tyPentWainR", "#463326");   // smooth dark panelling over the plank wainscot on the other walls, so no wall reads as boards
      b.add(B(ox + W / 2 - 0.07, 0, z0, ox + W / 2 - 0.045, 1.0, z1), pw); b.add(B(ox - W / 2 + 0.045, 0, z0, ox - W / 2 + 0.07, 1.0, z1), pw);
      for (const yy of [0.1, 0.92]) { b.add(B(ox + W / 2 - 0.08, yy, z0, ox + W / 2 - 0.06, yy + 0.04, z1), pr); b.add(B(ox - W / 2 + 0.06, yy, z0, ox - W / 2 + 0.08, yy + 0.04, z1), pr); }
      for (let x = -3.0; x <= 3.0; x += 0.75) for (const zz of [z1 - 0.07]) b.add(B(ox + x, 0.1, zz, ox + x + 0.04, 0.96, zz + 0.04), pr); }
    b.add(B(ox - 2.95, 0, z1 - 0.5, ox - 1.75, 2.3, z1 - 0.05), M("tyCase", "#4a3424"));
    b.add(B(ox + 1.7, 0, z1 - 0.7, ox + 2.3, 1.35, z1 - 0.05), M("tyCab2", "#7a8288")); for (let k = 0; k < 3; k++) { b.add(B(ox + 1.76, 0.15 + k * 0.42, z1 - 0.72, ox + 2.24, 0.5 + k * 0.42, z1 - 0.7), M("tyCabD2", "#6a7278")); b.add(B(ox + 1.9, 0.3 + k * 0.42, z1 - 0.74, ox + 2.1, 0.34 + k * 0.42, z1 - 0.72), M("tyCabH2", "#d8b04a")); }
    for (let k = 0; k < 4; k++) { b.add(B(ox - 2.9, 0.3 + k * 0.52, z1 - 0.48, ox - 1.8, 0.34 + k * 0.52, z1 - 0.06), M("tyShelf", "#5a3e28"));
      for (let j = 0; j < 9; j++) { const x = ox - 2.86 + j * 0.115, hh = 0.32 + rr(k * 9 + j) * 0.1; b.add(B(x, 0.34 + k * 0.52, z1 - 0.4, x + 0.1, 0.34 + k * 0.52 + hh, z1 - 0.1), M("tyBook" + ((k + j) % 3), ["#6a2a22", "#2a3a5a", "#3a4a2a"][(k + j) % 3])); } }
    b.build(R, true); }
  // the briefing room: a pale wall
  { const R = dress.brief, b = new Batch(); b.add(B(ox - W / 2, 1.0, z1 - 0.03, ox + W / 2, h - 0.16, z1 - 0.02), M("tyBrW", "#d8ccb0")); b.build(R, true); }
  const lamp = new THREE.PointLight("#ffe2b0", 4, 12, 1.4); lamp.position.set(ox, 3.0, 0.4); G.add(lamp);
  const win = new THREE.PointLight("#e8f0ff", 6, 14, 1.2); win.position.set(ox + W / 2 - 0.8, 2.2, -0.9); G.add(win);
  noInk(G); return { group: G, dress, lamp, win };
}
