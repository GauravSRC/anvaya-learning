"use client";
import { Download, Printer } from "lucide-react";
import { useState } from "react";
import {
  actions,
  reasons,
  type Copy,
  type Reason,
} from "../content/equilibrium/map";
import { isFamily, report, type Session } from "../lib/diagnostics/engine";
import { download } from "../lib/persistence/device";
import { Table } from "./Experiment";
import { useCopy } from "./Shell";

export const confidence = {
  guess: "Guessing|अनुमान",
  part: "Partly sure|थोड़ा भरोसा",
  sure: "Sure|पूरा भरोसा",
} satisfies Record<string, Copy>;
export const signals = {
  supported: "Evidence supports this interpretation|प्रमाण इस व्याख्या के अनुरूप हैं",
  possible: "Possible misconception|संभावित गलत धारणा",
  mixed: "Mixed evidence|परस्पर विरोधी प्रमाण",
  unsure: "Needs clarification|स्पष्टीकरण चाहिए",
  outside: "Outside the supported scope|विषय की सीमा से बाहर",
  slip: "Possible calculation slip|संभव गणना त्रुटि",
} satisfies Record<string, Copy>;
export const meaning = (id: Reason, sound: Copy) =>
  id === "sound" ? sound : reasons[id];
export function interpretationLabel(r: ReturnType<typeof report>): Copy {
  if (r.signal !== "supported") return signals[r.signal];
  return r.initial.reason === "sound"
    ? "Reason and prediction fit the model|तर्क और अनुमान मॉडल से मेल खाते हैं"
    : "Prediction points to a misconception|अनुमान से गलत धारणा का संकेत मिला";
}
export function nextAction(r: ReturnType<typeof report>): Copy {
  if (r.signal === "possible")
    return "Repeat the prediction with a sketch. Explain what each possible reading would mean before drawing a conclusion.|चित्र बनाकर दोबारा अनुमान लगाएँ। निष्कर्ष से पहले हर सम्भावित माप का अर्थ समझाएँ।";
  if (r.signal === "mixed" || r.signal === "unsure" || r.signal === "outside")
    return "Describe what stays constant and what might still change. Compare your two statements with a teacher.|लिखें कि क्या स्थिर है और क्या बदल सकता है। दोनों कथनों पर शिक्षक से बात करें।";
  if (r.signal === "slip")
    return "Recalculate Q from concentrations and check the units at each step.|सांद्रताओं से Q फिर निकालें और हर चरण में इकाई जाँचें।";
  if (!r.result.passed && r.result.correct)
    return "Keep your answer. Explain why the other two reasons fail using a reading from the experiment.|उत्तर रखें। प्रयोग के माप से समझाएँ कि बाकी दोनों कारण क्यों गलत हैं।";
  if (r.result.passed && r.initial.reason === "sound")
    return "Repeat this test tomorrow with a different starting mixture and justify the direction before checking.|कल अलग शुरुआती मिश्रण से जाँच दोहराएँ और पहले दिशा का कारण बताएँ।";
  return actions[
    isFamily(r.initial.reason) ? r.initial.reason : r.item.eligible[0]
  ];
}
export function Report({
  session,
  synthetic = false,
}: {
  session: Session;
  synthetic?: boolean;
}) {
  const r = report(session),
    t = useCopy(),
    [saved, set] = useState(false);
  const { item, initial, probe, choice, observed, transfer, result } = r;
  const match = (ok: boolean) => t(ok ? "Correct|सही" : "Revisit|फिर देखें");
  const meaningOf = (id: Reason) => t(meaning(id, item.sound));
  return (
    <div className="stack reveal report">
      {synthetic && (
        <strong className="tag warn">
          {t(
            "Fictional example · No real learner data|काल्पनिक उदाहरण · वास्तविक विद्यार्थी का डेटा नहीं",
          )}
        </strong>
      )}
      <div className="row flow between">
        <h2 tabIndex={-1} id="stage-title">
          {t("Evidence report|प्रमाण रिपोर्ट")}
        </h2>
        <div className="row flow noprint">
          <button
            className="btn secondary"
            onClick={() => {
              download(
                { ...r, synthetic, nextAction: nextAction(r) },
                "anvaya-report.json",
              );
              set(true);
            }}
          >
            <Download />
            JSON
          </button>
          <button className="btn secondary" onClick={() => window.print()}>
            <Printer />
            {t("Print / PDF|प्रिंट / PDF")}
          </button>
        </div>
      </div>
      {saved && (
        <p role="status" className="small noprint">
          {t("JSON export prepared.|JSON फ़ाइल तैयार है।")}
        </p>
      )}
      <section className="panel stack">
        <div className="row between flow">
          <span className="micro">01 · {t("Initial response|पहला उत्तर")}</span>
          <span className="tag">
            {match(r.correct)} · {t(confidence[initial.confidence])}
          </span>
        </div>
        <h3>{t(item.prompt)}</h3>
        <b>{t(item.answers[initial.answer])}</b>
        {initial.text && <blockquote>{initial.text}</blockquote>}
        <p>
          {t("Selected reason|चुना गया कारण")} · {meaningOf(initial.reason)}
        </p>
        {r.source ? (
          <div className="note">
            {t(
              "Gemini proposal, reviewed by learner|जेमिनी का प्रस्ताव, विद्यार्थी ने समीक्षा की",
            )}
            {r.source.claims.map((c, i) => (
              <p key={i}>
                “{c.quote}” · {c.relation} · {meaningOf(c.idea)}
              </p>
            ))}
            <p>
              {t(
                "Exact quotes establish source only. Interpretation may be wrong.|उद्धरण केवल स्रोत बताते हैं। व्याख्या गलत हो सकती है।",
              )}
            </p>
          </div>
        ) : (
          <small>
            {t(
              "Authored choices. Free text is preserved for review and was not interpreted.|पूर्वनिर्धारित विकल्प। लिखा हुआ तर्क समीक्षा के लिए रखा गया है, उसकी व्याख्या नहीं की गई।",
            )}
          </small>
        )}
        <div
          className={
            "note " +
            (initial.reason !== "sound" || r.signal !== "supported"
              ? "warn"
              : "")
          }
        >
          {t(interpretationLabel(r))}
          {isFamily(initial.reason) && r.signal === "supported" && (
            <div>
              {t(
                "The prediction fits your original reason. The experiment shows a different result.|अनुमान आपके पहले तर्क से मेल खाता है। प्रयोग का परिणाम अलग है।",
              )}
            </div>
          )}
        </div>
        <p>
          <strong>{t("Model explanation|मॉडल की व्याख्या")} · </strong>
          {t(item.rationale)}
        </p>
      </section>
      <section className="panel stack">
        <span className="micro">
          02 · {t("Prediction & observation|अनुमान और अवलोकन")}
        </span>
        <h3>{t(probe.prompt)}</h3>
        <blockquote>{t(probe.answers[choice!])}</blockquote>
        <small>
          {new Date(session.events[1].at).toISOString()} ·{" "}
          {t("Recorded before reveal|प्रयोग दिखाने से पहले दर्ज")}
        </small>
        <b>{t("Why this question?|यह प्रश्न क्यों?")}</b>
        <p>
          {t(
            "These explanations predict different readings.|इन व्याख्याओं से अलग-अलग अनुमान मिलते हैं।",
          )}
        </p>
        {Array.from(new Set(r.pairs.flat())).map((id) => (
          <div className="small" key={id}>
            {meaningOf(id)} → {t(probe.answers[probe.expected[id]!])}
            {r.consistent.includes(id) ? " ✓" : ""}
          </div>
        ))}
        <p className="note">{t(probe.rationale)}</p>
        {observed && (
          <Table
            data={[
              { label: t("Before|पहले"), value: observed.before },
              { label: "0 s", value: observed.instant },
              { label: t("Limit|साम्य"), value: observed.final },
            ]}
          />
        )}
        <b>{t("Revised explanation|संशोधित तर्क")}</b>
        <blockquote>{r.revision}</blockquote>
      </section>
      <section className="panel stack">
        <span className="micro">03 · {t("Transfer|नया प्रयोग")}</span>
        <h3>{t(transfer.prompt)}</h3>
        <p>
          {match(result.correct)} · {t(transfer.answers[result.answer])}
        </p>
        <blockquote>{result.text}</blockquote>
        <p>
          {match(result.grounded)} · {t(transfer.grounds[result.ground])}
        </p>
        <b>
          {t(
            result.passed
              ? "Supported on this transfer task|इस नए प्रश्न पर समझ का प्रमाण मिला"
              : "Transfer not yet demonstrated on this item|इस प्रश्न पर समझ का पर्याप्त प्रमाण नहीं मिला",
          )}
        </b>
        <p>{t(transfer.rationale)}</p>
        {!result.passed && !result.correct && r.signal === "supported" && (
          <p>
            <strong>{t("Revisit the transfer|नया प्रश्न फिर देखें")}</strong> ·{" "}
            {t(actions[item.eligible[0]])}
          </p>
        )}
        <div className="note">
          {t(
            result.passed
              ? "Follow-up for another day|अगले दिन की जाँच"
              : "Next step|अगला चरण",
          )}{" "}
          · {t(nextAction(r))}
        </div>
        <small>
          {t(
            "Transfer uses the answer and selected reason. Written revisions need human review. One item cannot establish lasting mastery.|मूल्यांकन उत्तर और चुने तर्क पर आधारित है। लिखित संशोधन की मानवीय समीक्षा ज़रूरी है। एक प्रश्न से स्थायी समझ सिद्ध नहीं होती।",
          )}
        </small>
      </section>
    </div>
  );
}
