import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AttemptRepository } from "./device";
let browser: SupabaseClient | undefined;
export function client() {
  return (browser ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { storageKey: "anvaya.auth", detectSessionInUrl: false } },
  ));
}
export async function optIn() {
  const {
    data: { session },
  } = await client().auth.getSession();
  if (!session) {
    const { error } = await client().auth.signInAnonymously();
    if (error) throw Error("authentication");
  }
}
export async function api<T>(
  route: string,
  body: object,
  attempt?: string,
): Promise<T> {
  const {
    data: { session },
  } = await client().auth.getSession();
  if (!session) throw Error("authentication");
  const r = await fetch("/api/" + route, {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(25000),
    headers: {
      authorization: "Bearer " + session.access_token,
      "content-type": attempt ? "audio/wav" : "application/json",
      ...(attempt ? { "x-attempt": attempt } : {}),
    },
    body: attempt ? (body as ArrayBuffer) : JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data as T;
}
export const online: AttemptRepository = {
  async submit(id, session) {
    await api("attempts", { op: "submit", id, session });
  },
};
