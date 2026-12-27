"use client";
import { useState, useEffect } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import {
  presets,
  advance,
  intervene,
  equilibrium,
  read,
  type Preset,
} from "../lib/chemistry/model";
import { useCopy } from "./Shell";
import type { Copy } from "../content/equilibrium/map";
export const fmt = (n: number | null) =>
  n === null ? "—" : n === Infinity ? "∞" : Number(n.toFixed(4)).toString();
const metrics = [
  {
    name: "Extent rates|अभिक्रिया दरें",
    keys: ["rf", "rr"],
    labels: ["Forward|अग्र", "Reverse|विपरीत"],
    unit: "mol L⁻¹ s⁻¹",
  },
  {
    name: "Amounts|मात्राएँ",
    keys: ["d", "m"],
    labels: ["A₂|A₂", "A|A"],
    unit: "mol",
  },
  {
    name: "Concentrations|सांद्रताएँ",
    keys: ["cd", "cm"],
    labels: ["A₂|A₂", "A|A"],
    unit: "mol/L",
  },
] as const;
const directions = {
  empty: "Undefined|अपरिभाषित",
  balanced: "Balanced|साम्य",
  forward: "Net forward|शुद्ध अग्र",
  reverse: "Net reverse|शुद्ध विपरीत",
} satisfies Record<string, Copy>;
export function Table({
  data,
}: {
  data: { label: string; value: ReturnType<typeof read> }[];
}) {
  const t = useCopy();
  const rows = [
    ["A₂ · mol", "d"],
    ["A · mol", "m"],
    ["[A₂] · mol/L", "cd"],
    ["[A] · mol/L", "cm"],
    ["Q", "Q"],
    ["K", "k"],
    [t("Forward|अग्र") + " · mol L⁻¹ s⁻¹", "rf"],
    [t("Reverse|विपरीत") + " · mol L⁻¹ s⁻¹", "rr"],
  ] as const;
  return (
    <div
      className="scroll"
      tabIndex={0}
      role="region"
      aria-label={t("Readings|माप")}
    >
      <table>
        <thead>
          <tr>
            <th>{t("Reading|माप")}</th>
            {data.map((x) => (
              <th scope="col" key={x.label}>
                {x.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, key]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {data.map((x) => (
                <td key={x.label}>{fmt(x.value[key])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Experiment({
  preset,
  detector,
}: {
  preset: Preset;
  detector: boolean;
}) {
  const t = useCopy(),
    [seg, set] = useState(presets[preset]),
    [time, seek] = useState(0),
    [playing, play] = useState(false),
    [mode, choose] = useState(
      detector
        ? 0
        : preset === "expand" || preset === "compress" || preset === "steady"
          ? 2
          : preset === "speed"
            ? 1
            : 0,
    );
  const { before, after } = seg,
    metric = metrics[mode];
  const current = read(advance(after, time)),
    first = read(after),
    last = read(equilibrium(after));
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      if (time >= 10) play(false);
      else seek(Math.min(10, Math.round((time + 0.1) * 10) / 10));
    }, 100);
    return () => clearTimeout(id);
  }, [playing, time]);
  const samples = Array.from({ length: 101 }, (_, i) =>
    read(advance(after, i / 10)),
  );
  const max =
    Math.max(
      0.01,
      ...[read(before), ...samples].flatMap((s) =>
        metric.keys.map((k) => s[k]),
      ),
    ) * 1.12;
  const y = (value: number) => 190 - (162 * value) / max;
  const x = (s: number) => 78 + s * 40;
  function change(c: Partial<Pick<typeof after, "alpha" | "v">>) {
    play(false);
    set(intervene(after, time, c));
    seek(0);
  }
  return (
    <div className="stack">
      <div className="row between flow">
        <span className="formula">A₂ ⇌ 2 A</span>
        <span className="tag">{t(directions[current.direction])}</span>
      </div>
      <div className="row flow between small">
        <span>
          V {before.v !== after.v ? before.v + " → " : ""}
          {after.v} L
        </span>
        <span>
          α {before.alpha !== after.alpha ? before.alpha + " → " : ""}
          {after.alpha}×
        </span>
        <span>Q {fmt(current.Q)}</span>
        <span>K {after.k}</span>
        <span>{t("Fixed temperature|स्थिर तापमान")}</span>
      </div>
      <div className="row flow">
        {metrics.map((m, i) => (
          <button
            key={m.name}
            className={"btn " + (i === mode ? "" : "secondary")}
            type="button"
            aria-pressed={i === mode}
            onClick={() => choose(i)}
          >
            {t(m.name)}
          </button>
        ))}
      </div>
      <div>
        <div className="row between flow small">
          {metric.keys.map((k, i) => (
            <span key={k} className="row">
              <span
                style={{
                  width: 23,
                  borderTop: i ? "3px dashed #cc7719" : "3px solid var(--teal)",
                }}
              />
              {t(metric.labels[i])} {fmt(current[k])}
            </span>
          ))}
          <span>{metric.unit}</span>
        </div>
        <svg
          viewBox="0 0 500 235"
          role="img"
          aria-label={t(metric.name) + " · " + metric.unit + " · 0–10 s"}
          style={{ width: "100%", fontSize: 15 }}
          fill="currentColor"
        >
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <path d={`M58 ${y(max * f)}H478`} stroke="var(--rule)" />
              <text x="50" y={y(max * f) + 4} textAnchor="end">
                {Number((max * f).toPrecision(3))}
              </text>
            </g>
          ))}
          {[0, 2, 4, 6, 8, 10].map((n) => (
            <text key={n} x={x(n)} y="210" textAnchor="middle">
              {n}
            </text>
          ))}
          <text x="276" y="231" textAnchor="middle">
            {t("Time|समय")} (s)
          </text>
          {metric.keys.map((k, i) => (
            <path
              key={k}
              d={
                `M58 ${y(read(before)[k])} H78 V${y(first[k])} ` +
                samples.map((s, j) => `L${x(j / 10)} ${y(s[k])}`).join(" ")
              }
              stroke={i ? "#d77b16" : "var(--teal)"}
              strokeWidth={i ? 3 : 4}
              strokeDasharray={i ? "7 6" : undefined}
              fill="none"
            />
          ))}
          <path d={`M${x(time)} 15V191`} stroke="currentColor" opacity=".6" />
          {metric.keys.map((k, i) => (
            <circle
              key={k}
              cx={x(time)}
              cy={y(current[k])}
              r={i ? 4 : 6}
              fill={i ? "#db7c1b" : "var(--teal)"}
            />
          ))}
        </svg>
        <div className="row">
          <button
            type="button"
            aria-label={t(playing ? "Pause|रोकें" : "Play|चलाएँ")}
            className="square shrink-0"
            onClick={() => {
              if (time === 10) seek(0);
              play(!playing);
            }}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <input
            className="w-full min-w-0"
            aria-label={t("Elapsed seconds|बीता समय सेकंड में")}
            type="range"
            min="0"
            max="10"
            step=".1"
            value={time}
            onChange={(e) => {
              play(false);
              seek(+e.target.value);
            }}
          />
          <b className="whitespace-nowrap tabular-nums">{time.toFixed(1)} s</b>
          <button
            type="button"
            className="square shrink-0"
            aria-label={t("Restore preset|मूल प्रयोग")}
            onClick={() => {
              play(false);
              set(presets[preset]);
              seek(0);
            }}
          >
            <RotateCcw />
          </button>
        </div>
      </div>
      <p className="small">
        {t(
          "Illustrative model. The short line left of 0 shows the state before the change. Overlapping lines mean equal readings.|उदाहरण मॉडल। 0 से बाईं छोटी रेखा बदलाव से पहले की स्थिति है। एक-दूसरे पर दिखती रेखाएँ समान मान बताती हैं।",
        )}
      </p>
      <Table
        data={[
          { label: t("Before|पहले"), value: read(before) },
          { label: "0 s", value: first },
          { label: t("Cursor|अभी"), value: current },
          { label: t("Limit|साम्य"), value: last },
        ]}
      />
      <details>
        <summary>{t("Change the experiment|प्रयोग बदलें")}</summary>
        <p className="small">
          {t(
            "Each change starts a new curve at the cursor amounts. The report retains the original test.|हर बदलाव पर मौजूदा मात्राओं से नया ग्राफ़ बनता है। रिपोर्ट में मूल प्रयोग रहता है।",
          )}
        </p>
        <div className="grid2 mt-3">
          <label>
            {t("Volume|आयतन")} (L)
            <select
              value={after.v}
              onChange={(e) => change({ v: +e.target.value })}
            >
              {[0.5, 1, 2, 4].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            {t("Catalyst multiplier|उत्प्रेरक गुणक")}
            <select
              value={after.alpha}
              onChange={(e) => change({ alpha: +e.target.value })}
            >
              {[1, 2, 3].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        </div>
      </details>
    </div>
  );
}
