// The long-form's homecoming (#103): a small-town church, its fence and yard, and the flag-draped coffin the bearers carry.
// Built far out on the field set's flat ground (story.ts FUNERAL), so nothing of the air base is near it.
import * as THREE from "three";
import { Batch, boxGeo, V } from "../bridge/build";
import { bushGeo } from "../bridge/scenery";
import { M, shadowAll } from "../frozen/fsets";
import { ctex } from "../bridge/paint";
import { Fd, fieldY } from "./place";

const flagTex = () => ctex("bmCoffinFlag", 512, 160, (g) => {
  for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? "#f2f0ea" : "#b3262b"; g.fillRect(0, (k * 160) / 7, 512, 160 / 7 + 1); }
  g.fillStyle = "#1e2f66"; g.fillRect(0, 0, 210, 92); g.fillStyle = "#f2f0ea";
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(18 + i * 29, 13 + r * 22, 5, 0, 6.3); g.fill(); }
});

export function buildFuneral(): THREE.Group {
  const G = new THREE.Group(), [ox, , oz] = Fd(-300, 0, 420), y0 = fieldY(-300, 420);
  G.position.set(ox, y0, oz);
  const B = (x0: number, a: number, z0: number, x1: number, b: number, z1: number) => boxGeo(V(x0, a, z0), V(x1, b, z1));
  const b = new Batch(), white = M("bmChWhite", "#eeeae0"), roof = M("bmChRoof", "#4a4a52"), dk = M("bmChDark", "#3a2e28"), wood = M("bmChWood", "#d8d2c4"), stone = M("bmChStone", "#a8a8a4"), lawn = M("bmChLawn", "#7a8a4a");
  // the lawn and the path to the door
  b.add(B(-14, -0.1, -5, 14, 0.02, 16), lawn); b.add(B(-2.9, 0.02, 0, -1.7, 0.035, 9), M("bmChPath", "#c8bca2"));
  // the church: clapboard walls, a gable to the front, the steeple over the door (screen right of the coffin)
  const cx = -2.3, cz = 9;
  b.add(B(cx - 2.4, 0, cz, cx + 2.4, 3.2, cz + 5), white);
  const tri = new THREE.Shape(); tri.moveTo(-2.4, 0); tri.lineTo(2.4, 0); tri.lineTo(0, 1.7); tri.closePath();
  b.add(new THREE.ExtrudeGeometry(tri, { depth: 5, bevelEnabled: false }).translate(cx, 3.2, cz), white);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.14, 5.3), roof); r.position.set(cx + s * 1.27, 4.1, cz + 2.5); r.rotation.z = -s * Math.atan2(1.7, 2.4); G.add(r); }
  b.add(B(cx - 0.75, 3.6, cz - 0.1, cx + 0.75, 5.8, cz + 1.4), white); b.add(B(cx - 0.9, 5.8, cz - 0.25, cx + 0.9, 5.95, cz + 1.55), roof);
  b.add(new THREE.ConeGeometry(0.95, 1.9, 4).rotateY(Math.PI / 4).translate(cx, 6.9, cz + 0.65), roof);
  b.add(B(cx - 0.05, 7.8, cz + 0.6, cx + 0.05, 8.6, cz + 0.7), dk); b.add(B(cx - 0.27, 8.2, cz + 0.6, cx + 0.27, 8.3, cz + 0.7), dk);
  b.add(B(cx - 0.3, 4.5, cz - 0.14, cx + 0.3, 5.3, cz - 0.1), dk);
  b.add(B(cx - 0.62, 0, cz - 0.06, cx + 0.62, 2.1, cz), dk);
  for (const x of [-1.65, 1.65]) { b.add(B(cx + x - 0.34, 0.9, cz - 0.05, cx + x + 0.34, 2.4, cz), M("bmChGlass", "#4a5a7a")); b.add(B(cx + x - 0.04, 0.9, cz - 0.07, cx + x + 0.04, 2.4, cz - 0.05), white); }
  // a picket fence, a few headstones, trees at the sides
  for (let x = -12; x <= 12; x += 0.4) { if (x > -3.2 && x < -1.4) continue; b.add(B(x - 0.05, 0, 6.0, x + 0.05, 0.75, 6.04), wood); }
  for (const [a, c] of [[-12, -3.2], [-1.4, 12]]) b.add(B(a, 0.45, 6.04, c, 0.55, 6.08), wood);
  for (const [x, z] of [[2.2, 7.4], [3.4, 7.8], [4.6, 7.2], [5.9, 7.9]]) b.add(B(x - 0.22, 0, z, x + 0.22, 0.7, z + 0.12), stone);
  const leaf = M("bmChLeaf", "#4a6a3a");
  for (const [x, z, s, i] of [[5.2, 11, 1.6, 1], [-7.5, 10, 1.5, 2], [8.5, 8.5, 1.3, 3]]) { b.add(new THREE.CylinderGeometry(0.16, 0.24, 2.2, 8).translate(x, 1.1, z), dk); b.add(bushGeo(s, i, 4).translate(x, 2.9, z), leaf); }
  b.build(G, true);
  // the coffin under the flag, carried at the hip (story.ts puts the bearers just behind it)
  const C = new THREE.Group(); C.name = "coffin";
  const fm = new THREE.MeshLambertMaterial({ map: flagTex() });
  const box = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.44, 0.6), fm); box.position.y = 0.88; C.add(box); G.add(C);
  shadowAll(G);
  return G;
}
