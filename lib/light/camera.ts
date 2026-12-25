import { HEAD } from './gl';

const VIEW = `
in vec2 uv; out vec4 o;
uniform sampler2D uScene, uLight; uniform vec4 uBox; uniform mat3 uToScreen, uToTable; uniform vec2 uRes, uJitter; uniform vec3 uEye;
uniform float uHeight, uSeed; uniform vec3 uFloor, uAmbient; uniform vec4 uLens; // focus distance, aperture, fog start, fog density
vec4 field(vec2 p) {
  vec2 q = (p - uBox.xy) / uBox.zw * 0.5 + 0.5;
  vec4 f = textureLod(uScene, clamp(q, 0.0, 1.0), 0.0); f.x += length(max(abs(q - 0.5) - 0.5, 0.0) * uBox.zw * 2.0); return f;
}
float fog(float t) { return exp(-max(t - uLens.z, 0.0) * uLens.w); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.31, 289.17))) * 24634.6345); }
float mottle(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
vec2 onScreen(vec2 p) { vec3 s = uToScreen * vec3(p, 1.0); return s.xy / max(s.z, 1e-4) * 0.5 + 0.5; }
vec3 light(vec2 q, float lod) {
  vec2 w = smoothstep(vec2(-0.06), vec2(0.0), q) * smoothstep(vec2(-0.06), vec2(0.0), 1.0 - q);
  return textureLod(uLight, q, lod).rgb * w.x * w.y;
}
/** The matte table: the light that lands on it, a little glare from its surroundings, and a soft shadow under the glass. */
vec3 table(vec2 p, vec2 q, float t) {
  float blur = clamp(abs(t - uLens.x) * uLens.y, 0.0, 4.5);
  vec3 l = light(q, blur) * 0.86 + light(q, 4.5) * 0.09 + light(q, 6.5) * 0.05;
  float grain = 0.9 + 0.2 * (mottle(p * 90.0) * 0.6 + mottle(p * 23.0) * 0.4 - 0.5);
  return (uFloor * l * grain + uAmbient * mix(0.35, 1.0, smoothstep(-0.02, 0.22, field(p).x))) * fog(t);
}
`;

export const TABLE = `${HEAD}
${VIEW}
void main() {
  vec2 q = uv + uJitter / uRes; vec3 w = uToTable * vec3(q * 2.0 - 1.0, 1.0);
  if (w.z <= 0.0) { o = vec4(0.0, 0.0, 0.0, 1.0); return; }
  vec2 p = w.xy / w.z; o = vec4(table(p, q, length(vec3(p, 0.0) - uEye)), 1.0);
}`;

/** Extruded glass over the same table. Only drawn inside the rectangle that can contain letters. */
export const GLASS = `${HEAD}
${VIEW}
uniform mat3 uCam; uniform vec3 uTint; uniform vec2 uShift, uGlass; uniform float uFocal, uSheen;
const float R = 0.03;
float solid(vec3 p, out vec4 f) {
  f = field(p.xy); vec2 q = vec2(f.x, abs(p.z - uHeight * 0.5) - uHeight * 0.5) + R;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - R;
}
vec3 normalAt(vec3 p) {
  vec4 f = field(p.xy); vec2 q = vec2(f.x, abs(p.z - uHeight * 0.5) - uHeight * 0.5) + R;
  vec2 g = q.x > 0.0 && q.y > 0.0 ? normalize(q) : q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  return normalize(vec3(f.yz * g.x, (p.z < uHeight * 0.5 ? -1.0 : 1.0) * g.y));
}
// A quiet studio: one long softbox behind the letters and a low strip that draws their edges.
vec3 room(vec3 d, float strip) {
  float soft = smoothstep(0.34, 0.0, abs(d.y - 0.58) - 0.12) * smoothstep(1.1, 0.1, abs(d.x)) * step(0.0, d.z);
  strip *= smoothstep(0.02, 0.0, abs(d.z - 0.12) - 0.015) * smoothstep(0.0, 0.3, d.y);
  return vec3(1.0, 0.985, 0.96) * (soft * uSheen + strip) + uAmbient * (0.5 + max(d.z, 0.0));
}
float fresnel(float c, float n) { float r = (n - 1.0) / (n + 1.0); r *= r; return r + (1.0 - r) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }
void main() {
  vec2 px = uv + uJitter / uRes, s = (px * 2.0 - 1.0) * vec2(uRes.x / uRes.y, 1.0) + uShift;
  vec3 ro = uEye, rd = normalize(uCam * vec3(s, uFocal));
  if (rd.z > -0.012) discard;
  float t = max((uHeight + 0.002 - ro.z) / rd.z, 0.0), tb = -ro.z / rd.z; bool hit = false; vec4 f;
  for (int i = 0; i < 72; i++) {
    float d = solid(ro + rd * t, f); if (d < 0.0007) { hit = true; break; }
    t += max(d, 0.0014); if (t > tb) break;
  }
  if (!hit) discard;
  vec3 p = ro + rd * t, n = normalAt(p); float ior = uGlass.x, fr = fresnel(-dot(rd, n), ior);
  vec3 refl = room(reflect(rd, n), 1.1), d = refract(rd, n, 1.0 / ior), q = p + d * 0.005, body = vec3(0.0), e = q; float len = 0.0; bool leaves = false;
  float jitter = hash(gl_FragCoord.xy + uSeed * 1.7);
  for (int b = 0; b < 4; b++) {
    float seg = 0.004;
    for (int i = 0; i < 40; i++) { float g = -solid(q + d * seg, f); if (g < 0.0008 && i > 0) break; seg += max(g, 0.003); if (seg > 3.0) break; }
    // Light scattered inside the glass, gathered along the way.
    for (int i = 0; i < 5; i++) body += light(onScreen((q + d * seg * ((float(i) + jitter) / 5.0)).xy), 1.0) * seg / 5.0;
    len += seg; e = q + d * seg;
    if (e.z < 0.008) { leaves = true; break; }
    vec3 m = normalAt(e), r = refract(d, -m, ior);
    if (dot(r, r) > 0.0) { d = r; leaves = true; break; }
    d = reflect(d, -m); q = e + d * 0.005;
  }
  vec3 through;
  if (e.z < 0.008) through = table(e.xy, onScreen(e.xy), tb);
  else if (leaves && d.z < -0.02) { float g = -e.z / d.z; vec2 h = (e + d * g).xy; through = g < 5.0 ? table(h, onScreen(h), tb) : vec3(0.0); }
  else through = leaves ? room(d, 0.0) * 0.4 : vec3(0.0); // only the soft light is seen through the glass, or its edges sparkle
  vec3 absorb = exp(-uTint * len);
  o = vec4((mix(through * absorb + body * 0.2 * absorb, refl, fr) + refl * 0.035) * fog(t), 1.0);
}`;

/**
 * Frames are averaged, so noise and jagged edges settle out. While something moves, the old picture is first shifted
 * to where the camera is now, then held within the colours around each new pixel, so nothing leaves a trail.
 */
export const SETTLE = `${HEAD}
in vec2 uv; out vec4 o; uniform sampler2D uPrev, uNow; uniform float uMix, uMoving; uniform mat3 uToPlane, uOldPlane;
vec3 tame(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b))); }
vec3 release(vec3 c) { return c / max(1.0 - max(c.r, max(c.g, c.b)), 1e-3); }
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy), last = textureSize(uNow, 0) - 1; vec3 now = tame(texelFetch(uNow, c, 0).rgb), old = tame(texelFetch(uPrev, c, 0).rgb);
  if (uMoving > 0.5) {
    vec3 low = vec3(1.0), high = vec3(0.0);
    for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) if (x != 0 || y != 0) { vec3 n = tame(texelFetch(uNow, clamp(c + ivec2(x, y), ivec2(0), last), 0).rgb); low = min(low, n); high = max(high, n); }
    now = min(now, high); // a lone bright dot is an edge of the glass that only one sample caught
    low = min(low, now);
    vec3 w = uToPlane * vec3(uv * 2.0 - 1.0, 1.0), s = uOldPlane * w; vec2 q = s.xy / s.z * 0.5 + 0.5;
    old = w.z > 0.0 && s.z > 0.0 && all(greaterThan(q, vec2(0.0))) && all(lessThan(q, vec2(1.0))) ? clamp(tame(textureLod(uPrev, q, 0.0).rgb), low, high) : now;
  }
  o = vec4(release(mix(old, now, uMix)), 1.0);
}`;

/** Developing the picture: shade kept free for text, exposure, a filmic curve per channel (strong light ends in white), and grain. */
export const PRINT = `${HEAD}
in vec2 uv; out vec4 o; uniform sampler2D uFrame; uniform float uExposure, uSeed; uniform vec2 uRes; uniform vec3 uBase;
uniform vec4 uShade; uniform float uKeep; // shade: direction xy (points to the lit side), where it starts, how wide the edge is
void main() {
  vec2 s = uv * 2.0 - 1.0; vec3 c = textureLod(uFrame, uv, 0.0).rgb * uExposure;
  c *= mix(0.4, 1.0, smoothstep(1.6, 0.35, length(s * vec2(0.92, 0.86))));
  c *= mix(uKeep, 1.0, smoothstep(0.0, uShade.w, dot(s, uShade.xy) - uShade.z));
  c *= mix(1.0, 0.7, smoothstep(0.72, 0.98, s.y)); // the glass of the navigation sits up here
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  c = uBase + (1.0 - uBase) * pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  float g = fract(sin(dot(gl_FragCoord.xy + uSeed * 17.0, vec2(41.31, 289.17))) * 24634.6345) - 0.5;
  o = vec4(c + g * 0.014, 1.0);
}`;
