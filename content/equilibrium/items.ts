import {
  S,
  E,
  K,
  C,
  Q,
  V,
  provenance,
  type Concept,
  type Copy,
  type Family,
} from "./map";
import { getProbe } from "./probes";

const yes: Copy = "Yes|हाँ",
  no: Copy = "No|नहीं",
  unsure: Copy = "Not enough information|जानकारी अधूरी है";
const up: Copy = "Increases|बढ़ता है",
  down: Copy = "Decreases|घटता है",
  same: Copy = "Stays the same|वही रहता है";
const dynamic: Copy =
  "Opposite conversions cancel in the net change.|दोनों दिशाओं के परिवर्तन एक-दूसरे का असर संतुलित करते हैं।";
const equal: Copy =
  "Equal extent rates can occur at different concentrations.|अलग-अलग सांद्रताओं पर भी अभिक्रियाओं की दरें बराबर हो सकती हैं।";
const fixed: Copy =
  "At this temperature the ratio of the rate constants stays fixed.|इस तापमान पर दर स्थिरांकों का अनुपात स्थिर रहता है।";
const speed: Copy =
  "Both rate constants scale by the same factor.|दोनों दर स्थिरांक एक ही गुणक से बदलते हैं।";
const quotient: Copy =
  "If Q is below K, net formation of A raises Q.|Q के K से कम होने पर A बनने से Q बढ़ता है।";
const amount: Copy =
  "Concentration is amount divided by volume.|सांद्रता, मात्रा को आयतन से भाग देने पर मिलती है।";
function item(
  id: string,
  objective: Concept,
  eligible: Family[],
  probes: string[],
  transfer: string,
  prompt: Copy,
  answers: Copy[],
  correct: number,
  sound: Copy,
  rationale: Copy,
) {
  return {
    ...provenance,
    id,
    objective,
    eligible,
    probes,
    preset: getProbe(probes[0]).preset,
    transfer,
    prompt,
    answers,
    correct,
    sound,
    rationale,
  };
}
export const items = [
  item(
    "D01",
    "balance",
    [S, E],
    ["events", "meters"],
    "T1",
    "A sealed vessel has reached equilibrium. What happens to the amounts of A₂ and A over time?|बंद पात्र में साम्य स्थापित हो चुका है। समय के साथ A₂ और A की मात्राओं में क्या होता है?",
    [
      "Both stay steady|दोनों स्थिर रहती हैं",
      "A₂ keeps decreasing|A₂ घटता रहता है",
      "A keeps decreasing|A घटता रहता है",
    ],
    0,
    dynamic,
    "At fixed conditions both amounts stay steady because the extent rates balance.|स्थिर परिस्थितियों में दरें बराबर होने से दोनों मात्राएँ स्थिर रहती हैं।",
  ),
  item(
    "D02",
    "rate",
    [S, C],
    ["counters", "events", "race"],
    "T1",
    "A plot of A is flat at equilibrium. Could a single A₂ still split?|साम्य पर A का ग्राफ़ समतल है। क्या तब भी कोई A₂ टूट सकता है?",
    [no, yes, unsure],
    1,
    dynamic,
    "A flat trace records net change only. Both directions are active.|समतल रेखा केवल शुद्ध बदलाव बताती है। दोनों दिशाओं में अभिक्रिया चलती है।",
  ),
  item(
    "D03",
    "balance",
    [E, S],
    ["meters", "events"],
    "T2",
    "Can a steady mixture contain twice as many A particles as A₂ at equilibrium?|क्या साम्य पर A कणों की संख्या A₂ से दोगुनी हो सकती है?",
    [yes, no, unsure],
    0,
    equal,
    "At 1 and 2 mol/L, Q = 4. This pair is at equilibrium for K = 4.|1 और 2 mol/L पर Q = 4 है। K = 4 के लिए यह साम्य है।",
  ),
  item(
    "D04",
    "balance",
    [E, S],
    ["meters", "events"],
    "T2",
    "Both extent rates read 0.4 mol L⁻¹ s⁻¹. Must the concentration readings match?|दोनों दरें 0.4 mol L⁻¹ s⁻¹ हैं। क्या दोनों सांद्रताएँ बराबर होनी ही चाहिए?",
    [yes, no, unsure],
    1,
    equal,
    "The forward law uses [A₂] and the reverse law uses [A]².|अग्र दर [A₂] पर और विपरीत दर [A]² पर निर्भर करती है।",
  ),
  item(
    "D05",
    "change",
    [K, Q],
    ["feed", "arrows", "target"],
    "T3",
    "Add A₂ without changing the temperature or volume. What happens to K?|तापमान और आयतन स्थिर रखकर A₂ मिलाएँ। K का क्या होगा?",
    [up, down, same],
    2,
    fixed,
    "The addition changes Q. The equilibrium target K is unchanged.|मिलाने से Q बदलता है। साम्य का लक्ष्य K स्थिर रहता है।",
  ),
  item(
    "D06",
    "change",
    [K, V],
    ["feed", "piston"],
    "T3",
    "Two vessels at the same temperature start with different amounts of A₂. Is their K the same?|समान तापमान पर दो पात्रों में A₂ की शुरुआती मात्राएँ अलग हैं। क्या उनका K समान है?",
    [no, yes, unsure],
    1,
    fixed,
    "For this reaction K is shared across both preparations.|इस अभिक्रिया के लिए दोनों मिश्रणों में K समान है।",
  ),
  item(
    "D07",
    "catalyst",
    [C, S],
    ["race", "events"],
    "T4",
    "Two identical mixtures settle, one with a catalyst. How does its final amount of A compare?|दो समान मिश्रण साम्य तक पहुँचते हैं। एक में उत्प्रेरक है। उसमें A की अंतिम मात्रा कैसी होगी?",
    [same, up, down],
    0,
    speed,
    "The multiplier cancels in the ratio, so the equilibrium composition is unchanged.|अनुपात में गुणक कट जाता है। साम्य पर संघटन वही रहता है।",
  ),
  item(
    "D08",
    "catalyst",
    [C, K],
    ["race", "feed"],
    "T4",
    "At fixed temperature, can adding a catalyst increase K?|स्थिर तापमान पर क्या उत्प्रेरक मिलाने से K बढ़ सकता है?",
    [yes, no, unsure],
    1,
    speed,
    "The catalyst changes the relaxation time while K stays fixed.|उत्प्रेरक साम्य तक पहुँचने का समय बदलता है। K स्थिर रहता है।",
  ),
  item(
    "D09",
    "quotient",
    [Q, K],
    ["arrows", "feed", "target"],
    "T5",
    "Q = 2 and K = 4. Which species initially forms in excess of its consumption?|Q = 2 और K = 4। शुरू में कौन अधिक बनता है जितना खर्च होता है?",
    ["A₂|A₂", "Neither|कोई नहीं", "A|A"],
    2,
    quotient,
    "Q < K, so the forward extent rate is larger.|Q < K है, इसलिए अग्र दर अधिक है।",
  ),
  item(
    "D10",
    "quotient",
    [Q, V],
    ["squeeze", "arrows", "piston"],
    "T5",
    "A fresh mixture has [A₂] = 2 and [A] = 2 mol/L. For K = 4, does A initially rise?|नए मिश्रण में [A₂] = 2 और [A] = 2 mol/L हैं। K = 4 पर क्या शुरू में A बढ़ेगा?",
    [yes, no, unsure],
    0,
    quotient,
    "Q = 2²/2 = 2, below the target of 4.|Q = 2²/2 = 2 है जो 4 से कम है।",
  ),
  item(
    "D11",
    "amount",
    [V, Q],
    ["piston", "arrows"],
    "T6",
    "A piston doubles the sealed volume instantly. What happens to the number of moles of A at that instant?|पिस्टन बंद पात्र का आयतन तुरंत दोगुना करता है। उसी क्षण A के मोल की संख्या का क्या होगा?",
    [up, same, down],
    1,
    amount,
    "No particles enter or leave. At that instant only the concentration changes.|कण अंदर या बाहर नहीं जाते। उसी क्षण केवल सांद्रता बदलती है।",
  ),
  item(
    "D12",
    "amount",
    [V, K],
    ["piston", "feed"],
    "T6",
    "Holding the amount fixed, move 2 mol A from 2 L into 1 L. What happens to [A]?|मात्रा स्थिर रखते हुए 2 mol A को 2 L से 1 L में ले जाएँ। [A] का क्या होगा?",
    [same, down, up],
    2,
    amount,
    "Halving volume doubles [A] from 1 to 2 mol/L.|आयतन आधा करने से [A] दोगुना होकर 1 से 2 mol/L होता है।",
  ),
];
export function getItem(id: string) {
  const x = items.find((i) => i.id === id);
  if (!x) throw Error("Unknown item");
  return x;
}
export type Item = (typeof items)[number];
function task(
  id: string,
  prompt: Copy,
  answers: Copy[],
  correct: number,
  grounds: Copy[],
  key: number,
  rationale: Copy,
) {
  const owner = items.find((i) => i.transfer === id)!;
  return {
    ...provenance,
    id,
    objective: owner.objective,
    eligible: owner.eligible,
    probes: owner.probes,
    preset: owner.preset,
    prompt,
    answers,
    correct,
    grounds,
    key,
    rationale,
  };
}
export const transfers = [
  task(
    "T1",
    "At equilibrium, label some A atoms without changing their chemistry. Could a label later appear in A₂?|साम्य पर कुछ A परमाणुओं को उनके गुण बदले बिना चिह्नित करें। क्या बाद में चिह्न A₂ में मिल सकता है?",
    [no, yes, unsure],
    1,
    [
      "Each molecule keeps its identity forever.|हर अणु हमेशा वैसा ही रहता है।",
      "Only the splitting step continues.|केवल टूटने की क्रिया चलती है।",
      "A atoms can still combine in pairs.|A परमाणु अब भी जोड़े बना सकते हैं।",
    ],
    2,
    "Reverse conversions can carry labels into A₂ even when the amount is steady.|मात्रा स्थिर रहने पर भी विपरीत अभिक्रिया चिह्नों को A₂ में पहुँचा सकती है।",
  ),
  task(
    "T2",
    "A lab log shows [A₂] = 0.25 and [A] = 1 mol/L. Could this be equilibrium for K = 4?|प्रयोग में [A₂] = 0.25 और [A] = 1 mol/L हैं। क्या K = 4 पर यह साम्य हो सकता है?",
    [yes, no, unsure],
    0,
    [
      "The normalized ratio is 1²/0.25.|मानकीकृत अनुपात 1²/0.25 है।",
      "Both readings must be identical.|दोनों मान एक जैसे होने चाहिए।",
      "The concentrations add to 4.|सांद्रताओं का योग 4 है।",
    ],
    0,
    "Q = 4 even with unequal concentrations.|असमान सांद्रताओं पर भी Q = 4 है।",
  ),
  task(
    "T3",
    "An extra dose of A is injected at fixed volume and temperature. Which quantity jumps up immediately?|स्थिर आयतन और तापमान पर अतिरिक्त A डालते हैं। तुरंत कौन बढ़ता है?",
    ["K only|केवल K", "Q and K|Q और K", "Q only|केवल Q"],
    2,
    [
      "The equilibrium target follows the dose.|साम्य का लक्ष्य मात्रा के साथ बदलता है।",
      "Only the numerator of Q increases.|Q का केवल अंश बढ़ता है।",
      "The dose lowers the volume.|अतिरिक्त A से आयतन घटता है।",
    ],
    1,
    "Adding A increases [A]². K stays fixed.|A मिलाने से [A]² बढ़ता है। K स्थिर रहता है।",
  ),
  task(
    "T4",
    "Switch the multiplier from 3× to 1× after equilibrium. Which trace changes?|साम्य के बाद गुणक 3× से 1× करें। किसका ग्राफ़ बदलेगा?",
    [
      "A amount only|केवल A की मात्रा",
      "Both extent rates only|केवल दोनों दरें",
      "K only|केवल K",
    ],
    1,
    [
      "Both rates fall in step.|दोनों दरें समान अनुपात में घटती हैं।",
      "Only recombination slows.|केवल पुनर्संयोजन धीमा होता है।",
      "The temperature rises.|तापमान बढ़ता है।",
    ],
    0,
    "Slower turnover leaves the net rate zero.|दोनों दरें घटने पर भी शुद्ध दर शून्य है।",
  ),
  task(
    "T5",
    "Start product-rich with 0.25 mol A₂ and 3.5 mol A in 1 L. How will [A₂] approach equilibrium at K = 4?|1 L में 0.25 mol A₂ और 3.5 mol A से शुरू करें। K = 4 पर साम्य की ओर बढ़ते समय [A₂] कैसे बदलेगी?",
    [down, same, up],
    2,
    [
      "A product-rich system cannot equilibrate.|उत्पाद अधिक होने पर साम्य संभव नहीं।",
      "The larger Q makes splitting faster.|अधिक Q से टूटना तेज़ होगा।",
      "Q = 49, so recombination dominates.|Q = 49 है, इसलिए पुनर्संयोजन तेज़ है।",
    ],
    2,
    "The reverse path builds A₂ and lowers Q to 4.|विपरीत अभिक्रिया से A₂ बढ़ता है और Q घटकर 4 होता है।",
  ),
  task(
    "T6",
    "Before expansion there are 2 mol A in 1 L. After settling there are 2.47 mol A in 2 L. Compare the final amount and concentration with the original.|प्रसार से पहले 1 L में 2 mol A है। नए साम्य पर 2 L में 2.47 mol A है। मूल स्थिति से अंतिम मात्रा और सांद्रता की तुलना करें।",
    [
      "Both higher|दोनों अधिक",
      "More mol, lower mol/L|अधिक mol, कम mol/L",
      "Both lower|दोनों कम",
    ],
    1,
    [
      "More particles always mean a higher concentration.|अधिक कण यानी हमेशा अधिक सांद्रता।",
      "2.47/2 is less than 2/1.|2.47/2 का मान 2/1 से कम है।",
      "Expansion destroys A.|प्रसार से A नष्ट होता है।",
    ],
    1,
    "The amount rises but the concentration falls to about 1.24 mol/L.|मात्रा बढ़ती है लेकिन सांद्रता घटकर लगभग 1.24 mol/L हो जाती है।",
  ),
];
export const transferFor = (item: Item) =>
  transfers.find((t) => t.id === item.transfer)!;
