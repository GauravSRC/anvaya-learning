export type Lang = "en" | "hi";
export type Copy = `${string}|${string}`;
export const tr = (s: Copy, l: Lang) => s.split("|")[l === "en" ? 0 : 1];
export const families = [
  "EQ_STATIC",
  "EQ_EQUAL_CONCENTRATIONS",
  "EQ_K_CHANGES_WITH_AMOUNT",
  "EQ_CATALYST_SHIFTS",
  "EQ_Q_DIRECTION",
  "EQ_AMOUNT_CONCENTRATION",
] as const;
export type Family = (typeof families)[number];
export const [S, E, K, C, Q, V] = families;
export const hypotheses = [...families, "sound"] as const;
export type Idea = (typeof hypotheses)[number];
export const reasonIds = [
  ...hypotheses,
  "unsure",
  "mixed",
  "slip",
  "outside",
] as const;
export type Reason = (typeof reasonIds)[number];
export const reasons: Record<Exclude<Reason, "sound">, Copy> = {
  EQ_STATIC: "Both reactions have stopped.|दोनों अभिक्रियाएँ रुक गई हैं।",
  EQ_EQUAL_CONCENTRATIONS:
    "Balance means both concentrations must be equal.|संतुलन का अर्थ है कि दोनों की सांद्रताएँ बराबर होनी चाहिए।",
  EQ_K_CHANGES_WITH_AMOUNT: "Adding A₂ changes K.|A₂ मिलाने से K बदलता है।",
  EQ_CATALYST_SHIFTS:
    "A catalyst changes the final mixture.|उत्प्रेरक से अंतिम मिश्रण बदल जाता है।",
  EQ_Q_DIRECTION:
    "When Q is smaller than K, the reverse reaction dominates.|Q के K से छोटा होने पर विपरीत अभिक्रिया तेज़ होती है।",
  EQ_AMOUNT_CONCENTRATION:
    "Amount and concentration always change in the same proportion.|मात्रा और सांद्रता हमेशा एक ही अनुपात में बदलती हैं।",
  unsure:
    "I’m still unsure what balanced means.|मुझे अभी संतुलन का अर्थ स्पष्ट नहीं है।",
  mixed: "My ideas conflict.|मेरे विचार आपस में टकराते हैं।",
  slip: "I may have made a calculation error.|शायद मुझसे गणना में गलती हुई।",
  outside:
    "My explanation is about something else.|मेरा तर्क किसी और बात पर आधारित है।",
};
export const concepts = {
  amount: "Amount and concentration|मात्रा और सांद्रता",
  rate: "Reaction rates|अभिक्रिया की दरें",
  balance: "Dynamic equilibrium|गतिक साम्य",
  quotient: "Comparing Q and K|Q और K की तुलना",
  change: "Changing conditions|परिस्थितियों में बदलाव",
  catalyst: "Catalysts|उत्प्रेरक",
} satisfies Record<string, Copy>;
export type Concept = keyof typeof concepts;
export const graph: Record<
  Concept,
  { requires: Concept[]; related: Family[] }
> = {
  amount: { requires: [], related: [V] },
  rate: { requires: ["amount"], related: [S] },
  balance: { requires: ["rate"], related: [S, E] },
  quotient: { requires: ["balance", "amount"], related: [Q] },
  change: { requires: ["quotient"], related: [K, V] },
  catalyst: { requires: ["balance"], related: [C] },
};
export const actions: Record<Family, Copy> = {
  EQ_STATIC:
    "Compare both rate readings at equilibrium. Sketch one conversion in each direction.|साम्य पर दोनों दरों की तुलना करें। दोनों दिशाओं में एक-एक परिवर्तन का चित्र बनाएँ।",
  EQ_EQUAL_CONCENTRATIONS:
    "List the rates beside the concentrations and circle only the equal pair.|दरों और सांद्रताओं को साथ लिखें। केवल बराबर जोड़ी पर गोला लगाएँ।",
  EQ_K_CHANGES_WITH_AMOUNT:
    "Calculate Q before and just after adding A₂. Mark the fixed target K.|A₂ मिलाने से पहले और तुरंत बाद Q निकालें। स्थिर K को चिह्नित करें।",
  EQ_CATALYST_SHIFTS:
    "Compare the time to settle and the final amounts at 1× and 3×.|1× और 3× पर साम्य तक लगने वाले समय और अंतिम मात्राओं की तुलना करें।",
  EQ_Q_DIRECTION:
    "Start with a product-rich mixture and compare Q with K before drawing a net arrow.|उत्पाद की अधिकता वाले मिश्रण में पहले Q और K की तुलना करें, फिर दिशा दिखाएँ।",
  EQ_AMOUNT_CONCENTRATION:
    "Make two columns for mol and mol/L at the instant the volume doubles.|आयतन दोगुना होते ही mol और mol/L के लिए अलग-अलग स्तंभ बनाएँ।",
};
export const sources = {
  poe: [
    "Predict–observe–explain diagnostic study (2022)",
    "https://ejournal.usm.my/apjee/article/view/apjee_vol37-no-2-2022_3",
  ],
  constants: [
    "OpenStax Chemistry 2e · 13.2",
    "https://openstax.org/books/chemistry-2e/pages/13-2-equilibrium-constants",
  ],
  shifts: [
    "OpenStax Chemistry 2e · 13.3",
    "https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle",
  ],
};
export const provenance = {
  version: "eq-1.0",
  authorship: "Original, AI-authored, pending human review",
  sources: ["poe", "constants", "shifts"] as const,
};
