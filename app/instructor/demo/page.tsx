"use client";
import Link from "next/link";
import { samples } from "../../../lib/diagnostics/samples";
import { Classroom } from "../../../components/Classroom";
import { useCopy } from "../../../components/Shell";
export default function Demo() {
  const t = useCopy();
  return (
    <div className="page narrow stack">
      <div className="row flow between">
        <span className="tag warn">
          {t(
            "Authored samples · No real learners|काल्पनिक नमूने · वास्तविक विद्यार्थी नहीं",
          )}
        </span>
        <Link className="link" href="/instructor">
          {t("Connected classroom|ऑनलाइन कक्षा")}
        </Link>
      </div>
      <h1>{t("Sample classroom|नमूना कक्षा")}</h1>
      <p className="lead">
        {t(
          "Same answer, different reasons. Compare the predictions before deciding what to reteach.|एक उत्तर, अलग-अलग तर्क। अगला पाठ चुनने से पहले अनुमानों की तुलना करें।",
        )}
      </p>
      <Classroom rows={samples} />
    </div>
  );
}
