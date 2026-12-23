/**
 * The seven glass letters as signed distances. Counters stay closed on purpose:
 * a solid letter is one optical element, so O is a lens, A is a prism, Y splits and Z folds.
 */
export const GLYPHS = `
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float bar(vec2 p, vec2 a, vec2 b, float w, float r) {
  vec2 ba = b - a; float l = length(ba); vec2 d = ba / l, q = p - (a + b) * 0.5;
  return box(vec2(dot(q, d), dot(q, vec2(-d.y, d.x))), vec2(l * 0.5, w), r);
}
float tri(vec2 p, vec2 a, vec2 b, vec2 c) {
  vec2 e0 = b - a, e1 = c - b, e2 = a - c, v0 = p - a, v1 = p - b, v2 = p - c;
  vec2 q0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
  vec2 q1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
  vec2 q2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(vec2(dot(q0, q0), s * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(q1, q1), s * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(q2, q2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}
const float W = 0.135;
float gT(vec2 p) { return smin(box(p - vec2(0.0, 0.5 - W), vec2(0.42, W), 0.045), box(p, vec2(W, 0.5), 0.045), 0.05); }
float gO(vec2 p) { return length(p) - 0.5; }
float gR(vec2 p) {
  float d = box(p - vec2(-0.4 + W, 0.0), vec2(W, 0.5), 0.04);
  d = min(d, box(p - vec2(-0.17, 0.19), vec2(0.23, 0.31), 0.04));
  d = min(d, length(p - vec2(0.09, 0.19)) - 0.31);
  float leg = bar(p, vec2(-0.09, 0.06), vec2(0.38, -0.62), W * 0.98, 0.02);
  leg = -smin(-leg, p.y + 0.5, 0.05);
  return smin(d, leg, 0.03);
}
float gA(vec2 p) { const float r = 0.045; return tri(p, vec2(-0.535 + r * 1.6, -0.5 + r), vec2(0.535 - r * 1.6, -0.5 + r), vec2(0.0, 0.5 - r * 1.9)) - r; }
float gY(vec2 p) {
  vec2 q = vec2(abs(p.x), p.y);
  float arm = bar(q, vec2(-0.06, -0.12), vec2(0.42, 0.62), W * 0.98, 0.02);
  arm = -smin(-arm, 0.5 - p.y, 0.05);
  return smin(arm, box(p - vec2(0.0, -0.25), vec2(W, 0.25), 0.04), 0.04);
}
float gZ(vec2 p) {
  const float r = 0.035; const vec2 e = vec2(0.42 - r, 0.5 - r); const float bar = 0.23 + r, side = 0.268 - r * 0.4, inner = 0.028 - r * 0.6;
  vec2 v[10] = vec2[10](vec2(-e.x, e.y), e, vec2(e.x, side), vec2(-inner, -bar), vec2(e.x, -bar), vec2(e.x, -e.y), -e, vec2(-e.x, -side), vec2(inner, bar), vec2(-e.x, bar));
  float d = dot(p - v[0], p - v[0]), s = 1.0;
  for (int i = 0, j = 9; i < 10; j = i, i++) {
    vec2 k = v[j] - v[i], w = p - v[i], b = w - k * clamp(dot(w, k) / dot(k, k), 0.0, 1.0);
    d = min(d, dot(b, b));
    bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, k.x * w.y > k.y * w.x);
    if (all(c) || all(not(c))) s = -s;
  }
  return s * sqrt(d) - r;
}
uniform vec4 uLetter[7]; // position xy, scale, turn
float glyph(int i, vec2 p) {
  vec4 l = uLetter[i];
  if (l.z < 0.01) return 9.0;
  p -= l.xy;
  float far = length(p) - 0.75 * l.z; if (far > 0.6) return far; // too far away to matter
  float c = cos(l.w), s = sin(l.w); p = vec2(c * p.x + s * p.y, c * p.y - s * p.x) / l.z;
  float d = i == 0 ? gT(p) : i == 1 ? gO(p) : i < 4 ? gR(p) : i == 4 ? gA(p) : i == 5 ? gY(p) : gZ(p);
  return d * l.z;
}
float scene(vec2 p) { float d = 9.0; for (int i = 0; i < 7; i++) d = min(d, glyph(i, p)); return d; }
`;

/** Advance width of each letter in units of its height: T O R R A Y Z. */
export const ADVANCE = [0.84, 1, 0.84, 0.84, 1.07, 0.98, 0.84] as const;
