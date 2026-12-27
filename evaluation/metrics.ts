import { getItem } from "../content/equilibrium/items";
import { reasonIds, type Reason } from "../content/equilibrium/map";
import { interpret, isFamily, start, append } from "../lib/diagnostics/engine";
import type { Case } from "./cases";

export function workflow(c: Case, reason: Reason) {
  const item = getItem(c.item);
  const initial = append(start(c.item), {
    type: "initial",
    answer: c.answer,
    confidence: "part",
    text: c.text,
    reason,
    at: 0,
  });
  const { probe } = interpret(initial)!;
  const choice = c.predictions[item.probes.indexOf(probe.id)];
  const { signal } = interpret(
    append(initial, { type: "prediction", probe: probe.id, choice, at: 1 }),
  )!;
  return {
    probe: probe.id,
    choice,
    label:
      signal === "supported"
        ? reason
        : signal === "possible"
          ? "unsure"
          : (signal as Reason),
  };
}
export function summary(
  rows: { gold: Reason; label: Reason; correct: boolean }[],
) {
  const count = (fn: (r: (typeof rows)[number]) => boolean) =>
    rows.filter(fn).length;
  const specific = (r: Reason) => isFamily(r) || r === "sound";
  const ambiguous = rows.filter((r) => !specific(r.gold));
  const hidden = rows.filter((r) => r.correct && isFamily(r.gold));
  return {
    n: rows.length,
    exact: count((r) => r.gold === r.label),
    coverage: count((r) => specific(r.label)),
    falseSpecific: count((r) => isFamily(r.label) && r.label !== r.gold),
    abstained: ambiguous.filter((r) => !specific(r.label)).length,
    ambiguous: ambiguous.length,
    detected: hidden.filter((r) => r.label === r.gold).length,
    hidden: hidden.length,
    classes: reasonIds.map((id) => ({
      id,
      n: count((r) => r.gold === id),
      matched: count((r) => r.gold === id && r.label === id),
    })),
  };
}
