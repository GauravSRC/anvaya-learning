"use client";
import { useState } from "react";
import { report, type Session, isFamily } from "../lib/diagnostics/engine";
import { download } from "../lib/persistence/device";
import { useCopy } from "./Shell";
import { Report, nextAction, meaning, interpretationLabel } from "./Report";
export type Entry = {
  alias: string;
  session: Session;
  id?: string;
  note?: string;
};
export function Classroom({
  rows,
  annotate,
}: {
  rows: Entry[];
  annotate?: (id: string, note: string) => Promise<void>;
}) {
  const t = useCopy(),
    [filter, set] = useState(""),
    [open, show] = useState("");
  const data = rows.map((e) => {
    const r = report(e.session);
    return {
      ...e,
      r,
      group:
        r.signal === "supported" && isFamily(r.initial.reason)
          ? r.initial.reason
          : r.signal === "supported"
            ? "sound" as const
            : "unresolved" as const,
    };
  });
  const groups = [...new Set(data.map((d) => d.group))];
  return (
    <div className="stack">
      <div className="row between flow">
        <span className="small">
          <strong className="stat">{rows.length}</strong>{" "}
          {t("submitted reports|जमा रिपोर्ट")}
        </span>
        <button
          disabled={!rows.length}
          className="btn secondary"
          onClick={() => download(data, "anvaya-classroom.json")}
        >
          {t("Export JSON|JSON डाउनलोड")}
        </button>
      </div>
      {!rows.length ? (
        <p>{t("No submissions yet.|अभी कोई उत्तर जमा नहीं हुआ।")}</p>
      ) : (
        <>
          <div className="row flow">
            <button
              className={"btn " + (!filter ? "" : "secondary")}
              onClick={() => set("")}
            >
              {t("All|सभी")}
            </button>
            {groups.map((g) => (
              <button
                key={g}
                className={"btn " + (filter === g ? "" : "secondary")}
                onClick={() => set(g)}
              >
                {g === "unresolved"
                  ? t("Unresolved|अनिर्णीत")
                  : g === "sound"
                    ? t("Supported reasoning|समर्थित तर्क")
                    : t(meaning(g, "|"))}{" "}
                · {data.filter((d) => d.group === g).length}
              </button>
            ))}
          </div>
          {data
            .filter((d) => !filter || d.group === filter)
            .map(({ alias, r, session, id, note }) => {
              const k = id || alias;
              return (
                <article className="panel stack" key={k}>
                  <div className="row between flow">
                    <h3>{alias}</h3>
                    <span className={r.initial.reason === "sound" && r.signal === "supported" ? "tag" : "tag warn"}>{t(interpretationLabel(r))}</span>
                  </div>
                  <p>
                    {t(r.item.answers[r.initial.answer])} ·{" "}
                    {t(meaning(r.initial.reason, r.item.sound))}
                  </p>
                  <div>
                    <div className="micro">
                      {t("Selected probe|चुनी जाँच")} · {r.probe.id}
                    </div>
                    <b>{t(r.probe.prompt)}</b>
                  </div>
                  <p>
                    {t("Next lesson|अगला पाठ")} · {t(nextAction(r))}
                  </p>
                  <button
                    className="btn secondary self-start"
                    aria-expanded={open === k}
                    onClick={() => show(open === k ? "" : k)}
                  >
                    {t(
                      open === k
                        ? "Close report|रिपोर्ट बंद करें"
                        : "Inspect evidence|प्रमाण देखें",
                    )}
                  </button>
                  {open === k && (
                    <>
                      <Report session={session} />
                      {id && annotate && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            void annotate(
                              id,
                              String(new FormData(e.currentTarget).get("note")),
                            );
                          }}
                        >
                          <label>
                            Instructor review
                            <textarea
                              name="note"
                              maxLength={600}
                              defaultValue={note}
                            />
                          </label>
                          <button className="btn">Save note</button>
                        </form>
                      )}
                    </>
                  )}
                </article>
              );
            })}
        </>
      )}
    </div>
  );
}
