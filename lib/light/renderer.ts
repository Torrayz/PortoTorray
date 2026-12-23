import { COVER, Program, freeTarget, makeTarget, openLight, type GL, type Target } from './gl';
import { BLEND, EMIT, RAYS_F, RAYS_V, SCENE, TRACE } from './transport';
import { GLASS, PRINT, SETTLE, TABLE } from './camera';

export type Vec2 = [number, number];
type Vec3 = [number, number, number];

export type Beam = {
  /** Point on the table the lamp is aimed at, and the direction the light travels (radians). */
  aim: Vec2; angle: number;
  half: number; spread: number;
  /** Spacing and width of the bright lines, and the share of even light between them. */
  lines: Vec3; power: number;
};

export type Pose = {
  target: Vec2; distance: number; pitch: number; yaw: number; fov: number; shift: Vec2;
  letters: Float32Array; height: number; beam: Beam;
  exposure: number;
  /** Aperture; fog start behind the target; fog density. */
  lens: Vec3;
  /** Direction to the lit side, where the shade ends, width of its edge, light kept inside the shade. */
  shade: [number, number, number, number, number];
};

export type Quality = { grid: number; bounces: number; scene: Vec2 };

type Camera = { eye: Vec3; axes: Float32Array; focal: number; toScreen: Float32Array; toTable: Float32Array; middle: Float32Array; r: Vec3; u: Vec3; f: Vec3; aspect: number };

const LAMP: Vec3 = [1, 0.97, 0.91];
const LAMP_DISTANCE = 34;
const GLASS_INDEX: Vec2 = [1.5, 0.07];
const PRINT_BASE: Vec3 = [0.017, 0.022, 0.026];

const lobe = (x: number, m: number, a: number, b: number) => Math.exp(-0.5 * ((x - m) / (x < m ? a : b)) ** 2);

/** Same curve as SPECTRUM in transport.ts; used to scale it so all wavelengths together look like the lamp. */
function whitePoint(target: Vec3) {
  const sum = [0, 0, 0], n = 256;
  for (let i = 0; i < n; i++) {
    const l = 680 + (415 - 680) * ((i + 0.5) / n);
    const x = 1.056 * lobe(l, 599.8, 37.9, 31) + 0.362 * lobe(l, 442, 16, 26.7) - 0.065 * lobe(l, 501.1, 20.4, 26.2);
    const y = 0.821 * lobe(l, 568.8, 46.9, 40.5) + 0.286 * lobe(l, 530.9, 16.3, 31.1);
    const z = 1.217 * lobe(l, 437, 11.8, 36) + 0.681 * lobe(l, 459, 26, 13.8);
    const c = [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z];
    const low = 0.55 * Math.min(...c, 0);
    c.forEach((v, k) => { sum[k] += (v - low) / n; });
  }
  return sum.map((v, k) => target[k] / v) as Vec3;
}

function invert(m: Float32Array) {
  const [a, b, c, d, e, f, g, h, i] = m;
  const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C;
  return new Float32Array([A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map((v) => v / det));
}

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Pitch 0 looks straight down; a positive pitch tilts the far side of the table up. */
function camera(pose: Pose, aspect: number): Camera {
  const { pitch, yaw, distance, target, shift } = pose;
  const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
  const f: Vec3 = [sp * sy, sp * cy, -cp], r: Vec3 = [cy, -sy, 0];
  const u: Vec3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const eye: Vec3 = [target[0] - f[0] * distance, target[1] - f[1] * distance, -f[2] * distance];
  const focal = 1 / Math.tan(pose.fov / 2);
  const column = (x: number, y: number, z: number) => [(focal * x - shift[0] * z) / aspect, focal * y - shift[1] * z, z];
  // From a point on a level plane at height z to the screen.
  const plane = (z: number) => new Float32Array([...column(r[0], u[0], f[0]), ...column(r[1], u[1], f[1]), ...column(r[2] * z - dot(r, eye), u[2] * z - dot(u, eye), f[2] * z - dot(f, eye))]);
  const toScreen = plane(0);
  return { eye, axes: new Float32Array([...r, ...u, ...f]), focal, toScreen, toTable: invert(toScreen), middle: plane(pose.height / 2), r, u, f, aspect };
}

function project(c: Camera, shift: Vec2, p: Vec3): Vec3 {
  const v: Vec3 = [p[0] - c.eye[0], p[1] - c.eye[1], p[2] - c.eye[2]], w = dot(v, c.f);
  return [(c.focal * dot(v, c.r) / w - shift[0]) / c.aspect, c.focal * dot(v, c.u) / w - shift[1], w];
}

export class LightRenderer {
  readonly gl: GL;
  private readonly programs: Record<'scene' | 'emit' | 'trace' | 'rays' | 'blend' | 'table' | 'glass' | 'settle' | 'print', Program>;
  private readonly white = whitePoint(LAMP);
  private scene?: Target; private batch?: Target; private view?: Target;
  private light: Target[] = []; private rays: Target[] = []; private still: Target[] = [];
  private oldScreen?: Float32Array; private oldMiddle?: Float32Array; private oldBeam?: Beam; private bakedFor = ''; private frameNo = 0; private lightFrames = 0; private viewFrames = 0;

  private constructor(readonly canvas: HTMLCanvasElement, gl: GL) {
    this.gl = gl;
    const make = (fragment: string, vertex = COVER) => new Program(gl, vertex, fragment);
    this.programs = {
      scene: make(SCENE), emit: make(EMIT), trace: make(TRACE), rays: make(RAYS_F, RAYS_V), blend: make(BLEND),
      table: make(TABLE), glass: make(GLASS), settle: make(SETTLE), print: make(PRINT),
    };
  }

  /** Resolves once the shaders are compiled. Rejects when the device cannot run this at all. */
  static async create(canvas: HTMLCanvasElement, force?: boolean, options?: WebGLContextAttributes) {
    const gl = openLight(canvas, force, options), parallel = gl.getExtension('KHR_parallel_shader_compile');
    const renderer = new LightRenderer(canvas, gl);
    gl.bindVertexArray(gl.createVertexArray());
    const all = Object.values(renderer.programs);
    while (!all.every((p) => p.ready(parallel))) await new Promise((next) => setTimeout(next, 30));
    all.forEach((p) => p.verify());
    return renderer;
  }

  resize(w: number, h: number, quality: Quality) {
    const { gl, canvas } = this;
    canvas.width = w; canvas.height = h;
    this.release();
    this.scene = makeTarget(gl, quality.scene[0], quality.scene[1]);
    this.batch = makeTarget(gl, w, h);
    this.view = makeTarget(gl, w, h);
    this.light = [0, 1].map(() => makeTarget(gl, w, h, { levels: 8 }));
    this.still = [0, 1].map(() => makeTarget(gl, w, h));
    this.rays = [0, 1].map(() => makeTarget(gl, quality.grid, quality.grid, { kind: 'float', linear: false, count: 2 }));
    this.quality = quality; this.oldScreen = this.oldMiddle = undefined; this.bakedFor = ''; this.lightFrames = 0; this.viewFrames = 0;
  }
  private quality: Quality = { grid: 128, bounces: 8, scene: [2048, 448] };

  private cover(target: Target | null, w = this.canvas.width, h = this.canvas.height) {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.fbo ?? null); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** The part of the table that holds letters in or near the picture. */
  private box(pose: Pose, c: Camera) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < 7; i++) {
      const [x, y, s] = pose.letters.subarray(i * 4, i * 4 + 3);
      if (s < 0.01) continue;
      const near = project(c, pose.shift, [x, y, 0]);
      if (near[2] <= 0 || Math.abs(near[0]) > 1.35) continue;
      x0 = Math.min(x0, x - 0.72 * s); x1 = Math.max(x1, x + 0.72 * s); y0 = Math.min(y0, y - 0.72 * s); y1 = Math.max(y1, y + 0.72 * s);
    }
    return x1 > x0 ? [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2] as [number, number, number, number] : null;
  }

  private window(pose: Pose, c: Camera, box: [number, number, number, number]) {
    let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const z of [0, pose.height]) {
      const [x, y, w] = project(c, pose.shift, [box[0] + sx * box[2], box[1] + sy * box[3], z]);
      if (w <= 0) return [0, 0, this.canvas.width, this.canvas.height] as const;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const { width, height } = this.canvas, px = (v: number, n: number) => Math.round(Math.min(Math.max(v * 0.5 + 0.5, 0), 1) * n);
    const left = px(x0, width), low = px(y0, height);
    return [left, low, Math.max(px(x1, width) - left, 0), Math.max(px(y1, height) - low, 0)] as const;
  }

  /** How far the light moved since the last frame, measured in widths of one beam. */
  private moved({ aim, angle, half, lines }: Beam) {
    const old = this.oldBeam; if (!old) return 0;
    const across = Math.abs((aim[0] - old.aim[0]) * Math.sin(angle) - (aim[1] - old.aim[1]) * Math.cos(angle));
    return (across + 1.5 * Math.abs(angle - old.angle) + half * Math.abs(1 - old.lines[0] / lines[0])) / lines[1];
  }

  /**
   * Draws one frame. `still` averages with what is already there, so a resting picture becomes clean;
   * otherwise `light` and `view` (0-1) are the shares of the old light and of the old picture that this frame replaces.
   * Light that has moved on is replaced at once: left in place it would stand beside the new light like a ghost.
   */
  render(pose: Pose, { still = false, light = 0.3, view = 0.15, passes = 1 } = {}) {
    if (!this.scene || !this.batch || !this.view || this.gl.isContextLost()) return;
    const { gl, programs: p, quality: q } = this, { width: w, height: h } = this.canvas;
    const c = camera(pose, w / h), box = this.box(pose, c), size = box ?? [0, 1e4, 0.01, 0.01] as [number, number, number, number];
    gl.disable(gl.BLEND);

    const key = `${size.map((v) => v.toFixed(4))}|${Array.from(pose.letters, (v) => v.toFixed(4))}`;
    if (key !== this.bakedFor) {
      p.scene.use().f('uBox', ...size).vec4s('uLetter', pose.letters); this.cover(this.scene, q.scene[0], q.scene[1]); this.bakedFor = key;
    }

    const { beam } = pose, dx = Math.cos(beam.angle), dy = Math.sin(beam.angle), fresh = Math.min(Math.max(light, this.moved(beam) * 1.6), 1);
    this.oldBeam = { ...beam };
    for (let pass = 0; pass < passes; pass++) {
      p.emit.use().f('uBeam', beam.aim[0] - dx * LAMP_DISTANCE, beam.aim[1] - dy * LAMP_DISTANCE, dx, dy).f('uShape', beam.half, beam.spread).f('uLines', ...beam.lines).f('uGrid', q.grid).f('uFrame', this.frameNo % 4096);
      this.cover(this.rays[0], q.grid, q.grid);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.batch.fbo); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      const flux = (2 * beam.half * beam.power) / (q.grid * q.grid);
      for (let i = 0; i < q.bounces; i++) {
        const [from, to] = this.rays;
        p.trace.use().tex('uA', 0, from.tex[0]).tex('uB', 1, from.tex[1]).tex('uScene', 2, this.scene.tex[0]).f('uBox', ...size).f('uGlass', ...GLASS_INDEX).f('uFrame', this.frameNo % 4096).f('uBounce', i);
        this.cover(to, q.grid, q.grid);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.batch.fbo); gl.viewport(0, 0, w, h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        p.rays.use().tex('uA0', 0, from.tex[0]).tex('uB0', 1, from.tex[1]).tex('uA1', 2, to.tex[0]).mat3('uToScreen', c.toScreen).mat3('uToTable', c.toTable)
          .f('uSize', w, h).f('uGrid', q.grid).f('uFlux', flux).f('uFrame', this.frameNo % 4096).f('uWhite', ...this.white).f('uLamp', ...LAMP);
        gl.drawArrays(gl.LINES, 0, q.grid * q.grid * 2); gl.disable(gl.BLEND);
        this.rays.reverse();
      }
      // Growing by a third makes old light fade with the third power of time: no ghosts of the picture before.
      this.lightFrames = this.lightFrames < 1 ? 1 : still ? this.lightFrames + 1 / 3 : Math.min(this.lightFrames + 1, 1 / fresh);
      p.blend.use().tex('uPrev', 0, this.light[0].tex[0]).tex('uNow', 1, this.batch.tex[0]).mat3('uToTable', c.toTable).mat3('uOldScreen', this.oldScreen ?? c.toScreen).f('uMix', 1 / this.lightFrames);
      this.cover(this.light[1]); this.light.reverse(); this.oldScreen = c.toScreen; this.frameNo++;
    }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.light[0].tex[0]); gl.generateMipmap(gl.TEXTURE_2D);

    // Every frame looks at slightly other points, so averaging frames also smooths the edges.
    const jitter: Vec2 = [((this.frameNo * 0.7548776662) % 1) - 0.5, ((this.frameNo * 0.569840291) % 1) - 0.5];
    const common = (program: Program) => program.use().tex('uScene', 0, this.scene!.tex[0]).tex('uLight', 1, this.light[0].tex[0]).f('uBox', ...size).mat3('uToScreen', c.toScreen).mat3('uToTable', c.toTable)
      .f('uRes', w, h).f('uJitter', ...jitter).f('uEye', ...c.eye).f('uHeight', pose.height).f('uSeed', this.frameNo % 61).f('uFloor', 0.2, 0.2, 0.2).f('uAmbient', 0.0011, 0.0016, 0.0019)
      .f('uLens', pose.distance, pose.lens[0], pose.distance + pose.lens[1], pose.lens[2]);
    common(p.table); this.cover(this.view);
    if (box) {
      const area = this.window(pose, c, box);
      gl.enable(gl.SCISSOR_TEST); gl.scissor(...area);
      common(p.glass).mat3('uCam', c.axes).f('uShift', ...pose.shift).f('uFocal', c.focal).f('uTint', 0.36, 0.13, 0.2).f('uGlass', ...GLASS_INDEX).f('uSheen', 0.5); this.cover(this.view);
      gl.disable(gl.SCISSOR_TEST);
    }
    this.viewFrames = this.viewFrames < 1 ? 1 : still ? this.viewFrames + 1 / 3 : Math.min(this.viewFrames + 1, 1 / Math.max(view, fresh * fresh));
    p.settle.use().tex('uPrev', 0, this.still[0].tex[0]).tex('uNow', 1, this.view.tex[0]).f('uMix', 1 / this.viewFrames).f('uMoving', still ? 0 : 1)
      .mat3('uToPlane', invert(c.middle)).mat3('uOldPlane', this.oldMiddle ?? c.middle);
    this.cover(this.still[1]); this.still.reverse(); this.oldMiddle = c.middle;
    p.print.use().tex('uFrame', 0, this.still[0].tex[0]).f('uExposure', pose.exposure).f('uSeed', this.frameNo % 61).f('uRes', w, h).f('uBase', ...PRINT_BASE)
      .f('uShade', pose.shade[0], pose.shade[1], pose.shade[2], pose.shade[3]).f('uKeep', pose.shade[4]);
    this.cover(null);
  }

  private release() {
    [this.scene, this.batch, this.view, ...this.light, ...this.rays, ...this.still].forEach((t) => freeTarget(this.gl, t));
  }

  dispose() {
    this.release();
    Object.values(this.programs).forEach((p) => p.free());
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
