import { z } from "zod";
import {
  replay,
  session,
  start,
  claimSchema,
  candidates,
  evidence,
  interpret,
  type Session,
} from "../diagnostics/engine";
import { reasonIds } from "../../content/equilibrium/map";
import { getItem } from "../../content/equilibrium/items";
const draft = z.strictObject({
  proposal: claimSchema.optional(),
  answer: z.number().int().min(0).max(8).optional(),
  reason: z.enum(reasonIds).optional(),
  confidence: z.enum(["guess", "part", "sure"]).optional(),
  text: z.string().max(600).optional(),
  ground: z.number().int().min(0).max(2).optional(),
  clarify: z.boolean().optional(),
});
export type Draft = z.infer<typeof draft>;
const schema = z.strictObject({
  format: z.literal(1),
  session,
  draft,
  online: z.string().uuid().optional(),
  joined: z.boolean().optional(),
  submitted: z.boolean().optional(),
});
export type Work = z.infer<typeof schema>;
export interface Repository<T> {
  load(): T | null;
  save(value: T): void;
  clear(): void;
}
export const fresh = (item?: string): Work => ({
  format: 1,
  session: start(item),
  draft: {},
});
const key = "anvaya.practice";
export function decode(raw: string) {
  const json = JSON.parse(raw);
  const d = schema.parse(
    json?.format === 0 ? { format: 1, session: json.session, draft: {} } : json,
  );
  const restored = replay(d.session),
    stage = restored.events.length,
    item = getItem(restored.item);
  const { answer, confidence, reason, clarify, proposal, text } = d.draft;
  if ((d.joined && !d.online) || (d.submitted && (!d.joined || stage !== 5)))
    throw Error("Invalid receipt");
  if (clarify && (stage !== 0 || answer === undefined || !confidence))
    throw Error("Incomplete saved clarification");
  if (
    answer !== undefined &&
    (stage === 1 ? !interpret(restored)?.probe.answers[answer] : answer >= 3)
  )
    throw Error("Invalid saved answer");
  if (reason) candidates(item, reason);
  if (proposal) evidence(proposal, text ?? "", item);
  return { ...d, session: restored };
}
export const device: Repository<Work> = {
  load() {
    const raw = localStorage.getItem(key);
    return raw === null ? null : decode(raw);
  },
  save(value) {
    localStorage.setItem(key, JSON.stringify(schema.parse(value)));
  },
  clear() {
    localStorage.removeItem(key);
  },
};
export interface AttemptRepository {
  submit(id: string, attempt: Session): Promise<void>;
}
export function download(value: unknown, filename: string) {
  const url = URL.createObjectURL(
    new Blob(
      [JSON.stringify(value, (_, v) => (v === Infinity ? "Infinity" : v), 2)],
      { type: "application/json" },
    ),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
