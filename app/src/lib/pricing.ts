/**
 * Pricing engine. Pure functions, integer cents, server-authoritative (see /api/estimate).
 *
 * Retail price = fixed direct cost / (1 − Σ revenue-based rates − target contribution margin)
 *
 * Every number in DEMO_PRICE_BOOK is a SAMPLE PLANNING ASSUMPTION, not a supplier quote.
 */
import type { DesignSpec, MetalId, StoneKind, StoneSpec } from "./types";
import { METALS } from "./types";

export type Cents = number;
const TROY_OZ = 31.1035;

export interface PriceBook {
  id: string;
  label: string;
  asOf: string;
  status: "sample" | "supplier_declared" | "confirmed";
  /** pure-metal benchmark, USD cents per troy oz */
  spot: { gold: Cents; platinum: Cents; silver: Cents };
  /** alloying + fabrication premium over pure-metal content value */
  alloyPremium: number;
  castingLoss: number;
  /** wholesale USD cents per carat, by upper carat bound of each band */
  stones: Record<StoneKind, { upTo: number; perCarat: Cents }[]>;
  labour: {
    cadBase: Cents;
    cadPerComplexity: Cents;
    castingBase: Cents;
    castingPerGram: Cents;
    setting: { prong: Cents; bezel: Cents; flush: Cents; melee: Cents };
    finishing: Cents;
    chainPerCm: Cents;
  };
  fixed: { qc: Cents; labReport: Cents; packaging: Cents; fitKit: Cents; shippingInsured: Cents; service: Cents };
}

export const DEMO_PRICE_BOOK: PriceBook = {
  id: "PB-DEMO-001",
  label: "Sample price book (planning assumptions)",
  asOf: "2026-11-29",
  status: "sample",
  spot: { gold: 400000, platinum: 150000, silver: 5000 },
  alloyPremium: 0.1,
  castingLoss: 0.08,
  stones: {
    diamond_lab: [
      { upTo: 0.05, perCarat: 16000 },
      { upTo: 0.3, perCarat: 20000 },
      { upTo: 0.75, perCarat: 24000 },
      { upTo: 1.5, perCarat: 30000 },
      { upTo: 99, perCarat: 42000 },
    ],
    diamond_natural: [
      { upTo: 0.05, perCarat: 65000 },
      { upTo: 0.3, perCarat: 120000 },
      { upTo: 0.75, perCarat: 240000 },
      { upTo: 1.5, perCarat: 520000 },
      { upTo: 99, perCarat: 900000 },
    ],
    sapphire: [
      { upTo: 0.1, perCarat: 12000 },
      { upTo: 1, perCarat: 35000 },
      { upTo: 99, perCarat: 60000 },
    ],
    ruby: [
      { upTo: 0.1, perCarat: 15000 },
      { upTo: 1, perCarat: 50000 },
      { upTo: 99, perCarat: 90000 },
    ],
    emerald: [
      { upTo: 0.1, perCarat: 14000 },
      { upTo: 1, perCarat: 45000 },
      { upTo: 99, perCarat: 80000 },
    ],
  },
  labour: {
    cadBase: 4500,
    cadPerComplexity: 2500,
    castingBase: 3000,
    castingPerGram: 350,
    setting: { prong: 2500, bezel: 3500, flush: 1200, melee: 500 },
    finishing: 3500,
    chainPerCm: 180,
  },
  fixed: { qc: 1500, labReport: 4000, packaging: 1800, fitKit: 600, shippingInsured: 3500, service: 3000 },
};

export interface RevenueRates {
  paymentProcessing: number;
  creatorRoyalty: number;
  warrantyReserve: number;
  targetContributionMargin: number;
}
export const DEFAULT_RATES: RevenueRates = {
  paymentProcessing: 0.03,
  creatorRoyalty: 0.05,
  warrantyReserve: 0.05,
  targetContributionMargin: 0.34,
};

export interface CostLine {
  key: string;
  label: string;
  cents: Cents;
  note?: string;
}

export interface PriceResult {
  level: "estimate" | "catalog" | "confirmed_quote";
  currency: "USD";
  priceBookId: string;
  metalGrams: number;
  lines: CostLine[];
  directCost: Cents;
  rates: RevenueRates;
  denominator: number;
  price: Cents;
  range: { low: Cents; high: Cents };
  revenueLines: CostLine[];
  contribution: Cents;
  grossMarginPct: number;
  markupPct: number;
  complexity: number;
  warnings: string[];
}

export const metalPerGram = (pb: PriceBook, metal: MetalId): Cents => {
  const m = METALS[metal];
  const spot = pb.spot[m.family];
  return Math.round((spot / TROY_OZ) * m.purity * (1 + pb.alloyPremium));
};

export const stonePerCarat = (pb: PriceBook, s: Pick<StoneSpec, "kind" | "carat">): Cents => {
  const band = pb.stones[s.kind].find((b) => s.carat <= b.upTo)!;
  return band.perCarat;
};

/** 1 (simple) … 5 (complex). Drives CAD cost and the width of the estimate range. */
export function complexityOf(spec: DesignSpec): number {
  const base: Record<DesignSpec["archetype"], number> = {
    solitaire: 1, tide: 1, studs: 1, halcyon: 2, orbit: 2, line: 2, signet: 2, meander: 3, cuff: 3, twofold: 3, beton: 3, branches: 5,
  };
  const stones = spec.stones.reduce((n, s) => n + s.qty, 0);
  return Math.min(5, base[spec.archetype] + (stones > 8 ? 1 : 0));
}

/** Structural guard rails. Budget optimisation is never allowed to cross these. */
export const LIMITS = { minBandThickness: 1.3, minBandWidth: 1.5, minMeleeCarat: 0.005 };

export function structuralWarnings(spec: DesignSpec): string[] {
  const w: string[] = [];
  const ringLike = ["solitaire", "branches", "twofold", "halcyon", "signet", "tide"].includes(spec.archetype);
  if (ringLike && spec.bandThickness < LIMITS.minBandThickness)
    w.push(`Band thickness ${spec.bandThickness.toFixed(1)} mm is below our ${LIMITS.minBandThickness} mm guideline for daily wear.`);
  if (ringLike && spec.bandWidth < LIMITS.minBandWidth)
    w.push(`Band width ${spec.bandWidth.toFixed(1)} mm is below our ${LIMITS.minBandWidth} mm guideline.`);
  const c = spec.stones.find((s) => s.role === "center");
  if (c && c.carat >= 1.5 && spec.settingHeight === "high" && spec.bandThickness < 1.6)
    w.push("A high setting with a large centre stone needs a heavier band — flagged for professional review.");
  return w;
}

export function priceFromDirectCost(directCost: Cents, rates: RevenueRates) {
  const denominator = 1 - rates.paymentProcessing - rates.creatorRoyalty - rates.warrantyReserve - rates.targetContributionMargin;
  if (!(denominator > 0.05)) throw new Error("Pricing rates leave no room for cost: denominator must stay positive.");
  // round up to the nearest $5
  const price = Math.ceil(directCost / denominator / 500) * 500;
  return { denominator, price };
}

export function estimate(
  spec: DesignSpec,
  metalVolumeMm3: number,
  opts: { priceBook?: PriceBook; rates?: Partial<RevenueRates>; creatorDesign?: boolean; needsFitKit?: boolean; level?: PriceResult["level"] } = {},
): PriceResult {
  const pb = opts.priceBook ?? DEMO_PRICE_BOOK;
  const rates: RevenueRates = { ...DEFAULT_RATES, ...(opts.creatorDesign === false ? { creatorRoyalty: 0 } : {}), ...opts.rates };
  const m = METALS[spec.metal];
  const metalGrams = (metalVolumeMm3 / 1000) * m.density;
  const complexity = complexityOf(spec);
  const lines: CostLine[] = [];
  const perGram = metalPerGram(pb, spec.metal);
  lines.push({ key: "metal", label: `${m.label} — est. ${metalGrams.toFixed(2)} g`, cents: Math.round(metalGrams * perGram), note: `${(perGram / 100).toFixed(2)} USD/g alloy` });
  lines.push({ key: "loss", label: `Casting loss allowance (${Math.round(pb.castingLoss * 100)}%)`, cents: Math.round(metalGrams * perGram * pb.castingLoss) });
  let needsReport = false;
  for (const s of spec.stones) {
    const pc = stonePerCarat(pb, s);
    const total = Math.round(pc * s.carat * s.qty);
    lines.push({ key: `stone-${s.role}-${s.kind}`, label: `${s.qty} × ${s.carat} ct ${s.kind.replace("_", " ")} (${s.shape})`, cents: total, note: `${(pc / 100).toFixed(0)} USD/ct` });
    const melee = s.carat < 0.08;
    const setEach = melee ? pb.labour.setting.melee : pb.labour.setting[s.setting];
    lines.push({ key: `set-${s.role}-${s.kind}`, label: `Setting — ${s.qty} × ${melee ? "melee" : s.setting}`, cents: setEach * s.qty });
    if (s.carat >= 0.3 && s.kind.startsWith("diamond")) needsReport = true;
  }
  lines.push({ key: "cad", label: `CAD & technical review (complexity ${complexity}/5)`, cents: pb.labour.cadBase + pb.labour.cadPerComplexity * (complexity - 1) });
  lines.push({ key: "casting", label: "Casting", cents: pb.labour.castingBase + Math.round(pb.labour.castingPerGram * metalGrams) });
  lines.push({ key: "finishing", label: `Finishing — ${spec.finish}`, cents: pb.labour.finishing + (complexity > 3 ? 2000 : 0) });
  if (spec.chainLength) lines.push({ key: "chain", label: `Chain ${spec.chainLength} cm (assembly)`, cents: 800 });
  lines.push({ key: "qc", label: "Quality control inspection", cents: pb.fixed.qc });
  if (needsReport) lines.push({ key: "report", label: "Independent laboratory report (centre stone)", cents: pb.fixed.labReport });
  lines.push({ key: "packaging", label: "Packaging & passport", cents: pb.fixed.packaging });
  if (opts.needsFitKit ?? ["ring", "engagement", "band", "mens", "bracelet"].includes(spec.category))
    lines.push({ key: "fitkit", label: "Perfect Fit Kit", cents: pb.fixed.fitKit });
  lines.push({ key: "shipping", label: "Insured delivery", cents: pb.fixed.shippingInsured });
  lines.push({ key: "service", label: "Concierge & service cost", cents: pb.fixed.service });

  const directCost = lines.reduce((n, l) => n + l.cents, 0);
  const { denominator, price } = priceFromDirectCost(directCost, rates);
  const revenueLines: CostLine[] = [
    { key: "pp", label: `Payment processing (${(rates.paymentProcessing * 100).toFixed(1)}%)`, cents: Math.round(price * rates.paymentProcessing) },
    { key: "royalty", label: `Creator royalty (${(rates.creatorRoyalty * 100).toFixed(1)}%)`, cents: Math.round(price * rates.creatorRoyalty) },
    { key: "reserve", label: `Warranty & return reserve (${(rates.warrantyReserve * 100).toFixed(1)}%)`, cents: Math.round(price * rates.warrantyReserve) },
  ];
  const contribution = price - directCost - revenueLines.reduce((n, l) => n + l.cents, 0);
  const spread = 0.06 + complexity * 0.02;
  const round = (c: number) => Math.round(c / 500) * 500;
  return {
    level: opts.level ?? "estimate",
    currency: "USD",
    priceBookId: pb.id,
    metalGrams,
    lines,
    directCost,
    rates,
    denominator,
    price,
    range: { low: round(price * (1 - spread)), high: round(price * (1 + spread)) },
    revenueLines,
    contribution,
    grossMarginPct: (price - directCost) / price,
    markupPct: (price - directCost) / directCost,
    complexity,
    warnings: structuralWarnings(spec),
  };
}

/** What a customer is allowed to see: no costs, no margins, no supplier data. */
export interface PublicEstimate {
  level: PriceResult["level"];
  currency: "USD";
  price: Cents;
  range: { low: Cents; high: Cents };
  metalGrams: number;
  complexity: number;
  warnings: string[];
  priceBookStatus: PriceBook["status"];
}
export const toPublic = (r: PriceResult, pb: PriceBook = DEMO_PRICE_BOOK): PublicEstimate => ({
  level: r.level,
  currency: r.currency,
  price: r.price,
  range: r.range,
  metalGrams: Math.round(r.metalGrams * 100) / 100,
  complexity: r.complexity,
  warnings: r.warnings,
  priceBookStatus: pb.status,
});

/** Sample FX for display only. */
export const FX = { USD: 1, ILS: 3.7, EUR: 0.92 } as const;
export type Currency = keyof typeof FX;
export function money(cents: Cents, cur: Currency = "USD", digits = 0) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: digits, minimumFractionDigits: digits }).format((cents / 100) * FX[cur]);
}

export interface BudgetOption {
  id: string;
  title: string;
  detail: string;
  spec: DesignSpec;
}

/** Meaningful ways to bring a design toward a budget without crossing structural limits. */
export function budgetAlternatives(spec: DesignSpec): BudgetOption[] {
  const out: BudgetOption[] = [];
  const clone = (): DesignSpec => JSON.parse(JSON.stringify(spec));
  const hasNatural = spec.stones.some((s) => s.kind === "diamond_natural");
  if (hasNatural) {
    const s = clone();
    s.stones.forEach((x) => x.kind === "diamond_natural" && (x.kind = "diamond_lab"));
    out.push({ id: "lab", title: "Laboratory-grown diamonds", detail: "Chemically and optically diamond; grown, not mined. Always disclosed as laboratory-grown.", spec: s });
  }
  const centre = spec.stones.find((s) => s.role === "center");
  if (centre && centre.carat > 0.3) {
    const s = clone();
    const c = s.stones.find((x) => x.role === "center")!;
    c.carat = Math.max(0.25, Math.round(c.carat * 0.8 * 20) / 20);
    out.push({ id: "smaller", title: `Centre stone ${c.carat} ct`, detail: "About 7% smaller in diameter — the visual difference is slighter than the weight suggests.", spec: s });
  }
  if (METALS[spec.metal].karat === 18) {
    const s = clone();
    s.metal = spec.metal.replace("18", "14") as MetalId;
    out.push({ id: "14k", title: "14K instead of 18K", detail: "Slightly paler colour, harder wearing, lower gold content.", spec: s });
  }
  if (spec.metal === "pt950") {
    const s = clone();
    s.metal = "au14w";
    out.push({ id: "wg", title: "14K white gold instead of platinum", detail: "Similar colour when rhodium plated; lighter on the hand.", spec: s });
  }
  if (spec.bandThickness > LIMITS.minBandThickness + 0.15 || spec.bandWidth > LIMITS.minBandWidth + 0.3) {
    const s = clone();
    s.bandThickness = Math.max(LIMITS.minBandThickness, Math.round((s.bandThickness - 0.2) * 10) / 10);
    s.bandWidth = Math.max(LIMITS.minBandWidth, Math.round((s.bandWidth - 0.2) * 10) / 10);
    out.push({ id: "lighter", title: "A finer band", detail: `Reduced to ${s.bandWidth} × ${s.bandThickness} mm — still within our structural guideline.`, spec: s });
  }
  return out;
}
