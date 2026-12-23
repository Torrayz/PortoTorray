import { COVER, HEAD, Program, freeTarget, makeTarget, type GL, type Target } from './gl';

/**
 * A portrait made of light on the floor of a pool. The photo is cut into small packets of light;
 * waves send each packet somewhere else, and when the water calms down every packet lands on its own place again.
 * At full calm the result is the untouched photograph.
 */
const WAVES = `${HEAD}
out vec4 o; uniform vec2 uCells; uniform float uTime; uniform vec4 uDrop[4]; uniform float uCalm;
void main() {
  vec2 c = floor(gl_FragCoord.xy), p = c / uCells, w = vec2(p.x * uCells.x / uCells.y, p.y), q = w * 1.15, g = vec2(0.0);
  float a = 1.0; mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    float n = float(i), f = 33.0 * pow(1.5, n), s = n * 2.4 + 0.3; vec2 k = vec2(cos(s), sin(s)), l = vec2(-k.y, k.x);
    float ph = dot(q, k) * f + uTime * (0.35 + 0.16 * n) + 1.9 * sin(dot(q, l) * f * 0.71 + n * 1.3 + uTime * 0.21);
    g += (k * cos(ph) + l * sin(ph * 0.83 + 1.1) * 0.6) * a; a *= 0.7; q = turn * q + 0.37;
  }
  // The water calms down from the face outwards, and quickly: a face half way there would look wrong.
  float far = length((p - vec2(0.5, 0.2)) * vec2(uCells.x / uCells.y, 1.0)), still = clamp(uCalm * 2.6 - far * 1.85, 0.0, 1.0);
  vec2 d = g * pow(1.0 - still, 4.0) * 0.055;
  // Touching the water: rings that spread from the pointer and die out.
  for (int i = 0; i < 4; i++) {
    vec2 r = w - vec2(uDrop[i].x * uCells.x / uCells.y, uDrop[i].y); float len = length(r) + 1e-4, front = uDrop[i].z * 0.34;
    d += r / len * sin((len - front) * 62.0) * exp(-abs(len - front) * 15.0) * exp(-uDrop[i].z * 1.7) * uDrop[i].w * 0.0095;
  }
  o = vec4(d.x * uCells.y / uCells.x, d.y, 0.0, 1.0);
}`;

const LAND_V = `${HEAD}
uniform sampler2D uWaves; uniform ivec2 uCells; uniform vec4 uRect; uniform float uBend;
flat out float gather; out vec2 at;
vec2 land(ivec2 c) { return vec2(c) / vec2(uCells) + texelFetch(uWaves, c, 0).xy * uBend; }
void main() {
  int cell = gl_VertexID / 6, v = gl_VertexID % 6; ivec2 c = ivec2(cell % uCells.x, cell / uCells.x);
  ivec2 k = v == 0 ? ivec2(0) : v == 1 || v == 3 ? ivec2(1, 0) : v == 2 || v == 5 ? ivec2(0, 1) : ivec2(1);
  vec2 a = land(c + ivec2(1)) - land(c), b = land(c + ivec2(1, 0)) - land(c + ivec2(0, 1));
  // The same light on a smaller patch is brighter: this is what draws the bright lines.
  gather = 1.0 / max(0.5 * abs(a.x * b.y - a.y * b.x) * float(uCells.x * uCells.y), 0.06);
  at = vec2(c + k) / vec2(uCells); vec2 p = land(c + k);
  gl_Position = vec4(uRect.xy + vec2(p.x, 1.0 - p.y) * uRect.zw, 0.0, 1.0);
}`;

const LAND_F = `${HEAD}
uniform sampler2D uPhoto; uniform vec3 uColor; flat in float gather; in vec2 at; out vec4 o;
void main() { vec4 t = texture(uPhoto, at); o = vec4(uColor * pow(t.rgb, vec3(2.2)) * t.a * gather, 1.0); }`;

const SHOW = `${HEAD}
in vec2 uv; out vec4 o; uniform sampler2D uLight; uniform float uGain; uniform vec3 uBase;
void main() { vec3 c = texture(uLight, uv).rgb * uGain; c = mix(c, 1.0 - exp(-c), smoothstep(0.55, 1.6, max(c.r, max(c.g, c.b)))); o = vec4(uBase + (1.0 - uBase) * pow(c, vec3(1.0 / 2.2)), 1.0); }`;

/** Red bends least, violet most; together they add up to white. */
const COLOURS = [[1, 0.02, 0], [0.55, 0.4, 0], [0.06, 0.66, 0.08], [0, 0.34, 0.5], [0.14, 0, 0.86]];
const SUM = [0, 1, 2].map((k) => COLOURS.reduce((total, c) => total + c[k], 0));

export type Drop = { x: number; y: number; age: number; force: number };
export type Rect = { x: number; y: number; w: number; h: number };

export class Caustic {
  private readonly waves: Program; private readonly land: Program; private readonly show: Program;
  private field?: Target; private light?: Target; private photo!: WebGLTexture;
  private readonly cells: [number, number];

  private constructor(private readonly gl: GL, private readonly canvas: HTMLCanvasElement, coarse: boolean) {
    this.cells = coarse ? [120, 180] : [176, 264];
    this.waves = new Program(gl, COVER, WAVES); this.land = new Program(gl, LAND_V, LAND_F); this.show = new Program(gl, COVER, SHOW);
  }

  static async create(canvas: HTMLCanvasElement, image: HTMLImageElement, coarse: boolean) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl?.getExtension('EXT_color_buffer_float')) throw new Error('WebGL2 dengan tekstur float tidak tersedia.');
    const parallel = gl.getExtension('KHR_parallel_shader_compile'), caustic = new Caustic(gl, canvas, coarse);
    gl.bindVertexArray(gl.createVertexArray());
    await image.decode();
    caustic.photo = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, caustic.photo);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    const all = [caustic.waves, caustic.land, caustic.show];
    while (!all.every((p) => p.ready(parallel))) await new Promise((next) => setTimeout(next, 30));
    all.forEach((p) => p.verify());
    caustic.field = makeTarget(gl, caustic.cells[0] + 1, caustic.cells[1] + 1, { kind: 'float', linear: false });
    return caustic;
  }

  resize(w: number, h: number) {
    this.canvas.width = w; this.canvas.height = h;
    freeTarget(this.gl, this.light); this.light = makeTarget(this.gl, w, h);
  }

  /** `rect` is where the photo sits on the canvas, in fractions from the top left. */
  draw(calm: number, time: number, rect: Rect, drops: Drop[], base: [number, number, number]) {
    const { gl, cells } = this, { width: w, height: h } = this.canvas;
    if (!this.light || !this.field || gl.isContextLost()) return;
    const ring = new Float32Array(16); drops.slice(-4).forEach((d, i) => ring.set([d.x, d.y, d.age, d.force], i * 4));
    gl.disable(gl.BLEND);
    this.waves.use().f('uCells', cells[0], cells[1]).f('uTime', time).f('uCalm', calm).vec4s('uDrop', ring);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.field.fbo); gl.viewport(0, 0, cells[0] + 1, cells[1] + 1); gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.light.fbo); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const land = this.land.use().tex('uWaves', 0, this.field.tex[0]).tex('uPhoto', 1, this.photo).ivec2('uCells', cells[0], cells[1])
      .f('uRect', rect.x * 2 - 1, 1 - (rect.y + rect.h) * 2, rect.w * 2, rect.h * 2);
    COLOURS.forEach((c, i) => {
      land.f('uBend', 1 + (i - 2) * 0.055).f('uColor', c[0] / SUM[0], c[1] / SUM[1], c[2] / SUM[2]);
      gl.drawArrays(gl.TRIANGLES, 0, cells[0] * cells[1] * 6);
    });
    gl.disable(gl.BLEND);
    this.show.use().tex('uLight', 0, this.light.tex[0]).f('uGain', 1 + (1 - calm) * 0.9).f('uBase', ...base);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
