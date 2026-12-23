import { COVER, HEAD, Program, freeTarget, makeTarget, type GL, type Target } from './gl';

/**
 * The room where the projects stand. Light comes through a wall of bright panes, passes through hazy air
 * and lands on a dark polished floor. Everything is worked out from one picture of the wall:
 * a point in the room is lit by the spot on the wall it sees when it looks back along the light.
 */
const ROOM = `${HEAD}
out vec4 o;
uniform sampler2D uWall; uniform vec2 uSpan, uStrip, uSize, uCentre, uLight; uniform vec3 uEye, uFocus; uniform mat3 uLook; uniform float uFocal, uTurn;

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
/** The wall, softened by \`soft\` units: the sun is not a point, so light spreads on its way. */
vec3 wall(vec2 p, float soft) {
  float lod = log2(max(soft * uStrip.x / uSpan.x, 1.0)); vec2 uv = p / uSpan, r = 0.75 * exp2(lod) / uStrip;
  vec3 c = textureLod(uWall, uv + r * vec2(0.92, 0.38), lod).rgb + textureLod(uWall, uv + r * vec2(-0.38, 0.92), lod).rgb
    + textureLod(uWall, uv + r * vec2(-0.92, -0.38), lod).rgb + textureLod(uWall, uv + r * vec2(0.38, -0.92), lod).rgb;
  float chosen = smoothstep(uFocus.x - 0.2, uFocus.x, p.x) * smoothstep(uFocus.y + 0.2, uFocus.y, p.x);
  return c * 0.25 * mix(1.0, mix(0.3, 1.35, chosen), uFocus.z);
}
/** Light that has bounced around the room: only a broad hint of the colour nearby. */
vec3 around(vec2 p) { vec3 c = vec3(0.0); for (int i = -2; i <= 2; i++) c += wall(vec2(p.x + float(i) * 0.55, 0.5), 0.8); return c * 0.2 * exp(-p.y * 0.9); }
void main() {
  vec3 d = normalize(uLook * vec3((gl_FragCoord.xy - uCentre * uSize) / uFocal, -1.0)), c = vec3(0.0);
  float down = d.y < 0.0 ? -uEye.y / d.y : 1e4, front = d.z < 0.0 ? -uEye.z / d.z : 1e4, t = min(down, front);
  if (t < 80.0) {
    vec3 p = uEye + d * t;
    if (down < front) {
      // Polished concrete: broad stains, fine pores, and a skin that mirrors the panes at a low angle.
      float stain = noise(p.xz * 1.7) * 0.5 + noise(p.xz * 5.3 + 7.0) * 0.3 + noise(p.xz * 17.0) * 0.2, pore = noise(p.xz * 70.0) * 0.6 + noise(p.xz * 160.0) * 0.4;
      vec3 lit = wall(vec2(p.x - uLight.x * p.z, uLight.y * p.z), 0.014 + p.z * 0.062) * exp(-p.z * 0.24);
      float back = p.z / max(-d.z, 0.02), skin = 0.05 + 0.95 * pow(clamp(1.0 + d.y, 0.0, 1.0), 4.0);
      vec3 mirror = wall(vec2(p.x + d.x * back, -d.y * back), 0.03 + back * (0.1 + 0.1 * stain)) * step(0.0, -d.z);
      c = (lit + around(vec2(p.x, p.z)) * 0.05) * (0.3 + 0.4 * stain) * (0.72 + 0.5 * pore) + mirror * skin * (0.55 + 0.7 * stain);
    } else c = around(p.xy) * 0.017;
  }
  // Haze: add up the light in the air between the eye and whatever is behind it.
  float reach = min(t, 8.0), gap = reach / 30.0, start = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uTurn * 5.588238, vec2(0.06711056, 0.00583715)))); vec3 air = vec3(0.0);
  for (int i = 0; i < 30; i++) {
    vec3 q = uEye + d * (float(i) + start) * gap; if (q.z < 0.0) break;
    vec2 from = vec2(q.x - uLight.x * q.z, q.y + uLight.y * q.z);
    if (from.y < uSpan.y) air += wall(from, 0.05 + q.z * 0.07) * exp(-q.z * 0.55);
  }
  o = vec4(c + air * gap * 0.13, 1.0);
}`;

const SHOW = `${HEAD}
in vec2 uv; out vec4 o; uniform sampler2D uLight; uniform vec2 uTexel; uniform float uGain;
void main() {
  vec3 c = texture(uLight, uv).rgb * 0.4 + (texture(uLight, uv + uTexel * vec2(1.2, 0.5)).rgb + texture(uLight, uv + uTexel * vec2(-0.5, 1.2)).rgb
    + texture(uLight, uv + uTexel * vec2(-1.2, -0.5)).rgb + texture(uLight, uv + uTexel * vec2(0.5, -1.2)).rgb) * 0.15;
  c *= uGain; c = 1.0 - exp(-c * 1.25);
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  vec3 base = vec3(0.0157, 0.0235, 0.0275);
  o = vec4(base + (1.0 - base) * pow(c, vec3(1.0 / 2.2)) + n * 1.6 / 255.0, 1.0);
}`;

const HOLD = `${HEAD}
in vec2 uv; out vec4 o; uniform sampler2D uLight; uniform float uShare;
void main() { o = vec4(texture(uLight, uv).rgb, uShare); }`;

export type View = {
  eye: [number, number, number]; yaw: number; pitch: number;
  /** Distance from the eye to the picture, in heights of the picture. */
  focal: number;
  /** Where the point straight ahead lands on the picture, from its lower left corner. Raising it shows more floor without tilting the panes. */
  centre: [number, number];
  /** Sideways and downward travel of the light for every unit it comes forward. */
  light: [number, number];
  /** Left and right end of the pane in focus, and how much the others dim. */
  focus: [number, number, number];
};

export class Room {
  private readonly room: Program; private readonly show: Program; private readonly hold: Program;
  private raw?: Target; private sum?: Target; private strip?: WebGLTexture;
  private span: [number, number] = [1, 1]; private stripSize: [number, number] = [1, 1]; private turn = 0;

  private constructor(readonly gl: GL, private readonly canvas: HTMLCanvasElement) {
    this.room = new Program(gl, COVER, ROOM); this.show = new Program(gl, COVER, SHOW); this.hold = new Program(gl, COVER, HOLD);
  }

  static async create(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl?.getExtension('EXT_color_buffer_float')) throw new Error('WebGL2 dengan tekstur float tidak tersedia.');
    const parallel = gl.getExtension('KHR_parallel_shader_compile'), made = new Room(gl, canvas), all = [made.room, made.show, made.hold];
    gl.bindVertexArray(gl.createVertexArray());
    while (!all.every((p) => p.ready(parallel))) await new Promise((next) => setTimeout(next, 30));
    all.forEach((p) => p.verify());
    return made;
  }

  /** The widest picture of the wall this device can hold. */
  get widest() { return Math.min(this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE) as number, 4096); }

  /** `picture` shows the whole wall from the left, with the floor at its lower edge; `span` is its size in units. */
  setWall(picture: HTMLCanvasElement, span: [number, number]) {
    const { gl } = this;
    this.strip ??= gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.strip);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    this.span = span; this.stripSize = [picture.width, picture.height];
  }

  resize(w: number, h: number, share: number) {
    const { gl, canvas } = this, rw = Math.max(Math.round(w * share), 1), rh = Math.max(Math.round(h * share), 1);
    canvas.width = w; canvas.height = h;
    freeTarget(gl, this.raw); freeTarget(gl, this.sum);
    this.raw = makeTarget(gl, rw, rh); this.sum = makeTarget(gl, rw, rh); this.turn = 0;
  }

  /** `rest` counts the frames since anything moved; a resting picture is averaged so its grain disappears. */
  render(view: View, rest: number) {
    const { gl, canvas, raw, sum, strip } = this;
    if (!raw || !sum || !strip || gl.isContextLost()) return;
    const { eye, yaw, pitch, light, focus } = view, [sy, cy, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
    // Columns: right, up, back. `pitch` is positive when the camera looks down.
    const look = [cy, 0, sy, sy * sp, cp, -cy * sp, -sy * cp, sp, cy * cp];
    gl.disable(gl.BLEND);
    this.room.use().tex('uWall', 0, strip).f('uSpan', ...this.span).f('uStrip', ...this.stripSize).f('uSize', raw.w, raw.h).f('uCentre', ...view.centre).f('uFocal', view.focal * raw.h)
      .f('uEye', ...eye).mat3('uLook', new Float32Array(look)).f('uLight', ...light).f('uFocus', ...focus).f('uTurn', this.turn++ % 64);
    gl.bindFramebuffer(gl.FRAMEBUFFER, raw.fbo); gl.viewport(0, 0, raw.w, raw.h); gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ZERO);
    this.hold.use().tex('uLight', 0, raw.tex[0]).f('uShare', rest > 0 ? 1 / (rest + 1) : 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sum.fbo); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);

    this.show.use().tex('uLight', 0, sum.tex[0]).f('uTexel', 1 / sum.w, 1 / sum.h).f('uGain', 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
