/** Core domain types shared by the parametric engine, pricing engine and demo store. */

export type MetalId = "au14y" | "au18y" | "au14w" | "au18w" | "au14r" | "au18r" | "pt950" | "ag925";
export type StoneKind = "diamond_lab" | "diamond_natural" | "sapphire" | "ruby" | "emerald";
export type StoneShape = "round" | "oval" | "emerald";
export type Setting = "prong" | "bezel" | "flush";
export type Finish = "polished" | "satin";
export type Category = "ring" | "engagement" | "band" | "necklace" | "bracelet" | "earrings" | "mens";

export type Archetype =
  | "solitaire"
  | "branches"
  | "orbit"
  | "studs"
  | "line"
  | "signet"
  | "twofold"
  | "cuff"
  | "beton"
  | "meander"
  | "tide"
  | "halcyon";

export interface StoneSpec {
  role: "center" | "accent" | "hidden";
  kind: StoneKind;
  shape: StoneShape;
  /** carat weight of each stone */
  carat: number;
  qty: number;
  setting: Setting;
}

/**
 * The structured specification behind every design. This is the seed of the
 * Digital Jewelry Blueprint. All dimensions are metric and *unvalidated* until a
 * professional review changes `validation`.
 */
export interface DesignSpec {
  archetype: Archetype;
  category: Category;
  metal: MetalId;
  finish: Finish;
  /** US ring size where applicable */
  ringSize?: number;
  bandWidth: number;
  bandThickness: number;
  settingHeight: "low" | "classic" | "high";
  stones: StoneSpec[];
  /** chain length in cm where applicable */
  chainLength?: number;
}

export type ValidationStage =
  | "creative_concept"
  | "estimated_spec"
  | "professionally_reviewed"
  | "cad_approved"
  | "production_approved";

export const VALIDATION_LABEL: Record<ValidationStage, string> = {
  creative_concept: "Creative concept",
  estimated_spec: "Estimated specification — unreviewed",
  professionally_reviewed: "Professionally reviewed",
  cad_approved: "CAD approved",
  production_approved: "Production approved",
};

export const METALS: Record<
  MetalId,
  { label: string; short: string; family: "gold" | "platinum" | "silver"; karat?: 14 | 18; purity: number; density: number; color: string; tone: "yellow" | "white" | "rose" }
> = {
  au14y: { label: "14K yellow gold", short: "14K Yellow", family: "gold", karat: 14, purity: 0.585, density: 13.0, color: "#eebf62", tone: "yellow" },
  au18y: { label: "18K yellow gold", short: "18K Yellow", family: "gold", karat: 18, purity: 0.75, density: 15.5, color: "#f0b94e", tone: "yellow" },
  au14w: { label: "14K white gold", short: "14K White", family: "gold", karat: 14, purity: 0.585, density: 12.9, color: "#eceae4", tone: "white" },
  au18w: { label: "18K white gold", short: "18K White", family: "gold", karat: 18, purity: 0.75, density: 15.7, color: "#efede8", tone: "white" },
  au14r: { label: "14K rose gold", short: "14K Rose", family: "gold", karat: 14, purity: 0.585, density: 13.1, color: "#eeb096", tone: "rose" },
  au18r: { label: "18K rose gold", short: "18K Rose", family: "gold", karat: 18, purity: 0.75, density: 15.1, color: "#efb48f", tone: "rose" },
  pt950: { label: "Platinum 950", short: "Platinum", family: "platinum", purity: 0.95, density: 21.4, color: "#e9e9e6", tone: "white" },
  ag925: { label: "Sterling silver 925", short: "Silver", family: "silver", purity: 0.925, density: 10.36, color: "#f4f4f1", tone: "white" },
};

export const STONES: Record<StoneKind, { label: string; origin: "natural" | "laboratory-grown"; color: string; ior: number; density: number }> = {
  diamond_lab: { label: "Laboratory-grown diamond", origin: "laboratory-grown", color: "#ffffff", ior: 2.42, density: 3.52 },
  diamond_natural: { label: "Natural diamond", origin: "natural", color: "#ffffff", ior: 2.42, density: 3.52 },
  sapphire: { label: "Blue sapphire", origin: "natural", color: "#2f55c9", ior: 1.77, density: 4.0 },
  ruby: { label: "Ruby", origin: "natural", color: "#c8102e", ior: 1.77, density: 4.0 },
  emerald: { label: "Emerald", origin: "natural", color: "#1f9d6b", ior: 1.58, density: 2.75 },
};

export const usSizeToDiameter = (size: number) => 11.63 + 0.8128 * size;
