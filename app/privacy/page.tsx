"use client";
import { useState } from "react";
import { useCopy } from "../../components/Shell";
import { device, download } from "../../lib/persistence/device";
export default function Privacy() {
  const t = useCopy(),
    [message, set] = useState("");
  return (
    <div className="page narrow stack">
      <h1>{t("Privacy & data|निजता और डेटा")}</h1>
      <section className="panel stack">
        <h2>{t("On this device|इस डिवाइस पर")}</h2>
        <p>
          {t(
            "Practice saves one session and your draft in this browser without encryption. Anyone using this profile may see them. Avoid names and personal details. Reloading the site requires a connection.|अभ्यास का एक सत्र और अधूरा उत्तर इसी ब्राउज़र में बिना एन्क्रिप्शन के रहता है। इस प्रोफ़ाइल के दूसरे लोग इसे देख सकते हैं। नाम या निजी विवरण न डालें। पृष्ठ फिर से खोलने के लिए इंटरनेट चाहिए।",
          )}
        </p>
        <div className="row flow">
          <button
            className="btn secondary"
            onClick={() => {
              try {
                const w = device.load();
                if (w) {
                  download(w, "practice.json");
                  set(t("Export prepared|फ़ाइल तैयार है"));
                } else set(t("No saved session|सहेजा हुआ सत्र नहीं है"));
              } catch {
                set(t("Could not read storage|डेटा पढ़ा नहीं जा सका"));
              }
            }}
          >
            {t("Export practice|अभ्यास डाउनलोड करें")}
          </button>
          <button
            className="btn"
            onClick={() => {
              if (
                window.confirm(
                  t("Clear practice on this device?|इस डिवाइस से अभ्यास मिटाएँ?"),
                )
              )
                try {
                  device.clear();
                  set(t("Practice cleared|अभ्यास मिटाया गया"));
                } catch {
                  set(t("Could not clear storage|डेटा नहीं मिटा"));
                }
            }}
          >
            {t("Clear practice|अभ्यास मिटाएँ")}
          </button>
        </div>
        <p role="status">{message}</p>
        <h2>{t("Optional online services|वैकल्पिक ऑनलाइन सेवाएँ")}</h2>
        <p>
          {t(
            "Joining shares your alias with the instructor. Submitting shares the report. A classroom owner can delete the classroom. Clearing browser data can lose access to an anonymous account and does not delete any submitted copy.|कक्षा में जुड़ने पर आपका चुना हुआ नाम शिक्षक को दिखेगा। जमा की गई रिपोर्ट भी साझा होगी। शिक्षक कक्षा मिटा सकते हैं। ब्राउज़र डेटा हटाने से अनाम खाते की पहुँच खो सकती है। जमा रिपोर्ट नहीं मिटती।",
          )}
        </p>
        <p>
          {t(
            "Only opt in with permission. Interpretation sends the current explanation to Google. The server keeps a proposal with that text until classroom submission or database cleanup. Speech sends a short recording to Sarvam. The app does not store audio. Provider retention policies may apply. The hosting service receives web requests.|अनुमति होने पर ही चुनें। सर्वर प्रस्ताव और तर्क को रिपोर्ट जमा होने या डेटा हटने तक रखता है। व्याख्या के लिए तर्क Google और आवाज़ के लिए छोटी रिकॉर्डिंग Sarvam को जाती है। ऐप ऑडियो नहीं रखता। सेवा की डेटा नीति लागू हो सकती है। होस्ट को वेब अनुरोध मिलते हैं।",
          )}
        </p>
      </section>
    </div>
  );
}
