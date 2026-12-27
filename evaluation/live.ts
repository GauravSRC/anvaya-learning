import { writeFileSync } from "node:fs";
import { getItem } from "../content/equilibrium/items";
import { gemini, Failure } from "../lib/providers/remote";
import { cases, paired } from "./cases";
import { workflow, summary } from "./metrics";
import { load } from "../scripts/settings";
import type { Reason } from "../content/equilibrium/map";
load();
type RecordRow = {
  id: string;
  method: "single" | "workflow";
  label?: Reason;
  model?: string;
  error?: string;
  ms: number;
  tokens?: number;
  probe?: string;
};
async function run() {
  const cap = Math.min(
    24,
    Number(process.env.EVALUATION_MAX_PROVIDER_CALLS ?? 24),
  );
  if (
    !Number.isInteger(cap) ||
    cap < 2 ||
    process.env.FREE_QUOTA_CONFIRMED !== "true" ||
    !process.env.GEMINI_API_KEY ||
    !process.env.GEMINI_MODEL
  )
    throw Error("No confirmed free quota");
  const path = "evaluation/results/live-" + Date.now() + ".json";
  const rows: RecordRow[] = [];
  function save() {
    const ids = paired.filter(
      (id) => rows.filter((r) => r.id === id && r.label).length === 2,
    );
    const complete = ids.map((id) => cases.find((c) => c.id === id)!);
    const results = (["choice", "single", "workflow"] as const).map(
      (method) => ({
        method,
        ...summary(
          complete.map((c) => ({
            gold: c.gold,
            correct: c.answer === getItem(c.item).correct,
            label:
              method === "choice"
                ? "unsure"
                : rows.find((r) => r.method === method && r.id === c.id)!
                    .label!,
          })),
        ),
      }),
    );
    const data = {
      model: process.env.GEMINI_MODEL,
      provider: "Gemini",
      input: "eq-1.0",
      calls: rows.length,
      cap,
      unsupported: rows.filter((r) => r.error === "schema").length,
      complete: ids,
      incomplete: paired.filter(
        (id) => !ids.includes(id) && rows.some((r) => r.id === id),
      ),
      unrun: paired.filter((id) => !rows.some((r) => r.id === id)),
      results,
      rows,
    };
    writeFileSync(path, JSON.stringify(data, null, 2));
  }
  for (const [i, id] of paired.entries()) {
    if (rows.length + 2 > cap) break;
    const c = cases.find((c) => c.id === id)!;
    const methods: RecordRow["method"][] = ["single", "workflow"];
    for (const method of i % 2 ? methods.reverse() : methods) {
      const start = performance.now();
      try {
        const r = await gemini(getItem(c.item), c.text);
        rows.push({
          id,
          method,
          ms: r.ms,
          model: r.model,
          tokens: r.tokens,
          ...(method === "workflow"
            ? workflow(c, r.suggestion)
            : { label: r.suggestion }),
        });
      } catch (e) {
        const error = e instanceof Failure ? e.message : "invalid";
        rows.push({ id, method, error, ms: performance.now() - start });
        if (["quota", "configuration", "authentication"].includes(error)) {
          save();
          return;
        }
      }
      save();
    }
  }
  console.log(rows.length, "requests", path);
}
run().catch(() => {
  console.error(
    "Live run unavailable. Check explicit free-quota confirmation and configuration.",
  );
  process.exitCode = 1;
});
