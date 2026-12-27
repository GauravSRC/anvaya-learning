import { append, start, interpret, type Input } from "./engine";
import { S, E } from "../../content/equilibrium/map";
// Fixed fictional examples, never mixed with real enrollments.
function example(
  alias: string,
  reason: "EQ_STATIC" | "EQ_EQUAL_CONCENTRATIONS" | "unsure",
  text: string,
  choice: number,
  revision: string,
  answer: number,
  ground: number,
  why: string,
) {
  let s = start();
  const add = (e: Input) => {
    s = append(s, { ...e, at: Date.UTC(2026, 11, 1, 9, s.events.length) });
  };
  add({
    type: "initial",
    reason,
    answer: 0,
    confidence: reason === "unsure" ? "guess" : "sure",
    text,
    at: 0,
  });
  add({ type: "prediction", at: 0, probe: interpret(s)!.probe.id, choice });
  add({ type: "observe", at: 0 });
  add({ type: "revision", at: 0, text: revision });
  add({ type: "transfer", at: 0, answer, ground, text: why });
  return { alias, session: s };
}
export const samples = [
  example(
    "Sample A",
    S,
    "The reactions have stopped.",
    0,
    "Both rates are nonzero but balance.",
    1,
    2,
    "A can recombine and take the label into A₂.",
  ),
  example(
    "Sample B",
    E,
    "Both species must have the same concentration.",
    1,
    "The readings are different. I need to compare rates.",
    0,
    0,
    "I think the particles keep their labels in place.",
  ),
  example(
    "Sample C",
    "unsure",
    "Both sides are balanced.",
    3,
    "I can see two numbers but I am unsure what balances.",
    2,
    1,
    "I am still unsure about recombination.",
  ),
];
