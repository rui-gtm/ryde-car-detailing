// The coating options shown on the Ceramic Coating page, shortest to longest.
// No prices here on purpose: each car is quoted after we've seen the paint.
// Edit `product` / `type` / `summary` to change a card; add or remove entries to change the row.
export type CeramicOption = {
  years: number;
  type: "Ceramic" | "Graphene";
  /** Product name, e.g. "PRIZM Forge". */
  product: string;
  summary: string;
};

export const CERAMIC_OPTIONS: CeramicOption[] = [
  { years: 3, type: "Ceramic", product: "PRIZM Forge", summary: "Ceramic coating with three years of protection." },
  { years: 5, type: "Ceramic", product: "PRIZM Vantage", summary: "Ceramic coating with five years of protection." },
  { years: 7, type: "Graphene", product: "PRIZM Genesis", summary: "Graphene coating with seven years of protection." },
  { years: 10, type: "Ceramic", product: "PRIZM Eternity", summary: "Ceramic coating with ten years of protection, our longest option." },
];
