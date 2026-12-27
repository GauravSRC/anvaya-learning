import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";

it("isolates teachers and learners, locks submissions, enforces unique budget reservations", async () => {
  const db = new PGlite();
  const [teacher, other, one, two] = Array.from({ length: 4 }, () =>
    crypto.randomUUID(),
  );
  try {
    await db.exec(`create role anon;create role authenticated;create role service_role;
 create schema auth; grant usage on schema auth to authenticated;
 create table auth.users(id uuid primary key,is_anonymous boolean,email_confirmed_at timestamptz);
 create function auth.uid() returns uuid language sql as $$select current_setting('test.user')::uuid$$;
 create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('is_anonymous',current_setting('test.anon'))$$;
 insert into auth.users values ('${teacher}',false,now()),('${other}',false,now()),('${one}',true,null),('${two}',true,null);`);
    await db.exec(
      readFileSync("supabase/migrations/202612270001_lab.sql", "utf8"),
    );
    await db.exec(
      readFileSync("supabase/migrations/202612280001_attempts.sql", "utf8"),
    );
    // Simulate the restricted server operation separately from user-scoped queries.
    async function write(
      user: string,
      op: string,
      target: string | null = null,
      payload: object = {},
    ) {
      const q = await db.query<{ value: { id: string; code: string } | null }>(
        "select public.lab_write($1,$2,$3,$4) as value",
        [user, op, target, JSON.stringify(payload)],
      );
      return q.rows[0].value;
    }
    async function as(user: ReturnType<typeof crypto.randomUUID>, sql: string) {
      await db.exec(
        `set role authenticated;set "test.user"='${user}';set "test.anon"='${[one, two].includes(user)}';`,
      );
      try {
        return (await db.query(sql)).rows;
      } finally {
        await db.exec("reset role");
      }
    }
    const room = (await write(teacher, "create", null, { item: "D01" }))!;
    expect(await write(one, "create", null, { item: "D01" })).toBeNull();
    expect(await write(other, "delete", room.id)).toBeNull();
    const a = (await write(one, "join", room.code, { alias: "One" }))!,
      b = (await write(two, "join", room.code, { alias: "Two" }))!;
    expect((await write(one, "join", room.code, { alias: "copy" }))?.id).toBe(
      a.id,
    );
    expect(await as(other, "select * from rooms")).toHaveLength(0);
    expect(await as(teacher, "select * from attempts")).toHaveLength(0);
    expect(await as(two, "select * from attempts")).toHaveLength(1);
    expect(await as(one, "select * from enrollments")).toHaveLength(1);
    await expect(as(one, "update attempts set final='{}'")).rejects.toThrow();
    await expect(
      as(two, "select public.lab_write(null,null,null,null)"),
    ).rejects.toThrow();
    await expect(
      as(one, "select private.lab_write(null,null,null,null)"),
    ).rejects.toThrow();
    expect(
      (
        await db.query(
          "select has_function_privilege('anon','public.lab_write(uuid,text,uuid,jsonb)','execute') as guest, has_function_privilege('service_role','public.lab_write(uuid,text,uuid,jsonb)','execute') as server",
        )
      ).rows,
    ).toEqual([{ guest: false, server: true }]);
    const reserve = { kind: "ai", daily: 1, window: 1 };
    expect(await write(two, "reserve", a.id, reserve)).toBeNull();
    const requests = await Promise.all([
      write(one, "reserve", a.id, reserve),
      write(one, "reserve", a.id, reserve),
      write(two, "reserve", b.id, reserve),
    ]);
    expect(requests.filter(Boolean)).toHaveLength(1);
    expect(
      await write(one, "reserve", a.id, { ...reserve, kind: "speech" }),
    ).toBeTruthy();
    const payload = { session: { item: "D01" } };
    expect(
      await write(one, "proposal", a.id, { text: "discarded draft" }),
    ).toBeTruthy();
    expect(await as(teacher, "select proposal from attempts")).toEqual([]);
    expect(
      await write(one, "submit", a.id, { session: { item: "D02" } }),
    ).toBeNull();
    expect(await write(one, "submit", b.id, payload)).toBeNull();
    expect(await write(one, "submit", a.id, payload)).toBeTruthy();
    expect(await write(one, "submit", a.id, payload)).toBeNull();
    expect(await as(teacher, "select * from attempts")).toHaveLength(1);
    expect(await as(teacher, "select proposal from attempts")).toEqual([
      { proposal: null },
    ]);
    expect(await as(other, "select * from attempts")).toHaveLength(0);
    expect(await write(other, "review", a.id, { note: "test" })).toBeNull();
    expect(await write(teacher, "review", a.id, { note: "test" })).toBeTruthy();
    expect(await as(one, "select * from reviews")).toHaveLength(0);
    await write(teacher, "close", room.id);
    expect(await write(two, "join", room.code, { alias: "Two" })).toBeNull();
    expect(await write(teacher, "delete", room.id)).toBeTruthy();
    expect(await as(one, "select * from attempts")).toHaveLength(0);
    for (let i = 0; i < 8; i++)
      expect(await write(one, "practice", null, { item: "D01" })).toBeTruthy();
    expect(await write(one, "practice", null, { item: "D01" })).toBeNull();
    expect(await write(two, "practice", null, { item: "D01" })).toBeTruthy();
  } finally {
    await db.close();
  }
}, 60000);
