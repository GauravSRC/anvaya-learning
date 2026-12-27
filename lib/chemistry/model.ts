// Fixed-temperature ideal model. Concentrations in mol/L, time in seconds.
export const c0 = 1,
  precision = 1e-12,
  tolerance = 1e-8;
export type System = {
  d: number;
  m: number;
  v: number;
  k: number;
  kr: number;
  alpha: number;
};
export const base: System = { d: 1, m: 2, v: 1, k: 4, kr: 0.1, alpha: 1 };
export function validate(s: System, t = 0) {
  const { d, m, v, k, kr, alpha } = s;
  if (
    ![d, m, v, k, kr, alpha, t].every(Number.isFinite) ||
    d < 0 ||
    m < 0 ||
    t < 0 ||
    Math.max(d, m) > 1e5 ||
    t > 1e6 ||
    [v, k, kr, alpha].some((x) => x < 1e-6 || x > 1e5)
  )
    throw new RangeError("Outside model bounds");
}
export function equilibrium(s: System) {
  validate(s);
  const { d, m, k, v } = s;
  let lo = -m / 2,
    hi = d;
  if (!d && !m) return { ...s };
  for (let i = 0; i < 100; i++) {
    const x = (lo + hi) / 2;
    const f = (m + 2 * x) ** 2 - k * c0 * v * (d - x);
    if (f === 0 || hi - lo <= precision * Math.min(1, d + m))
      return { ...s, d: d - x, m: m + 2 * x };
    if (f < 0) lo = x;
    else hi = x;
  }
  throw new RangeError("Extent did not converge");
}
export function advance(s: System, t: number): System {
  validate(s, t);
  if (t === 0 || (!s.d && !s.m)) return { ...s };
  const kr = s.kr * s.alpha,
    kf = s.k * c0 * kr,
    C = (2 * s.d + s.m) / s.v;
  const delta = Math.sqrt(kf * kf + 8 * kr * kf * C);
  const p = (2 * kf * C) / (kf + delta),
    q = -(kf + delta) / (4 * kr),
    y = s.m / s.v;
  const R = ((y - p) / (y - q)) * Math.exp(-delta * t);
  const m = Math.max(0, Math.min(C, (p - R * q) / (1 - R))) * s.v;
  return { ...s, m, d: Math.max(0, (2 * s.d + s.m - m) / 2) };
}
export function read(s: System) {
  validate(s);
  const cd = s.d / s.v,
    cm = s.m / s.v;
  const Q = cd === 0 ? (cm === 0 ? null : Infinity) : (cm * cm) / (cd * c0);
  const rr = s.kr * s.alpha * cm * cm,
    rf = s.k * c0 * s.kr * s.alpha * cd;
  const direction: "empty"|"balanced"|"forward"|"reverse" =
    Q === null
      ? "empty"
      : Math.abs(Q - s.k) <= tolerance * s.k
        ? "balanced"
        : Q < s.k
          ? "forward"
          : "reverse";
  return { ...s, cd, cm, Q, rf, rr, direction };
}
export function intervene(
  s: System,
  t: number,
  change: Partial<Pick<System, "v" | "alpha">>,
  addD = 0,
) {
  const before = advance(s, t);
  if (addD < 0) throw new RangeError("Cannot remove material");
  const after = { ...before, ...change, d: before.d + addD };
  validate(after);
  return { before, after };
}
export const presets = {
  steady: intervene(base, 0, {}),
  expand: intervene(base, 0, { v: 2 }),
  compress: intervene(base, 0, { v: 0.5 }),
  add: intervene(base, 0, {}, 1),
  speed: intervene({ ...base, m: 0 }, 0, { alpha: 3 }),
  turnover: intervene(base, 0, { alpha: 3 }),
  rich: intervene({ ...base, d: 0.25, m: 3.5 }, 0, {}),
  pure: intervene({ ...base, m: 0 }, 0, {}),
};
export type Preset = keyof typeof presets;
export function observation(key: Preset) {
  const { before, after } = presets[key];
  return {
    before: read(before),
    instant: read(after),
    final: read(equilibrium(after)),
  };
}
