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

/**
 * Tells when a device cannot keep up with the light. One gap of more than 0.4 s is a pause, for example another tab;
 * three in a row mean that every frame takes that long.
 */
export class Strain {
  private slow = 0; private stuck = 0;
  /** `limit` is a frame time in milliseconds, `most` the share of frames that may be slower. */
  constructor(private readonly limit = Infinity, private readonly most = 1, private readonly weight = 0.06) {}

  exceeds(gap: number) {
    if (gap > 400) return ++this.stuck > 2;
    this.stuck = 0; this.slow += (Number(gap > this.limit) - this.slow) * this.weight;
    return this.slow > this.most;
  }
}

/** Notes for the length of a visit. Where storage is switched off, nothing is remembered. */
export const visit = {
  has: (key: string) => { try { return sessionStorage.getItem(key) === '1'; } catch { return false; } },
  note: (key: string) => { try { sessionStorage.setItem(key, '1'); } catch { /* nothing to do */ } },
};
/** The opening has been seen. */
export const SEEN = 'berkas-terang';
/** This device could not keep up once, so it gets the still pictures from now on. */
export const DIM = 'berkas-redup';

/** `?cahaya=paksa` keeps the light on without a graphics card; used for tests and for making the still images. */
export const isForced = () => new URLSearchParams(location.search).get('cahaya') === 'paksa';

export function isSoftware(gl: WebGL2RenderingContext) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return info ? /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) : false;
}
