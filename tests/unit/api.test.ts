import { afterEach, expect, it, vi } from "vitest";
import { samples } from "../../lib/diagnostics/samples";
import { handle } from "../../lib/server/api";
vi.mock("server-only", () => ({}));
const { row, rpc } = vi.hoisted(() => ({ row: vi.fn(), rpc: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => {
    const db = {
      auth: { getUser: async () => ({ data: { user: { id: "fixture" } } }) },
      rpc,
      from: () => db,
      select: () => db,
      eq: () => db,
      maybeSingle: row,
    };
    return db;
  },
}));
const id = crypto.randomUUID();
const attempt = (body: object) =>
  handle(
    new Request("https://example.invalid/api/attempts", {
      method: "POST",
      headers: { authorization: "Bearer fixture" },
      body: JSON.stringify(body),
    }),
    "attempts",
  );
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});
function configure() {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.invalid");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "fixture");
  vi.stubEnv("SUPABASE_SECRET_KEY", "fixture");
  vi.stubEnv("CLASSROOM_ENABLED", "true");
}
it("keeps integrations off without configuration and rejects large authenticated streams", async () => {
  vi.stubEnv("SUPABASE_SECRET_KEY", "");
  expect((await attempt({})).status).toBe(503);
  configure();
  expect((await attempt({ text: "अ".repeat(6000) })).status).toBe(413);
  expect((await attempt({ op: "create", item: "D01" })).status).toBe(400);
  expect(rpc).not.toHaveBeenCalled();
});
it("only acknowledges an exact retry of a locked report and rejects invented proposals", async () => {
  configure();
  const session = samples[0].session;
  const submit = (s: object) => attempt({ op: "submit", id, session: s });
  row.mockResolvedValue({ data: { final: { session } } });
  expect((await submit(session)).status).toBe(200);
  expect((await submit(samples[1].session)).status).toBe(403);
  expect((await submit({ ...session, events: [] })).status).toBe(400);
  row.mockResolvedValue({ data: { final: null } });
  const [first, ...rest] = session.events;
  expect(
    (
      await submit({
        ...session,
        events: [
          { ...first, proposal: { claims: [], clarification: true } },
          ...rest,
        ],
      })
    ).status,
  ).toBe(403);
  expect(rpc).not.toHaveBeenCalled();
  row
    .mockResolvedValueOnce({ data: { final: null } })
    .mockResolvedValueOnce({ data: { final: { session } } });
  rpc.mockResolvedValue({ data: null });
  expect((await submit(session)).status).toBe(200);
  expect(rpc).toHaveBeenCalledTimes(1);
});
