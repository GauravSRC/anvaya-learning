"use client";
import { useCopy } from "./Shell";
import { useState } from "react";
import { Pause, Play } from "lucide-react";
export function Molecules() {
  const t = useCopy(),
    [pause, set] = useState(false);
  return (
    <div className={"figure " + (pause ? "paused" : "")}>
      <div className="row between">
        <span className="micro">
          <i /> {t("Model preview|मॉडल की झलक")}
        </span>
        <button
          className="square"
          aria-label={pause ? "Play illustration" : "Pause illustration"}
          onClick={() => set(!pause)}
        >
          {pause ? <Play /> : <Pause />}
        </button>
      </div>
      <svg
        viewBox="0 0 520 310"
        role="img"
        aria-label={t(
          "A teal dimer and two amber monomers with reversible arrows|एक द्विपरमाणुक अणु और दो परमाणुओं के बीच उत्क्रमणीय तीर",
        )}
      >
        <defs>
          {["aqua", "gold"].map((id, i) => (
            <radialGradient key={id} id={id} cx=".3" cy=".22" r=".81">
              <stop stopColor={i ? "#ffecb5" : "#b4f5e9"} />
              <stop offset=".24" stopColor={i ? "#ffcc65" : "#51d4c7"} />
              <stop offset=".65" stopColor={i ? "#ee8e23" : "#09948f"} />
              <stop offset=".89" stopColor={i ? "#bb5315" : "#00535c"} />
              <stop offset="1" stopColor={i ? "#f6ac4f" : "#23828a"} />
            </radialGradient>
          ))}
          <radialGradient id="sheen" cx=".5" cy=".5">
            <stop stopColor="white" stopOpacity=".67" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <filter id="blur" x="-60%" y="-150%" width="220%" height="400%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>
        <g
          fill="none"
          stroke="currentColor"
          opacity=".32"
          strokeDasharray="3 6"
        >
          <circle cx="133" cy="139" r="103" />
          <circle cx="395" cy="139" r="103" />
        </g>
        <g filter="url(#blur)" opacity=".28" fill="#064745">
          <ellipse cx="128" cy="236" rx="76" ry="9" />
          <ellipse cx="398" cy="235" rx="64" ry="9" />
        </g>
        {[
          [100, 165, 54, 0],
          [162, 108, 54, 0],
          [372, 94, 45, 1],
          [428, 184, 45, 1],
        ].map(([x, y, r, c], i) => (
          <g key={i} className={c ? "float single" + i : "float"}>
            <circle
              cx={x}
              cy={y}
              r={r}
              fill={c ? "url(#gold)" : "url(#aqua)"}
            />
            <ellipse
              cx={x - r * 0.34}
              cy={y - r * 0.52}
              rx={r * 0.33}
              ry={r * 0.15}
              transform={`rotate(-38 ${x - r * 0.34} ${y - r * 0.52})`}
              fill="url(#sheen)"
            />
          </g>
        ))}
        <path
          d="M225 130h75l-13-11m13 30h-75l13 11"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <g
          fontSize="26"
          fontWeight="700"
          fill="currentColor"
          textAnchor="middle"
        >
          <text x="132" y="288">
            A₂
          </text>
          <text x="397" y="288">
            2 A
          </text>
        </g>
      </svg>
      <div className="row between figurefoot">
        <span className="row">
          <b className="dot" />
          A₂ · {t("Dimer|द्विलक")}
        </span>
        <span className="row">
          <b className="dot gold" />A · {t("Monomer|एकलक")}
        </span>
        <small>{t("Illustration|चित्रण")}</small>
      </div>
    </div>
  );
}
