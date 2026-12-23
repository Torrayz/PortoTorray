import { DIM, Follower, Strain, clamp, smooth, visit } from './motion';
import { LightRenderer, type Quality, type Vec2 } from './renderer';
import { LAMP_REST, poseAt } from './scenes';

type Options = {
  /** Play the opening: one ray, then seven. */
  opening: boolean;
  /** Keep rendering on slow or software graphics; used for tests and for making the still images. */
  force?: boolean;
  /** Where the camera is now, while it travels; it arrives a little after the page. */
  onTravel: (progress: number) => void;
  onLive: () => void;
  onFail: (reason: string) => void;
};

const OPENING = 2.7; // seconds
const REST_FRAMES = 90; // a resting picture is averaged this many times, then drawing stops
const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 4;

/**
 * Decides when the light is drawn and how much of it. It draws only while something changes,
 * lets the picture settle, then stops, so a page at rest costs nothing.
 */
export class LightStage {
  private renderer?: LightRenderer;
  private raf = 0; private last = 0; private rest = 0; private visible = true; private closed = false;
  private readonly progress = new Follower(0, 9); private readonly lamp = new Follower(LAMP_REST, 4.2);
  private clock = 0; private opening: boolean;
  private readonly coarse = matchMedia('(pointer: coarse)').matches;
  private pixels = this.coarse ? 0.72e6 : 1.9e6; private grid = this.coarse ? 116 : 168;
  private watch = { frames: 0, time: 0, steps: 0 }; private readonly strain = new Strain();

  constructor(private readonly canvas: HTMLCanvasElement, private readonly options: Options) { this.opening = options.opening; }

  async start() {
    try {
      const renderer = await LightRenderer.create(this.canvas, this.options.force);
      if (this.closed) { renderer.dispose(); return; }
      this.renderer = renderer;
      this.canvas.addEventListener('webglcontextlost', this.lost);
      this.resize();
      this.progress.now = this.progress.to;
      this.options.onLive();
    } catch (error) {
      if (!this.closed) this.options.onFail(error instanceof Error ? error.message : 'WebGL gagal dimulai.');
    }
  }

  /** 0 is the word, 1 to 4 are the letters. */
  setProgress(value: number) { if (value !== this.progress.to) { this.progress.to = value; this.wake(); } }
  /** -1 is far left, 1 is far right. */
  setLamp(value: number) { this.lamp.to = clamp(value, -1, 1); this.wake(); }
  /** Where the text of every stop reaches furthest into the picture, so that the light can keep clear of it. */
  setCorners(value: (Vec2 | undefined)[]) { this.corners = value; this.wake(); }
  private corners: (Vec2 | undefined)[] = [];
  setVisible(value: boolean) { this.visible = value; if (value) this.wake(); }

  resize = () => {
    if (!this.renderer) return;
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(this.pixels / (w * h)));
    const quality: Quality = { grid: this.grid, bounces: this.coarse ? 7 : 8, scene: w / h < 0.86 ? [1024, 1024] : [2048, 512] };
    this.renderer.resize(Math.round(w * scale), Math.round(h * scale), quality);
    this.fresh = true; this.wake();
  };
  private fresh = true;

  private wake() { this.rest = 0; if (!this.raf && this.visible && this.renderer && !this.closed) { this.last = 0; this.raf = requestAnimationFrame(this.tick); } }

  private tick = (now: number) => {
    this.raf = 0;
    const { renderer, canvas } = this;
    if (!renderer || this.closed || !this.visible) return;
    const dt = this.last ? Math.min((now - this.last) / 1000, 0.1) : 1 / 60;
    if (this.last) { this.measure(now - this.last); if (!this.renderer) return; }
    this.last = now;

    const turned = this.lamp.step(dt), travelled = this.progress.step(dt);
    if (travelled) this.options.onTravel(this.progress.now);
    // What was drawn before fades within a fixed time, whatever the frame rate.
    const replaced = (seconds: number) => 1 - Math.exp(-dt / seconds);
    const pose = poseAt(this.progress.now, this.lamp.now, canvas.width / canvas.height, this.corners);
    if (this.opening) {
      this.clock += dt;
      const s = this.clock, away = 1 - clamp(this.progress.now * 2);
      const wide = easeOut((s - 0.55) / (OPENING - 0.7)), swing = 1 - easeOut((s - 0.1) / (OPENING - 0.1));
      pose.beam.half = pose.beam.half * (1 - away) + (0.1 + (pose.beam.half - 0.1) * wide) * away;
      pose.beam.angle += swing * 0.62 * away;
      pose.exposure *= smooth(0, 0.7, s);
      if (s > OPENING) this.opening = false;
    }
    const moving = turned || travelled || this.opening;
    this.rest = moving ? 0 : this.rest + 1;
    renderer.render(pose, { still: !moving, light: replaced(travelled ? 0.024 : 0.047), view: replaced(0.108), passes: this.fresh ? 5 : 1 });
    this.fresh = false;
    if (this.rest < REST_FRAMES) this.raf = requestAnimationFrame(this.tick);
  };

  /** Slow devices get a smaller picture with fewer rays; if that is not enough, the still images take over. */
  private measure(ms: number) {
    if (this.options.force) return;
    if (this.strain.exceeds(ms)) { this.tooSlow(); return; }
    if (ms > 400) return;
    const w = this.watch; w.frames++; w.time += ms;
    if (w.frames < 28) return;
    const mean = w.time / w.frames; w.frames = 0; w.time = 0;
    if (mean < 23) return;
    if (w.steps >= 3) { if (mean > 48) this.tooSlow(); return; }
    w.steps++; this.pixels *= mean > 40 ? 0.45 : 0.66; this.grid = Math.max(Math.round(this.grid * 0.8), 72); this.resize();
  }

  private tooSlow() { visit.note(DIM); this.stop(); this.options.onFail('Perangkat ini terlalu lambat untuk cahaya langsung.'); }
  private lost = (event: Event) => { event.preventDefault(); this.stop(); this.options.onFail('Sambungan ke kartu grafis terputus.'); };

  stop() {
    if (this.closed) return;
    this.closed = true; cancelAnimationFrame(this.raf); this.raf = 0;
    this.canvas.removeEventListener('webglcontextlost', this.lost);
    this.renderer?.dispose(); this.renderer = undefined;
  }
}
