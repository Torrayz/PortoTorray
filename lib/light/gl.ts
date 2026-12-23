import { DIM, isForced, isSoftware, visit } from './motion';

/** Small WebGL2 helpers: only what the light renderer needs. */
export type GL = WebGL2RenderingContext;

/** Opens a canvas for drawing light. Fails before anything is compiled when the device has no graphics card for it. */
export function openLight(canvas: HTMLCanvasElement, force = isForced(), options: WebGLContextAttributes = {}): GL {
  if (!force && visit.has(DIM)) throw new Error('Perangkat ini memakai gambar diam.');
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', ...options });
  if (!gl?.getExtension('EXT_color_buffer_float')) throw new Error('WebGL2 dengan tekstur float tidak tersedia.');
  if (!force && isSoftware(gl)) { gl.getExtension('WEBGL_lose_context')?.loseContext(); throw new Error('Tidak ada akselerasi grafis.'); }
  return gl;
}

/** One triangle that covers the whole target. */
export const COVER = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`;

/** Compiling happens off the main thread where the browser allows it, so `ready` must be polled before first use. */
export class Program {
  private readonly handle: WebGLProgram;
  private readonly at = new Map<string, WebGLUniformLocation | null>();

  constructor(private readonly gl: GL, vertex: string, fragment: string) {
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    this.handle = program;
  }

  ready(parallel: KHR_parallel_shader_compile | null) {
    return !parallel || Boolean(this.gl.getProgramParameter(this.handle, parallel.COMPLETION_STATUS_KHR));
  }

  verify() {
    const { gl, handle } = this;
    if (gl.getProgramParameter(handle, gl.LINK_STATUS) || gl.isContextLost()) return;
    const logs = (gl.getAttachedShaders(handle) ?? []).map((shader) => gl.getShaderInfoLog(shader)).join('\n');
    throw new Error(`Shader gagal dibuat: ${gl.getProgramInfoLog(handle)}\n${logs}`);
  }

  use() { this.gl.useProgram(this.handle); return this; }

  private locate(name: string) {
    if (!this.at.has(name)) this.at.set(name, this.gl.getUniformLocation(this.handle, name));
    return this.at.get(name)!;
  }

  f(name: string, ...v: number[]) {
    const { gl } = this, at = this.locate(name);
    if (v.length === 1) gl.uniform1f(at, v[0]);
    else if (v.length === 2) gl.uniform2f(at, v[0], v[1]);
    else if (v.length === 3) gl.uniform3f(at, v[0], v[1], v[2]);
    else gl.uniform4f(at, v[0], v[1], v[2], v[3]);
    return this;
  }

  ivec2(name: string, x: number, y: number) { this.gl.uniform2i(this.locate(name), x, y); return this; }

  vec4s(name: string, v: Float32Array) { this.gl.uniform4fv(this.locate(name), v); return this; }

  mat3(name: string, m: ArrayLike<number>) { this.gl.uniformMatrix3fv(this.locate(name), false, m as Float32Array); return this; }

  tex(name: string, unit: number, texture: WebGLTexture) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(this.locate(name), unit);
    return this;
  }

  free() { this.gl.deleteProgram(this.handle); }
}

export type Target = { fbo: WebGLFramebuffer; tex: WebGLTexture[]; w: number; h: number };

type TargetOptions = { kind?: 'half' | 'float'; linear?: boolean; count?: number; levels?: number };

export function makeTarget(gl: GL, w: number, h: number, { kind = 'half', linear = true, count = 1, levels = 1 }: TargetOptions = {}): Target {
  const tex = Array.from({ length: count }, () => {
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, levels, kind === 'half' ? gl.RGBA16F : gl.RGBA32F, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : linear ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, linear ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  });
  const fbo = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  tex.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
  gl.drawBuffers(tex.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Perangkat ini tidak bisa menyimpan cahaya dalam tekstur float.');
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { fbo, tex, w, h };
}

export function freeTarget(gl: GL, target?: Target) {
  if (!target) return;
  target.tex.forEach((t) => gl.deleteTexture(t));
  gl.deleteFramebuffer(target.fbo);
}
