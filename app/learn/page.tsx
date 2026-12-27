"use client";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, HardDrive, RotateCcw } from "lucide-react";
import { useCopy } from "../../components/Shell";
import { Report, confidence, meaning } from "../../components/Report";
import { Experiment } from "../../components/Experiment";
import { Choices } from "../../components/Choices";
import { Voice } from "../../components/Voice";
import { optIn, api, online } from "../../lib/persistence/online";
import { evidence, type Claims } from "../../lib/diagnostics/engine";
import {
  device,
  fresh,
  type Work,
  type Draft,
} from "../../lib/persistence/device";
import { getItem, items, transferFor } from "../../content/equilibrium/items";
import { type Copy, type Reason } from "../../content/equilibrium/map";
import { append, interpret, type Input } from "../../lib/diagnostics/engine";

const labels = [
  "Explain|तर्क",
  "Predict|अनुमान",
  "Observe|अवलोकन",
  "Revise|संशोधन",
  "Apply|प्रयोग",
  "Report|रिपोर्ट",
] as const;
export default function Learn() {
  const t = useCopy(),
    [w, setWork] = useState<Work>(),
    [status, statusTo] = useState<"saved" | "memory" | "new" | "invalid">(
      "new",
    );
  const [confirm, ask] = useState(false);
  const [caps, enable] = useState({ ai: false, speech: false }),
    [busy, wait] = useState(false),
    [message, say] = useState("");
  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json())
      .then(enable)
      .catch(() => {});
  }, []);
  async function connect(fn: () => Promise<void>) {
    wait(true);
    say("");
    try {
      await fn();
    } catch (error) {
      const key = error instanceof Error ? error.message : "";
      say(
        t(
          key === "limit" || key === "quota"
            ? "Request limit reached. Your draft is safe.|सीमा पूरी हुई। आपका उत्तर सुरक्षित है।"
            : key === "authentication"
              ? "Sign-in failed. Your draft is safe.|साइन इन विफल। आपका उत्तर सुरक्षित है।"
              : "Online service unavailable. Continue with saved choices.|ऑनलाइन सेवा उपलब्ध नहीं। विकल्पों से आगे बढ़ें।",
        ),
      );
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const found = device.load();
        setWork(found ?? fresh());
        if (found) statusTo("saved");
      } catch (error) {
        setWork(fresh());
        statusTo(
          error instanceof DOMException && error.name === "SecurityError"
            ? "memory"
            : "invalid",
        );
      }
    });
  }, []);
  function update(next: Work, reset = false) {
    setWork(next);
    if (status === "invalid" && !reset) return;
    try {
      device.save(next);
      statusTo("saved");
    } catch {
      statusTo("memory");
    }
  }
  if (!w)
    return (
      <div role="status" className="page narrow stack min-h-screen">
        {t("Opening your lab…|प्रयोगशाला खुल रही है…")}
        <div className="panel stack" aria-hidden="true">
          {[70, 100, 100, 100].map((width, i) => (
            <div
              key={i}
              className="rounded-xl bg-[var(--soft)] h-12"
              style={{ width: width + "%" }}
            />
          ))}
        </div>
      </div>
    );
  const { session: s, draft: d } = w,
    item = getItem(s.item),
    task = transferFor(item),
    phase = s.events.length,
    r = interpret(s);
  const draft = (patch: Partial<Draft>) =>
    update({ ...w, draft: { ...d, ...patch } });
  const reset = (id = "D01") => {
    update(fresh(id), true);
    say("");
    ask(false);
    window.scrollTo(0, 0);
  };
  const prompt = [
    item.prompt,
    r?.probe.prompt,
    "Observe the reaction|अभिक्रिया देखें",
    "What changed in your thinking?|आपकी सोच में क्या बदला?",
    task.prompt,
  ] as const;
  const grounds: Reason[] = [
    item.eligible[0],
    "sound",
    ...item.eligible.slice(1),
    "unsure",
    "mixed",
    "slip",
    "outside",
  ];
  const options = (choices: Copy[]) =>
    choices.map((a, i) => [i, t(a)] as const);
  const actions = [
    "Continue|आगे बढ़ें",
    "Commit prediction|अनुमान दर्ज करें",
    "Revise my explanation|तर्क संशोधित करें",
    "Try a new problem|नया प्रश्न हल करें",
    "See evidence report|प्रमाण रिपोर्ट देखें",
  ] as const;
  function submit(timestamp: number) {
    if (!w) return;
    const at = Math.max(timestamp, s.events.at(-1)?.at ?? 0),
      text = d.text ?? "";
    let event: Input;
    if (phase === 0) {
      if (!d.clarify) {
        draft({ clarify: true });
        window.scrollTo(0, 0);
        requestAnimationFrame(() =>
          document
            .getElementById("stage-title")
            ?.focus({ preventScroll: true }),
        );
        return;
      }
      event = {
        type: "initial",
        at,
        text,
        answer: d.answer!,
        confidence: d.confidence!,
        reason: d.reason!,
        proposal: d.proposal,
      };
    } else if (phase === 1)
      event = { type: "prediction", at, probe: r!.probe.id, choice: d.answer! };
    else if (phase === 2) event = { type: "observe", at };
    else if (phase === 3) event = { type: "revision", at, text };
    else
      event = {
        type: "transfer",
        at,
        text,
        answer: d.answer!,
        ground: d.ground!,
      };
    update({ ...w, session: append(s, event), draft: {} });
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      document.getElementById("stage-title")?.focus({ preventScroll: true }),
    );
  }
  const note = (title: Copy, required = false) => (
    <label>
      {t(title)}
      <textarea
        maxLength={600}
        required={required}
        placeholder={t(
          "Write in English, हिन्दी or Hinglish…|English, हिन्दी या Hinglish में लिखें…",
        )}
        value={d.text ?? ""}
        onChange={(e) => draft({ text: e.target.value })}
      />
    </label>
  );
  return (
    <div className="page narrow stack">
      <div className="row flow between">
        <span className="micro">
          {t("Equilibrium lab|साम्य प्रयोगशाला")} · {item.id}
        </span>
        <span className="row small">
          <HardDrive size={16} />
          {t(
            status === "saved"
              ? "Saved on this device|इस डिवाइस पर सहेजा"
              : status === "new"
                ? "Local practice|स्थानीय अभ्यास"
                : status === "invalid"
                  ? "Incompatible save · Memory only|पुराना डेटा नहीं खुला · केवल अस्थायी"
                  : "Storage unavailable · Memory only|संग्रह उपलब्ध नहीं · केवल अस्थायी",
          )}
        </span>
      </div>
      {status === "invalid" && (
        <p role="alert" className="note warn">
          {t(
            "Existing data could not be read. Reset to enable saving.|पुराना डेटा पढ़ा नहीं गया। सहेजने के लिए फिर से शुरू करें।",
          )}
        </p>
      )}
      <ol className="progress">
        {labels.map((name, i) => (
          <li
            key={name}
            className={phase > i ? "done" : ""}
            aria-current={phase === i ? "step" : undefined}
          >
            {t(name)}
          </li>
        ))}
      </ol>
      {message && (
        <p className="note" role="status">
          {message}
        </p>
      )}
      {w.joined && (
        <p className="small">
          {w.submitted
            ? t("Submitted to instructor|शिक्षक को जमा किया गया")
            : t(
                "Classroom · Report stays here until you submit it.|कक्षा · जमा करने तक रिपोर्ट यहीं रहेगी।",
              )}
        </p>
      )}
      {phase === 5 && w.online && w.joined && !w.submitted && (
        <button
          disabled={busy}
          className="btn"
          onClick={() =>
            connect(async () => {
              await online.submit(w.online!, s);
              update({ ...w, submitted: true });
            })
          }
        >
          {busy
            ? t("Submitting…|जमा हो रहा है…")
            : t("Submit final report to instructor|अंतिम रिपोर्ट शिक्षक को भेजें")}
        </button>
      )}
      {phase < 5 ? (
        <form
          inert={busy}
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            // DOM event timestamps are relative to this page's performance origin.
            submit(Math.floor(performance.timeOrigin + e.timeStamp));
          }}
        >
          <section
            className="panel stack reveal"
            key={phase + String(d.clarify)}
          >
            <div className="row between flow">
              <span className="formula">A₂ ⇌ 2 A</span>
              <small>
                {t("Sealed gas · Fixed temperature|बंद पात्र में गैस · स्थिर तापमान")}
              </small>
            </div>
            {phase === 1 && (
              <p className="small">
                {t(
                  "Let’s check what you mean. Predict before seeing the readings.|अपना विचार जाँचें। माप देखने से पहले अनुमान लगाएँ।",
                )}
              </p>
            )}
            <h2 tabIndex={-1} id="stage-title">
              {t(prompt[phase]!)}
            </h2>
            {phase === 0 && !d.clarify && (
              <>
                <Choices
                  title={t("Your answer|आपका उत्तर")}
                  options={options(item.answers)}
                  value={d.answer}
                  onPick={(answer) => draft({ answer })}
                />
                <Choices
                  pills
                  title={t("How sure are you?|कितना भरोसा है?")}
                  options={(
                    Object.keys(confidence) as (keyof typeof confidence)[]
                  ).map((k) => [k, t(confidence[k])] as const)}
                  value={d.confidence}
                  onPick={(confidence) => draft({ confidence })}
                />
                {note(
                  "Why? Write a thought or choose a reason next.|क्यों? तर्क लिखें या अगले चरण में कारण चुनें।",
                )}
                {(caps.ai || caps.speech) && !w.online && (
                  <div className="stack gap-sm">
                    <small>
                      {t(
                        "Optional. Create an anonymous session to enable online tools. Clearing browser data can lose access.|वैकल्पिक। ऑनलाइन साधनों के लिए अनाम सत्र बनाएँ। ब्राउज़र डेटा मिटाने पर पहुँच खो सकती है।",
                      )}
                    </small>
                    <button
                      type="button"
                      className="link"
                      disabled={busy}
                      onClick={() =>
                        connect(async () => {
                          await optIn();
                          const a = await api<{ id: string }>("attempts", {
                            op: "practice",
                            item: item.id,
                          });
                          update({ ...w, online: a.id });
                        })
                      }
                    >
                      {t("Enable online interpretation|ऑनलाइन व्याख्या चालू करें")}
                    </button>
                  </div>
                )}
                {w.online && caps.speech && (
                  <Voice attempt={w.online} edit={(text) => draft({ text })} />
                )}
                {w.online && caps.ai && (
                  <button
                    type="button"
                    className="btn secondary"
                    disabled={
                      busy ||
                      !d.text?.trim() ||
                      d.answer === undefined ||
                      !d.confidence
                    }
                    onClick={() =>
                      connect(async () => {
                        const out = await api<{ proposal: Claims }>(
                          "diagnose",
                          { id: w.online, text: d.text },
                        );
                        evidence(out.proposal, d.text!, item);
                        draft({ proposal: out.proposal, clarify: true });
                      })
                    }
                  >
                    {busy
                      ? "…"
                      : t(
                          "Send explanation to Gemini for review|व्याख्या के लिए तर्क Gemini को भेजें",
                        )}
                  </button>
                )}
                <small>
                  {t(
                    "Local practice saves your words for review. Choose a reason next to guide the experiment.|स्थानीय अभ्यास में आपके शब्द समीक्षा के लिए सहेजे जाते हैं। आगे प्रयोग के लिए कारण चुनें।",
                  )}
                </small>
              </>
            )}
            {phase === 0 && d.clarify && (
              <>
                <p>
                  {t(item.answers[d.answer!])} · {t(confidence[d.confidence!])}
                </p>
                {d.text && <blockquote>{d.text}</blockquote>}
                {d.proposal && (
                  <div className="note">
                    {t(
                      "Gemini’s tentative reading. Check it and choose your own reason.|Gemini का अनुमान। इसे जाँचें और अपना तर्क चुनें।",
                    )}
                    <p>
                      {t(
                        meaning(
                          evidence(d.proposal, d.text!, item).suggestion,
                          item.sound,
                        ),
                      )}
                    </p>
                    {d.proposal.claims.map((c, i) => (
                      <span key={i}>“{c.quote}” </span>
                    ))}
                  </div>
                )}
                <Choices
                  title={t(
                    item.id === "D01"
                      ? "What does “balanced” mean to you?|आपके लिए ‘संतुलन’ का क्या मतलब है?"
                      : "Which reason is closest to yours?|आपके तर्क के सबसे करीब कौन सा कारण है?",
                  )}
                  options={grounds.map(
                    (id) => [id, t(meaning(id, item.sound))] as const,
                  )}
                  value={d.reason}
                  onPick={(reason) => draft({ reason })}
                />
                <button
                  type="button"
                  className="link self-start"
                  onClick={() => draft({ clarify: false, proposal: undefined })}
                >
                  {t("Edit answer|उत्तर बदलें")}
                </button>
              </>
            )}
            {phase === 1 && r && (
              <Choices
                title={t("Your prediction|आपका अनुमान")}
                options={options(r.probe.answers)}
                value={d.answer}
                onPick={(answer) => draft({ answer })}
              />
            )}
            {phase === 2 && r && (
              <>
                <div className="note">
                  <div className="row">
                    <CheckCircle2 className="verified" size={18} />
                    {t("Prediction recorded|अनुमान दर्ज हुआ")}
                  </div>
                  {t(r.probe.prompt)}
                  <br />“{t(r.probe.answers[r.choice!])}”
                </div>
                <Experiment
                  preset={r.probe.preset}
                  detector={r.probe.id === "events"}
                />
                <p>
                  {t("Original experiment|मूल प्रयोग")} · {t(r.probe.rationale)}
                </p>
              </>
            )}
            {phase === 3 && r && (
              <>
                <blockquote>
                  {r.initial.text || t(meaning(r.initial.reason, item.sound))}
                </blockquote>
                <p>{t(r.probe.rationale)}</p>
                {note(
                  "Explain what you would keep or change, and why.|क्या बदलेंगे या यथावत रखेंगे और क्यों?",
                  true,
                )}
              </>
            )}
            {phase === 4 && (
              <>
                <Choices
                  title={t("Your answer|आपका उत्तर")}
                  options={options(task.answers)}
                  value={d.answer}
                  onPick={(answer) => draft({ answer })}
                />
                {note(
                  "Explain your answer in your own words.|अपने शब्दों में उत्तर समझाएँ।",
                  true,
                )}
                <Choices
                  title={t(
                    "Which reasoning did you use?|कौन सा तर्क इस्तेमाल किया?",
                  )}
                  options={options(task.grounds)}
                  value={d.ground}
                  onPick={(ground) => draft({ ground })}
                />
              </>
            )}
          </section>
          <div className="row between flow actions">
            <span className="small">
              {t(labels[phase])} · {phase + 1}/5
            </span>
            <button
              type="submit"
              className="btn"
              disabled={busy || (phase >= 3 && !d.text?.trim())}
            >
              {t(actions[phase])}
              <ArrowRight />
            </button>
          </div>
        </form>
      ) : (
        <Report session={s} />
      )}
      <div className="noprint" inert={busy}>
        {phase === 0 && !w.joined && !d.clarify && (
          <details>
            <summary>{t("Choose another question|दूसरा प्रश्न चुनें")}</summary>
            <select
              aria-label={t("Question|प्रश्न")}
              value={item.id}
              onChange={(e) => {
                if (
                  !Object.keys(d).length ||
                  window.confirm(t("Replace your draft?|मौजूदा उत्तर हटाएँ?"))
                )
                  reset(e.target.value);
              }}
            >
              {items.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.id} · {t(q.prompt)}
                </option>
              ))}
            </select>
          </details>
        )}
        {!confirm ? (
          <button
            disabled={busy}
            className="plain small"
            onClick={() => ask(true)}
          >
            <RotateCcw />
            {t("Start over|फिर से शुरू करें")}
          </button>
        ) : (
          <div className="note warn stack">
            <span>
              {t(
                "Replace this practice session? Export first to keep a copy.|यह सत्र बदलें? प्रति रखने के लिए पहले डाउनलोड करें।",
              )}
            </span>
            <div className="row">
              <button className="btn" onClick={() => reset()}>
                {t("Start fresh|नया सत्र")}
              </button>
              <button className="btn secondary" onClick={() => ask(false)}>
                {t("Cancel|रद्द करें")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
