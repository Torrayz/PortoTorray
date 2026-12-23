import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Theme } from './themes';

/**
 * One application, drawn as four physical layers: interface, AI, data, server.
 * `stage` runs 0 (assembled) → 1..4 (one layer in focus) → 5 (assembled again).
 */
const W = 4.4, D = 3.2, H = 0.2, GAP = 0.98;
const C = { white: 0xf7f9fc, mist: 0xcfd8e6, cobalt: 0x2446f0, coral: 0xff6a42, teal: 0x0f9f80, sun: 0xffc24a, ink: 0x18233d, steel: 0x3a4867 };

type Pose = { y: number[]; yaw: number; pitch: number; dist: number; target: number };
const POSES: Pose[] = [
  { y: [1.5, 0.5, -0.5, -1.5].map((n) => n * GAP), yaw: 0.62, pitch: 0.5, dist: 15.5, target: 0.1 },
  { y: [0, -2.5, -3.7, -4.9], yaw: 0.36, pitch: 0.8, dist: 14, target: -0.1 },
  { y: [5.6, 0, -2.5, -3.7], yaw: 0.56, pitch: 0.58, dist: 13.6, target: 0 },
  { y: [7.4, 5.6, 0, -2.6], yaw: 0.34, pitch: 0.62, dist: 13.4, target: 0.1 },
  { y: [9.2, 7.4, 5.6, 0], yaw: -0.52, pitch: 0.56, dist: 13.4, target: 0.15 },
  { y: [1.5, 0.5, -0.5, -1.5].map((n) => n * GAP), yaw: -0.62, pitch: 0.46, dist: 15.5, target: 0.1 },
];

const lerp = THREE.MathUtils.lerp;
const damp = THREE.MathUtils.damp;
const easeOut = (t: number) => 1 - Math.pow(1 - THREE.MathUtils.clamp(t, 0, 1), 4);
const plateau = (f: number) => THREE.MathUtils.smootherstep(f, 0.18, 0.82);

function plateGeometry(w: number, d: number, h: number, r: number) {
  const b = Math.min(h * 0.3, 0.045), x = w / 2 - b, y = d / 2 - b, q = Math.max(0.001, Math.min(r, x, y));
  const s = new THREE.Shape();
  s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.absarc(x - q, -y + q, q, -Math.PI / 2, 0, false);
  s.lineTo(x, y - q); s.absarc(x - q, y - q, q, 0, Math.PI / 2, false);
  s.lineTo(-x + q, y); s.absarc(-x + q, y - q, q, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + q); s.absarc(-x + q, -y + q, q, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 10 });
  g.rotateX(-Math.PI / 2); g.translate(0, b, 0);
  return g;
}

export class StackScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
  private rig = new THREE.Group();
  private layers: THREE.Group[] = [];
  private posts: THREE.Mesh[][] = [];
  private packets: THREE.Mesh[] = [];
  private bars: THREE.Mesh[] = [];
  private discs: THREE.Object3D[] = [];
  private blades: THREE.Group[] = [];
  private lamps: THREE.MeshStandardMaterial[] = [];
  private phone = new THREE.Group();
  private wave!: THREE.InstancedMesh;
  private floor!: THREE.Mesh;
  private mats = new Map<string, THREE.MeshPhysicalMaterial>();
  private stage = 0; private goal = 0;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private key = new THREE.DirectionalLight(0xfff4e4, 2.7);
  private rims = [new THREE.DirectionalLight(0xffffff, 0), new THREE.DirectionalLight(0xffffff, 0)];
  private glow = 1;
  private born = -1; private last = 0; private clock = 0; private raf = 0; private running = false;
  private size = { w: 1, h: 1 };
  private fit = 1;

  constructor(private canvas: HTMLCanvasElement, private still: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(room, 0.03).texture;
    this.scene.environmentIntensity = 0.62;
    pmrem.dispose();
    const key = this.key;
    key.position.set(-5, 11, 7);
    key.castShadow = true;
    key.shadow.mapSize.setScalar(window.innerWidth < 900 ? 1024 : 2048);
    key.shadow.radius = 5; key.shadow.normalBias = 0.03;
    Object.assign(key.shadow.camera, { left: -5, right: 5, top: 7, bottom: -7, near: 1, far: 30 });
    this.rims[0].position.set(7, 3, -8); this.rims[1].position.set(-8, 1.5, -5);
    this.scene.add(key, ...this.rims, this.rig);
    this.buildInterface(); this.buildModel(); this.buildData(); this.buildServer(); this.buildPosts();
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.16, color: 0x1a2a55 }));
    this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true;
    this.rig.add(this.floor);
  }

  private mat(color: number, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
    const key = color + JSON.stringify(o);
    let m = this.mats.get(key);
    if (!m) { m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28, ...o }); this.mats.set(key, m); }
    return m;
  }
  private add(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
  }
  private plate(parent: THREE.Object3D, w: number, d: number, h: number, r: number, color: number, x = 0, y = 0, z = 0) {
    return this.add(parent, plateGeometry(w, d, h, r), this.mat(color), x, y, z);
  }
  private layer(color: number) {
    const g = new THREE.Group(); this.plate(g, W, D, H, 0.34, color); this.layers.push(g); this.rig.add(g); return g;
  }

  private buildInterface() {
    const g = this.layer(C.white);
    this.plate(g, 4.06, 0.32, 0.05, 0.13, 0xe3e9f3, 0, H, -1.3);
    [C.coral, C.sun, C.teal].forEach((c, i) => this.add(g, new THREE.CylinderGeometry(0.052, 0.052, 0.05, 24), this.mat(c), -1.86 + i * 0.16, H + 0.07, -1.3));
    this.plate(g, 1.5, 0.17, 0.04, 0.08, C.white, 0, H + 0.04, -1.3);
    this.plate(g, 2.3, 1.2, 0.12, 0.16, C.cobalt, -0.88, H, -0.42);
    this.plate(g, 1.25, 0.15, 0.05, 0.07, C.white, -1.27, H + 0.11, -0.74);
    this.plate(g, 0.86, 0.15, 0.05, 0.07, C.white, -1.465, H + 0.11, -0.5);
    this.plate(g, 0.62, 0.22, 0.1, 0.11, C.sun, -1.585, H + 0.11, -0.12);
    this.add(g, new THREE.TorusGeometry(0.24, 0.1, 20, 48), this.mat(C.coral), -0.28, H + 0.24, -0.42).rotation.x = -1.2;
    this.plate(g, 1.56, 1.2, 0.07, 0.16, 0xe3e9f3, 1.25, H, -0.42);
    [0.24, 0.4, 0.32, 0.58, 0.78].forEach((h, i) => {
      const m = this.add(g, plateGeometry(0.17, 0.17, 1, 0.05), this.mat(i === 4 ? C.coral : C.cobalt), 0.7 + i * 0.25, H + 0.05, -0.62);
      m.scale.y = h; m.userData.h = h; this.bars.push(m);
    });
    [[-1.53, C.sun], [-0.43, C.teal], [0.67, C.coral]].forEach(([x, c], i) => {
      this.plate(g, 1, 1, 0.07, 0.16, 0xe3e9f3, x, H, 0.84);
      const shape = [new THREE.SphereGeometry(0.2, 40, 28), new THREE.CylinderGeometry(0.19, 0.19, 0.3, 48), new THREE.ConeGeometry(0.22, 0.38, 48)][i];
      this.add(g, shape, this.mat(c), x, H + 0.24, 0.7);
      this.plate(g, 0.6, 0.09, 0.03, 0.04, C.mist, x - 0.08, H + 0.06, 1.12);
    });
    const p = this.phone;
    this.plate(p, 0.86, 1.66, 0.1, 0.17, C.ink);
    this.plate(p, 0.76, 1.56, 0.03, 0.13, C.white, 0, 0.09, 0);
    this.plate(p, 0.62, 0.5, 0.04, 0.08, C.coral, 0, 0.11, -0.44);
    [-0.02, 0.22].forEach((z) => this.plate(p, 0.62, 0.17, 0.035, 0.06, C.mist, 0, 0.11, z));
    this.plate(p, 0.62, 0.2, 0.06, 0.09, C.cobalt, 0, 0.11, 0.58);
    p.position.set(1.86, 0.62, 0.86); p.rotation.set(0.2, -0.22, -0.2);
    g.add(p);
  }

  private buildModel() {
    const g = this.layer(C.coral);
    this.wave = new THREE.InstancedMesh(new THREE.SphereGeometry(0.105, 22, 16), this.mat(0xffffff, { roughness: 0.3 }), 15 * 11);
    this.wave.castShadow = this.wave.receiveShadow = true; this.wave.frustumCulled = false;
    g.add(this.wave);
  }

  private buildData() {
    const g = this.layer(C.teal);
    const disc = plateGeometry(0.86, 0.86, 0.17, 0.43);
    [[-1.5, -0.78, 3], [-0.42, -0.78, 2], [-1.5, 0.42, 2], [-0.42, 0.42, 3]].forEach(([x, z, n], k) => {
      for (let i = 0; i < n; i++) {
        const m = this.add(g, disc, this.mat(k === 3 && i === n - 1 ? C.sun : i % 2 ? 0xbfe6db : C.white), x, 0, z);
        m.userData = { base: H + 0.02 + i * 0.2, k, i }; this.discs.push(m);
      }
    });
    this.plate(g, 1.9, 2.66, 0.06, 0.16, 0x0b8168, 1.08, H, 0);
    const cell = plateGeometry(0.5, 0.26, 0.09, 0.06), tag = plateGeometry(0.26, 0.26, 0.09, 0.06);
    for (let r = 0; r < 7; r++) {
      this.add(g, tag, this.mat(r === 2 ? C.coral : r === 5 ? C.sun : 0x9fdccd), 0.38, H + 0.05, -1.08 + r * 0.36);
      for (let c = 0; c < 2; c++) this.add(g, cell, this.mat(C.white), 0.86 + c * 0.62 + 0.02, H + 0.05, -1.08 + r * 0.36);
    }
    this.plate(g, 2, 0.34, 0.08, 0.17, C.white, -0.96, H, 1.24);
    this.add(g, new THREE.SphereGeometry(0.12, 32, 20), this.mat(C.coral), -0.18, H + 0.13, 1.24);
  }

  private buildServer() {
    const g = this.layer(C.ink);
    const body = plateGeometry(0.72, 2.7, 0.5, 0.1), slot = plateGeometry(0.46, 0.055, 0.03, 0.02), lamp = new THREE.SphereGeometry(0.036, 16, 12);
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Group(); b.position.set(-1.64 + i * 0.82, H, 0);
      this.add(b, body, this.mat(i === 3 ? C.cobalt : C.steel));
      const slots = new THREE.InstancedMesh(slot, this.mat(0x111a30), 9);
      for (let s = 0; s < 9; s++) slots.setMatrixAt(s, new THREE.Matrix4().makeTranslation(0, 0.485, -1.02 + s * 0.17));
      b.add(slots);
      this.plate(b, 0.46, 0.42, 0.05, 0.08, i === 3 ? C.white : 0x5b6b90, 0, 0.48, 0.92);
      for (let l = 0; l < 3; l++) {
        const m = new THREE.MeshStandardMaterial({ color: 0x0a1020, emissive: [0x4dffc9, 0x4dffc9, C.sun][l], emissiveIntensity: 1.4 });
        this.lamps.push(m); this.add(b, lamp, m, -0.14 + l * 0.14, 0.545, 0.92).castShadow = false;
      }
      this.blades.push(b); g.add(b);
    }
  }

  private buildPosts() {
    const geo = new THREE.CylinderGeometry(0.045, 0.045, 1, 20), m = this.mat(0xe9eef7, { roughness: 0.18, metalness: 0.75, clearcoat: 1 });
    for (let s = 0; s < 3; s++) {
      this.posts.push([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => {
        const p = this.add(this.rig, geo, m, x * (W / 2 - 0.2), 0, z * (D / 2 - 0.2)); p.castShadow = false; return p;
      }));
    }
    const ball = new THREE.SphereGeometry(0.1, 28, 20);
    [C.coral, C.sun, C.cobalt, C.teal].forEach((c) => this.packets.push(this.add(this.rig, ball, this.mat(c, { roughness: 0.41 }))));
  }

  /** Dark themes dim the room, light the edges from behind and lift the ink parts off the background. */
  setTheme({ dark, rim }: Theme) {
    this.scene.environmentIntensity = dark ? 0.42 : 0.62;
    this.key.intensity = dark ? 2.5 : 2.7;
    this.rims.forEach((l, i) => { l.color.set(rim); l.intensity = dark ? [3.4, 2][i] : 0; });
    this.glow = dark ? 2.4 : 1;
    const lift: Record<number, number> = { [C.ink]: 0x2f4070, [C.steel]: 0x53658f };
    this.mats.forEach((m, key) => { const base = parseInt(key, 10); if (lift[base]) m.color.set(dark ? lift[base] : base); });
    this.packets.forEach((m) => { const p = m.material as THREE.MeshPhysicalMaterial; p.emissive.copy(p.color); p.emissiveIntensity = dark ? 0.7 : 0; });
    const shade = this.floor.material as THREE.ShadowMaterial;
    shade.color.set(dark ? 0x000000 : 0x1a2a55); shade.opacity = dark ? 0.38 : 0.16;
    if (!this.running) this.draw(0);
  }

  resize(w: number, h: number) {
    this.size = { w, h };
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 800 ? 1.75 : 2));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    const narrow = w < 900;
    // On narrow screens the object lives in the space between the nav and the copy.
    const free = Math.max(185, h - (w > 600 ? 560 : 450)), lift = h / 2 - (70 + free / 2);
    this.fit = narrow ? Math.max(0.94 / (w / h), (0.84 * h) / free) : Math.max(1, 1.45 / (w / h));
    // Shift the frame, not the object, so the perspective stays centred on it.
    this.camera.setViewOffset(w, h, narrow ? 0 : -w * 0.215, narrow ? lift : -h * 0.015, w, h);
    this.camera.updateProjectionMatrix();
    if (!this.running) this.draw(0);
  }
  setStage(n: number) { this.goal = n; if (this.still) { this.stage = n; this.draw(0); } }
  setPointer(x: number, y: number) { this.pointer.tx = x; this.pointer.ty = y; }

  start() { if (this.running || this.still) { if (this.still) this.draw(0); return; } this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  private tick = (now: number) => {
    if (!this.running) return;
    const dt = Math.min((now - this.last) / 1000, 0.05); this.last = now;
    this.draw(dt); this.raf = requestAnimationFrame(this.tick);
  };

  private draw(dt: number) {
    const t = (this.clock += dt), p = this.pointer;
    if (this.born < 0) this.born = t;
    this.stage = this.still ? this.goal : damp(this.stage, this.goal, 5.5, dt);
    p.x = damp(p.x, p.tx, 4, dt); p.y = damp(p.y, p.ty, 4, dt);
    const i = Math.min(Math.floor(this.stage), POSES.length - 2), f = plateau(this.stage - i);
    const a = POSES[i], b = POSES[i + 1];
    const near = (n: number) => 1 - Math.min(1, Math.abs(this.stage - n));

    this.layers.forEach((g, k) => {
      const drop = this.still ? 0 : (1 - easeOut((t - this.born - (3 - k) * 0.16) / 1.5)) * (5 + k * 0.4);
      const breathe = this.still ? 0 : Math.sin(t * 0.8 - k * 0.7) * 0.035;
      g.position.y = lerp(a.y[k], b.y[k], f) + drop + breathe;
    });
    const spin = Math.sin(Math.PI * f) * 0.35;
    this.rig.rotation.y = lerp(a.yaw, b.yaw, f) + spin + p.x * 0.22 + (this.still ? 0 : Math.sin(t * 0.3) * 0.05);
    this.floor.position.y = this.layers[3].position.y - 0.32;

    this.posts.forEach((set, s) => {
      const top = this.layers[s].position.y, low = this.layers[s + 1].position.y + H, len = Math.max(top - low, 0.01);
      set.forEach((m) => { m.scale.y = len; m.position.y = low + len / 2; });
    });
    const topY = this.layers[0].position.y, lowY = this.layers[3].position.y;
    this.packets.forEach((m, k) => {
      const c = this.posts[0][k].position, u = (t * 0.16 + k * 0.27) % 1;
      m.position.set(c.x, lerp(lowY, topY, k % 2 ? u : 1 - u), c.z);
    });

    const pop = near(1);
    this.bars.forEach((m, k) => { m.scale.y = m.userData.h * (1 + Math.sin(t * 1.3 + k * 0.9) * 0.16); });
    this.phone.position.y = 0.5 + pop * 0.42 + Math.sin(t * 0.9) * 0.05;
    this.phone.rotation.z = -0.16 - pop * 0.12;

    const M = new THREE.Matrix4(), col = new THREE.Color(), lo = new THREE.Color(0xffb199), hi = new THREE.Color(0xffffff), amp = 0.1 + near(2) * 0.2;
    for (let x = 0, n = 0; x < 15; x++) for (let z = 0; z < 11; z++, n++) {
      const px = (x - 7) * 0.272, pz = (z - 5) * 0.262;
      const v = (Math.sin(Math.hypot(px + 0.9, pz - 0.4) * 2.6 - t * 1.7) + Math.sin(px * 1.4 + pz * 1.9 + t * 0.9)) / 2;
      const s = 0.82 + (v + 1) * 0.2;
      M.makeScale(s, s, s).setPosition(px, H + 0.13 + (v + 1) * amp, pz);
      this.wave.setMatrixAt(n, M); this.wave.setColorAt(n, col.lerpColors(lo, hi, (v + 1) / 2));
    }
    this.wave.instanceMatrix.needsUpdate = true; if (this.wave.instanceColor) this.wave.instanceColor.needsUpdate = true;

    this.discs.forEach((m) => { const { base, k, i: n } = m.userData; m.position.y = base + n * near(3) * (0.13 + Math.sin(t * 1.1 + k * 1.3) * 0.07); });
    this.blades.forEach((g, k) => { g.position.z = near(4) * (k === 3 ? 0.62 : k === 1 ? 0.3 : 0) * (0.85 + Math.sin(t * 0.8 + k) * 0.15); });
    this.lamps.forEach((m, k) => { m.emissiveIntensity = this.still ? 1.6 : (0.5 + 1.8 * Math.pow(0.5 + 0.5 * Math.sin(t * (1.1 + (k % 5) * 0.3) + k * 1.7), 2)) * this.glow; });

    const narrow = this.size.w < 900;
    const dist = lerp(a.dist, b.dist, f) * this.fit * (narrow ? 1 + near(1) * 0.3 + near(2) * 0.16 : 1), pitch = lerp(a.pitch, b.pitch, f) + p.y * 0.08, target = lerp(a.target, b.target, f);
    this.camera.position.set(0, target + Math.sin(pitch) * dist, Math.cos(pitch) * dist);
    this.camera.lookAt(0, target, 0);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.stop();
    this.scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); } });
    this.scene.environment?.dispose(); this.renderer.dispose();
  }
}
