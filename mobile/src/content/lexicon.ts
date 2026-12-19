/**
 * Supplement lexicon. Every figure comes from the source listed with it,
 * written in our own words. Reviewed December 2026. Not medical advice.
 *
 * NIH ODS = U.S. National Institutes of Health, Office of Dietary Supplements.
 * Amounts are for adults unless stated.
 */

export interface Source {
  label: string;
  url: string;
}

/** How much good human evidence there is for the common uses. */
export type Evidence = "established" | "moderate" | "limited";

export interface LexiconEntry {
  id: string;
  name: string;
  kind: "Vitamin" | "Mineral" | "Fatty acid" | "Amino acid" | "Compound" | "Plant compound";
  /** Matches cabinet items, e.g. "Zinc Picolinate 30mg". */
  match: RegExp;
  summary: string;
  evidence: Evidence;
  evidenceNote: string;
  amounts: { label: string; value: string }[];
  howToTake: string[];
  watchOut: string[];
  sources: Source[];
}

const ODS = (page: string, label: string): Source => ({
  label: `NIH ODS · ${label} fact sheet`,
  url: `https://ods.od.nih.gov/factsheets/${page}-HealthProfessional/`,
});

export const lexicon: LexiconEntry[] = [
  {
    id: "vitamin-d",
    name: "Vitamin D",
    kind: "Vitamin",
    match: /vitamin d|\bd3\b/i,
    summary:
      "A fat-soluble vitamin the body needs to absorb calcium and keep bones healthy. Skin makes it in sunlight; supplements usually provide D3 (cholecalciferol).",
    evidence: "established",
    evidenceNote: "Recommended intakes are set by the U.S. National Academies.",
    amounts: [
      { label: "Recommended, ages 19–70", value: "15 mcg (600 IU) a day" },
      { label: "Recommended, over 70", value: "20 mcg (800 IU) a day" },
      { label: "Upper limit", value: "100 mcg (4,000 IU) a day" },
    ],
    howToTake: ["It is fat-soluble, so take it with a meal that contains some fat."],
    watchOut: ["Staying above the upper limit for long periods can raise blood calcium."],
    sources: [ODS("VitaminD", "Vitamin D")],
  },
  {
    id: "vitamin-k",
    name: "Vitamin K (incl. K2)",
    kind: "Vitamin",
    match: /vitamin k|\bk2\b/i,
    summary:
      "A fat-soluble vitamin needed for blood clotting and bone proteins. K1 comes mostly from leafy greens; K2 (menaquinones) from fermented foods and supplements.",
    evidence: "established",
    evidenceNote: "Adequate intakes are set; no upper limit has been established.",
    amounts: [
      { label: "Adequate intake, men", value: "120 mcg a day" },
      { label: "Adequate intake, women", value: "90 mcg a day" },
      { label: "Upper limit", value: "Not established" },
    ],
    howToTake: ["Take with a meal containing fat, like other fat-soluble vitamins."],
    watchOut: [
      "Vitamin K counteracts warfarin. If you take warfarin, keep your intake steady and talk to your doctor before starting or stopping it.",
    ],
    sources: [ODS("VitaminK", "Vitamin K")],
  },
  {
    id: "magnesium",
    name: "Magnesium",
    kind: "Mineral",
    match: /magnesium/i,
    summary:
      "A mineral involved in hundreds of enzyme reactions, including muscle and nerve function, blood sugar and blood pressure control, and making protein and bone.",
    evidence: "established",
    evidenceNote: "Recommended intakes and a supplement upper limit are set.",
    amounts: [
      { label: "Recommended, ages 19–30", value: "400 mg men · 310 mg women" },
      { label: "Upper limit from supplements and medicines", value: "350 mg a day" },
    ],
    howToTake: [
      "Forms that dissolve well (citrate, lactate, chloride, aspartate) are absorbed better than oxide or sulfate.",
      "The 350 mg limit counts supplements and medicines only, not magnesium in food.",
    ],
    watchOut: [
      "High doses from supplements commonly cause diarrhoea and stomach cramps.",
      "Some antibiotics (tetracyclines, quinolones) should be taken at least 2 hours before or 4–6 hours after magnesium.",
    ],
    sources: [ODS("Magnesium", "Magnesium")],
  },
  {
    id: "zinc",
    name: "Zinc",
    kind: "Mineral",
    match: /zinc/i,
    summary: "A mineral needed for immune function, wound healing, taste and smell, and making DNA and protein.",
    evidence: "established",
    evidenceNote: "Recommended intakes and an upper limit are set.",
    amounts: [
      { label: "Recommended", value: "11 mg men · 8 mg women a day" },
      { label: "Upper limit", value: "40 mg a day" },
    ],
    howToTake: ["Count zinc from every product you take, including multivitamins and lozenges."],
    watchOut: [
      "Taking too much zinc for a long time can cause copper deficiency.",
      "Zinc can reduce absorption of some antibiotics (tetracyclines, quinolones); space them apart.",
    ],
    sources: [ODS("Zinc", "Zinc"), ODS("Copper", "Copper")],
  },
  {
    id: "copper",
    name: "Copper",
    kind: "Mineral",
    match: /copper/i,
    summary: "A trace mineral used to make energy, connective tissue and blood vessels, and to keep the nervous and immune systems working.",
    evidence: "established",
    evidenceNote: "Recommended intakes and an upper limit are set.",
    amounts: [
      { label: "Recommended", value: "900 mcg a day" },
      { label: "Upper limit", value: "10,000 mcg (10 mg) a day" },
    ],
    howToTake: ["If you also take zinc, keep them in different dose blocks."],
    watchOut: ["High zinc intake interferes with copper absorption."],
    sources: [ODS("Copper", "Copper")],
  },
  {
    id: "omega-3",
    name: "Omega-3 (EPA and DHA)",
    kind: "Fatty acid",
    match: /omega|fish oil|\bepa\b|\bdha\b/i,
    summary:
      "Polyunsaturated fats found in fatty fish and fish or algal oil. EPA and DHA are the forms most studied; ALA comes from plants.",
    evidence: "established",
    evidenceNote: "No recommended amount exists for EPA and DHA; safety limits come from FDA and EFSA.",
    amounts: [{ label: "Considered safe in supplements", value: "Up to 5 g EPA + DHA a day (FDA, EFSA)" }],
    howToTake: ["Taking it with meals can reduce fishy aftertaste and stomach upset."],
    watchOut: [
      "Very high doses may lengthen bleeding time. If you take warfarin or another blood thinner, ask your doctor first.",
    ],
    sources: [ODS("Omega3FattyAcids", "Omega-3 fatty acids")],
  },
  {
    id: "iron",
    name: "Iron",
    kind: "Mineral",
    match: /\biron\b/i,
    summary: "A mineral the body uses to make haemoglobin, which carries oxygen in the blood.",
    evidence: "established",
    evidenceNote: "Recommended intakes and an upper limit are set.",
    amounts: [
      { label: "Recommended, men and women 51+", value: "8 mg a day" },
      { label: "Recommended, women 19–50", value: "18 mg a day" },
      { label: "Upper limit", value: "45 mg a day" },
    ],
    howToTake: [
      "Vitamin C taken at the same time helps absorption.",
      "Calcium can reduce iron absorption; take them in different blocks.",
    ],
    watchOut: ["Keep iron supplements away from children: accidental overdose is dangerous."],
    sources: [ODS("Iron", "Iron")],
  },
  {
    id: "calcium",
    name: "Calcium",
    kind: "Mineral",
    match: /calcium/i,
    summary: "The most abundant mineral in the body, almost all of it in bones and teeth. It also supports muscles, nerves and blood vessels.",
    evidence: "established",
    evidenceNote: "Recommended intakes and upper limits are set.",
    amounts: [
      { label: "Upper limit, adults", value: "2,000–2,500 mg a day, depending on age" },
    ],
    howToTake: [
      "Absorption is best in doses of 500 mg or less, so split larger amounts.",
      "Calcium carbonate is best taken with food; calcium citrate can be taken any time.",
    ],
    watchOut: ["Calcium can reduce the absorption of iron taken at the same time."],
    sources: [ODS("Calcium", "Calcium"), ODS("Iron", "Iron")],
  },
  {
    id: "potassium",
    name: "Potassium (electrolytes)",
    kind: "Mineral",
    match: /potassium|electrolyte/i,
    summary:
      "An electrolyte that keeps fluid balance, nerve signals and muscle contraction working, including the heart. Electrolyte mixes usually combine it with sodium and magnesium.",
    evidence: "established",
    evidenceNote: "Adequate intakes are set; most potassium should come from food.",
    amounts: [{ label: "Adequate intake", value: "3,400 mg men · 2,600 mg women a day" }],
    howToTake: ["Most people get potassium from fruit, vegetables, dairy and legumes; supplements contain small amounts."],
    watchOut: [
      "People with kidney disease, or who take medicines that raise potassium (some blood pressure drugs and diuretics), should ask a doctor before using potassium supplements.",
    ],
    sources: [ODS("Potassium", "Potassium")],
  },
  {
    id: "coq10",
    name: "Coenzyme Q10",
    kind: "Compound",
    match: /coq10|ubiquinol|ubiquinone|coenzyme/i,
    summary:
      "An antioxidant the body makes itself and uses to produce energy in cells. Supplements come as ubiquinone or ubiquinol.",
    evidence: "limited",
    evidenceNote: "Research on its benefits is mixed; it is generally well tolerated.",
    amounts: [{ label: "Recommended amount", value: "None established" }],
    howToTake: ["It is fat-soluble, so take it with a meal."],
    watchOut: [
      "Mild side effects such as insomnia or stomach upset can occur.",
      "It may interact with warfarin and insulin, and may not suit some cancer treatments.",
    ],
    sources: [{ label: "NIH NCCIH: Coenzyme Q10", url: "https://www.nccih.nih.gov/health/coenzyme-q10" }],
  },
  {
    id: "creatine",
    name: "Creatine monohydrate",
    kind: "Amino acid",
    match: /creatine/i,
    summary:
      "A compound stored in muscle that recycles energy during short, intense effort. It is one of the most studied sports supplements.",
    evidence: "established",
    evidenceNote: "The International Society of Sports Nutrition considers it safe and effective for high-intensity exercise.",
    amounts: [
      { label: "Typical daily amount", value: "3–5 g a day" },
      { label: "Optional loading", value: "About 5 g four times a day for 5–7 days" },
    ],
    howToTake: ["Timing matters less than taking it daily; loading only reaches saturation sooner."],
    watchOut: [
      "Studies in healthy people show no harm to kidney function at recommended doses. People with kidney disease should ask a doctor.",
    ],
    sources: [
      {
        label: "Kreider et al. (2017), ISSN position stand on creatine, J Int Soc Sports Nutr",
        url: "https://doi.org/10.1186/s12970-017-0173-z",
      },
    ],
  },
  {
    id: "l-theanine",
    name: "L-Theanine",
    kind: "Amino acid",
    match: /theanine/i,
    summary: "An amino acid found mainly in tea leaves, used for relaxation, stress and sleep quality.",
    evidence: "moderate",
    evidenceNote:
      "Small trials show modest improvements in self-reported stress and sleep; a 2025 meta-analysis found small effects on subjective sleep.",
    amounts: [{ label: "Amount used in trials", value: "100–400 mg a day; 200 mg is common" }],
    howToTake: ["Often taken in the evening for sleep, or with caffeine during the day for focus."],
    watchOut: ["Trials reported it was well tolerated."],
    sources: [
      {
        label: "Hidese et al. (2019), 4-week randomised trial in healthy adults, Nutrients",
        url: "https://doi.org/10.3390/nu11102362",
      },
      {
        label: "Systematic review and meta-analysis of L-theanine and sleep (2025), Sleep Medicine Reviews",
        url: "https://doi.org/10.1016/j.smrv.2025.102076",
      },
    ],
  },
  {
    id: "apigenin",
    name: "Apigenin",
    kind: "Plant compound",
    match: /apigenin/i,
    summary: "A flavonoid found in chamomile, parsley and celery, often taken for sleep.",
    evidence: "limited",
    evidenceNote: "Most research is in cells and animals; good human trials are scarce.",
    amounts: [{ label: "Recommended amount", value: "None established" }],
    howToTake: ["Usually taken in the evening."],
    watchOut: ["Because human data are limited, ask your doctor if you are pregnant or take prescription medicines."],
    sources: [
      {
        label: "Salehi et al. (2019), The therapeutic potential of apigenin, Int J Mol Sci (review)",
        url: "https://pubmed.ncbi.nlm.nih.gov/?term=The+Therapeutic+Potential+of+Apigenin+Salehi",
      },
    ],
  },
  {
    id: "nmn",
    name: "NMN (nicotinamide mononucleotide)",
    kind: "Compound",
    match: /\bnmn\b|nicotinamide mononucleotide/i,
    summary: "A precursor the body uses to make NAD+, a molecule involved in energy metabolism. It is marketed for healthy ageing.",
    evidence: "limited",
    evidenceNote:
      "Small, short human trials show it raises NAD+ levels and is well tolerated; benefits for ageing in people are not established.",
    amounts: [{ label: "Amounts used in trials", value: "Roughly 250–1,250 mg a day for weeks" }],
    howToTake: ["Trials typically gave it in the morning."],
    watchOut: ["Long-term safety data are limited."],
    sources: [
      {
        label: "Randomised, placebo-controlled trial in healthy middle-aged adults (2022), PubMed",
        url: "https://pubmed.ncbi.nlm.nih.gov/36482258/",
      },
      {
        label: "Review: safety and anti-ageing effects of NMN in human trials (2023), Advances in Nutrition",
        url: "https://www.sciencedirect.com/science/article/pii/S2161831323013595",
      },
    ],
  },
  {
    id: "alpha-gpc",
    name: "Alpha-GPC",
    kind: "Compound",
    match: /alpha-?gpc|glycerylphosphorylcholine/i,
    summary: "A source of choline, which the body uses to make the neurotransmitter acetylcholine.",
    evidence: "limited",
    evidenceNote: "A few small trials in young men report effects on strength or reaction tasks; results are mixed.",
    amounts: [{ label: "Amounts used in trials", value: "250–630 mg, often 600 mg" }],
    howToTake: ["Trials gave it about 60–90 minutes before exercise or testing."],
    watchOut: ["Studies are small and short; long-term effects are unknown."],
    sources: [
      {
        label: "Bellar et al. (2015), 6 days of alpha-GPC and isometric strength, J Int Soc Sports Nutr",
        url: "https://doi.org/10.1186/s12970-015-0103-x",
      },
      {
        label: "Marcus et al. (2017), two doses of alpha-GPC on performance, J Int Soc Sports Nutr",
        url: "https://doi.org/10.1186/s12970-017-0196-5",
      },
    ],
  },
];

export const evidenceLabel: Record<Evidence, string> = {
  established: "Well established",
  moderate: "Some evidence",
  limited: "Limited evidence",
};

/** The lexicon entries relevant to a cabinet item, by name. */
export function entriesFor(itemName: string): LexiconEntry[] {
  return lexicon.filter((e) => e.match.test(itemName));
}

export function lexiconEntry(id: string): LexiconEntry | undefined {
  return lexicon.find((e) => e.id === id);
}
