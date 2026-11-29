/**
 * SAMPLE supplier data. These suppliers are fictional. No real supplier is approved,
 * contracted or quoted — see /research/SUPPLIER_DATABASE.md for real candidates.
 */
export interface Supplier {
  id: string;
  name: string;
  location: string;
  type: string;
  singleUnit: boolean;
  moq: string;
  cadTurnaroundH: number;
  leadDays: number;
  integration: "spreadsheet" | "csv" | "api";
  lastFeed: string;
  docs: { business: boolean; insurance: boolean; sampleReviewed: boolean };
}
export const SUPPLIERS: Supplier[] = [
  { id: "SUP-A", name: "Meridian Casting Co. (sample)", location: "New York, US", type: "Casting house & setter", singleUnit: true, moq: "1 piece", cadTurnaroundH: 48, leadDays: 12, integration: "csv", lastFeed: "2026-11-27", docs: { business: true, insurance: true, sampleReviewed: false } },
  { id: "SUP-B", name: "Atelier Nord (sample)", location: "Ramat Gan, IL", type: "Full-service manufacturer", singleUnit: true, moq: "1 piece (surcharge under 5)", cadTurnaroundH: 24, leadDays: 9, integration: "spreadsheet", lastFeed: "2026-11-20", docs: { business: true, insurance: false, sampleReviewed: false } },
  { id: "SUP-C", name: "Kestrel Fine Manufacturing (sample)", location: "Jaipur, IN", type: "Manufacturer & stone sourcing", singleUnit: false, moq: "5 pieces", cadTurnaroundH: 24, leadDays: 16, integration: "api", lastFeed: "2026-11-29", docs: { business: true, insurance: true, sampleReviewed: false } },
];

export interface RfqLine {
  ref: string;
  name: string;
  spec: string;
}
export const RFQ_LINES: RfqLine[] = [
  { ref: "R01", name: "The Essential", spec: "14K yellow gold solitaire, 1.00 ct laboratory-grown round, 4-prong" },
  { ref: "R02", name: "The Ten", spec: "14K yellow gold, 0.50 ct centre, two interwoven branches, 10 × 0.01 ct accents, hidden sapphire" },
  { ref: "N01", name: "The Orbit", spec: "18K yellow gold pendant, ~0.50 ct bezel-set centre, 45 cm chain" },
  { ref: "E01", name: "The Pair", spec: "14K white gold studs, ~0.50 ct each, 4-prong" },
  { ref: "B01", name: "The Line", spec: "14K yellow gold bracelet, 5 bezel-set diamonds, 17 cm" },
];

export interface SupplierQuote {
  supplierId: string;
  ref: string;
  /** USD cents */
  unit1: number;
  unit5: number;
  unit25: number;
  unit100: number;
  cad: number;
  sample: number;
  leadDays: number;
  warrantyMonths: number;
  submittedAt: string;
  status: "sample" | "submitted";
}
const q = (supplierId: string, ref: string, unit1: number, cad: number, leadDays: number, warrantyMonths: number): SupplierQuote => ({
  supplierId, ref, unit1, unit5: Math.round(unit1 * 0.94), unit25: Math.round(unit1 * 0.88), unit100: Math.round(unit1 * 0.82), cad, sample: Math.round(unit1 * 1.1), leadDays, warrantyMonths, submittedAt: "2026-11-25", status: "sample",
});
export const SAMPLE_QUOTES: SupplierQuote[] = [
  q("SUP-A", "R01", 71000, 9000, 12, 12), q("SUP-B", "R01", 66500, 4000, 9, 12), q("SUP-C", "R01", 58000, 3000, 16, 6),
  q("SUP-A", "R02", 69000, 15000, 14, 12), q("SUP-B", "R02", 61000, 7500, 11, 12), q("SUP-C", "R02", 52500, 5000, 18, 6),
  q("SUP-A", "N01", 52000, 7000, 10, 12), q("SUP-B", "N01", 49500, 3500, 8, 12), q("SUP-C", "N01", 43000, 3000, 15, 6),
  q("SUP-A", "E01", 61000, 5000, 9, 12), q("SUP-B", "E01", 58500, 3000, 7, 12), q("SUP-C", "E01", 51000, 3000, 14, 6),
  q("SUP-A", "B01", 57000, 8000, 12, 12), q("SUP-B", "B01", 54000, 4500, 10, 12), q("SUP-C", "B01", 46500, 3500, 17, 6),
];

export interface StoneRow {
  sku: string;
  supplierId: string;
  kind: string;
  shape: string;
  carat: number;
  colour: string;
  clarity: string;
  lab: string;
  report: string;
  wholesale: number;
  status: "available" | "reserved" | "sold";
  updatedAt: string;
}
/** Report numbers are deliberately absent: we never fabricate laboratory report numbers. */
export const SAMPLE_STONES: StoneRow[] = [
  { sku: "SMP-LG-0501", supplierId: "SUP-C", kind: "Laboratory-grown diamond", shape: "Round", carat: 0.5, colour: "F", clarity: "VS1", lab: "IGI", report: "sample — none", wholesale: 12500, status: "available", updatedAt: "2026-11-29T08:10:00Z" },
  { sku: "SMP-LG-0503", supplierId: "SUP-C", kind: "Laboratory-grown diamond", shape: "Round", carat: 0.52, colour: "E", clarity: "VS2", lab: "IGI", report: "sample — none", wholesale: 13200, status: "available", updatedAt: "2026-11-29T08:10:00Z" },
  { sku: "SMP-LG-1002", supplierId: "SUP-A", kind: "Laboratory-grown diamond", shape: "Round", carat: 1.01, colour: "F", clarity: "VS1", lab: "IGI", report: "sample — none", wholesale: 31000, status: "available", updatedAt: "2026-11-27T15:00:00Z" },
  { sku: "SMP-ND-0502", supplierId: "SUP-B", kind: "Natural diamond", shape: "Round", carat: 0.5, colour: "G", clarity: "VS2", lab: "GIA", report: "sample — none", wholesale: 118000, status: "available", updatedAt: "2026-11-20T09:30:00Z" },
  { sku: "SMP-SA-0020", supplierId: "SUP-B", kind: "Blue sapphire (heated)", shape: "Round", carat: 0.02, colour: "Medium blue", clarity: "Eye-clean", lab: "—", report: "supplier declaration", wholesale: 400, status: "available", updatedAt: "2026-11-20T09:30:00Z" },
  { sku: "SMP-SA-1201", supplierId: "SUP-C", kind: "Blue sapphire (heated)", shape: "Oval", carat: 1.21, colour: "Royal blue", clarity: "Eye-clean", lab: "—", report: "supplier declaration", wholesale: 54000, status: "reserved", updatedAt: "2026-11-29T08:10:00Z" },
];

export const SCORE_CRITERIA = [
  { key: "cost", label: "Total cost", weight: 25 },
  { key: "lead", label: "Lead time", weight: 15 },
  { key: "single", label: "Single-unit capability", weight: 15 },
  { key: "docs", label: "Documentation on file", weight: 15 },
  { key: "warranty", label: "Warranty", weight: 10 },
  { key: "integration", label: "Data integration", weight: 10 },
  { key: "sample", label: "Sample performance", weight: 10 },
] as const;

/** Freshness: inventory older than this is never treated as confirmed availability. */
export const STALE_HOURS = 72;
export const isStale = (iso: string, now = Date.now()) => (now - new Date(iso).getTime()) / 36e5 > STALE_HOURS;
