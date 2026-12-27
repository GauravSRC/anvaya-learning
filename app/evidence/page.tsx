import data from "../../evaluation/results/first.json";
import Link from "next/link";
export default function Evidence() {
  return (
    <div lang="en" className="page narrow stack">
      <div className="micro">Evaluation · {data.engine}</div>
      <h1>What did we test?</h1>
      <p className="lead">
        These are authored transcripts. They measure agreement with a synthetic
        reference label. No student outcomes have been measured.
      </p>
      <div className="panel stack">
        <h2>First offline replay</h2>
        <p>
          The answer-only baseline abstains on interpretation. The workflow
          receives a learner-selected reason and one additional prediction. More
          information makes this an unequal-input comparison. The cases and
          labels are AI-authored and await human review.
        </p>
        <div
          className="scroll"
          tabIndex={0}
          role="region"
          aria-label="Replay results"
        >
          <table>
            <thead>
              <tr>
                <th>Split / method</th>
                <th>Exact label</th>
                <th>Specific¹</th>
                <th>False label²</th>
                <th>Abstained³</th>
                <th>Hidden⁴</th>
              </tr>
            </thead>
            <tbody>
              {data.splits.flatMap((s) =>
                (["answerOnly", "structured"] as const).map((k) => {
                  const a = s[k];
                  return (
                    <tr key={s.split + k}>
                      <th>
                        {s.split} · {k === "answerOnly" ? "choice" : "workflow"}
                      </th>
                      <td>
                        {a.exact}/{a.n}
                      </td>
                      <td>
                        {a.coverage}/{a.n}
                      </td>
                      <td>
                        {a.falseSpecific}/{a.n}
                      </td>
                      <td>
                        {a.abstained}/{a.ambiguous}
                      </td>
                      <td>
                        {a.detected}/{a.hidden}
                      </td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
        <p className="small">
          ¹ Named misconception or supported reasoning. ² Incorrect specific
          misconception per case. ³ Non-specific response among uncertain,
          mixed, slip and unrelated cases. ⁴ Matching misconception among
          correct choices with a wrong reason.
        </p>
        {data.splits.map((s) => (
          <details key={s.split}>
            <summary>
              {s.split === "dev" ? "Development" : "Held out"} · {s.probes}{" "}
              probes across {s.structured.n} cases
            </summary>
            <div
              className="scroll"
              tabIndex={0}
              role="region"
              aria-label={s.split + " reference labels"}
            >
              <table>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Choice</th>
                    <th>Workflow</th>
                  </tr>
                </thead>
                <tbody>
                  {s.structured.classes.map((c, i) => (
                    <tr key={c.id}>
                      <th>{c.id}</th>
                      <td>
                        {c.n
                          ? s.answerOnly.classes[i].matched + "/" + c.n
                          : "—"}
                      </td>
                      <td>{c.n ? c.matched + "/" + c.n : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ))}
        <small>
          {data.when} · {data.durationMs.toFixed(2)} ms total for{" "}
          {data.rows.length} cases · {data.requests} provider calls
        </small>
      </div>
      <section className="panel stack">
        <h2>Still to measure</h2>
        <p>
          Live Gemini classification and paired probe comparison are {data.live}
          . All 12 planned pairs remain unrun. Provider errors, unsupported
          outputs and latency are unmeasured. A small adult usability pilot and
          delayed transfer study are planned.
        </p>
        <p>
          Reproduce with <code>npm test</code> and{" "}
          <code>npm run benchmark</code>. Retests leave the first run intact.
        </p>
        <a
          className="link"
          href="https://github.com/GauravSRC/anvaya-learning/tree/main/evaluation"
        >
          Protocol, cases and raw results
        </a>
        <Link className="link" href="/sources">
          Model assumptions
        </Link>
      </section>
    </div>
  );
}
