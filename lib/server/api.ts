import "server-only";
import { isDeepStrictEqual } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { getItem } from "../../content/equilibrium/items";
import { report, session } from "../diagnostics/engine";
import { Failure, gemini, sarvam } from "../providers/remote";
import { checkWav } from "../providers/wav";
const env = process.env;
const positive = (s?: string) => (s && /^\d{1,6}$/.test(s) ? Number(s) : 0);
function limits(kind: "speech" | "ai") {
  const prefix = kind === "ai" ? "AI" : "SPEECH";
  return {
    kind,
    daily: positive(env[prefix + "_DAILY_REQUEST_LIMIT"]),
    window: positive(env[prefix + "_PER_USER_WINDOW_LIMIT"]),
  };
}
export function capabilities() {
  const configured = !!(
    env.NEXT_PUBLIC_SUPABASE_URL &&
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
    env.SUPABASE_SECRET_KEY
  );
  return {
    classroom: configured && env.CLASSROOM_ENABLED === "true",
    ai: !!(
      configured &&
      env.LIVE_AI_ENABLED === "true" &&
      env.GEMINI_API_KEY &&
      env.GEMINI_MODEL &&
      limits("ai").daily &&
      limits("ai").window
    ),
    speech: !!(
      configured &&
      env.VOICE_ENABLED === "true" &&
      env.SARVAM_API_KEY &&
      env.SARVAM_STT_MODEL &&
      limits("speech").daily &&
      limits("speech").window
    ),
  };
}
export const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
async function bounded(req: Request, max: number) {
  if (Number(req.headers.get("content-length")) > max)
    throw new Failure("size");
  const reader = req.body?.getReader();
  if (!reader) throw new Failure("input");
  const bytes = new Uint8Array(max);
  let n = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (n + value.length > max) {
      await reader.cancel();
      throw new Failure("size");
    }
    bytes.set(value, n);
    n += value.length;
  }
  return bytes.slice(0, n);
}
const id = z.uuid(),
  item = z.string().regex(/^D(0[1-9]|1[0-2])$/);
const command = z.discriminatedUnion("op", [
  z.strictObject({ op: z.literal("list") }),
  z.strictObject({ op: z.literal("practice"), item }),
  z.strictObject({ op: z.literal("create"), item }),
  z.strictObject({
    op: z.literal("join"),
    id,
    alias: z.string().trim().min(1).max(36),
  }),
  z.strictObject({ op: z.literal("close"), id }),
  z.strictObject({ op: z.literal("delete"), id, confirm: z.literal(true) }),
  z.strictObject({ op: z.literal("review"), id, note: z.string().max(600) }),
  z.strictObject({ op: z.literal("submit"), id, session }),
]);
export async function handle(
  req: Request,
  route: "classrooms" | "attempts" | "diagnose" | "transcribe",
) {
  try {
    const caps = capabilities();
    if (
      !(route === "classrooms"
        ? caps.classroom
        : route === "attempts"
          ? caps.classroom || caps.ai || caps.speech
          : route === "diagnose"
            ? caps.ai
            : caps.speech)
    )
      return reply({ error: "unavailable" }, 503);
    const auth = req.headers.get("authorization");
    if (!auth?.startsWith("Bearer ") || auth.length > 8192)
      return reply({ error: "authentication" }, 401);
    const opts = {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    };
    const url = env.NEXT_PUBLIC_SUPABASE_URL!;
    const db = createClient(url, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      ...opts,
      global: { headers: { Authorization: auth } },
    });
    const {
      data: { user },
      error,
    } = await db.auth.getUser(auth.slice(7));
    if (error || !user) return reply({ error: "authentication" }, 401);
    async function write(op: string, target: string | null, payload: unknown) {
      const server = createClient(url, env.SUPABASE_SECRET_KEY!, opts);
      const { data, error } = await server.rpc("lab_write", {
        actor: user!.id,
        op,
        target,
        payload,
      });
      if (error) throw new Failure("unavailable");
      if (!data) throw new Failure(op === "reserve" ? "limit" : "denied");
      return data;
    }
    async function owned(attempt: string, allowFinal = false) {
      const { data } = await db
        .from("attempts")
        .select("id,item,proposal,final")
        .eq("id", attempt)
        .eq("learner", user!.id)
        .maybeSingle();
      if (!data || (!allowFinal && data.final)) throw new Failure("denied");
      return data;
    }
    if (route === "transcribe") {
      if (req.headers.get("content-type") !== "audio/wav")
        throw new Failure("input");
      const target = id.parse(req.headers.get("x-attempt"));
      await owned(target);
      const bytes = await bounded(req, 640044);
      checkWav(bytes);
      await write("reserve", target, limits("speech"));
      return reply(await sarvam(bytes, req.signal));
    }
    const input = JSON.parse(
      new TextDecoder().decode(await bounded(req, 16384)),
    );
    if (route === "diagnose") {
      const cmd = z
        .strictObject({ id, text: z.string().min(1).max(600) })
        .parse(input);
      if (!cmd.text.trim()) throw new Failure("input");
      const attempt = await owned(cmd.id);
      await write("reserve", cmd.id, limits("ai"));
      const result = await gemini(getItem(attempt.item), cmd.text, req.signal);
      await write("proposal", cmd.id, { ...result, text: cmd.text });
      return reply(result);
    }
    const cmd = command.parse(input);
    if (
      (route === "attempts") !==
      (cmd.op === "submit" || cmd.op === "practice")
    )
      throw new Failure("input");
    if (cmd.op === "practice" && !caps.ai && !caps.speech)
      throw new Failure("denied");
    if (cmd.op === "submit") {
      if (!caps.classroom) throw new Failure("denied");
      const a = await owned(cmd.id, true),
        first = cmd.session.events[0];
      const result = report(cmd.session);
      function receipt(final: { session: unknown } | null) {
        if (!isDeepStrictEqual(final?.session, result.session))
          throw new Failure("denied");
        return reply({ ok: true });
      }
      if (a.final) return receipt(a.final);
      if (first?.type === "initial" && first.proposal) {
        if (
          first.text !== a.proposal?.text ||
          !isDeepStrictEqual(first.proposal, a.proposal.proposal)
        )
          throw new Failure("denied");
      }
      try {
        return reply(
          await write("submit", cmd.id, {
            session: result.session,
            signal: result.signal,
            correct: result.correct,
            passed: result.result.passed,
          }),
        );
      } catch (error) {
        if (!(error instanceof Failure) || error.message !== "denied")
          throw error;
        // A concurrent identical submit may have acquired the row lock first.
        return receipt((await owned(cmd.id, true)).final);
      }
    }
    if (cmd.op === "list") {
      if (user.is_anonymous || !user.email_confirmed_at)
        throw new Failure("denied");
      const { data, error } = await db
        .from("rooms")
        .select(
          "id,code,item,active,enrollments(alias,attempts(id,final,reviews(note)))",
        )
        .eq("owner", user.id);
      if (error) throw new Failure("unavailable");
      return reply(data);
    }
    return reply(await write(cmd.op, "id" in cmd ? cmd.id : null, cmd));
  } catch (e) {
    const error = e instanceof Failure ? e.message : "input";
    return reply(
      { error },
      error === "size"
        ? 413
        : error === "limit" || error === "quota"
          ? 429
          : error === "denied"
            ? 403
            : error === "input"
              ? 400
              : 503,
    );
  }
}
