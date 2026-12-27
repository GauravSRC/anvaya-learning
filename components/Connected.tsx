"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { items } from "../content/equilibrium/items";
import type { Session } from "../lib/diagnostics/engine";
import { device, fresh } from "../lib/persistence/device";
import { api, client, optIn } from "../lib/persistence/online";
import { Classroom } from "./Classroom";
import { useCopy } from "./Shell";
type Room = {
  id: string;
  code: string;
  active: boolean;
  item: string;
  enrollments: {
    alias: string;
    attempts: {
      id: string;
      final: { session: Session };
      reviews: { note: string } | null;
    }[];
  }[];
};
export default function Connected({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const t = useCopy(),
    [rooms, set] = useState<Room[]>(),
    [code, enter] = useState(""),
    [msg, say] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    if (enabled) {
      const hash = location.hash.slice(1);
      if (hash) queueMicrotask(() => enter(hash));
    }
  }, [enabled]);
  async function act(fn: () => Promise<void>) {
    wait(true);
    say("");
    try {
      await fn();
    } catch {
      say(
        t(
          "Unavailable or denied. Check sign-in, enrollment and connection.|सेवा उपलब्ध नहीं या अनुमति नहीं मिली। खाता, नामांकन और कनेक्शन जाँचें।",
        ),
      );
    } finally {
      wait(false);
    }
  }
  async function reload() {
    set(await api<Room[]>("classrooms", { op: "list" }));
  }
  function manage(body: object) {
    return act(async () => {
      await api("classrooms", body);
      await reload();
      say("Saved");
    });
  }
  return (
    <div className="page narrow stack">
      <h1>{t("Connected classroom|ऑनलाइन कक्षा")}</h1>
      {!enabled ? (
        <p className="note warn">
          {t(
            "Classroom sign-in is not configured on this deployment. Use the sample classroom or local practice.|इस साइट पर कक्षा के लिए साइन इन उपलब्ध नहीं है। नमूना कक्षा या स्थानीय अभ्यास चुनें।",
          )}
        </p>
      ) : (
        <>
          {!rooms ? (
            <>
              <form
                className="panel stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  const alias = new FormData(e.currentTarget).get("alias");
                  if (
                    !confirm(
                      t(
                        "Join and replace local practice? Export first to keep it.|कक्षा में जुड़ें और स्थानीय अभ्यास बदलें? पहले प्रति रख लें।",
                      ),
                    )
                  )
                    return;
                  void act(async () => {
                    await optIn();
                    const r = await api<{
                      id: string;
                      item: string;
                      locked: boolean;
                    }>("classrooms", { op: "join", id: code.trim(), alias });
                    if (r.locked) {
                      say("Already submitted");
                      return;
                    }
                    device.save({
                      ...fresh(r.item),
                      online: r.id,
                      joined: true,
                    });
                    router.push("/learn");
                  });
                }}
              >
                <h2>{t("Join an assignment|कार्य में जुड़ें")}</h2>
                <p>
                  {t(
                    "Use an alias. Joining may create an anonymous account. Submit your report separately. Clearing browser data loses access.|उपनाम चुनें। जुड़ने पर अनाम खाता बन सकता है। रिपोर्ट अलग से जमा करें। ब्राउज़र डेटा मिटाने पर पहुँच खो जाएगी।",
                  )}
                </p>
                <label>
                  {t("Join code|कोड")}
                  <input
                    required
                    value={code}
                    onChange={(e) => enter(e.target.value)}
                  />
                </label>
                <label>
                  {t("Alias|उपनाम")}
                  <input required name="alias" maxLength={36} />
                </label>
                <button className="btn" disabled={busy}>
                  {t("Join classroom|कक्षा में जुड़ें")}
                </button>
              </form>
              <form
                className="panel stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  void act(async () => {
                    const { error } = await client().auth.signInWithPassword({
                      email: String(f.get("email")),
                      password: String(f.get("password")),
                    });
                    if (error) throw error;
                    await reload();
                  });
                }}
              >
                <h2>Instructor sign-in</h2>
                <label>
                  Email
                  <input
                    type="email"
                    name="email"
                    required
                    autoComplete="username"
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    name="password"
                    required
                    autoComplete="current-password"
                  />
                </label>
                <button className="btn" disabled={busy}>
                  Sign in
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="row flow">
                <button className="btn secondary" onClick={() => act(reload)}>
                  Refresh
                </button>
                <button
                  className="link"
                  onClick={() =>
                    act(async () => {
                      await client().auth.signOut({ scope: "local" });
                      set(undefined);
                    })
                  }
                >
                  Sign out
                </button>
              </div>
              <form
                className="panel stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  void manage({
                    op: "create",
                    item: new FormData(e.currentTarget).get("item"),
                  });
                }}
              >
                <label>
                  Question
                  <select name="item">
                    {items.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.id} · {t(i.prompt)}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="btn" disabled={busy}>
                  Create assignment
                </button>
              </form>
              {rooms.map((r) => (
                <section className="stack panel" key={r.id}>
                  <h2>
                    {r.item} · {r.enrollments.length} enrolled
                  </h2>
                  {r.active ? (
                    <>
                      <label>
                        Join link
                        <input
                          readOnly
                          value={location.origin + "/instructor#" + r.code}
                          onFocus={(e) => e.target.select()}
                        />
                      </label>
                      <button
                        className="link"
                        onClick={() => manage({ op: "close", id: r.id })}
                      >
                        Close enrollment
                      </button>
                    </>
                  ) : (
                    <p>Enrollment closed</p>
                  )}
                  <Classroom
                    rows={r.enrollments.flatMap((e) =>
                      e.attempts.map((a) => ({
                        alias: e.alias,
                        id: a.id,
                        session: a.final.session,
                        note: a.reviews?.note,
                      })),
                    )}
                    annotate={(id, note) => manage({ op: "review", id, note })}
                  />
                  <button
                    className="link"
                    onClick={() => {
                      if (
                        confirm(
                          "Permanently delete this assignment, enrollments, notes and submissions?",
                        )
                      )
                        void manage({ op: "delete", id: r.id, confirm: true });
                    }}
                  >
                    Delete classroom
                  </button>
                </section>
              ))}
            </>
          )}
          <p role="status">{busy ? "…" : msg}</p>
        </>
      )}
      <Link className="btn secondary" href="/instructor/demo">
        {t("View sample classroom|नमूना कक्षा देखें")}
      </Link>
      <Link href="/learn" className="link">
        {t("Open diagnostic|जाँच खोलें")}
      </Link>
    </div>
  );
}
