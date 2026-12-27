import { describe, it, expect } from "vitest";
import {
  advance,
  base,
  equilibrium,
  intervene,
  presets,
  read,
  type Preset,
} from "../../lib/chemistry/model";
const r = Math.sqrt;
describe("physical roots", () => {
  const fixtures: [Preset, number, number, number, string][] = [
    ["steady", 4, 1, 2, "balanced"],
    ["expand", 2, 3 - r(5), 2 * r(5) - 2, "forward"],
    ["compress", 8, (9 - r(17)) / 4, (r(17) - 1) / 2, "reverse"],
    ["add", 2, (7 - r(13)) / 2, r(13) - 1, "forward"],
    ["pure", 0, (3 - r(5)) / 2, r(5) - 1, "forward"],
  ];
  it.each(fixtures)("%s", (key, Q, d, m, direction) => {
    const s = presets[key].after,
      e = equilibrium(s);
    expect(read(s)).toMatchObject({ Q, direction });
    expect(e.d).toBeCloseTo(d, 10);
    expect(e.m).toBeCloseTo(m, 10);
    expect(read(e).direction).toBe("balanced");
  });
});
it("conserves atoms and agrees with independent roots across initial compositions", () => {
  for (const d of [0, 0.25, 1, 5])
    for (const m of [0, 0.5, 2, 6])
      for (const v of [0.5, 1, 4])
        for (const k of [0.2, 4, 12])
          for (const alpha of [0.5, 1, 3]) {
            const s = { ...base, d, m, v, k, alpha },
              e = equilibrium(s);
            for (const t of [0, 0.01, 1, 10000]) {
              const x = advance(s, t);
              expect(Math.min(x.d, x.m)).toBeGreaterThanOrEqual(0);
              expect(2 * x.d + x.m).toBeCloseTo(2 * d + m, 10);
              if (t === 10000) expect(x.m).toBeCloseTo(e.m, 9);
            }
          }
});
it("uses physical time and scales both extent rates", () => {
  const { before, after } = presets.speed;
  const a = read(advance(before, 1)),
    b = read(advance(after, 1));
  expect(a.cm).toBeCloseTo(0.6320141837, 9);
  expect(a.cd).toBeCloseTo(0.6839929081, 9);
  expect(b.cm).toBeCloseTo(1.1223014816, 9);
  expect(b.cd).toBeCloseTo(0.4388492592, 9);
  expect(b.cm).toBeCloseTo(read(advance(before, 3)).cm, 11);
  expect(equilibrium(after).m).toBeCloseTo(equilibrium(before).m, 11);
  expect(read(presets.rich.after)).toMatchObject({
    Q: 49,
    direction: "reverse",
  });
  for (const s of [base, presets.turnover.after]) {
    const e = read(s);
    expect(e.rf).toBeCloseTo(0.4 * s.alpha);
    expect(e.rr).toBeCloseTo(e.rf);
  }
});
it("starts a new closed segment at an instantaneous intervention", () => {
  const { before, after } = intervene(presets.pure.after, 1, { v: 2 });
  expect(before.m).toBe(after.m);
  expect(read(after).cm).toBe(read(before).cm / 2);
  const e = read(equilibrium(presets.expand.after));
  expect(e.m).toBeGreaterThan(2);
  expect(e.cm).toBeLessThan(2);
});
it("distinguishes limits and rejects invalid inputs", () => {
  expect(read({ ...base, d: 0 }).Q).toBe(Infinity);
  expect(read({ ...base, d: 0, m: 0 }).Q).toBeNull();
  for (const key of ["d", "m", "v", "k", "kr", "alpha"])
    for (const n of [
      NaN,
      Infinity,
      -1,
      ...(["d", "m"].includes(key) ? [] : [0]),
    ])
      expect(() => advance({ ...base, [key]: n }, 1)).toThrow();
  expect(() => advance(base, -1)).toThrow();
});
