# Equilibrium notebook

The pack in content/equilibrium is version eq-1.0. All questions, answer choices, expected patterns, synthetic transcripts and Hindi copy are original AI-assisted drafts pending human chemistry and language review. No inventory, textbook figure, gated data or third-party learner responses were imported. Each entry carries version, source IDs and authorship. The graph in map.ts links prerequisites to the six families.

[Predict–observe–explain research](https://ejournal.usm.my/apjee/article/view/apjee_vol37-no-2-2022_3) motivates separating a prediction from an observation. It provides no outcome evidence for Anvaya. See [equilibrium constants](https://openstax.org/books/chemistry-2e/pages/13-2-equilibrium-constants) and [perturbations](https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle) for conceptual background.

| ID | Idea to investigate | Initial | Transfer |
|---|---|---|---|
| EQ_STATIC | No conversions | D01–02 | isotope labels |
| EQ_EQUAL_CONCENTRATIONS | Equal rates require equal concentrations | D03–04 | logbook |
| EQ_K_CHANGES_WITH_AMOUNT | Adding reactant changes K | D05–06 | add product |
| EQ_CATALYST_SHIFTS | Catalyst changes final mixture | D07–08 | reduce multiplier |
| EQ_Q_DIRECTION | Reversed Q comparison | D09–10 | product-rich start |
| EQ_AMOUNT_CONCENTRATION | mol conflated with mol/L | D11–12 | post-expansion data |

## Fixed-temperature model

For A₂ ⇌ 2 A, D and M denote amounts of A₂ and A in mol. In V litres use d = D/V and m = M/V. With c° = 1 mol/L, Q = m²/(d c°) and K = 4 are dimensionless. Q below K implies net dissociation, Q above K implies recombination. The relative balance tolerance is 10⁻⁸. At zero D the limiting Q is infinite when M is positive, undefined when both are zero.

A closed segment conserves 2D + M. Bisection solves (M + 2x)² − K c° V (D − x) = 0 on [−M/2,D]. The residual has opposite endpoint signs and positive derivative for nonempty systems. Stop at width 10⁻¹² mol or smaller for tiny systems, with a 100-iteration guard.

The illustrative elementary rate laws are rf = kf d and rr = kr m² in mol L⁻¹ s⁻¹. kf = 0.4 s⁻¹ and kr = 0.1 L mol⁻¹ s⁻¹ at 1×. Multiply both by α, leaving kf/kr = K c°. Then dD/dt = V(rr − rf), dM/dt = 2V(rf − rr). For C = (2D + M)/V and y₀ = M/V, the exact update uses

```
δ = √(kf² + 8 kr kf C)
p = 2 kf C / (kf + δ)
q = −(kf + δ)/(4 kr)
R = ((y₀ − p)/(y₀ − q)) exp(−δt)
m(t) = (p − Rq)/(1 − R)
d(t) = (C − m(t))/2
```

The plot samples at 0.1 s. A vertical jump at t = 0 shows an instantaneous intervention, with the short leading line denoting the previous state. The dashed and solid rates coincide at equilibrium. The endpoint column comes from bisection. Values are rounded to four decimal places. UI volumes span 0.5–4 L and multipliers 1–3. Playback pauses the clock only. This idealized model does not fit any specific gas.

## Independent review

Run npm test. Chemistry tests check steady state, expansion, compression, added dimer and a pure dimer start against analytical roots. Also check one-second values at 1× and 3× and conservation over a grid. In the expansion example, M rises from 2 to about 2.472 mol while m falls from 2 to about 1.236 mol/L. In the product-rich transfer Q starts at 49.

- [ ] Check every distractor, especially directions, symbols and whether more than one answer is defensible.
- [ ] Review Hindi and Hinglish with a bilingual chemistry instructor.
- [ ] Independently label the frozen cases before consulting model outputs. Record disagreement separately.
- [ ] Review probe predictions with real learners. The patterns are authored hypotheses.
