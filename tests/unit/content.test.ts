import { expect, it } from "vitest";
import { items, transferFor, transfers } from "../../content/equilibrium/items";
import { families, graph, sources } from "../../content/equilibrium/map";
import { getProbe, probes } from "../../content/equilibrium/probes";
import { presets } from "../../lib/chemistry/model";
it("covers six families twice with valid discriminators and new transfers", () => {
  for (const family of families) {
    expect(items.filter((x) => x.eligible[0] === family)).toHaveLength(2);
    expect(Object.values(graph).some((g) => g.related.includes(family))).toBe(
      true,
    );
  }
  for (const item of items) {
    for (const idea of item.eligible)
      expect(
        item.probes.some((id) => getProbe(id).expected[idea] !== undefined),
      ).toBe(true);
    expect(transferFor(item).prompt).not.toBe(item.prompt);
  }
  expect(transfers.length).toBeGreaterThanOrEqual(6);
});
it("has unique IDs, bilingual choices, sources and valid keys", () => {
  const pack = [...items, ...transfers, ...probes];
  expect(new Set(pack.map((i) => i.id)).size).toBe(pack.length);
  for (const i of pack) {
    expect(i.answers[i.correct]).toBeTruthy();
    expect(presets[i.preset]).toBeTruthy();
    i.sources.forEach((s) => expect(sources[s]).toBeDefined());
    for (const s of [
      i.prompt,
      ...i.answers,
      i.rationale,
      ...("grounds" in i ? i.grounds : []),
    ])
      expect(s.split("|").filter(Boolean)).toHaveLength(2);
    if ("expected" in i)
      for (const n of Object.values(i.expected))
        expect(i.answers[n]).toBeDefined();
    if ("grounds" in i) expect(i.grounds[i.key]).toBeTruthy();
  }
});
