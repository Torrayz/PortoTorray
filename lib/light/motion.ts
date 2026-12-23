export const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Follows a value without overshooting, at a pace that does not depend on the frame rate. */
export class Follower {
  to: number;
  constructor(public now: number, private readonly pace: number) { this.to = now; }

  /** Returns whether the value moved. */
  step(dt: number) {
    const gap = this.to - this.now;
    if (Math.abs(gap) < 2e-4) { const moved = gap !== 0; this.now = this.to; return moved; }
    this.now += gap * (1 - Math.exp(-dt * this.pace));
    return true;
  }
}

/** `?cahaya=paksa` keeps the light on without a graphics card; used for tests and for making the still images. */
export const isForced = () => new URLSearchParams(location.search).get('cahaya') === 'paksa';

export function isSoftware(gl: WebGL2RenderingContext) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return info ? /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) : false;
}
