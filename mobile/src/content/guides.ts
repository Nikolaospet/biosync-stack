/**
 * Short guides. Each claim is drawn from the sources listed, in our own words.
 * Reviewed December 2026. Not medical advice.
 */
import type { Source } from "./lexicon";

export interface GuideSection {
  heading: string;
  body: string;
  /** Lexicon entries this section is about. */
  related?: string[];
}

export interface Guide {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  sections: GuideSection[];
  sources: Source[];
}

const ods = (page: string, label: string): Source => ({
  label: `NIH ODS · ${label} fact sheet`,
  url: `https://ods.od.nih.gov/factsheets/${page}-HealthProfessional/`,
});

export const guides: Guide[] = [
  {
    id: "minerals-that-compete",
    title: "Minerals that compete",
    summary: "Why BioSync keeps some supplements in different dose blocks.",
    minutes: 3,
    sections: [
      {
        heading: "Zinc and copper",
        body:
          "High zinc intake gets in the way of copper absorption, and taking too much zinc for a long time can lead to copper deficiency. If you take both, keep them in different blocks, and keep total zinc under the 40 mg upper limit.",
        related: ["zinc", "copper"],
      },
      {
        heading: "Calcium and iron",
        body:
          "Calcium can reduce how much iron you absorb when the two are taken together. Taking iron with vitamin C instead helps absorption.",
        related: ["calcium", "iron"],
      },
      {
        heading: "Minerals and some antibiotics",
        body:
          "Magnesium and zinc can bind to tetracycline and quinolone antibiotics. Take those antibiotics at least 2 hours before, or 4 to 6 hours after, a magnesium supplement, and space zinc the same way. Follow your pharmacist's instructions for your specific medicine.",
        related: ["magnesium", "zinc"],
      },
      {
        heading: "How BioSync uses this",
        body:
          "Insights checks the supplements in each dose block against rules like these and suggests moving one of a pair. You can tune the thresholds in Rule thresholds.",
      },
    ],
    sources: [ods("Zinc", "Zinc"), ods("Copper", "Copper"), ods("Iron", "Iron"), ods("Magnesium", "Magnesium")],
  },
  {
    id: "with-food-or-not",
    title: "With food or on an empty stomach?",
    summary: "Which supplements to pair with a meal, and why.",
    minutes: 3,
    sections: [
      {
        heading: "Fat-soluble vitamins",
        body:
          "Vitamins D and K dissolve in fat, so they are best taken with a meal that contains some fat. Coenzyme Q10 is fat-soluble too.",
        related: ["vitamin-d", "vitamin-k", "coq10"],
      },
      {
        heading: "Calcium depends on the form",
        body:
          "Calcium carbonate needs stomach acid and is best taken with food. Calcium citrate is absorbed well with or without food. Either way, absorption is best when a single dose is 500 mg or less.",
        related: ["calcium"],
      },
      {
        heading: "Fish oil",
        body: "Taking omega-3 with meals can reduce fishy aftertaste and stomach upset.",
        related: ["omega-3"],
      },
      {
        heading: "When the label disagrees",
        body:
          "Follow the product label and your doctor's advice over general rules. BioSync shows each item's own note (for example \"with food\") on Today.",
      },
    ],
    sources: [ods("VitaminD", "Vitamin D"), ods("VitaminK", "Vitamin K"), ods("Calcium", "Calcium"), ods("Omega3FattyAcids", "Omega-3 fatty acids")],
  },
  {
    id: "upper-limits",
    title: "Upper limits, explained",
    summary: "What a Tolerable Upper Intake Level is, and how to stay under it.",
    minutes: 4,
    sections: [
      {
        heading: "What the upper limit means",
        body:
          "The Tolerable Upper Intake Level (UL) is the most you can take every day without a likely risk of harm. It is a ceiling, not a target: the amount most people need is much lower.",
      },
      {
        heading: "Add up every source",
        body:
          "The same nutrient often appears in several products: a multivitamin, a single-nutrient pill and a fortified drink. Count all of them. For magnesium, the 350 mg limit applies to supplements and medicines only, not food.",
        related: ["magnesium"],
      },
      {
        heading: "Common adult upper limits",
        body:
          "Vitamin D 100 mcg (4,000 IU) · Zinc 40 mg · Iron 45 mg · Copper 10 mg · Magnesium from supplements 350 mg · Calcium 2,000–2,500 mg depending on age. Omega-3 EPA and DHA have no UL, but up to 5 g a day is considered safe by FDA and EFSA.",
        related: ["vitamin-d", "zinc", "iron", "copper", "magnesium", "calcium", "omega-3"],
      },
      {
        heading: "How BioSync uses this",
        body:
          "Insights adds up the active ingredients in your cabinet and warns you when a total approaches the ceiling you set in Rule thresholds.",
      },
    ],
    sources: [
      ods("VitaminD", "Vitamin D"),
      ods("Zinc", "Zinc"),
      ods("Iron", "Iron"),
      ods("Copper", "Copper"),
      ods("Magnesium", "Magnesium"),
      ods("Calcium", "Calcium"),
      ods("Omega3FattyAcids", "Omega-3 fatty acids"),
    ],
  },
  {
    id: "reading-the-label",
    title: "Reading a Supplement Facts label",
    summary: "Serving size, % Daily Value, and what FDA does and doesn't check.",
    minutes: 3,
    sections: [
      {
        heading: "Serving size",
        body:
          "The serving size is the most the label tells you to take at one time. If the directions say 1 to 3 tablets with breakfast, the serving is 3 tablets, and the amounts listed are for all 3.",
      },
      {
        heading: "Amount and % Daily Value",
        body:
          "Each ingredient shows its amount per serving by weight, as a percentage of the Daily Value, or both. A % DV above 100 means one serving gives more than the reference amount for a day.",
      },
      {
        heading: "Other ingredients",
        body: "Fillers, capsule material and flavourings are listed in order of weight, but their amounts are not given.",
      },
      {
        heading: "What FDA does not do",
        body:
          "FDA does not approve dietary supplements or their labels before they are sold, and manufacturers choose their own serving sizes. Claims such as \"supports immune health\" carry a disclaimer because FDA has not evaluated them.",
      },
    ],
    sources: [
      {
        label: "FDA: Dietary Supplement Labeling Guide, Chapter IV (Nutrition labeling)",
        url: "https://www.fda.gov/food/dietary-supplements-guidance-documents-regulatory-information/dietary-supplement-labeling-guide-chapter-iv-nutrition-labeling",
      },
      {
        label: "FDA: Questions and answers on dietary supplements",
        url: "https://www.fda.gov/food/information-consumers-using-dietary-supplements/questions-and-answers-dietary-supplements",
      },
    ],
  },
];

export function guide(id: string): Guide | undefined {
  return guides.find((g) => g.id === id);
}
