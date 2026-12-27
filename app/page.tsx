"use client";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardPenLine,
  ScanSearch,
  FlaskConical,
  NotebookTabs,
  UsersRound,
} from "lucide-react";
import { useCopy } from "../components/Shell";
import { Molecules } from "../components/Molecules";
export default function Home() {
  const t = useCopy();
  const phases = [
    [
      ClipboardPenLine,
      "Explain|समझाएँ",
      "Choose an answer and give your reason.|उत्तर चुनें और अपना कारण बताएँ।",
    ],
    [
      ScanSearch,
      "Predict|अनुमान लगाएँ",
      "Predict what a follow-up test will show.|बताएँ कि जाँच में क्या दिखेगा।",
    ],
    [
      FlaskConical,
      "Experiment|प्रयोग करें",
      "Watch the reaction and revisit your idea.|अभिक्रिया देखें और फिर से सोचें।",
    ],
    [
      NotebookTabs,
      "Apply|लागू करें",
      "Try a new problem and review the evidence.|नया प्रश्न हल करें और प्रमाण देखें।",
    ],
  ] as const;
  return (
    <>
      <section className="hero">
        <div>
          <div className="micro">
            <span className="line" />
            {t("Chemistry lab  /  Equilibrium|रसायन प्रयोगशाला  /  साम्य")}
          </div>
          <h1>
            {t("Make reasoning|अपनी सोच को")}{" "}
            <span>
              {t("visible.|सामने लाएँ।")}
              <svg viewBox="0 0 240 18" aria-hidden="true">
                <path d="M3 14Q87 -2 236 8Q125 6 24 17Z" fill="#eea23c" />
              </svg>
            </span>
          </h1>
          <p className="lead">
            {t(
              "Two learners give the same correct answer. Which question would you ask each one?|दो विद्यार्थी एक ही सही उत्तर देते हैं। आप दोनों से कौन से अलग सवाल पूछेंगे?",
            )}
          </p>
          <div className="branches">
            <div>
              <b>A</b>
              <span>{t("“The reactions stopped.”|“अभिक्रियाएँ रुक गईं।”")}</span>
              <ArrowRight aria-hidden="true" />
              <strong>{t("Count conversions|बदलाव गिनें")}</strong>
            </div>
            <div>
              <b>B</b>
              <span>{t("“Concentrations match.”|“सांद्रताएँ समान हैं।”")}</span>
              <ArrowRight aria-hidden="true" />
              <strong>{t("Compare meters|मीटर की तुलना करें")}</strong>
            </div>
          </div>
          <div className="row ctas">
            <Link className="btn" href="/learn">
              {t("Try a 5-minute diagnostic|5 मिनट की जाँच करें")} <ArrowRight />
            </Link>
            <Link className="btn secondary" href="/instructor/demo">
              <UsersRound />
              {t("View sample classroom|नमूना कक्षा देखें")}
            </Link>
          </div>
          <p className="small">
            {t(
              "No login or API key  ·  English, हिन्दी & Hinglish|बिना खाते या API कुंजी के  ·  English, हिन्दी और Hinglish",
            )}
          </p>
        </div>
        <Molecules />
      </section>
      <section className="process">
        <div className="micro">{t("Inside the diagnostic|जाँच के चरण")}</div>
        <div className="steps">
          {phases.map(([Icon, title, desc], i) => (
            <div key={title}>
              <div className="row">
                <Icon />
                <span className="num">0{i + 1}</span>
              </div>
              <h3>{t(title)}</h3>
              <p>{t(desc)}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
