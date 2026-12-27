import { S, E, K, C, Q, V, provenance, type Idea, type Copy } from "./map";
import type { Preset } from "../../lib/chemistry/model";

function probe(
  id: string,
  preset: Preset,
  prompt: Copy,
  answers: Copy[],
  expected: Partial<Record<Idea, number>> & { sound: number },
  rationale: Copy,
) {
  return {
    ...provenance,
    id,
    preset,
    prompt,
    answers: [...answers, "I can’t tell yet.|अभी तय नहीं कर सकता।" as Copy],
    expected,
    correct: expected.sound,
    rationale,
  };
}
export const probes = [
  probe(
    "events",
    "steady",
    "A detector counts conversions at equilibrium. What will it record in the next second?|साम्य पर एक यंत्र परिवर्तन गिनता है। अगले सेकंड में वह क्या दर्ज करेगा?",
    [
      "No conversions|कोई परिवर्तन नहीं",
      "Conversions in both directions|दोनों दिशाओं में परिवर्तन",
      "Only A₂ splitting|केवल A₂ का टूटना",
    ],
    { [S]: 0, sound: 1 },
    "Both extent rates are 0.4 mol L⁻¹ s⁻¹. Conversions continue while their net effect cancels.|दोनों अभिक्रियाओं की दर 0.4 mol L⁻¹ s⁻¹ है। परिवर्तन जारी हैं, पर उनका कुल प्रभाव शून्य है।",
  ),
  probe(
    "meters",
    "steady",
    "Two meters read [A₂] = 1 and [A] = 2 mol/L at equilibrium. What comes next?|साम्य पर [A₂] = 1 और [A] = 2 mol/L हैं। आगे क्या होगा?",
    [
      "They stay at 1 and 2|वे 1 और 2 पर रहेंगे",
      "They move toward equal readings|वे बराबर होने लगेंगे",
      "Both fall|दोनों घटेंगे",
    ],
    { [E]: 1, sound: 0 },
    "The rates match even though the concentrations differ. Q = 2²/1 = 4.|सांद्रताएँ अलग हैं फिर भी दरें बराबर हैं। Q = 2²/1 = 4।",
  ),
  probe(
    "feed",
    "add",
    "Add 1 mol A₂ to 1 mol A₂ and 2 mol A in 1 L. Which reading changes immediately?|1 L में 1 mol A₂ और 2 mol A हैं। 1 mol A₂ मिलाने पर तुरंत क्या बदलेगा?",
    ["Only K|केवल K", "Both Q and K|Q और K दोनों", "Only Q|केवल Q"],
    { [K]: 1, sound: 2 },
    "The larger denominator halves Q to 2. K stays 4 at this temperature.|हर दोगुना होने से Q आधा होकर 2 हो जाता है। इस तापमान पर K = 4 रहता है।",
  ),
  probe(
    "race",
    "speed",
    "Start with only A₂ and triple the catalyst multiplier. Compared with the original run, what changes?|केवल A₂ से शुरू करके उत्प्रेरक गुणक तीन गुना करें। पहले की तुलना में क्या बदलेगा?",
    [
      "More A at equilibrium|साम्य पर अधिक A",
      "Same endpoint, reached sooner within tolerance|उसी साम्य के करीब जल्दी पहुँचेंगे",
      "No change in speed|गति नहीं बदलेगी",
    ],
    { [C]: 0, sound: 1 },
    "Both constants triple. One second now gives the original three-second composition. Their ratio stays fixed.|दोनों दर स्थिरांक तीन गुने होते हैं। अब एक सेकंड में पहले के तीन सेकंड वाला मिश्रण मिलता है। उनका अनुपात स्थिर है।",
  ),
  probe(
    "arrows",
    "pure",
    "With 1 mol A₂ and no A, Q = 0 and K = 4. Which way will the system move?|1 mol A₂ है और A नहीं है। Q = 0, K = 4। अभिक्रिया किस दिशा में बढ़ेगी?",
    [
      "Toward more A|अधिक A बनेगा",
      "Toward more A₂|अधिक A₂ बनेगा",
      "No net change|कोई शुद्ध परिवर्तन नहीं",
    ],
    { [Q]: 1, sound: 0 },
    "Q < K. The reverse rate starts at zero and A forms.|Q < K है। शुरुआत में विपरीत दर शून्य है और A बनता है।",
  ),
  probe(
    "piston",
    "expand",
    "Expand the sealed vessel from 1 L to 2 L. Before any reaction, what happens to A?|बंद पात्र का आयतन 1 L से 2 L करें। अभिक्रिया से पहले A में क्या बदलाव होगा?",
    [
      "Amount and concentration both halve|मात्रा और सांद्रता दोनों आधी",
      "Both stay fixed|दोनों स्थिर",
      "Same amount, half the concentration|मात्रा वही, सांद्रता आधी",
    ],
    { [V]: 0, sound: 2 },
    "The same 2 mol now occupy 2 L. [A] falls from 2 to 1 mol/L instantly.|वही 2 mol अब 2 L में हैं। [A] तुरंत 2 से घटकर 1 mol/L हो जाता है।",
  ),
  probe(
    "squeeze",
    "compress",
    "Halve the volume at equilibrium. What happens immediately and then as time passes?|साम्य पर आयतन आधा करें। तुरंत और फिर कुछ समय बाद क्या होगा?",
    [
      "Q doubles, then more A₂ forms|Q दोगुना होगा, फिर अधिक A₂ बनेगा",
      "Q doubles, then more A forms|Q दोगुना होगा, फिर अधिक A बनेगा",
      "Amounts double instantly|मात्राएँ तुरंत दोगुनी होंगी",
    ],
    { [V]: 2, [Q]: 1, sound: 0 },
    "Amounts are initially unchanged. Both concentrations double, so Q rises to 8 and the reverse reaction dominates.|पहले मात्राएँ वही रहती हैं। दोनों सांद्रताएँ दोगुनी होने से Q = 8 होता है और विपरीत अभिक्रिया तेज़ होती है।",
  ),
  probe(
    "counters",
    "turnover",
    "Triple the catalyst multiplier at equilibrium. What happens to conversion rates?|साम्य पर उत्प्रेरक गुणक तीन गुना करें। दरों पर क्या असर होगा?",
    [
      "Both remain zero|दोनों शून्य रहेंगी",
      "Both triple equally|दोनों समान रूप से तीन गुनी होंगी",
      "Only the forward rate grows|केवल अग्र दर बढ़ेगी",
    ],
    { [S]: 0, [C]: 2, sound: 1 },
    "Both readings rise from 0.4 to 1.2 mol L⁻¹ s⁻¹. The composition stays fixed.|दोनों दरें 0.4 से बढ़कर 1.2 mol L⁻¹ s⁻¹ हो जाती हैं। मिश्रण का संघटन स्थिर रहता है।",
  ),
  probe(
    "target",
    "add",
    "After adding A₂, Q drops from 4 to 2. What will Q do next?|A₂ मिलाने पर Q, 4 से घटकर 2 हो जाता है। अब Q क्या करेगा?",
    [
      "Stay at the new K of 2|नए K यानी 2 पर रहेगा",
      "Fall further|और घटेगा",
      "Return toward 4|फिर 4 की ओर बढ़ेगा",
    ],
    { [K]: 0, [Q]: 1, sound: 2 },
    "K is fixed. Net dissociation raises Q until it approaches 4.|K स्थिर है। शुद्ध वियोजन से Q बढ़कर 4 के पास पहुँचता है।",
  ),
];
export function getProbe(id: string) {
  const p = probes.find((x) => x.id === id);
  if (!p) throw Error("Unknown probe");
  return p;
}
