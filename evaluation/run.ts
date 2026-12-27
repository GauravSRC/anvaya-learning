import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { strict as assert } from "node:assert";
import { cases, paired } from "./cases";
import { getItem } from "../content/equilibrium/items";
import { getProbe } from "../content/equilibrium/probes";
import { engine } from "../lib/diagnostics/engine";
import { workflow, summary } from "./metrics";
const hash = createHash("sha256")
  .update(readFileSync("evaluation/cases.ts", "utf8").replaceAll("\r\n", "\n"))
  .digest("hex");
const first = "evaluation/results/first.json";
if (existsSync(first))
  assert.equal(hash, JSON.parse(readFileSync(first, "utf8")).hash);
assert.equal(new Set(cases.map((c) => c.id)).size, 60);
assert.equal(cases.filter((c) => c.split === "held").length, 36);
assert.equal(
  paired.filter((id) => cases.some((c) => c.id === id && c.split === "held"))
    .length,
  12,
);
for (const c of cases) {
  const item = getItem(c.item);
  assert(item.answers[c.answer]);
  assert.equal(item.probes.length, c.predictions.length);
  item.probes.forEach((p, i) => assert(getProbe(p).answers[c.predictions[i]]));
  assert(!cases.some((x) => x.item === c.item && x.split !== c.split));
}
const then = performance.now();
const rows = cases.map((c) => ({
  id: c.id,
  split: c.split,
  correct: getItem(c.item).correct === c.answer,
  gold: c.gold,
  ...workflow(c, c.reason),
}));
const durationMs = performance.now() - then;
const splits = ["dev", "held"].map((split) => {
  const selected = rows.filter((c) => c.split === split);
  return {
    split,
    answerOnly: summary(
      selected.map((r) => ({ ...r, label: "unsure" as const })),
    ),
    structured: summary(selected),
    probes: selected.length,
    correct: selected.filter((r) => r.correct).length,
  };
});
const output = {
  hash,
  engine,
  when: new Date().toISOString(),
  durationMs,
  requests: 0,
  live: "not run",
  splits,
  rows,
};
const path = existsSync(first)
  ? "evaluation/results/retest-" + Date.now() + ".json"
  : first;
writeFileSync(path, JSON.stringify(output, null, 2) + "\n", { flag: "wx" });
console.log(path, durationMs);
console.table(
  splits.map((s) => ({ ...s.structured, classes: undefined, split: s.split })),
);
