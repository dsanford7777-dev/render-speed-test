// The storm round the B-17 (story.ts: St3.storm): an overcast all round (no stars, no flat cloud deck), torn cloud
// streaming past, rain streaks across the lens and a fork of lightning. Posed per frame from the camera and the plane.
import * as THREE from "three";
import { NOINK, AFTERINK } from "../bridge/ink";
import { puffTex } from "../frozen/paint";

const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** the overcast, painted: dark billows on a slate ground */
const overcastTex = () => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!;
  g.fillStyle = "#1b2236"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 520; i++) { const x = rr(i) * 1024, y = rr(i + 700) * 512, r = 18 + rr(i + 1400) * 46, l = rr(i + 2100);
    const col = l > 0.66 ? "78,90,120" : l > 0.33 ? "46,56,82" : "10,13,24";
    for (const dx of [-1024, 0, 1024]) { const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); gr.addColorStop(0, `rgba(${col},0.75)`); gr.addColorStop(0.6, `rgba(${col},0.4)`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.fillRect(x + dx - r, y - r, 2 * r, 2 * r); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t;
};

export class Storm {
  g = new THREE.Group();
  private dome: THREE.Mesh; private clouds: THREE.Sprite[] = []; private rain: THREE.Mesh[] = []; private bolt = new THREE.Group(); private glow: THREE.Sprite;
  constructor() {
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 32), new THREE.MeshBasicMaterial({ map: overcastTex(), side: THREE.BackSide, fog: false, depthWrite: false }));
    this.dome.layers.set(NOINK); this.dome.renderOrder = -4; this.g.add(this.dome);
    const puff = puffTex();
    for (let i = 0; i < 90; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, fog: false })); s.layers.set(AFTERINK); this.g.add(s); this.clouds.push(s); }
    const rm = new THREE.MeshBasicMaterial({ color: "#b8c8e8", transparent: true, opacity: 0.42, depthWrite: false, fog: false, side: THREE.DoubleSide });
    const rg = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < 260; i++) { const m = new THREE.Mesh(rg, rm); m.layers.set(AFTERINK); this.g.add(m); this.rain.push(m); }
    // the fork: a jagged main stroke and a branch, in a 1 x 1 box hanging from the origin
    const bm = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.4, 4.2), fog: false, depthWrite: false, side: THREE.DoubleSide });
    const stroke = (pts: [number, number][], w: number) => { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], m = new THREE.Mesh(rg, bm);
      m.position.set((ax + bx) / 2, (ay + by) / 2, 0); m.scale.set(w, Math.hypot(bx - ax, by - ay) + w * 0.5, 1); m.rotation.z = Math.atan2(ax - bx, by - ay); m.layers.set(NOINK); m.renderOrder = -2; this.bolt.add(m); } };
    stroke([[0, 0], [-0.07, -0.16], [0.03, -0.27], [-0.1, -0.45], [-0.02, -0.55], [-0.16, -0.76], [-0.12, -1]], 0.016);
    stroke([[0.03, -0.27], [0.16, -0.4], [0.13, -0.52], [0.24, -0.66]], 0.008);
    this.g.add(this.bolt);
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: "#aab8ff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.glow.layers.set(NOINK); this.glow.renderOrder = -3; this.g.add(this.glow);
    this.g.visible = false;
  }
  /** `at`: the plane (flying toward +x); `flash`: 0..1, the lightning now */
  pose(cam: THREE.PerspectiveCamera, at: THREE.Vector3, t: number, flash: number) {
    this.dome.position.copy(cam.position); (this.dome.material as THREE.MeshBasicMaterial).color.setScalar(1 + 1.6 * flash);
    const tanH = Math.tan((cam.fov * Math.PI) / 360), tanW = tanH * cam.aspect;
    const place = (o: THREE.Object3D, x: number, y: number, d: number) => o.position.set(x, y, -d).applyQuaternion(cam.quaternion).add(cam.position);
    // torn cloud streaming back past the plane: a thick bank behind it, thin scraps in front
    const k = 1 + 1.2 * flash;
    this.clouds.forEach((s, i) => { const front = i < 14, x = mod(rr(i + 10) * 130 - 55 * t, 130) - 65;
      const z = front ? -(9 + rr(i + 20) * 16) : 12 + rr(i + 20) * 60, y = front ? -9 + rr(i + 30) * 15 : -18 + rr(i + 30) * 34;
      s.position.set(at.x + x, at.y + y, at.z + z); const w = (front ? 9 : 16) + rr(i + 40) * (front ? 9 : 18); s.scale.set(w * 1.5, w * 0.6, 1);
      const m = s.material as THREE.SpriteMaterial, l = 0.05 + 0.09 * rr(i + 50); m.color.setRGB(l * k, (l + 0.012) * k, (l + 0.05) * k);
      m.opacity = (front ? 0.3 : 0.8) * Math.min(1, (65 - Math.abs(x)) / 14); });
    // rain driven hard across the lens, slanting back toward the tail (screen right)
    const slant = 0.62, dir = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -slant);
    this.rain.forEach((m, i) => { const d = 6 + rr(i + 100) * 22, H = tanH * d * 1.15, W = tanW * d * 1.15;
      const v = mod(rr(i + 200) - (1.5 + rr(i + 300)) * t, 1), y = -H + 2 * H * v, x = mod(rr(i + 400) * 2 * W + y * Math.tan(slant), 2 * W) - W;
      place(m, x, y, d); m.quaternion.copy(cam.quaternion).multiply(dir); m.scale.set(0.0011 * d, H * (0.09 + 0.08 * rr(i + 500)), 1); });
    // the fork drops from the top of the frame, ahead of the nose (screen left), behind the plane
    this.bolt.visible = flash > 0.3; this.glow.visible = flash > 0.02;
    const D = 300, H = tanH * D, W = tanW * D;
    place(this.bolt, -0.55 * W, 0.98 * H, D); this.bolt.quaternion.copy(cam.quaternion); this.bolt.scale.set(1.3 * H, 1.45 * H, 1);
    place(this.glow, -0.55 * W, 0.55 * H, D + 20); this.glow.scale.set(1.5 * H, 1.9 * H, 1); (this.glow.material as THREE.SpriteMaterial).opacity = 0.55 * flash;
  }
}
