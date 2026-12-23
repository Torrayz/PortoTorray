import { HEAD } from './gl';
import { GLYPHS } from './glyphs';

/** Distance and surface normal around the letters, baked once per layout so tracing and shading only read a texture. */
export const SCENE = `${HEAD}
in vec2 uv; out vec4 o;
uniform vec4 uBox; // centre xy, half size
${GLYPHS}
void main() {
  vec2 p = uBox.xy + (uv * 2.0 - 1.0) * uBox.zw;
  const vec2 e = vec2(0.0014, 0.0);
  vec2 n = vec2(scene(p + e.xy) - scene(p - e.xy), scene(p + e.yx) - scene(p - e.yx));
  o = vec4(scene(p), n / max(length(n), 1e-6), 1.0);
}`;

/**
 * The lamp. Rays are spread evenly over the beam and wavelengths follow a golden-ratio sequence, so one frame is already smooth.
 * State a: position, direction. State b: wavelength 0-1, strength, inside glass, already split into colours.
 */
export const EMIT = `${HEAD}
layout(location = 0) out vec4 a; layout(location = 1) out vec4 b;
uniform vec4 uBeam;  // origin xy, direction xy
uniform vec2 uShape; // half width, spread
uniform vec3 uLines; // spacing, line width, share of even light between the lines
uniform float uGrid, uFrame;
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  float i = float(c.y) * uGrid + float(c.x), n = uGrid * uGrid;
  float s = fract((i + fract(uFrame * 0.7548776662)) / n) * 2.0 - 1.0;
  float strength = 1.0 - smoothstep(0.5, 1.0, abs(s));
  if (uLines.x > 0.0) { // separate beams, centred on multiples of the spacing
    float x = s * uShape.x / uLines.x, r = abs(x - floor(x + 0.5)) * uLines.x / uLines.y * 2.0;
    strength = mix(1.0 - smoothstep(0.62, 1.0, r), strength, uLines.z);
  }
  vec2 d = uBeam.zw, side = vec2(-d.y, d.x);
  a = vec4(uBeam.xy + side * s * uShape.x, normalize(d + side * s * uShape.y));
  b = vec4(fract(i * 0.6180339887 + uFrame * 0.5698402910), strength, 0.0, 0.0);
}`;

/** One surface: march through the baked distances, then reflect or refract. Glass bends short waves more (Cauchy). */
export const TRACE = `${HEAD}
layout(location = 0) out vec4 a; layout(location = 1) out vec4 b;
uniform sampler2D uA, uB, uScene; uniform vec4 uBox; uniform vec2 uGlass; uniform float uFrame, uBounce;
uint hash(uint x) { x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; x ^= x >> 16u; return x; }
vec4 field(vec2 p) { return textureLod(uScene, (p - uBox.xy) / uBox.zw * 0.5 + 0.5, 0.0); }
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  a = texelFetch(uA, c, 0); b = texelFetch(uB, c, 0);
  if (b.y <= 0.0) return;
  vec2 p = a.xy, d = a.zw; bool inside = b.z > 0.5;
  // Skip straight to the part of the table where letters stand.
  vec2 v = d / uBox.zw, q = (p - uBox.xy) / uBox.zw;
  v = vec2(abs(v.x) < 1e-6 ? 1e-6 : v.x, abs(v.y) < 1e-6 ? 1e-6 : v.y);
  vec2 t0 = (-sign(v) - q) / v, t1 = (sign(v) - q) / v;
  float enter = max(max(t0.x, t0.y), 0.0), leave = min(t1.x, t1.y);
  bool hit = false; float t = enter + (uBounce > 0.5 ? 0.004 : 0.0);
  if (leave > enter) for (int i = 0; i < 64; i++) {
    float s = field(p + d * t).x; if (inside) s = -s;
    if (s < 0.0005) { hit = true; break; }
    t += max(s, 0.001);
    if (t > leave) break;
  }
  if (!hit) { a.xy = p + d * 90.0; b.y = -b.y; return; }
  vec2 e = p + d * t, n = normalize(field(e).yz); if (dot(n, d) > 0.0) n = -n;
  float ior = uGlass.x + uGlass.y * (b.x - 0.5), eta = inside ? ior : 1.0 / ior;
  float ci = -dot(n, d), k = 1.0 - eta * eta * (1.0 - ci * ci), f = 1.0;
  if (k > 0.0) { float ct = sqrt(k), rs = (eta * ci - ct) / (eta * ci + ct), rp = (eta * ct - ci) / (eta * ct + ci); f = 0.5 * (rs * rs + rp * rp); }
  // Faint reflections are drawn more often but dimmer, which keeps them from flickering.
  float pick = k > 0.0 ? clamp(f, 0.14, 0.9) : 1.0;
  float dice = float(hash(uint(c.x) + 4099u * uint(c.y) + 26699u * uint(uFrame) + 7919u * uint(uBounce)) >> 8u) / 16777216.0;
  if (dice < pick) { d = reflect(d, n); b.y *= f / pick; }
  else { d = normalize(eta * d + (eta * ci - sqrt(k)) * n); inside = !inside; b.y *= (1.0 - f) / (1.0 - pick); b.w = 1.0; }
  a = vec4(e, d); b.z = inside ? 1.0 : 0.0; b.y *= uBounce < 2.5 ? 0.985 : 0.72; // long zig-zag paths fade instead of drawing a web of stray lines
}`;

/** Wavelength (0 long, 1 short) to linear light, scaled so the whole range adds up to the lamp's white. */
export const SPECTRUM = `
uniform vec3 uWhite;
float lobe(float x, float m, float a, float b) { float t = (x - m) / (x < m ? a : b); return exp(-0.5 * t * t); }
vec3 spectrum(float u) {
  float l = mix(680.0, 415.0, u);
  float x = 1.056 * lobe(l, 599.8, 37.9, 31.0) + 0.362 * lobe(l, 442.0, 16.0, 26.7) - 0.065 * lobe(l, 501.1, 20.4, 26.2);
  float y = 0.821 * lobe(l, 568.8, 46.9, 40.5) + 0.286 * lobe(l, 530.9, 16.3, 31.1);
  float z = 1.217 * lobe(l, 437.0, 11.8, 36.0) + 0.681 * lobe(l, 459.0, 26.0, 13.8);
  vec3 c = vec3(3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.2040 * y + 1.0570 * z);
  return (c - 0.55 * min(min(c.r, c.g), min(c.b, 0.0))) * uWhite; // colours a screen cannot show move towards white, not towards neon
}
`;

/**
 * Every ray is drawn straight into the camera picture. A line on the table stays a line on screen,
 * and the strip of table under one pixel grows linearly with depth, so brightness stays physical at any distance.
 */
export const RAYS_V = `${HEAD}
uniform sampler2D uA0, uB0, uA1; uniform mat3 uToScreen, uToTable; uniform vec2 uSize; uniform float uGrid, uFlux, uFrame; uniform vec3 uLamp;
flat out vec3 col;
${SPECTRUM}
/** Narrows a stretch of the ray, from x to y, to where start + slope * t is not negative. */
void keep(float start, float slope, inout vec2 stretch) {
  if (abs(slope) < 1e-6) { if (start < 0.0) stretch.y = -1.0; }
  else if (slope > 0.0) stretch.x = max(stretch.x, -start / slope);
  else stretch.y = min(stretch.y, -start / slope);
}
void main() {
  int id = gl_VertexID >> 1, g = int(uGrid); ivec2 c = ivec2(id % g, id / g);
  vec4 b = texelFetch(uB0, c, 0); vec2 p0 = texelFetch(uA0, c, 0).xy, d = texelFetch(uA1, c, 0).xy - p0; float len = length(d);
  col = vec3(0.0); gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  if (b.y <= 0.0 || len < 1e-5) return;
  d /= len;
  vec3 s = uToScreen * vec3(p0, 1.0), e = uToScreen * vec3(d, 0.0);
  vec2 along = (e.xy * s.z - s.xy * e.z) * uSize; int axis = abs(along.x) > abs(along.y) ? 1 : 0;
  vec3 k = uToTable[axis];
  float strip = abs(k.x * d.y - k.y * d.x - (p0.x * d.y - p0.y * d.x) * k.z) * 2.0 / uSize[axis];
  col = (b.w < 0.5 ? uLamp : spectrum(b.x)) * b.y * uFlux / max(strip, 1e-6);
  // Keep the part in front of the camera and in the picture; drivers disagree about lines that run far beyond it.
  vec2 kept = vec2(0.0, len);
  keep(s.z - 0.12, e.z, kept);
  for (int i = 0; i < 2; i++) { keep(1.1 * s.z - s[i], 1.1 * e.z - e[i], kept); keep(1.1 * s.z + s[i], 1.1 * e.z + e[i], kept); }
  if (kept.y <= kept.x) { col = vec3(0.0); return; }
  s += e * ((gl_VertexID & 1) == 0 ? kept.x : kept.y);
  vec2 nudge = (fract(vec2(id) * vec2(0.7548776662, 0.5698402910) + uFrame * vec2(0.3819660113, 0.2360679775)) - 0.5) * 2.0 / uSize;
  gl_Position = vec4(s.xy + nudge * s.z, 0.0, s.z);
}`;

export const RAYS_F = `${HEAD}
flat in vec3 col; out vec4 o; void main() { o = vec4(col * gl_FragCoord.w, 1.0); }`;

/** Running average. The previous picture is read where the same spot of the table was before the camera moved. */
export const BLEND = `${HEAD}
in vec2 uv; out vec4 o; uniform sampler2D uPrev, uNow; uniform mat3 uToTable, uOldScreen; uniform float uMix;
void main() {
  vec3 w = uToTable * vec3(uv * 2.0 - 1.0, 1.0), s = uOldScreen * w; vec2 q = s.xy / s.z * 0.5 + 0.5;
  vec3 now = textureLod(uNow, uv, 0.0).rgb;
  // Old light is only known inside the previous picture. It thins out towards that edge, wider when the camera moves faster, so it never ends in a straight cut.
  float edge = min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y)), moved = max(length(q - uv) - 0.001, 0.0);
  float known = w.z > 0.0 && s.z > 0.0 ? smoothstep(0.0, moved * 6.0 + 1e-5, edge) : 0.0;
  o = vec4(mix(now, textureLod(uPrev, q, 0.0).rgb, (1.0 - uMix) * known), 1.0);
}`;
