import { z } from "zod";
import {
  getItem,
  transferFor,
  type Item,
} from "../../content/equilibrium/items";
import {
  families,
  hypotheses,
  provenance,
  reasonIds,
  type Idea,
  type Reason,
  type Family,
} from "../../content/equilibrium/map";
import { getProbe } from "../../content/equilibrium/probes";
import { observation } from "../chemistry/model";
export const engine = "pairs-1.0";
export const claimSchema = z.strictObject({
  clarification: z.boolean(),
  claims: z
    .array(
      z.strictObject({
        idea: z.enum(hypotheses),
        quote: z.string().min(1).max(160),
        relation: z.enum(["supports", "contradicts", "unclear"]),
      }),
    )
    .max(3),
});
export type Claims = z.infer<typeof claimSchema>;
export function evidence(raw: unknown, text: string, item: Item) {
  const parsed = claimSchema.parse(raw);
  const claims = parsed.claims.map((c) => {
    const start = text.indexOf(c.quote);
    if (
      start < 0 ||
      !c.quote.trim() ||
      (c.idea !== "sound" && !item.eligible.includes(c.idea))
    )
      throw Error("Unverified evidence");
    return { ...c, start, end: start + c.quote.length };
  });
  const supports = [
    ...new Set(
      claims.filter((c) => c.relation === "supports").map((c) => c.idea),
    ),
  ];
  const conflict =
    supports.length > 1 ||
    claims.some(
      (c) => c.relation === "contradicts" && supports.includes(c.idea),
    );
  const suggestion: Reason = conflict
    ? "mixed"
    : parsed.clarification || !supports.length
      ? "unsure"
      : supports[0];
  return { claims, suggestion };
}
export function isFamily(id: Reason): id is Family {
  return families.some((f) => f === id);
}
export function candidates(item: Item, reason: Reason): Idea[] {
  if (isFamily(reason) && !item.eligible.includes(reason))
    throw Error("Ineligible reason");
  return isFamily(reason) ? [reason, "sound"] : [...item.eligible, "sound"];
}
export function select(item: Item, ideas: Idea[], used: string[] = []) {
  const scored = item.probes
    .filter((id) => !used.includes(id))
    .map(getProbe)
    .map((probe) => {
      const pairs: [Idea, Idea][] = [];
      ideas.forEach((a, i) =>
        ideas.slice(i + 1).forEach((b) => {
          const x = probe.expected[a],
            y = probe.expected[b];
          if (x !== undefined && y !== undefined && x !== y) pairs.push([a, b]);
        }),
      );
      return { probe, pairs };
    });
  // Stable ties retain author order. Missing patterns contribute no information.
  const first = scored.sort((a, b) => b.pairs.length - a.pairs.length)[0];
  if (!first?.pairs.length) throw Error("No separating probe");
  return first;
}
const idx = z.number().int().min(0).max(8);
const statement = z.string().max(600);
const required = statement.refine((s) => !!s.trim());
const at = z.number().int().nonnegative().max(8640000000000000);
export const event = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("initial"),
    at,
    answer: idx,
    confidence: z.enum(["guess", "part", "sure"]),
    text: statement,
    reason: z.enum(reasonIds),
    proposal: claimSchema.optional(),
  }),
  z.strictObject({
    type: z.literal("prediction"),
    at,
    probe: z.string(),
    choice: idx,
  }),
  z.strictObject({ type: z.literal("observe"), at }),
  z.strictObject({ type: z.literal("revision"), at, text: required }),
  z.strictObject({
    type: z.literal("transfer"),
    at,
    answer: idx,
    ground: idx,
    text: required,
  }),
]);
export type Input = z.infer<typeof event>;
export const steps = [
  "initial",
  "prediction",
  "observe",
  "revision",
  "transfer",
  "report",
] as const;
export const session = z.strictObject({
  version: z.literal(provenance.version),
  engine: z.literal(engine),
  item: z.string(),
  events: z.array(event).max(5),
});
export type Session = z.infer<typeof session>;
export const start = (item = "D01"): Session => ({
  version: provenance.version,
  engine,
  item: getItem(item).id,
  events: [],
});
export function append(s: Session, raw: unknown): Session {
  const e = event.parse(raw),
    item = getItem(s.item),
    transfer = transferFor(item);
  if (e.type !== steps[s.events.length] || e.at < (s.events.at(-1)?.at ?? 0))
    throw Error("Invalid transition");
  if (e.type === "initial") {
    if (!item.answers[e.answer]) throw Error("Bad answer");
    candidates(item, e.reason);
    if (e.proposal) evidence(e.proposal, e.text, item);
  }
  if (e.type === "prediction") {
    const first = s.events[0];
    if (first.type !== "initial") throw Error("Missing response");
    const { probe } = select(item, candidates(item, first.reason));
    if (e.probe !== probe.id || !probe.answers[e.choice])
      throw Error("Bad prediction");
  }
  if (
    e.type === "transfer" &&
    (!transfer.answers[e.answer] || !transfer.grounds[e.ground])
  )
    throw Error("Bad transfer");
  return { ...s, events: [...s.events, e] };
}
export function replay(raw: unknown) {
  const data = session.parse(raw);
  return data.events.reduce<Session>(
    (acc, e) => append(acc, e),
    start(data.item),
  );
}
export function interpret(s: Session) {
  const item = getItem(s.item),
    [initial, prediction, observed, revision, answer] = s.events;
  if (initial?.type !== "initial") return null;
  const ideas = candidates(item, initial.reason);
  const { probe, pairs } = select(item, ideas);
  const source = initial.proposal
    ? evidence(initial.proposal, initial.text, item)
    : null;
  const choice =
    prediction?.type === "prediction" ? prediction.choice : undefined;
  const consistent = ideas.filter(
    (i) => choice !== undefined && probe.expected[i] === choice,
  );
  const selected = initial.reason;
  const uncertain = choice === undefined || choice === probe.answers.length - 1;
  const conflict =
    selected === "mixed" ||
    source?.suggestion === "mixed" ||
    (source &&
      source.suggestion !== "unsure" &&
      source.suggestion !== selected);
  const signal: "mixed"|"slip"|"outside"|"possible"|"unsure"|"supported" = conflict
    ? "mixed"
    : selected === "outside" || selected === "slip" || selected === "unsure"
      ? selected
      : uncertain
        ? isFamily(selected)
          ? "possible"
          : "unsure"
        : consistent.includes(selected)
          ? "supported"
          : "mixed";
  const transfer = transferFor(item);
  const result =
    answer?.type === "transfer"
      ? {
          ...answer,
          correct: answer.answer === transfer.correct,
          grounded: answer.ground === transfer.key,
          passed:
            answer.answer === transfer.correct &&
            answer.ground === transfer.key,
        }
      : null;
  return {
    item,
    initial,
    correct: initial.answer === item.correct,
    source,
    ideas,
    pairs,
    probe,
    choice,
    consistent,
    signal,
    observed: observed?.type === "observe" ? observation(probe.preset) : null,
    revision: revision?.type === "revision" ? revision.text : null,
    transfer,
    result,
  };
}
export function report(raw: unknown) {
  const s = replay(raw),
    r = interpret(s);
  if (!r?.result) throw Error("Incomplete attempt");
  return { session: s, ...r, result: r.result };
}
