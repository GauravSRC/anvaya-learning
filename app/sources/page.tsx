import {
  sources,
  graph,
  concepts,
  type Concept,
} from "../../content/equilibrium/map";
export default function Sources() {
  return (
    <div className="page narrow stack">
      <div className="micro">A₂ ⇌ 2 A · eq-1.0</div>
      <h1>Inside the model</h1>
      <div className="panel stack">
        <h2>One ideal gas reaction</h2>
        <p>
          A₂ is a dimer, A a monomer. This elementary model uses illustrative
          parameters at a fixed temperature. A closed segment conserves 2n(A₂) +
          n(A). Changing volume instantly changes concentrations while keeping
          amounts fixed.
        </p>
        <strong>
          Q = [A]² / ([A₂] c°) &nbsp; · &nbsp; c° = 1 mol/L &nbsp; · &nbsp; K =
          4
        </strong>
        <p>
          Below K the net reaction is forward. Above K it is reverse. Relative
          differences within 10⁻⁸ count as balanced. Without dimers Q tends to
          infinity when A is present. For an empty vessel Q is undefined.
        </p>
        <p>
          Forward and reverse extent rates are 0.4 [A₂] and 0.1 [A]² in mol L⁻¹
          s⁻¹ at 1×. Multiply both by the catalyst setting. The rate of change
          in [A] within a segment is twice their difference. We use an exact
          time solution and solve the endpoint separately by bisection.
        </p>
        <p>
          Illustrations show identities only. Numeric plots use calculated
          states. The equilibrium limit can differ from the last plotted time.
        </p>
      </div>
      <section className="panel stack">
        <h2>Learning sequence</h2>
        {(Object.keys(graph) as Concept[]).map((k) => (
          <p key={k}>
            {concepts[k].split("|")[0]} ·{" "}
            {graph[k].requires
              .map((x) => concepts[x].split("|")[0])
              .join(", ") || "Start here"}
          </p>
        ))}
      </section>
      <section className="panel stack">
        <h2>Conceptual references</h2>
        {Object.values(sources).map(([name, url]) => (
          <a className="link" key={url} href={url}>
            {name}
          </a>
        ))}
        <p>
          All questions and translations were newly authored with AI and await
          human review. These references inform the design. They do not validate
          Anvaya.
        </p>
      </section>
    </div>
  );
}
